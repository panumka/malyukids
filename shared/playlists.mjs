// Shared by the build script (scripts/fetch-playlists.mjs) and the Cloudflare
// Pages Function (functions/api/playlists.js).

// "UULF" + channel id without "UC" = YouTube's automatic playlist with the
// channel's full-length videos only (no Shorts, no live streams).
const CHANNEL_VIDEOS_PLAYLIST_ID = "UULFi0EbpfqSkahDCbHJWR0oPg";
const DEFAULT_AUDIO_PLAYLIST_ID = "PL9D902_Njfg28Ijx3aTrNxlRCEnRhw1-J";
const DEFAULT_CLIPS_PLAYLIST_ID = "PL9D902_Njfg1Wr7Kf6awkMLeGm10G5USI";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decodeXml = (value) =>
  value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code) => {
    if (code[0] !== "#") return ENTITIES[code] ?? match;
    const isHex = code[1].toLowerCase() === "x";
    return String.fromCodePoint(parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10));
  });

const GENERIC_PART = /^(MalyuKiDs|(Дитяч|Весел)\S+ (дитяч\S+ )?пісн\S+( для \S+)?( українською)?( MalyuKiDs)?)$/u;

// "Дитяча пісня MalyuKiDs: Морський котик Ілля | ... #shorts" -> "Морський котик Ілля"
// "Дитячі пісні | Прокинусь рано-рано" -> "Прокинусь рано-рано"
export const cleanTitle = (title) => {
  const parts = title
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .split("|")
    .map((part) =>
      part
        .trim()
        .replace(/^Дитяч[аі] пісн[яі] MalyuKiDs:\s*/u, "")
        .replace(/^MalyuKiDs\s*[-–—]\s*(Дитяча пісенька\s+)?(?=\p{Lu})/u, ""),
    )
    .filter(Boolean);
  return parts.find((part) => !GENERIC_PART.test(part)) ?? parts[0] ?? title.trim();
};

/** Puts songs that are not in the saved list yet at the top of it. */
export const mergeSongs = (latest, saved) => {
  const savedIds = new Set(saved.map((song) => song.id));
  return [...latest.filter((song) => !savedIds.has(song.id)), ...saved];
};

export const parseFeed = (xml) =>
  xml
    .split("<entry>")
    .slice(1)
    .map((entry) => ({
      id: entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1] ?? "",
      title: cleanTitle(decodeXml(entry.match(/<title>([^<]*)<\/title>/)?.[1] ?? "")),
    }))
    .filter((video) => video.id);

const fetchPlaylist = async (playlistId) => {
  const response = await fetch(
    `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`,
    { signal: AbortSignal.timeout(10_000) },
  );
  if (!response.ok) throw new Error(`Playlist ${playlistId}: HTTP ${response.status}`);
  const videos = parseFeed(await response.text());
  if (videos.length === 0) throw new Error(`Playlist ${playlistId} is empty`);
  return videos;
};

/**
 * Returns recent songs and all clips. A YouTube feed has only the first 15 items
 * of a playlist, so songs added to its end are found through the channel feed.
 */
export const fetchPlaylists = async (env = {}) => {
  const [channelVideos, playlistSongs, clips] = await Promise.all([
    fetchPlaylist(CHANNEL_VIDEOS_PLAYLIST_ID),
    fetchPlaylist(env.VITE_YOUTUBE_AUDIO_PLAYLIST_ID || DEFAULT_AUDIO_PLAYLIST_ID),
    fetchPlaylist(env.VITE_YOUTUBE_CLIPS_PLAYLIST_ID || DEFAULT_CLIPS_PLAYLIST_ID),
  ]);
  const clipIds = new Set(clips.map((clip) => clip.id));
  const newVideos = channelVideos.filter((video) => !clipIds.has(video.id));
  return { songs: mergeSongs(newVideos, playlistSongs), clips };
};
