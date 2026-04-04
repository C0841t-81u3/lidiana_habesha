import generatedInstagramFeed from "./instagram-feed.generated.json";

export type CollectionSource = "local" | "instagram";

export interface CollectionItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  permalink?: string;
  timestamp?: string | null;
  source: CollectionSource;
}

const localImages = import.meta.glob("../pictures/*.{png,jpg,jpeg,webp,avif}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

function fileNameFromPath(filePath: string) {
  return filePath.split("/").pop() ?? filePath;
}

function byNewestFileName([leftPath]: [string, string], [rightPath]: [string, string]) {
  return fileNameFromPath(rightPath).localeCompare(fileNameFromPath(leftPath));
}

export const localCollectionItems: CollectionItem[] = Object.entries(localImages)
  .sort(byNewestFileName)
  .map(([, imageUrl], index) => ({
    id: `local-${index + 1}`,
    title: `Lidiana Archive ${String(index + 1).padStart(2, "0")}`,
    caption: "Selected atelier image from the local archive.",
    category: "Atelier Archive",
    imageUrl,
    source: "local",
  }));

export const instagramCollectionItems: CollectionItem[] = (generatedInstagramFeed.posts ?? []).map((post) => ({
  id: String(post.id),
  title: post.title || "Instagram Archive",
  caption: post.caption || "",
  category: post.category || "Instagram",
  imageUrl: post.imageUrl,
  permalink: post.permalink || undefined,
  timestamp: post.timestamp || undefined,
  source: "instagram",
}));

const dedupeKey = (item: CollectionItem) => [item.source, item.imageUrl, item.permalink ?? item.id].join("::");

export const collectionItems: CollectionItem[] = [...instagramCollectionItems, ...localCollectionItems].filter(
  (item, index, allItems) => index === allItems.findIndex((candidate) => dedupeKey(candidate) === dedupeKey(item)),
);

export const collectionCategories = ["All", ...new Set(collectionItems.map((item) => item.category))];

export const featuredCollectionItems = collectionItems.length > 0 ? collectionItems : localCollectionItems;
