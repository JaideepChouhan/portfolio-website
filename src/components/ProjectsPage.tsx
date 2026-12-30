import { ArrowUpRight, Flag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  BLENDER_ROADMAP,
  CREATIVE_ROADMAP,
  type RoadmapStop,
} from '../data/portfolioData';

type ProjectBranch = 'creative' | 'blender';

interface PositionedStop {
  stop: RoadmapStop;
  xPct: number;
  yPct: number;
  align: 'left' | 'center' | 'right';
  popPlacement: 'above' | 'below';
}

const CREATIVE_POINTS: { xPct: number; yPct: number; align: 'left' | 'center' | 'right'; popPlacement: 'above' | 'below' }[] = [
  { xPct: 11, yPct: 68, align: 'left', popPlacement: 'above' },
  { xPct: 27, yPct: 30, align: 'center', popPlacement: 'below' },
  { xPct: 43, yPct: 68, align: 'center', popPlacement: 'above' },
  { xPct: 59, yPct: 28, align: 'center', popPlacement: 'below' },
  { xPct: 75, yPct: 68, align: 'center', popPlacement: 'above' },
  { xPct: 89, yPct: 32, align: 'right', popPlacement: 'below' },
];

const BLENDER_POINTS: { xPct: number; yPct: number; align: 'left' | 'center' | 'right'; popPlacement: 'above' | 'below' }[] = [
  { xPct: 16, yPct: 64, align: 'left', popPlacement: 'above' },
  { xPct: 39, yPct: 30, align: 'center', popPlacement: 'below' },
  { xPct: 62, yPct: 66, align: 'center', popPlacement: 'above' },
  { xPct: 84, yPct: 32, align: 'right', popPlacement: 'below' },
];

const CREATIVE_SVG_PATH =
  'M 32 340 C 62 340, 82 340, 110 340 C 185 340, 195 150, 270 150 C 350 150, 350 340, 430 340 C 510 340, 510 140, 590 140 C 670 140, 670 340, 750 340 C 820 340, 820 160, 890 160 C 930 160, 955 160, 972 160';

const BLENDER_SVG_PATH =
  'M 42 320 C 90 320, 120 320, 160 320 C 275 320, 275 150, 390 150 C 505 150, 505 330, 620 330 C 730 330, 730 160, 840 160 C 895 160, 930 160, 965 160';

function getMobilePath(count: number): { d: string; points: { x: number; y: number; side: 'left' | 'right' }[] } {
  const step = 128;
  const startY = 58;
  const points = Array.from({ length: count }, (_, idx) => ({
    x: idx % 2 === 0 ? 112 : 248,
    y: startY + idx * step,
    side: (idx % 2 === 0 ? 'right' : 'left') as 'left' | 'right',
  }));

  let d = `M ${points[0].x} 16 L ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const midY = (a.y + b.y) / 2;
    d += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y + 42}`;
  return { d, points };
}

