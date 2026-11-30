import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronsLeftRight } from 'lucide-react';

/*
 * "SketchUp model → final render" showcase: one compact slider of small before/after wipe cards.
 * Images live in /public/before-after as {id}-sketch.webp and {id}-render.webp (same size, same camera).
 */

export const SKETCH_PAIRS = [
  { id: 'kitchen-3', title: 'Island Kitchen', tool: 'SketchUp + Enscape' },
  { id: 'living', title: 'Living Room', tool: 'SketchUp + V-Ray' },
  { id: 'villa', title: 'Modern Villa', tool: 'SketchUp + Lumion' },
  { id: 'bedroom', title: 'Master Bedroom', tool: 'SketchUp + D5' },
  { id: 'bathroom', title: 'Luxury Bathroom', tool: 'SketchUp + V-Ray' },
  { id: 'dining', title: 'Dining Room', tool: 'SketchUp + D5' },
  { id: 'mandir-foyer', title: 'Mandir Foyer', tool: 'SketchUp + V-Ray' },
  { id: 'office', title: 'Home Office', tool: 'SketchUp + Enscape' },
  { id: 'kitchen-1', title: 'Kitchen Corner', tool: 'SketchUp + D5' },
  { id: 'cafe', title: 'Café Interior', tool: 'SketchUp + Lumion' },
  { id: 'kids-room', title: 'Kids Room', tool: 'SketchUp + D5' },
  { id: 'kitchen-2', title: 'Classic Kitchen', tool: 'SketchUp + D5' },
  { id: 'balcony', title: 'City Balcony', tool: 'SketchUp + Lumion' },
];

const src = (id: string, kind: 'sketch' | 'render') => `/before-after/${id}-${kind}.webp`;

type Pair = (typeof SKETCH_PAIRS)[number];

/* Small drag-to-compare card. Inactive cards rest at a 50/50 split; the active one wipes sketch -> render,
 * then calls onDone so the slider moves on. Dragging pauses autoplay; it resumes 3 s after letting go. */
const WipeCard: React.FC<Pair & { active: boolean; running: boolean; onDone: () => void; onGrab: () => void; onRelease: () => void }> = ({
  id, title, tool, active, running, onDone, onGrab, onRelease,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useMotionValue(50);
  const clip = useTransform(pos, (p) => `inset(0 0 0 ${p}%)`);
  const left = useTransform(pos, (p) => `${p}%`);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!active) {
      const c = animate(pos, 50, { duration: 0.4 });
      return () => c.stop();
    }
    if (!running) return;
    let cancelled = false;
    let controls: ReturnType<typeof animate> | undefined;
    const wait = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));
    (async () => {
      if (pos.get() < 5 || pos.get() === 50) {
        controls = animate(pos, 100, { duration: 0.35 }); // show the SketchUp model first
        await controls;
        if (cancelled) return;
        await wait(400);
      }
      if (cancelled) return;
      controls = animate(pos, 0, { duration: 1.1 * (pos.get() / 100) + 0.2, ease: [0.65, 0, 0.35, 1] });
      await controls;
      if (cancelled) return;
      await wait(900); // hold on the render
      if (!cancelled) doneRef.current();
    })();
    return () => { cancelled = true; controls?.stop(); };
  }, [active, running, pos]);

  const moveTo = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    pos.set(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      className={`w-[72%] shrink-0 snap-center rounded-xl border bg-zinc-900 p-1.5 transition-colors sm:w-[300px] ${
        active ? 'border-amber-400' : 'border-zinc-800'
      }`}
    >
      <div
        ref={ref}
        className="relative aspect-[4/3] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-lg bg-zinc-800"
        onPointerDown={(e) => {
          onGrab();
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          moveTo(e.clientX);
        }}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
        onPointerMove={(e) => e.buttons && moveTo(e.clientX)}
        role="slider"
        aria-label={`${title}: SketchUp model compared with final render`}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            onGrab();
            onRelease();
            pos.set(Math.min(100, Math.max(0, pos.get() + (e.key === 'ArrowLeft' ? -5 : 5))));
          }
        }}
      >
        <img src={src(id, 'sketch')} alt={`${title} SketchUp model`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <motion.img
          src={src(id, 'render')}
          alt={`${title} final render`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: clip }}
          draggable={false}
        />
        <span className="pointer-events-none absolute left-1.5 top-1.5 rounded-full bg-white/90 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-wide text-zinc-900">
          Model
        </span>
        <span className="pointer-events-none absolute right-1.5 top-1.5 rounded-full bg-zinc-950/85 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-wide text-amber-300">
          Render
        </span>
        <motion.div className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ left }}>
          <div className="absolute left-1/2 top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-zinc-950/70 text-white backdrop-blur">
            <ChevronsLeftRight className="size-3.5" />
          </div>
        </motion.div>
      </div>
      <div className="flex items-center justify-between px-1 pb-0.5 pt-1.5 font-mono text-[10px]">
        <span className="font-semibold text-zinc-100">{title}</span>
        <span className="text-zinc-500">{tool}</span>
      </div>
    </div>
  );
};

export const SketchToRenderShowcase: React.FC = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const inView = useInView(strip, { amount: 0.5 });
  const resumeTimer = useRef<number>();
  const n = SKETCH_PAIRS.length;
  const go = (i: number) => setActive(((i % n) + n) % n);

  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);
  const grab = (i: number) => {
    window.clearTimeout(resumeTimer.current);
    setPaused(true);
    setActive(i);
  };
  const releaseLater = () => {
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 3000);
  };

  // keep the active card centred inside the strip (scrolls the strip only, never the page)
  useEffect(() => {
    const el = strip.current, card = el?.children[active] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <div className="w-full">
      <div className="mb-4 px-3 text-center sm:px-4">
        <span className="mb-2 inline-block rounded-full border border-zinc-700 bg-zinc-800 px-3 py-0.5 font-mono text-[10px] font-medium text-zinc-300 sm:text-xs">
          Student Work · SketchUp → Render
        </span>
        <h2 className="font-heading text-2xl font-bold leading-tight text-white sm:text-3xl">
          Our Students <span className="text-amber-400">Create</span>
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-400">Drag any image to compare.</p>
      </div>

      <div className="relative">
        <div ref={strip} className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden">
          {SKETCH_PAIRS.map((p, i) => (
            <WipeCard
              key={p.id}
              {...p}
              active={i === active}
              running={inView && !paused}
              onDone={() => go(active + 1)}
              onGrab={() => grab(i)}
              onRelease={releaseLater}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Previous"
          onClick={() => { grab(active - 1 < 0 ? n - 1 : active - 1); releaseLater(); }}
          className="absolute left-2 top-[42%] flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-zinc-950/80 text-white shadow-lg ring-1 ring-zinc-700 hover:bg-zinc-800"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Next"
          onClick={() => { grab((active + 1) % n); releaseLater(); }}
          className="absolute right-2 top-[42%] flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-zinc-950/80 text-white shadow-lg ring-1 ring-zinc-700 hover:bg-zinc-800"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="mt-2 flex justify-center gap-1">
        {SKETCH_PAIRS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={`Show ${p.title}`}
            onClick={() => { grab(i); releaseLater(); }}
            className={`h-1.5 cursor-pointer rounded-full transition-all ${i === active ? 'w-4 bg-amber-400' : 'w-1.5 bg-zinc-700'}`}
          />
        ))}
      </div>
    </div>
  );
};
