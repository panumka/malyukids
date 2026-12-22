import React from "react";
import { trackEvent } from "../lib/analytics";
import { BrandIcon } from "./ui/BrandIcon";
import { LinkButton } from "./ui/Button";
import { Section } from "./ui/Section";

const PLATFORMS = [
  {
    name: "Spotify",
    icon: <BrandIcon name="spotify" className="w-10 h-10 text-[#1DB954]" />,
    link: "https://open.spotify.com/artist/2iNj2mfQJvgVQlY4UGcMo3",
    color: "hover:bg-[#1DB954]/10 hover:border-[#1DB954]"
  },
  {
    name: "Apple Music",
    icon: <BrandIcon name="applemusic" className="w-10 h-10 text-[#FC3C44]" />,
    link: "https://music.apple.com/de/artist/malyukids/1823193326",
    color: "hover:bg-[#FC3C44]/10 hover:border-[#FC3C44]"
  },
  {
    name: "YouTube Music",
    icon: <BrandIcon name="youtubemusic" className="w-10 h-10 text-[#FF0000]" />,
    link: "https://music.youtube.com/channel/UCLYln8IsH0RxL4ahcCr-BOw",
    color: "hover:bg-[#FF0000]/10 hover:border-[#FF0000]"
  },
  {
    name: "YouTube",
    icon: <BrandIcon name="youtube" className="w-10 h-10 text-[#FF0000]" />,
    link: "https://www.youtube.com/channel/UCi0EbpfqSkahDCbHJWR0oPg",
    color: "hover:bg-[#FF0000]/10 hover:border-[#FF0000]"
  }
];

export const StreamingPlatforms = () => {
  return (
    <Section id="platforms">
        <div className="text-center mb-10 md:mb-16 space-y-4">
          <h2 className="section-title">Слухайте, де вам зручно</h2>
          <p className="section-desc max-w-2xl mx-auto">Наша музика доступна на всіх популярних стрімінгових майданчиках світу.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {PLATFORMS.map((platform) => (
            <LinkButton
              key={platform.name}
              href={platform.link}
              variant="cardLink"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("platform_click", {
                  platform: platform.name,
                  destination: platform.link,
                })
              }
              className={`flex flex-col items-center gap-4 md:gap-6 px-3 py-6 lg:p-10 rounded-[2.5rem] border-4 border-gray-100 text-center group ${platform.color}`}
            >
              <div className="p-5 bg-gray-50 rounded-3xl group-hover:bg-transparent transition-colors">
                {platform.icon}
              </div>
              <span className="text-base sm:text-xl font-black text-gray-900">{platform.name}</span>
            </LinkButton>
          ))}
        </div>
        
        <p className="mt-10 md:mt-16 text-center text-sm font-black uppercase tracking-widest text-gray-500">
          Та ще на 50+ платформах
        </p>
    </Section>
  );
};
