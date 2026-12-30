import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ASSETS,
  CERTIFICATE_PLATES,
  type CertificatePlate,
} from '../data/portfolioData';

type MobileLeaf =
  | { id: string; shortLabel: string; kind: 'cover' }
  | { id: string; shortLabel: string; kind: 'plate'; plate: CertificatePlate }
  | { id: string; shortLabel: string; kind: 'index' };

const MOBILE_LEAVES: MobileLeaf[] = [
  { id: 'cover', shortLabel: 'Cover', kind: 'cover' },
  { id: 'p1', shortLabel: 'I', kind: 'plate', plate: CERTIFICATE_PLATES[1] },
  { id: 'p2', shortLabel: 'II', kind: 'plate', plate: CERTIFICATE_PLATES[2] },
  { id: 'p3', shortLabel: 'III', kind: 'plate', plate: CERTIFICATE_PLATES[3] },
  { id: 'p4', shortLabel: 'IV', kind: 'plate', plate: CERTIFICATE_PLATES[4] },
  { id: 'p5', shortLabel: 'V', kind: 'plate', plate: CERTIFICATE_PLATES[5] },
  { id: 'p6', shortLabel: 'VI', kind: 'plate', plate: CERTIFICATE_PLATES[6] },
  { id: 'index', shortLabel: 'Index', kind: 'index' },
];

interface MobileCertificateBookProps {
  onInspect: (plate: CertificatePlate) => void;
}