function RoadmapPopupCard({
  stop,
  isBlender,
}: {
  stop: RoadmapStop;
  isBlender: boolean;
}) {
  // Blender & Design branch: rendered image ONLY
  if (isBlender) {
    return (
      <div className="animate-roadmap-pop w-[280px] border-2 border-[var(--gilt)] bg-[var(--paper)] p-2 shadow-[0_24px_50px_-18px_rgba(20,13,18,0.48)]">
        <div className="aspect-[4/3] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--band)]">
          <img
            src={stop.image}
            alt={stop.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-roadmap-pop w-[276px] border-2 border-[var(--gilt)] bg-[var(--paper)] p-5 text-left shadow-[0_24px_50px_-18px_rgba(20,13,18,0.48)]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.18em] text-[var(--gilt)]">
          {stop.discipline}
        </span>
        {stop.highlight && (
          <span className="royal-rule-label font-mono-archival text-[9px] font-medium uppercase tracking-[0.08em]">
            {stop.highlight}
          </span>
        )}
      </div>

      <h3 className="mt-2 font-display text-[16px] font-semibold leading-snug text-[var(--ink)]">
        {stop.name}
      </h3>

      <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-soft)]">
        {stop.summary}
      </p>

      {stop.githubUrl && (
        <a
          href={stop.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
        >
          View on GitHub
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}

export function ProjectsPage() {
  const [branch, setBranch] = useState<ProjectBranch>('creative');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileSelected, setMobileSelected] = useState<RoadmapStop | null>(null);

  const isBlender = branch === 'blender';
  const stops = isBlender ? BLENDER_ROADMAP : CREATIVE_ROADMAP;
  const coords = isBlender ? BLENDER_POINTS : CREATIVE_POINTS;
  const svgPath = isBlender ? BLENDER_SVG_PATH : CREATIVE_SVG_PATH;

  const positionedStops: PositionedStop[] = stops.map((stop, idx) => ({
    stop,
    ...coords[idx],
  }));

  const mobileLayout = getMobilePath(stops.length);
  const mobileHeight = stops.length * 128 + 38;

  useEffect(() => {
    setHoveredId(null);
    setMobileSelected(null);
  }, [branch]);

  useEffect(() => {
    if (!mobileSelected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileSelected]);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-8 animate-atelier-in sm:px-5 sm:pb-20 sm:pt-10 md:px-10 md:pt-12">
      {/* Header & Branch Tabs */}
      <div className="flex flex-col justify-between gap-5 border-b border-[var(--hairline)] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
            Room III · Project Journey Map
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-[var(--ink)] md:text-[40px]">
            Project <span className="text-[var(--accent)]">Roadmap</span>
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--ink-soft)]">
            <span className="md:hidden">
              Tap any flag along the road to open the{' '}
              <span className="royal-mark">
                {isBlender ? 'rendered image' : 'project card'}
              </span>
              .
            </span>
            <span className="hidden md:inline">
              Hover over any flag along the road to reveal the{' '}
              <span className="royal-mark">
                {isBlender ? 'rendered study image' : 'project card & GitHub link'}
              </span>
              .
            </span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Project roadmap branches"
          className="flex w-full flex-col border border-[var(--hairline)] bg-[var(--paper)] p-1 sm:inline-flex sm:w-auto sm:flex-row"
        >
          <button
            type="button"
            role="tab"
            aria-selected={branch === 'creative'}
            onClick={() => setBranch('creative')}
            className={`px-4 py-2.5 text-center text-xs font-semibold tracking-[0.06em] transition-colors sm:whitespace-nowrap sm:px-5 ${
              branch === 'creative'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            Most Creative Projects
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={branch === 'blender'}
            onClick={() => setBranch('blender')}
            className={`px-4 py-2.5 text-center text-xs font-semibold tracking-[0.06em] transition-colors sm:whitespace-nowrap sm:px-5 ${
              branch === 'blender'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            Blender &amp; Design Projects
          </button>
        </div>
      </div>

      {/* DESKTOP: Sweeping Horizontal Wavy Dashed Roadmap */}
      <div
        key={`desktop-${branch}`}
        className="relative mt-8 hidden overflow-visible border border-[var(--hairline)] bg-[var(--paper)] shadow-[0_24px_56px_-30px_rgba(20,13,18,0.34)] md:block"
      >
        {/* Inner antique map hairline frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border border-[var(--gilt)]/35"
        />

        {/* Delicate corner atlas labels */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-5 font-ornament text-base text-[var(--gilt)]"
        >
          Journey Start
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 right-6 font-ornament text-base text-[var(--gilt)]"
        >
          Atelier Horizon
        </span>

        {/* Aspect canvas hosting the wavy dashed road and interactive flags */}
        <div className="relative mx-auto h-[500px] w-full max-w-[1080px] select-none">
          <svg
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Soft wide road shadow track */}
            <path
              d={svgPath}
              fill="none"
              stroke="var(--band)"
              strokeWidth="28"
              strokeLinecap="round"
            />
            {/* Subtle curb edge */}
            <path
              d={svgPath}
              fill="none"
              stroke="var(--hairline)"
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.6"
            />
            {/* Primary wavy dashed center road line */}
            <path
              d={svgPath}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3.5"
              strokeDasharray="13 11"
              strokeLinecap="round"
            />
          </svg>

          {/* Interactive Royal Flags anchored with pin dots dead-center on the wavy curve */}
          {positionedStops.map(({ stop, xPct, yPct, align, popPlacement }) => {
            const isOpen = hoveredId === stop.id;
            const alignClass =
              align === 'left'
                ? '-left-4'
                : align === 'right'
                  ? '-right-4'
                  : 'left-1/2 -translate-x-1/2';
            const bannerAlignClass =
              align === 'left'
                ? 'left-1/2 -translate-x-1/3'
                : align === 'right'
                  ? 'left-1/2 -translate-x-2/3'
                  : 'left-1/2 -translate-x-1/2';
            const popVertical =
              popPlacement === 'above' ? 'bottom-[74px]' : 'top-[22px]';

            return (
              <div
                key={stop.id}
                className="absolute h-0 w-0"
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  zIndex: isOpen ? 40 : 10,
                }}
                onMouseEnter={() => setHoveredId(stop.id)}
                onMouseLeave={() => setHoveredId((curr) => (curr === stop.id ? null : curr))}
              >
                {/* Hit area & interactive flag anchored directly to exact waypoint */}
                <button
                  type="button"
                  onFocus={() => setHoveredId(stop.id)}
                  onBlur={() => setHoveredId((curr) => (curr === stop.id ? null : curr))}
                  onClick={() => setHoveredId((curr) => (curr === stop.id ? null : stop.id))}
                  aria-expanded={isOpen}
                  aria-label={`${stop.name} — ${isBlender ? 'view render' : 'view project card'}`}
                  className="group relative h-0 w-0 focus:outline-none"
                >
                  {/* Brass flagpole rising straight up from the exact road pin */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1.5 left-1/2 h-9 w-[2px] -translate-x-1/2 bg-[var(--gilt)]"
                  />

                  {/* Crisp single-line pennant banner */}
                  <span
                    className={`absolute bottom-[40px] flex w-max items-center gap-1.5 whitespace-nowrap border px-3 py-1.5 shadow-sm transition-all duration-200 ${bannerAlignClass} ${
                      isOpen
                        ? '-translate-y-1 border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-md'
                        : 'border-[var(--gilt)] bg-[var(--paper)] text-[var(--ink)] group-hover:-translate-y-1 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]'
                    }`}
                  >
                    <Flag
                      className={`h-3 w-3 shrink-0 transition-colors ${
                        isOpen
                          ? 'text-[var(--gilt-bright)]'
                          : 'text-[var(--gilt)] group-hover:text-[var(--gilt-bright)]'
                      }`}
                    />
                    <span className="font-display text-[11px] font-semibold tracking-[0.04em]">
                      {stop.name}
                    </span>
                  </span>

                  {/* Gilded road marker pin centered dead-on (xPct%, yPct%) */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-sm transition-transform duration-200 ${
                      isOpen
                        ? 'scale-125 border-[var(--gilt-bright)] bg-[var(--accent)]'
                        : 'border-[var(--paper)] bg-[var(--accent)] group-hover:scale-115'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--gilt-bright)]" />
                  </span>
                </button>

                {/* Hover / Focus Pop-up Card with seamless hover bridge */}
                {isOpen && (
                  <div
                    className={`absolute ${popVertical} ${alignClass} z-50 ${
                      popPlacement === 'above' ? 'pb-4' : 'pt-4'
                    }`}
                  >
                    <RoadmapPopupCard stop={stop} isBlender={isBlender} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE: Vertical Winding Wavy Dashed Roadmap */}
      <div
        key={`mobile-${branch}`}
        className="relative mt-6 border border-[var(--hairline)] bg-[var(--paper)] p-3 shadow-[0_18px_36px_-22px_rgba(20,13,18,0.32)] md:hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 border border-[var(--gilt)]/30"
        />

        <div
          className="relative mx-auto w-full max-w-[360px]"
          style={{ height: `${mobileHeight}px` }}
        >
          <svg
            viewBox={`0 0 360 ${mobileHeight}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d={mobileLayout.d}
              fill="none"
              stroke="var(--band)"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d={mobileLayout.d}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeDasharray="10 9"
              strokeLinecap="round"
            />
          </svg>

          {stops.map((stop, idx) => {
            const pt = mobileLayout.points[idx];
            const isSelected = mobileSelected?.id === stop.id;
            const labelOnRight = pt.side === 'right';
            return (
              <div
                key={stop.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(pt.x / 360) * 100}%`,
                  top: `${pt.y}px`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setMobileSelected(stop)}
                  className="relative flex items-center focus:outline-none"
                  aria-label={`Open ${stop.name}`}
                >
                  {/* Waypoint dot centered precisely on the wavy dashed line */}
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 shadow-sm ${
                      isSelected
                        ? 'border-[var(--gilt-bright)] bg-[var(--accent)] scale-115'
                        : 'border-[var(--paper)] bg-[var(--accent)]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--gilt-bright)]" />
                  </span>

                  {/* Side Flag Banner */}
                  <span
                    className={`absolute flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 shadow-sm transition-colors ${
                      labelOnRight ? 'left-7' : 'right-7'
                    } ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--gilt)] bg-[var(--paper)] text-[var(--ink)]'
                    }`}
                  >
                    <Flag
                      className={`h-3 w-3 shrink-0 ${
                        isSelected ? 'text-[var(--gilt-bright)]' : 'text-[var(--gilt)]'
                      }`}
                    />
                    <span className="font-display text-[11px] font-semibold tracking-[0.03em]">
                      {stop.name}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE Pop-up Card Modal */}
      {mobileSelected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={mobileSelected.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 p-4 backdrop-blur-[2px] md:hidden"
          onClick={() => setMobileSelected(null)}
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMobileSelected(null)}
              aria-label="Close project card"
              className="absolute -right-2 -top-2 z-10 inline-flex h-8 w-8 items-center justify-center border border-[var(--gilt)] bg-[var(--paper)] text-[var(--ink)] shadow-md"
            >
              <X className="h-4 w-4" />
            </button>
            <RoadmapPopupCard stop={mobileSelected} isBlender={isBlender} />
          </div>
        </div>
      )}
    </section>
  );
}
