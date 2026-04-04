import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const generatedFilePath = path.join(rootDir, "src", "data", "instagram-feed.generated.json");
const cacheFilePath = path.join(rootDir, ".cache", "instagram-feed-cache.json");
const defaultApiBaseUrl = "https://graph.facebook.com/v23.0";

function sanitizeEnvValue(value) {
  const normalized = (value ?? "").trim();
  if (!normalized) {
    return "";
  }

  const placeholders = ["replace-with-", "your-"];
  return placeholders.some((placeholder) => normalized.startsWith(placeholder)) ? "" : normalized;
}

function parseNumber(value, fallback) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readJson(filePath) {
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

async function writeJson(filePath, payload) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

function buildEndpoint(config) {
  if (config.accountId) {
    return `${config.apiBaseUrl}/${config.accountId}/media`;
  }

  return "https://graph.instagram.com/me/media";
}

function buildMediaUrl(endpoint, config, pageUrl) {
  if (pageUrl) {
    return pageUrl;
  }

  const url = new URL(endpoint);
  url.searchParams.set(
    "fields",
    "id,caption,media_type,media_url,permalink,timestamp,thumbnail_url,children{media_type,media_url,thumbnail_url,id,timestamp}",
  );
  url.searchParams.set("limit", String(config.postLimit));
  url.searchParams.set("access_token", config.accessToken);
  return url;
}

async function fetchJson(url, retries = 3) {
  let attempt = 0;

  while (attempt < retries) {
    attempt += 1;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
    });

    if (response.ok) {
      return response.json();
    }

    const isRetryable = response.status === 429 || response.status >= 500;
    const retryAfterHeader = response.headers.get("retry-after");
    const retryAfterSeconds = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : 0;
    const errorBody = await response.text();

    if (!isRetryable || attempt >= retries) {
      throw new Error(`Instagram API request failed (${response.status}): ${errorBody}`);
    }

    const backoffMs = retryAfterSeconds > 0 ? retryAfterSeconds * 1000 : attempt * 1500;
    await sleep(backoffMs);
  }

  throw new Error("Instagram API request failed after retries.");
}

function normalizeCaption(caption) {
  if (!caption) {
    return "";
  }

  return caption.replace(/\s+/g, " ").trim();
}

function toImageEntry(item, parent) {
  const imageUrl = item.media_url ?? item.thumbnail_url ?? null;

  if (!imageUrl) {
    return null;
  }

  return {
    id: item.id,
    parentId: parent?.id ?? item.id,
    title: normalizeCaption(parent?.caption || item.caption).slice(0, 72) || `Instagram post ${item.id}`,
    caption: normalizeCaption(parent?.caption || item.caption),
    category: "Instagram",
    imageUrl,
    permalink: parent?.permalink ?? item.permalink ?? "",
    timestamp: parent?.timestamp ?? item.timestamp ?? null,
    source: "instagram",
  };
}

function normalizeMediaItem(item) {
  if (item.media_type === "IMAGE") {
    return [toImageEntry(item)].filter(Boolean);
  }

  if (item.media_type === "CAROUSEL_ALBUM" && Array.isArray(item.children?.data)) {
    return item.children.data
      .filter((child) => child.media_type === "IMAGE")
      .map((child, index) => {
        const normalized = toImageEntry(
          {
            ...child,
            id: `${item.id}:${child.id ?? index}`,
          },
          item,
        );

        return normalized
          ? {
              ...normalized,
              title:
                normalized.title === `Instagram post ${normalized.id}`
                  ? `Instagram carousel ${index + 1}`
                  : normalized.title,
            }
          : null;
      })
      .filter(Boolean);
  }

  return [];
}

function dedupePosts(posts) {
  const seen = new Set();

  return posts.filter((post) => {
    const key = [post.parentId, post.imageUrl, post.permalink].join("::");
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function compareByNewest(a, b) {
  const aTime = a.timestamp ? Date.parse(a.timestamp) : 0;
  const bTime = b.timestamp ? Date.parse(b.timestamp) : 0;
  return bTime - aTime;
}

function getConfig() {
  return {
    accountHandle: sanitizeEnvValue(process.env.INSTAGRAM_ACCOUNT_HANDLE) || "lidiana_habesha",
    accessToken: sanitizeEnvValue(process.env.INSTAGRAM_ACCESS_TOKEN),
    accountId: sanitizeEnvValue(process.env.INSTAGRAM_ACCOUNT_ID),
    apiBaseUrl: sanitizeEnvValue(process.env.INSTAGRAM_API_BASE_URL) || defaultApiBaseUrl,
    postLimit: parseNumber(process.env.INSTAGRAM_POST_LIMIT, 24),
    cacheTtlMinutes: parseNumber(process.env.INSTAGRAM_CACHE_TTL_MINUTES, 30),
  };
}

function shouldUseCache(cache, ttlMinutes, force) {
  if (force || !cache?.generatedAt) {
    return false;
  }

  const ageMs = Date.now() - Date.parse(cache.generatedAt);
  return ageMs < ttlMinutes * 60 * 1000;
}

async function fetchAllMedia(config) {
  const endpoint = buildEndpoint(config);
  const results = [];
  let nextPageUrl = null;

  while (results.length < config.postLimit) {
    const pageUrl = buildMediaUrl(endpoint, config, nextPageUrl);
    const payload = await fetchJson(pageUrl);
    const pageItems = Array.isArray(payload.data) ? payload.data : [];

    results.push(...pageItems);
    nextPageUrl = payload.paging?.next ?? null;

    if (!nextPageUrl || pageItems.length === 0) {
      break;
    }
  }

  return results.slice(0, config.postLimit);
}

export async function syncInstagramFeed(options = {}) {
  const { force = false, log = console } = options;
  const config = getConfig();
  const existingCache = await readJson(cacheFilePath);

  if (!config.accessToken) {
    throw new Error("INSTAGRAM_ACCESS_TOKEN is required before syncing Instagram posts.");
  }

  if (shouldUseCache(existingCache, config.cacheTtlMinutes, force) && existingCache.feed) {
    log.info?.(`Using cached Instagram feed from ${existingCache.generatedAt}.`);
    return existingCache.feed;
  }

  try {
    const media = await fetchAllMedia(config);
    const imagePosts = dedupePosts(media.flatMap((item) => normalizeMediaItem(item))).sort(compareByNewest);
    const previousIds = new Set(existingCache?.feed?.posts?.map((post) => post.id) ?? []);
    const newPosts = imagePosts.filter((post) => !previousIds.has(post.id));

    const feed = {
      generatedAt: new Date().toISOString(),
      accountHandle: config.accountHandle,
      posts: imagePosts,
    };

    await writeJson(generatedFilePath, feed);
    await writeJson(cacheFilePath, {
      generatedAt: feed.generatedAt,
      feed,
    });

    log.info?.(
      `Instagram sync complete. ${imagePosts.length} image entries saved for @${config.accountHandle}. ${newPosts.length} new item(s) detected.`,
    );

    return feed;
  } catch (error) {
    if (existingCache?.feed) {
      log.warn?.(`Instagram sync failed, keeping cached feed: ${error.message}`);
      return existingCache.feed;
    }

    throw error;
  }
}

if (process.argv[1] === __filename) {
  const force = process.argv.includes("--force");

  syncInstagramFeed({ force }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
