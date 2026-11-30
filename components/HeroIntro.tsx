import React from 'react';
import { HeroReelPlayer } from './HeroReelPlayer';

/*
 * Top of the hero (badge, headline, pills, sales video). It is rendered twice:
 *  - at build time into index.html (scripts/prerender.mjs), so phones paint it before any JavaScript runs;
 *  - by React as usual. When the build-time copy was shown, React's copy skips the entrance animation,
 *    because the visitor already saw it play on the pre-rendered copy.
 */

declare global {
  interface Window { __PRERENDERED__?: boolean }
}

const anim = (n: number, staticPreview: boolean) =>
  staticPreview || typeof window === 'undefined' || !window.__PRERENDERED__ ? ` phone-landing-${n}` : '';

export const HERO_VIDEO = {
  src: 'https://vz-c6cf987c-954.b-cdn.net/77788e98-1851-4c96-bfb2-a1c74a031c7d/play_480p.mp4',
  srcHd: 'https://vz-c6cf987c-954.b-cdn.net/77788e98-1851-4c96-bfb2-a1c74a031c7d/play_720p.mp4',
  poster: '/videos/hero-sales-poster.webp',
  bunnyEmbed: 'https://iframe.mediadelivery.net/embed/598061/77788e98-1851-4c96-bfb2-a1c74a031c7d',
};

export const HeroIntro: React.FC<{ staticPreview?: boolean }> = ({ staticPreview = false }) => (
  <>
    {/* Outcome Headline with Highlighter & Phone Landing Animation */}
    <div className={`mb-2.5${anim(1, staticPreview)}`}>
      <div className="flex items-center justify-center mb-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-amber-500/10 border border-amber-500/25 text-amber-900 rounded-full text-xs font-mono font-semibold">
          ⏱️ In the next 15 days
        </span>
      </div>
      <h1 className="font-heading font-bold text-zinc-950 tracking-tight leading-[1.18] max-w-2xl mx-auto">
        <span className="block text-2xl sm:text-4xl md:text-5xl">
          Learn 3D Interior & Exterior Design in 15 Days
        </span>
      </h1>
    </div>

    {/* Stylish Highlight on Phone: Recorded Course + Live Doubt Classes */}
    <div className={`flex items-center justify-center my-3${anim(2, staticPreview)}`}>
      <div className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-1.5 bg-zinc-950 text-white rounded-full shadow-md border border-zinc-800 text-xs sm:text-sm">
        <span className="font-heading font-semibold text-zinc-200">
          🎬 Recorded Course
        </span>
        <span className="text-zinc-500 font-mono font-bold">+</span>
        <span className="inline-flex items-center gap-1.5 font-heading font-bold text-emerald-400">
          <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
          Live Class for Doubt Sessions
        </span>
      </div>
    </div>

    {/* Beginner Friendly Callout */}
    <div className={`font-hand text-base sm:text-lg text-emerald-700 font-bold -rotate-1 mb-3${anim(3, staticPreview)}`}>
      ✨ Zero 3D experience needed • 100% beginner friendly!
    </div>

    {/* Homes / offices / villas */}
    <div className="text-center mb-5">
      <span className="inline-block text-xs sm:text-sm text-zinc-700 font-normal bg-zinc-100/90 border border-zinc-200 px-3.5 py-1.5 rounded-2xl sm:rounded-full shadow-2xs">
        <span className="inline-flex items-center gap-2">
          <span className="flex -space-x-2 shrink-0">
            {[['living', 'Home'], ['office', 'Office'], ['villa', 'Villa']].map(([id, label]) => (
              <img key={id} src={`/before-after/thumbs/${id}.webp`} alt={label} title={label} width={28} height={28} className="size-6 sm:size-7 rounded-full object-cover ring-2 ring-white" />
            ))}
          </span>
          <span>Learn to Design Homes, Offices and Villas</span>
        </span>
      </span>
    </div>

    {/* 9:16 Sales Video: Bunny Stream MP4 in a native player (iframe embed only as fallback) */}
    <div className={anim(4, staticPreview).trim()}>
      <HeroReelPlayer aspect="portrait" staticPreview={staticPreview} {...HERO_VIDEO} />
    </div>
  </>
);

/* Same outer wrappers as LandingPage, so the build-time copy sits pixel-for-pixel where React's will. */
export const HeroPrerenderShell: React.FC = () => (
  <div className="relative min-h-screen bg-white text-zinc-950 font-sans selection:bg-zinc-200 selection:text-zinc-900 overflow-x-clip">
    <div className="w-full relative z-10">
      <div className="mx-auto px-4 md:max-w-4xl">
        <main>
          <section className="screen-line-before screen-line-after border-x border-grid pt-5 sm:pt-8 pb-8 bg-white text-center">
            <div className="px-2 sm:px-4">
              <HeroIntro staticPreview />
            </div>
          </section>
        </main>
      </div>
    </div>
  </div>
);
