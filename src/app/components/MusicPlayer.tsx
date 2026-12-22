import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Square } from "lucide-react";
import { trackEvent } from "../lib/analytics";
import { useShuffledSongs, type Video } from "../lib/playlists";
import {
  loadYouTubeApi,
  PLAYER_STATE,
  videoCoverUrl,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_NOCOOKIE_HOST,
  type YouTubePlayer,
} from "../lib/youtube";
import { ActionButton } from "./ui/Button";
import { cn } from "./ui/cn";
import { Section } from "./ui/Section";

type Status = "idle" | "loading" | "ready" | "error";

export const MusicPlayer = ({ songs: allSongs }: { songs: Video[] }) => {
  const songs = useShuffledSongs(allSongs);
  // Empty until the visitor plays something: the first song of the list is shown.
  const [currentId, setCurrentId] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [isPlaying, setIsPlaying] = useState(false);

  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const isMountedRef = useRef(false);
  // The player keeps its first callbacks, so they read the latest values from here.
  const latestRef = useRef({ songs, currentId });
  latestRef.current = { songs, currentId };

  useEffect(() => {
    isMountedRef.current = true;
    const pauseForClip = () => playerRef.current?.pauseVideo();
    window.addEventListener("malyukids:clip-open", pauseForClip);
    return () => {
      window.removeEventListener("malyukids:clip-open", pauseForClip);
      isMountedRef.current = false;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  const currentIndex = Math.max(
    songs.findIndex((song) => song.id === currentId),
    0,
  );
  const currentSong = songs[currentIndex];

  const createPlayer = async () => {
    setStatus("loading");
    try {
      const YT = await loadYouTubeApi();
      if (!isMountedRef.current || !hostRef.current) return;

      // YouTube replaces this element with an iframe, so React must not own it.
      const target = document.createElement("div");
      hostRef.current.replaceChildren(target);

      const videoId = latestRef.current.currentId;
      new YT.Player(target, {
        host: YOUTUBE_NOCOOKIE_HOST,
        width: "100%",
        height: "100%",
        videoId,
        playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
        events: {
          onReady: ({ target: player }) => {
            if (!isMountedRef.current) {
              player.destroy();
              return;
            }
            playerRef.current = player;
            setStatus("ready");
            // Another song may have been chosen while the player was loading.
            if (latestRef.current.currentId !== videoId) {
              player.loadVideoById(latestRef.current.currentId);
            } else {
              player.playVideo();
            }
          },
          onStateChange: ({ data }) => {
            if (data === PLAYER_STATE.PLAYING) {
              setStatus("ready");
              setIsPlaying(true);
            } else if (data === PLAYER_STATE.PAUSED) {
              setIsPlaying(false);
            } else if (data === PLAYER_STATE.ENDED) {
              setIsPlaying(false);
              playByOffset(1);
            }
          },
          onError: () => {
            setIsPlaying(false);
            setStatus("error");
          },
        },
      });
    } catch {
      if (isMountedRef.current) setStatus("error");
    }
  };

  const playSong = (id: string) => {
    setCurrentId(id);
    latestRef.current.currentId = id;
    if (playerRef.current) {
      setStatus("ready");
      playerRef.current.loadVideoById(id);
    } else if (status !== "loading") {
      void createPlayer();
    }
  };

  const playByOffset = (offset: number) => {
    const { songs: list, currentId: id } = latestRef.current;
    if (list.length === 0) return;
    const index = Math.max(
      list.findIndex((song) => song.id === id),
      0,
    );
    playSong(list[(index + offset + list.length) % list.length].id);
  };

  const chooseSong = (id: string, index: number) => {
    trackEvent("audio_play", { track_index: index + 1 });
    playSong(id);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      trackEvent("audio_pause", { track_index: currentIndex + 1 });
      playerRef.current?.pauseVideo();
      return;
    }
    trackEvent("audio_play", { track_index: currentIndex + 1 });
    if (playerRef.current && status === "ready") {
      playerRef.current.playVideo();
    } else {
      playSong(currentSong.id);
    }
  };

  const playNext = () => {
    trackEvent("audio_next", { track_index: currentIndex + 1 });
    playByOffset(1);
  };

  const stopPlayback = () => {
    playerRef.current?.stopVideo();
    setIsPlaying(false);
  };

  if (!currentSong) return null;

  return (
    <Section id="music">
      <div className="mb-10 md:mb-16 space-y-4">
        <h2 className="section-title">Музика</h2>
        <p className="section-desc max-w-2xl">Слухайте наші пісні у плеєрі прямо на сайті</p>
      </div>

      <div className="card-shell p-4 md:p-6 grid lg:grid-cols-2 gap-6">
        <div className="min-w-0">
          <div className="relative aspect-video min-h-[200px] w-full overflow-hidden rounded-3xl bg-gray-900">
            <div ref={hostRef} className="absolute inset-0 [&>iframe]:w-full [&>iframe]:h-full" />
            {(status === "idle" || status === "loading") && (
              <button
                type="button"
                onClick={togglePlayPause}
                disabled={status === "loading"}
                aria-label={`Відтворити: ${currentSong.title}`}
                className="video-cover group"
              >
                <img src={videoCoverUrl(currentSong.id)} alt="" loading="lazy" />
                <span className={cn("video-cover-play", status === "loading" && "animate-pulse")}>
                  <Play className="w-7 h-7 ml-1 fill-current" />
                </span>
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
            <div className="min-w-0 flex-1 text-center sm:text-left lg:text-center xl:text-left" aria-live="polite">
              <p className="text-sm font-medium text-gray-500">
                {status === "loading"
                  ? "Завантаження…"
                  : `${isPlaying ? "Зараз грає" : "Пісня"} ${currentIndex + 1} з ${songs.length}`}
              </p>
              <h3 className="font-black text-lg leading-snug text-gray-900">{currentSong.title}</h3>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <ActionButton
                type="button"
                variant="iconControl"
                onClick={() => playByOffset(-1)}
                className="w-11 h-11 rounded-full"
                aria-label="Попередня пісня"
              >
                <SkipBack className="w-5 h-5" />
              </ActionButton>
              <ActionButton
                type="button"
                variant="primary"
                onClick={togglePlayPause}
                disabled={status === "loading"}
                className="w-12 h-12 disabled:opacity-40"
                aria-label={isPlaying ? "Пауза" : "Відтворити"}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </ActionButton>
              <ActionButton
                type="button"
                variant="iconControl"
                onClick={stopPlayback}
                disabled={status !== "ready"}
                className="w-11 h-11 rounded-full"
                aria-label="Зупинити"
              >
                <Square className="w-4 h-4 fill-current" />
              </ActionButton>
              <ActionButton
                type="button"
                variant="iconControl"
                onClick={playNext}
                className="w-11 h-11 rounded-full"
                aria-label="Наступна пісня"
              >
                <SkipForward className="w-5 h-5" />
              </ActionButton>
            </div>
          </div>

          {status === "error" && (
            <p role="alert" className="mt-4 rounded-2xl bg-amber-50 border border-amber-300 p-4 text-amber-900 font-medium">
              Не вдалося відтворити пісню. Спробуйте іншу або{" "}
              <a className="underline font-bold" href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                послухайте на YouTube
              </a>
              .
            </p>
          )}
        </div>

        <ol className="song-list" aria-label="Список пісень">
          {songs.map((song, index) => (
            <li key={song.id}>
              <button
                type="button"
                onClick={() => chooseSong(song.id, index)}
                aria-current={song.id === currentSong.id ? "true" : undefined}
                className="song-list-item"
              >
                <span className="w-6 shrink-0 text-right text-gray-500">{index + 1}</span>
                <span className="min-w-0">{song.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
};
