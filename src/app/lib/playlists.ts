import { useEffect, useMemo, useRef, useState } from "react";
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

/**
 * Returns the songs in a random order that stays the same during the visit.
 * The first render keeps the original order to match the prerendered page.
 */
export const useShuffledSongs = (songs: Video[]): Video[] => {
  const [isShuffled, setIsShuffled] = useState(false);
  const positionsRef = useRef(new Map<string, number>());

  useEffect(() => setIsShuffled(true), []);

  return useMemo(() => {
    if (!isShuffled) return songs;
    const positions = positionsRef.current;
    for (const { id } of songs) {
      if (!positions.has(id)) positions.set(id, Math.random());
    }
    return [...songs].sort((a, b) => positions.get(a.id)! - positions.get(b.id)!);
  }, [songs, isShuffled]);
};
