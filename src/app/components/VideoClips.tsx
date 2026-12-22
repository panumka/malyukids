import React, { useState } from "react";
import { Music2, Play, Youtube } from "lucide-react";
import { trackEvent } from "../lib/analytics";
import type { Video } from "../lib/playlists";
import { videoCoverUrl, YOUTUBE_CHANNEL_URL, YOUTUBE_NOCOOKIE_HOST } from "../lib/youtube";
import { LinkButton } from "./ui/Button";
import { Section } from "./ui/Section";

// YouTube is contacted for playback only after the visitor presses play.
const ClipCard = ({ clip }: { clip: Video }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <article className="rounded-[1.75rem] overflow-hidden border-4 border-white shadow-lg bg-white">
      <div className="relative aspect-video bg-gray-900">
        {isOpen ? (
          <iframe
            title={clip.title}
            src={`${YOUTUBE_NOCOOKIE_HOST}/embed/${clip.id}?autoplay=1&rel=0&playsinline=1`}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              trackEvent("clip_play", { video_id: clip.id });
              window.dispatchEvent(new Event("malyukids:clip-open"));
              setIsOpen(true);
            }}
            aria-label={`Дивитися: ${clip.title}`}
            className="video-cover group"
          >
            <img src={videoCoverUrl(clip.id)} alt="" loading="lazy" />
            <span className="video-cover-play">
              <Play className="w-7 h-7 ml-1 fill-current" />
            </span>
          </button>
        )}
      </div>
      <h3 className="p-4 font-bold text-base text-gray-900 leading-snug">{clip.title}</h3>
    </article>
  );
};

export const VideoClips = ({ clips }: { clips: Video[] }) => (
  <Section id="videos" soft>
    <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-16 gap-6">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 text-blue-600 font-bold uppercase tracking-wider text-sm">
          <Music2 className="w-4 h-4" />
          <span>Музичні пригоди</span>
        </div>
        <h2 className="section-title">Анімація</h2>
        <p className="section-desc max-w-xl">Дивіться наші відео</p>
      </div>
      <LinkButton
        href={YOUTUBE_CHANNEL_URL}
        variant="primary"
        target="_blank"
        rel="noopener noreferrer"
        className="gap-3 px-6 py-3"
      >
        <Youtube className="w-6 h-6" /> Підписатись на канал
      </LinkButton>
    </div>

    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
      {clips.map((clip) => (
        <ClipCard key={clip.id} clip={clip} />
      ))}
    </div>
  </Section>
);
