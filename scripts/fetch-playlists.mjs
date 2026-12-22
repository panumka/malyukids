// Refreshes src/data/playlists.json before a build. If YouTube is unavailable,
// the build continues with the last saved version.
import { writeFile } from "node:fs/promises";
import { loadEnv } from "vite";
import { fetchPlaylists } from "../shared/playlists.mjs";

try {
  const data = await fetchPlaylists(loadEnv("production", process.cwd()));
  await writeFile(
    new URL("../src/data/playlists.json", import.meta.url),
    `${JSON.stringify(data, null, 2)}\n`,
  );
  console.log(`Playlists: ${data.songs.length} songs, ${data.clips.length} clips`);
} catch (error) {
  console.warn(`Playlists not refreshed, using the saved copy. ${error.message}`);
}
