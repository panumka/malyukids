// Shared by the build script (scripts/fetch-playlists.mjs) and the Cloudflare
// Pages Function (functions/api/playlists.js).

// "UULF" + channel id without "UC" = YouTube's automatic playlist with the
// channel's full-length videos only (no Shorts, no live streams).
const DEFAULT_AUDIO_PLAYLIST_ID = "UULFi0EbpfqSkahDCbHJWR0oPg";
const DEFAULT_CLIPS_PLAYLIST_ID = "PL9D902_Njfg1Wr7Kf6awkMLeGm10G5USI";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decodeXml = (value) =>
  value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code) => {
    if (code[0] !== "#") return ENTITIES[code] ?? match;
    const isHex = code[1].toLowerCase() === "x";
    return String.fromCodePoint(parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10));
  });

// "Дитяча пісня MalyuKiDs: Морський котик Ілля | ... #shorts" -> "Морський котик Ілля"
export const cleanTitle = (title) => {
  const short = title
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .split(" | ")[0]
    .replace(/^Дитяч[аі] пісн[яі] MalyuKiDs:\s*/u, "")
    .trim();
  return short || title.trim();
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

export const fetchPlaylists = async (env = {}) => {
  const [songs, clips] = await Promise.all([
    fetchPlaylist(env.VITE_YOUTUBE_AUDIO_PLAYLIST_ID || DEFAULT_AUDIO_PLAYLIST_ID),
    fetchPlaylist(env.VITE_YOUTUBE_CLIPS_PLAYLIST_ID || DEFAULT_CLIPS_PLAYLIST_ID),
  ]);
  return { songs, clips };
};