export function MobileCertificateBook({ onInspect }: MobileCertificateBookProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const leafRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const turnCount = MOBILE_LEAVES.length - 1;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let lastIndex = -1;

    const applyFrame = (progress: number) => {
      const scaled = Math.min(turnCount, Math.max(0, progress * turnCount));

      MOBILE_LEAVES.slice(0, turnCount).forEach((_, i) => {
        const leafEl = leafRefs.current[i];
        const shadowEl = shadowRefs.current[i];
        const local = Math.min(1, Math.max(0, scaled - i));
        const angle = reducedMotion
          ? local >= 0.5
            ? -180
            : 0
          : -local * 180;

        if (leafEl) {
          leafEl.style.transform = `rotateY(${angle}deg)`;
          leafEl.style.visibility = angle <= -95 ? 'hidden' : 'visible';
          leafEl.style.pointerEvents =
            local > 0.05 && local < 0.95 ? 'none' : angle <= -95 ? 'none' : 'auto';
          leafEl.style.zIndex = String(MOBILE_LEAVES.length - i);
        }
        if (shadowEl) {
          const intensity = reducedMotion ? 0 : Math.sin(local * Math.PI) * 0.45;
          shadowEl.style.opacity = String(intensity);
        }
      });

      const idx = Math.min(turnCount, Math.max(0, Math.round(scaled)));
      if (idx !== lastIndex) {
        lastIndex = idx;
        setActiveIndex(idx);
      }
    };

    const stopRaf = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const tick = () => {
      const target = targetRef.current;
      const current = currentRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.0005) {
        currentRef.current = reducedMotion ? target : current + diff * 0.34;
        applyFrame(currentRef.current);
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        applyFrame(target);
        rafRef.current = null;
      }
    };

    const onScrollOrResize = () => {
      const el = stageRef.current;
      if (!el || el.offsetParent === null) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.min(scrollable, Math.max(0, -rect.top));
      targetRef.current = passed / scrollable;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    onScrollOrResize();
    applyFrame(targetRef.current);

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      stopRaf();
    };
  }, [turnCount, reducedMotion]);

  const jumpToLeaf = useCallback(
    (index: number) => {
      const clamped = Math.min(turnCount, Math.max(0, index));
      const el = stageRef.current;
      if (!el) return;
      const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
      const top =
        el.getBoundingClientRect().top +
        window.scrollY +
        (clamped / turnCount) * scrollable;
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [turnCount, reducedMotion]
  );

  const currentLeaf = MOBILE_LEAVES[activeIndex];
  const caption =
    currentLeaf.kind === 'cover'
      ? 'Closed Folio'
      : currentLeaf.kind === 'index'
        ? 'Index of Plates'
        : currentLeaf.plate.plateNumber;

  return (
    <div
      ref={stageRef}
      className="relative"
      style={{
        height: `${(turnCount + 1) * 56}vh`,
        minHeight: `${(turnCount + 1) * 390}px`,
      }}
    >
      <div className="sticky top-14 flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-start px-3.5 pb-16 pt-4">
        {/* Quiet Leaf Counter */}
        <div className="mb-3 flex w-full max-w-[360px] items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2.5">
            <span className="font-display text-lg font-semibold text-[var(--ink)] tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(MOBILE_LEAVES.length).padStart(2, '0')}
            </span>
            <span className="truncate font-editorial text-[15px] font-medium text-[var(--accent)]">
              {caption}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => jumpToLeaf(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="inline-flex h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Previous certificate page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => jumpToLeaf(activeIndex + 1)}
              disabled={activeIndex === turnCount}
              className="inline-flex h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Next certificate page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Enlarged Full-Width Single-Page Leather Folio Frame */}
        <div className="relative w-full max-w-[360px] border border-[var(--hairline)] bg-[var(--desk)] p-2.5 shadow-[0_24px_50px_-24px_rgba(20,13,18,0.46)]">
          <div className="book-stage relative mx-auto aspect-[3/4] max-h-[60svh] w-full">
            {/* Hardcover Leather Outer Backing */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[5px] rounded-[2px] border border-[var(--gilt-bright)]/60 shadow-[0_16px_32px_-14px_rgba(20,13,18,0.55)]"
              style={{ backgroundColor: 'var(--leather)' }}
            />

            {/* Silk Bookmark Ribbon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 left-6 z-0 h-5 w-3 shadow-md"
              style={{
                backgroundColor: 'var(--accent)',
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%)',
              }}
            />

            {/* Bottom Base Page: Index of Plates (no years) */}
            <div className="absolute inset-0 overflow-hidden border-l-[3px] border-r-[2px] border-l-[var(--leather-deep)] border-r-[var(--gilt-bright)]/65 bg-[var(--paper)] p-3 book-gutter-right shadow-[2px_0_0_0_#efe5d0,4px_1px_0_0_#8c5e1c]">
              <div className="flex h-full flex-col justify-between border border-[var(--hairline)] p-4">
                <div className="border-b border-[var(--hairline)] pb-2">
                  <span className="font-mono-archival text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--gilt)]">
                    Index of Plates
                  </span>
                </div>

                <ul className="my-auto space-y-2.5 py-2">
                  {CERTIFICATE_PLATES.slice(1).map((p) => (
                    <li
                      key={p.id}
                      className="border-b border-dashed border-[var(--hairline)]/80 pb-2"
                    >
                      <button
                        type="button"
                        onClick={() => onInspect(p)}
                        className="w-full truncate text-left font-editorial text-[14.5px] font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        <span className="mr-2 font-mono-archival text-[10px] font-medium text-[var(--gilt)]">
                          {p.plateNumber.replace('Plate ', '')}
                        </span>
                        {p.title}
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-end border-t border-[var(--hairline)] pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToLeaf(0)}
                    className="border-b-2 border-[var(--accent)] pb-0.5 font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]"
                  >
                    Return to Cover
                  </button>
                </div>
              </div>
            </div>

            {/* 7 Turning Single-Page Leaves (Cover + Plates I–VI) */}
            {MOBILE_LEAVES.slice(0, turnCount).map((leaf, i) => (
              <div
                key={leaf.id}
                ref={(el) => {
                  leafRefs.current[i] = el;
                }}
                className="book-sheet absolute inset-0 cursor-pointer"
                style={{
                  transform: 'rotateY(0deg)',
                  zIndex: MOBILE_LEAVES.length - i,
                }}
                onClick={() => jumpToLeaf(i + 1)}
                title="Turn page"
              >
                <div className="book-face absolute inset-0 overflow-hidden border-l-[3px] border-r-[2px] border-l-[var(--leather-deep)] border-r-[var(--gilt-bright)]/70 bg-[var(--paper)]">
                  {leaf.kind === 'cover' ? (
                    <div
                      className="relative h-full w-full overflow-hidden border-[3px] border-[var(--gilt-bright)]/70"
                      style={{ backgroundColor: 'var(--leather)' }}
                    >
                      <img
                        src={ASSETS.leatherFolioCover}
                        alt="Bound leather certificate album cover"
                        referrerPolicy="no-referrer"
                        className="h-full w-full scale-[1.58] object-cover object-center opacity-75 mix-blend-luminosity"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(160deg, rgba(0,0,0,0.18) 0%, var(--leather) 100%)',
                          opacity: 0.92,
                        }}
                      />
                      <div className="absolute inset-0 p-4">
                        <div className="flex h-full w-full flex-col items-center justify-center border border-[var(--gilt-bright)]/70 p-2.5 text-center">
                          <div className="flex h-full w-full flex-col items-center justify-center border border-[var(--gilt-bright)]/35 px-4">
                            <p className="font-ornament text-lg text-[#EED59F]">
                              Bound Monograph
                            </p>
                            <h2 className="mt-4 font-display text-[28px] font-semibold leading-tight tracking-[0.04em] text-[#FFF6E5]">
                              Certificates
                              <span className="mt-1 block text-[#E5C682]">
                                &amp; Honors
                              </span>
                            </h2>
                            <div className="my-4 h-px w-12 bg-[var(--gilt-bright)]/85" />
                            <p className="font-editorial text-lg font-medium text-[#F7E8CC]">
                              Jaideep Chouhan
                            </p>
                            {/* Single scroll instruction on cover only */}
                            <p className="mt-7 border border-[var(--gilt-bright)]/55 px-3.5 py-1.5 font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#F3DCB0]">
                              Scroll to turn pages
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : leaf.kind === 'plate' ? (
                    <div className="flex h-full w-full flex-col justify-between bg-[var(--paper)] p-3.5 book-gutter-right">
                      <div className="flex h-full flex-col justify-between border border-[var(--hairline)] p-4">
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
                          <span className="font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.2em] text-[var(--gilt)]">
                            {leaf.plate.plateNumber}
                          </span>
                          <span className="font-mono-archival truncate text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                            {leaf.plate.category}
                          </span>
                        </div>

                        <div className="my-auto py-3 text-center">
                          <h3 className="font-display text-[20px] font-semibold leading-snug text-[var(--ink)]">
                            {leaf.plate.title}
                          </h3>
                          <p className="mt-2 font-editorial text-[15px] font-semibold text-[var(--gilt)]">
                            {leaf.plate.issuer}
                          </p>
                          <div className="ornament-rule mx-auto my-3.5 max-w-[120px] text-[10px] text-[var(--gilt)]">
                            ✦
                          </div>
                          <p className="line-clamp-5 text-[12.5px] leading-relaxed text-[var(--ink-soft)]">
                            {leaf.plate.detail}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5">
                          <span className="line-clamp-1 text-[10px] text-[var(--muted)]">
                            {leaf.plate.credentialNote}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onInspect(leaf.plate);
                            }}
                            className="inline-flex shrink-0 items-center gap-1 font-mono-archival text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]"
                          >
                            <Maximize2 className="h-3 w-3" />
                            Sheet
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div
                    ref={(el) => {
                      shadowRefs.current[i] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/50 via-black/15 to-transparent"
                    style={{ opacity: 0 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Page Selector Rail (no extra instruction clutter) */}
        <div className="mt-6 flex w-full max-w-[360px] flex-wrap items-center justify-center gap-1">
          {MOBILE_LEAVES.map((leaf, idx) => (
            <button
              key={leaf.id}
              type="button"
              onClick={() => jumpToLeaf(idx)}
              className={`font-mono-archival px-2 py-1 text-[10px] font-medium uppercase tracking-[0.08em] transition-colors ${
                activeIndex === idx
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              {leaf.shortLabel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
