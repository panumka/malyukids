import { useEffect, useState } from "react";
import { mergeSongs } from "../../../shared/playlists.mjs";
import savedPlaylists from "../../data/playlists.json";

export type Video = { id: string; title: string };
export type Playlists = { songs: Video[]; clips: Video[] };

const isVideoList = (value: unknown): value is Video[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => typeof item?.id === "string" && typeof item?.title === "string");

/** Starts with the list saved at build time, then picks up newer releases. */
export const usePlaylists = (): Playlists => {
  const [playlists, setPlaylists] = useState<Playlists>(savedPlaylists);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/playlists", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (isVideoList(data?.songs) && isVideoList(data?.clips)) {
          setPlaylists({ songs: mergeSongs(data.songs, savedPlaylists.songs), clips: data.clips });
        }
      })
      .catch(() => {
        // Keep the saved list.
      });
    return () => controller.abort();
  }, []);

  return playlists;
};
