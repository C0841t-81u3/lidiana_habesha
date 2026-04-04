import dotenv from "dotenv";
import { syncInstagramFeed } from "./instagram-sync.mjs";

dotenv.config();

const pollMinutes = Number.parseInt(process.env.INSTAGRAM_POLL_INTERVAL_MINUTES ?? "15", 10);
const pollIntervalMs = (Number.isFinite(pollMinutes) && pollMinutes > 0 ? pollMinutes : 15) * 60 * 1000;

let isRunning = false;

async function runSync() {
  if (isRunning) {
    return;
  }

  isRunning = true;

  try {
    await syncInstagramFeed({ force: true });
  } catch (error) {
    console.error(`Instagram watch cycle failed: ${error.message}`);
  } finally {
    isRunning = false;
  }
}

console.info(`Watching Instagram feed every ${Math.round(pollIntervalMs / 60000)} minute(s).`);
await runSync();

const timer = setInterval(runSync, pollIntervalMs);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    clearInterval(timer);
    process.exit(0);
  });
}
