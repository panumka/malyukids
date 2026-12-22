// Refreshes src/data/playlists.json before a build. If YouTube is unavailable,
// the build continues with the last saved version.
import { readFile, writeFile } from "node:fs/promises";
import { loadEnv } from "vite";
import { fetchPlaylists, mergeSongs } from "../shared/playlists.mjs";

const file = new URL("../src/data/playlists.json", import.meta.url);

try {
  const saved = JSON.parse(await readFile(file, "utf8"));
  const latest = await fetchPlaylists(loadEnv("production", process.cwd()));
  const data = { songs: mergeSongs(latest.songs, saved.songs), clips: latest.clips };
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Playlists: ${data.songs.length} songs, ${data.clips.length} clips`);
} catch (error) {
  console.warn(`Playlists not refreshed, using the saved copy. ${error.message}`);
}
