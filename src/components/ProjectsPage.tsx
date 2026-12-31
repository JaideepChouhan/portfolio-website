import { ArrowUpRight, Flag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BLENDER_ROADMAP,
  CREATIVE_ROADMAP,
  type RoadmapStop,
} from '../data/portfolioData';
import {
  PopOutOverlay,
  snapshotElementRect,
  type RectSnapshot,
} from './PopOutOverlay';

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
  popPlacement = 'above',
  disableEntrance = false,
}: {
  stop: RoadmapStop;
  isBlender: boolean;
  popPlacement?: 'above' | 'below';
  disableEntrance?: boolean;
}) {
  const animClass = disableEntrance
    ? ''
    : popPlacement === 'below'
      ? 'animate-roadmap-pop-below'
      : 'animate-roadmap-pop';

  // Blender & Design branch: rendered image ONLY
  if (isBlender) {
    return (
      <div
        className={`glass-popup ${animClass} w-[280px] border-2 border-[var(--gilt)] p-2`}
        style={{ transformOrigin: popPlacement === 'below' ? 'center top' : 'center bottom' }}
      >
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
    <div
      className={`glass-popup ${animClass} w-[276px] border-2 border-[var(--gilt)] p-5 text-left`}
      style={{ transformOrigin: popPlacement === 'below' ? 'center top' : 'center bottom' }}
    >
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
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [mobileSelected, setMobileSelected] = useState<RoadmapStop | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileOriginEl, setMobileOriginEl] = useState<HTMLElement | null>(null);
  const [mobileOriginRect, setMobileOriginRect] = useState<RectSnapshot | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const openMobileStop = (stop: RoadmapStop, el: HTMLElement | null) => {
    setMobileOriginEl(el);
    setMobileOriginRect(snapshotElementRect(el));
    setMobileSelected(stop);
    setMobileOpen(true);
  };

  const requestCloseMobileStop = () => {
    setMobileOpen(false);
  };

  const finishCloseMobileStop = () => {
    setMobileSelected(null);
    setMobileOriginEl(null);
    setMobileOriginRect(null);
  };

  const isBlender = branch === 'blender';
  const stops = isBlender ? BLENDER_ROADMAP : CREATIVE_ROADMAP;
  const coords = isBlender ? BLENDER_POINTS : CREATIVE_POINTS;
  const svgPath = isBlender ? BLENDER_SVG_PATH : CREATIVE_SVG_PATH;

  const activeDesktopId = pinnedId ?? hoveredId;

  const positionedStops: PositionedStop[] = stops.map((stop, idx) => ({
    stop,
    ...coords[idx],
  }));

  const mobileLayout = getMobilePath(stops.length);
  const mobileHeight = stops.length * 128 + 38;

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleWaypointEnter = (id: string) => {
    cancelCloseTimer();
    setHoveredId(id);
  };

  const handleWaypointLeave = (id: string) => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredId((curr) => (curr === id ? null : curr));
      closeTimerRef.current = null;
    }, 260);
  };

  useEffect(() => {
    cancelCloseTimer();
    setHoveredId(null);
    setPinnedId(null);
    setMobileOpen(false);
    setMobileSelected(null);
  }, [branch]);

  useEffect(() => {
    return () => cancelCloseTimer();
  }, []);

  useEffect(() => {
    if (!pinnedId && !hoveredId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedId(null);
        setHoveredId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pinnedId, hoveredId]);

  return (
    <section className="mx-auto max-w-[1680px] px-4 pb-16 pt-8 animate-atelier-in sm:px-6 sm:pb-20 sm:pt-10 lg:px-8 xl:px-10 md:pt-12">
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
              Hover or click any flag along the road to reveal the{' '}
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
          className="glass-control flex w-full flex-col p-1 sm:inline-flex sm:w-auto sm:flex-row"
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
        onClick={() => setPinnedId(null)}
        className="glass-panel relative mt-8 hidden overflow-visible md:block"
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
        <div className="relative mx-auto h-[520px] w-full max-w-[1440px] select-none">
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
            const isOpen = activeDesktopId === stop.id;
            const isPinned = pinnedId === stop.id;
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
              popPlacement === 'above' ? 'bottom-[70px]' : 'top-[10px]';

            return (
              <div
                key={stop.id}
                className="absolute h-0 w-0"
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  zIndex: isOpen ? 40 : 10,
                }}
                onClick={(e) => e.stopPropagation()}
                onMouseEnter={() => handleWaypointEnter(stop.id)}
                onMouseLeave={() => handleWaypointLeave(stop.id)}
                onBlur={(e) => {
                  const nextFocused = e.relatedTarget as Node | null;
                  if (nextFocused && e.currentTarget.contains(nextFocused)) return;
                  if (pinnedId !== stop.id) {
                    setHoveredId((curr) => (curr === stop.id ? null : curr));
                  }
                }}
              >
                {/* Hit area & interactive flag anchored directly to exact waypoint */}
                <button
                  type="button"
                  onFocus={() => handleWaypointEnter(stop.id)}
                  onClick={() => {
                    cancelCloseTimer();
                    setPinnedId((curr) => (curr === stop.id ? null : stop.id));
                    setHoveredId(stop.id);
                  }}
                  aria-expanded={isOpen}
                  aria-pressed={isPinned}
                  aria-label={`${stop.name} — ${isBlender ? 'view render' : 'view project card'}`}
                  className="group absolute left-0 top-0 h-0 w-0 focus:outline-none"
                >
                  {/* Continuous invisible vertical hover bridge connecting banner, pole, and pin */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 ${
                      popPlacement === 'above'
                        ? '-top-[84px] h-[98px] w-[140px]'
                        : '-top-[78px] h-[108px] w-[150px]'
                    }`}
                  />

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
                        : 'border-white/80 bg-[rgba(255,253,249,0.52)] text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_18px_-10px_rgba(40,18,32,0.32)] backdrop-blur-xl group-hover:-translate-y-1 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]'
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

                {/* Hover / Focus / Click-Pinned Pop-up Card smoothly sprouting from & returning to exact flag */}
                <div
                  onMouseEnter={() => handleWaypointEnter(stop.id)}
                  onMouseLeave={() => handleWaypointLeave(stop.id)}
                  aria-hidden={!isOpen}
                  className={`absolute ${popVertical} ${alignClass} z-50 transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                    popPlacement === 'above'
                      ? 'origin-bottom pb-4'
                      : 'origin-top pt-4'
                  } ${
                    isOpen
                      ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                      : popPlacement === 'above'
                        ? 'pointer-events-none translate-y-4 scale-[0.72] opacity-0'
                        : 'pointer-events-none -translate-y-4 scale-[0.72] opacity-0'
                  }`}
                >
                  <RoadmapPopupCard
                    stop={stop}
                    isBlender={isBlender}
                    popPlacement={popPlacement}
                    disableEntrance
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE: Vertical Winding Wavy Dashed Roadmap */}
      <div
        key={`mobile-${branch}`}
        className="glass-panel relative mt-6 p-3 md:hidden"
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
                  onClick={(e) => openMobileStop(stop, e.currentTarget)}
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
                        : 'border-white/80 bg-[rgba(255,253,249,0.52)] text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_18px_-10px_rgba(40,18,32,0.3)] backdrop-blur-xl'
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

      {/* MOBILE Pop-up Card Modal — scroll locked, pops out from & returns to exact tapped flag */}
      {mobileSelected && (
        <PopOutOverlay
          isOpen={mobileOpen}
          onRequestClose={requestCloseMobileStop}
          onCloseComplete={finishCloseMobileStop}
          originEl={mobileOriginEl}
          originRect={mobileOriginRect}
          ariaLabel={mobileSelected.name}
          backdropClassName="bg-[rgba(20,13,18,0.54)] backdrop-blur-[5px] md:hidden"
          panelClassName="relative"
        >
          <button
            type="button"
            onClick={requestCloseMobileStop}
            aria-label="Close project card"
            className="glass-control absolute -right-2 -top-2 z-10 inline-flex h-8 w-8 items-center justify-center text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
          <RoadmapPopupCard
            stop={mobileSelected}
            isBlender={isBlender}
            disableEntrance
          />
        </PopOutOverlay>
      )}
    </section>
  );
}
