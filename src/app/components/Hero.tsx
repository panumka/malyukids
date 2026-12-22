import React from "react";
import { Music2, PlayCircle } from "lucide-react";
import { LinkButton } from "./ui/Button";

const heroImage = (videoId: string) => `https://i.ytimg.com/vi_webp/${videoId}/maxresdefault.webp`;

export const Hero = () => {
  return (
    <section className="section-shell-soft relative overflow-hidden py-12 px-4 md:py-20 md:px-6">
      {/* Decorative patterns */}
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-5 pointer-events-none">
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="90" cy="10" r="20" fill="currentColor" className="text-blue-500" />
          <circle cx="100" cy="50" r="15" fill="currentColor" className="text-red-500" />
          <circle cx="80" cy="90" r="25" fill="currentColor" className="text-green-500" />
        </svg>
      </div>

      <div className="container-shell grid md:grid-cols-2 gap-12 md:gap-12 lg:gap-16 items-center">
        <div className="space-y-6 md:space-y-8 relative z-10">
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-gray-900 leading-tight">
            Співай, танцюй та{" "}
            <span className="bg-gradient-to-r from-[#ef554a] via-[#63ab4e] to-[#6b5fd2] bg-clip-text text-transparent">
              веселися
            </span>{" "}
            разом з нами!
          </h1>
          <p className="text-base md:text-xl text-gray-600 max-w-lg leading-relaxed font-medium">
            Яскравий світ анімаційних пригод та добрих пісень, які вчать малечу дружити, мріяти та відкривати нове щодня.
          </p>
          <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3 md:gap-4 w-full sm:w-auto">
            <LinkButton href="#videos" variant="primary" className="gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-5 text-base md:text-lg transform hover:-translate-y-1">
              <PlayCircle className="w-5 h-5 md:w-6 md:h-6" /> Дивитись кліпи
            </LinkButton>
            <LinkButton
              href="#music"
              variant="outline"
              className="gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-5 text-base md:text-lg transform hover:-translate-y-1"
            >
              <Music2 className="w-5 h-5 md:w-6 md:h-6" /> Слухати пісні
            </LinkButton>
          </div>
        </div>

        <a
          href="#videos"
          aria-label="Перейти до кліпів"
          className="relative block pb-16 md:pb-28 rounded-[2.5rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400 focus-visible:ring-offset-4"
        >
          <img
            src={heroImage("cLuGPJhA53w")}
            alt="Лимончик Кислячок танцює на концерті фруктів"
            width={1280}
            height={720}
            {...{ fetchpriority: "high" }} // React 18 supports only the lowercase attribute.
            className="w-full aspect-video object-cover rounded-[2rem] md:rounded-[3rem] border-6 md:border-8 border-white shadow-2xl"
          />
          {/* Zoomed in on the character, so the cover's caption stays outside the circle. */}
          <span className="absolute bottom-0 left-2 w-32 h-32 md:w-52 md:h-52 overflow-hidden rounded-full border-6 md:border-8 border-white shadow-xl">
            <img
              src={heroImage("vnbLD2sBuPY")}
              alt="Весела Крапелька стрибає по калюжі"
              width={1280}
              height={720}
              className="absolute max-w-none w-[296%] h-[167%] left-[-115%] top-[-53%]"
            />
          </span>
          <span className="float-gentle absolute -top-6 right-4 md:-top-8 md:right-8 w-16 h-16 md:w-24 md:h-24 bg-yellow-400 rounded-3xl shadow-xl flex items-center justify-center">
            <Music2 className="w-8 h-8 md:w-12 md:h-12 text-white" />
          </span>
        </a>
      </div>
    </section>
  );
};
