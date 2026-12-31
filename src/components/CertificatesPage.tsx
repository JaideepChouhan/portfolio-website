import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ASSETS,
  CERTIFICATE_PLATES,
  type CertificatePlate,
} from '../data/portfolioData';
import { computeBookSpreadState } from '../utils/portfolioLogic';
import { MobileCertificateBook } from './MobileCertificateBook';
import {
  PopOutOverlay,
  snapshotElementRect,
  type RectSnapshot,
} from './PopOutOverlay';

// Build 4 physical double-sided sheets (front = right page, back = left page after turning right-to-left)
// Spread 0: Closed leather cover (right)
// Spread 1: Plate I (left) | Plate II (right)
// Spread 2: Plate III (left) | Plate IV (right)
// Spread 3: Plate V (left) | Plate VI (right)
// Spread 4: Index of Plates (left) | Colophon Endpaper (right)
interface PhysicalSheet {
  id: string;
  label: string;
  front: { kind: 'cover' } | { kind: 'plate'; plate: CertificatePlate };
  back: { kind: 'plate'; plate: CertificatePlate } | { kind: 'ledger' };
}

const SHEETS: PhysicalSheet[] = [
  {
    id: 'sheet-0',
    label: 'Cover → Spread I',
    front: { kind: 'cover' },
    back: { kind: 'plate', plate: CERTIFICATE_PLATES[1] }, // Plate I
  },
  {
    id: 'sheet-1',
    label: 'Plates I–II → III–IV',
    front: { kind: 'plate', plate: CERTIFICATE_PLATES[2] }, // Plate II
    back: { kind: 'plate', plate: CERTIFICATE_PLATES[3] }, // Plate III
  },
  {
    id: 'sheet-2',
    label: 'Plates III–IV → V–VI',
    front: { kind: 'plate', plate: CERTIFICATE_PLATES[4] }, // Plate IV
    back: { kind: 'plate', plate: CERTIFICATE_PLATES[5] }, // Plate V
  },
  {
    id: 'sheet-3',
    label: 'Plates V–VI → Index',
    front: { kind: 'plate', plate: CERTIFICATE_PLATES[6] }, // Plate VI
    back: { kind: 'ledger' },
  },
];

const SPREAD_LABELS = [
  'Closed Folio',
  'Plates I & II',
  'Plates III & IV',
  'Plates V & VI',
  'Archive Colophon',
];

function CertificateFace({
  plate,
  side,
  onInspect,
}: {
  plate: CertificatePlate;
  side: 'left' | 'right';
  onInspect: (p: CertificatePlate, sourceEl: HTMLElement | null) => void;
}) {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between bg-[var(--paper)] p-4 sm:p-5 lg:p-7 ${
        side === 'right' ? 'book-gutter-right' : 'book-gutter-left'
      }`}
    >
      {/* Inner gilded frame */}
      <div className="flex h-full flex-col justify-between border border-[var(--hairline)] p-4 sm:p-6">
        {/* Top Plate Header (no year) */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2.5">
          <span className="font-mono-archival text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)] sm:text-[10.5px]">
            {plate.plateNumber}
          </span>
          <span className="font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.16em] text-[var(--accent)] sm:text-[10px]">
            {plate.category}
          </span>
        </div>

        <div className="my-auto py-3 text-center">
          <h3 className="font-display text-lg font-semibold leading-snug text-[var(--ink)] sm:text-xl lg:text-[24px]">
            {plate.title}
          </h3>
          <p className="mt-2 font-editorial text-[15px] font-semibold text-[var(--gilt)] sm:text-[17px]">
            {plate.issuer}
          </p>
          <div className="ornament-rule mx-auto my-3.5 max-w-[130px] text-[10px] text-[var(--gilt)]">
            ✦
          </div>
          <p className="mx-auto max-w-[38ch] text-[12.5px] leading-[1.7] text-[var(--ink-soft)] sm:text-[13.5px]">
            {plate.detail}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-2.5">
          <span className="line-clamp-1 text-[10.5px] text-[var(--muted)] sm:text-[11px]">
            {plate.credentialNote}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const faceEl = e.currentTarget.closest('.book-face') as HTMLElement | null;
              onInspect(plate, faceEl ?? e.currentTarget);
            }}
            className="inline-flex shrink-0 items-center gap-1 font-mono-archival text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)] hover:underline sm:text-[10.5px]"
          >
            <Maximize2 className="h-3 w-3" />
            Sheet
          </button>
        </div>
      </div>
    </div>
  );
}

export function CertificatesPage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sheenRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [activeSpread, setActiveSpread] = useState(0);
  const [zoomPlate, setZoomPlate] = useState<CertificatePlate | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomOriginEl, setZoomOriginEl] = useState<HTMLElement | null>(null);
  const [zoomOriginRect, setZoomOriginRect] = useState<RectSnapshot | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const openZoomPlate = useCallback((plate: CertificatePlate, sourceEl: HTMLElement | null) => {
    setZoomOriginEl(sourceEl);
    setZoomOriginRect(snapshotElementRect(sourceEl));
    setZoomPlate(plate);
    setZoomOpen(true);
  }, []);

  const requestCloseZoom = useCallback(() => {
    setZoomOpen(false);
  }, []);

  const finishCloseZoom = useCallback(() => {
    setZoomPlate(null);
    setZoomOriginEl(null);
    setZoomOriginRect(null);
  }, []);

  const sheetCount = SHEETS.length;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Direct high-frequency rAF loop applying micro-degree rotateY straight to DOM refs
  useEffect(() => {
    let lastSpread = -1;

    const applyFrame = (progress: number) => {
      const state = computeBookSpreadState(progress, sheetCount);

      state.sheets.forEach((sheet, i) => {
        const el = sheetRefs.current[i];
        const shadowEl = shadowRefs.current[i];
        const sheenEl = sheenRefs.current[i];
        if (el) {
          el.style.transform = reducedMotion
            ? sheet.angleDeg <= -90
              ? 'rotateY(-180deg)'
              : 'rotateY(0deg)'
            : `rotateY(${sheet.angleDeg}deg)`;
          el.style.zIndex = String(sheet.zIndex);
        }
        if (shadowEl) {
          shadowEl.style.opacity = reducedMotion ? '0' : String(sheet.shadowOpacity);
        }
        if (sheenEl) {
          sheenEl.style.opacity = reducedMotion ? '0' : String(sheet.sheenOpacity);
        }
      });

      if (state.activeSpread !== lastSpread) {
        lastSpread = state.activeSpread;
        setActiveSpread(state.activeSpread);
      }
    };

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.00025) {
        currentProgressRef.current = reducedMotion ? target : current + diff * 0.34;
        applyFrame(currentProgressRef.current);
      } else if (diff !== 0) {
        currentProgressRef.current = target;
        applyFrame(target);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const computeScrollProgress = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.min(scrollable, Math.max(0, -rect.top));
      targetProgressRef.current = passed / scrollable;
    };

    computeScrollProgress();
    applyFrame(targetProgressRef.current);
    rafRef.current = window.requestAnimationFrame(tick);

    window.addEventListener('scroll', computeScrollProgress, { passive: true });
    window.addEventListener('resize', computeScrollProgress);

    return () => {
      window.removeEventListener('scroll', computeScrollProgress);
      window.removeEventListener('resize', computeScrollProgress);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [sheetCount, reducedMotion]);

  const jumpToSpread = useCallback((spreadIndex: number) => {
    const clamped = Math.min(sheetCount, Math.max(0, spreadIndex));
    const el = stageRef.current;
    if (!el) return;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetProgress = clamped / sheetCount;
    const top =
      el.getBoundingClientRect().top + window.scrollY + targetProgress * scrollable;
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [sheetCount, reducedMotion]);

  return (
    <section className="animate-atelier-in">
      {/* Minimal Monograph Header (no redundant scroll instructions) */}
      <div className="mx-auto max-w-[1680px] px-4 pt-4 sm:px-6 lg:px-8 xl:px-10 md:pt-5">
        <div className="flex items-end justify-between border-b border-[var(--hairline)] pb-2.5">
          <div>
            <p className="font-mono-archival text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
              Room IV · Bound Monograph
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-semibold text-[var(--ink)] md:text-[34px]">
              Certificate <span className="text-[var(--accent)]">Book</span>
            </h1>
          </div>
        </div>
      </div>

      {/* Dedicated Larger Single-Page Bound Folio for Phones */}
      <div className="overflow-x-clip md:hidden">
        <MobileCertificateBook onInspect={openZoomPlate} />
      </div>

      {/* High-Sensitivity Scroll Stage for Enlarged Two-Page Desktop Book */}
      <div
        ref={stageRef}
        className="relative hidden md:block"
        style={{ height: `${(sheetCount + 1) * 76}vh`, minHeight: `${(sheetCount + 1) * 520}px` }}
      >
        <div className="sticky top-[74px] flex min-h-[calc(100vh-4.625rem)] flex-col items-center justify-center py-2">
          {/* Quiet Spread Counter & Margin Arrows */}
          <div className="mb-2.5 flex w-full max-w-[1260px] items-center justify-between gap-4 px-6 lg:px-10">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-lg font-semibold text-[var(--ink)] tabular-nums">
                {String(activeSpread + 1).padStart(2, '0')} / {String(sheetCount + 1).padStart(2, '0')}
              </span>
              <span className="font-editorial text-[15px] font-medium text-[var(--accent)]">
                {SPREAD_LABELS[activeSpread]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToSpread(activeSpread - 1)}
                disabled={activeSpread === 0}
                className="glass-control inline-flex h-8 w-8 items-center justify-center text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Turn page back"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpToSpread(activeSpread + 1)}
                disabled={activeSpread === sheetCount}
                className="glass-control inline-flex h-8 w-8 items-center justify-center text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Turn page forward"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Enlarged Open Book Desk Frame */}
          <div className="w-full max-w-[1260px] px-6 lg:px-10">
            <div className="glass-panel relative mx-auto rounded-[2px] p-3.5 lg:p-4">
              {/* Leather Hardcover Backing Board */}
              <div className="book-stage relative mx-auto aspect-[3/2] max-h-[540px] w-full">
                {/* Hardcover outer casing */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[10px] rounded-[2px] border border-[var(--gilt-bright)]/60 shadow-[0_24px_50px_-18px_rgba(20,13,18,0.58)]"
                  style={{ backgroundColor: 'var(--leather)' }}
                />

                {/* Silk bookmark ribbon hanging from bottom spine */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-7 left-1/2 z-0 h-8 w-4 -translate-x-1/2 shadow-md"
                  style={{
                    backgroundColor: 'var(--accent)',
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                  }}
                />

                {/* LEFT BASE BOARD (clean decorative Ex Libris, no instruction clutter) */}
                <div
                  className="gilded-stack-left absolute inset-y-0 left-0 w-1/2 cursor-pointer border-r border-[var(--hairline)] p-6 sm:p-8"
                  style={{ backgroundColor: 'var(--leather-deep)' }}
                  onClick={() => jumpToSpread(Math.max(0, activeSpread - 1))}
                  title="Turn page back"
                >
                  <div className="flex h-full flex-col items-center justify-center border border-[var(--gilt-bright)]/40 p-6 text-center">
                    <p className="font-ornament text-2xl text-[var(--gilt-bright)]">
                      Ex Libris
                    </p>
                    <div className="my-4 h-px w-12 bg-[var(--gilt-bright)]/60" />
                    <p className="font-display text-xl font-medium tracking-[0.06em] text-[#FFF3DD] sm:text-2xl">
                      The Robotics Atelier
                    </p>
                  </div>
                </div>

                {/* RIGHT BASE BOARD (back colophon endpaper, no years) */}
                <div
                  className="gilded-stack-right absolute inset-y-0 right-0 w-1/2 bg-[var(--paper)] book-gutter-right p-5 sm:p-7"
                  onClick={() => jumpToSpread(Math.min(sheetCount, activeSpread + 1))}
                >
                  <div className="flex h-full flex-col items-center justify-between border border-[var(--hairline)] p-6 text-center sm:p-8">
                    <span className="font-ornament text-lg text-[var(--gilt)]">
                      Colophon
                    </span>
                    <div>
                      <p className="font-display text-2xl font-semibold text-[var(--accent)] sm:text-3xl">
                        Jaideep Chouhan
                      </p>
                      <p className="mt-2 font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
                        Jaipur · India
                      </p>
                      <div className="ornament-rule mx-auto my-5 max-w-[110px] text-xs text-[var(--gilt)]">
                        ✦
                      </div>
                      <p className="mx-auto max-w-[26ch] text-[13.5px] leading-relaxed text-[var(--ink-soft)]">
                        Six verified honors and credentials bound together with the USGV patent filing and national podium awards.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToSpread(0);
                      }}
                      className="border-b-2 border-[var(--accent)] pb-0.5 font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--accent)] hover:opacity-75"
                    >
                      Return to Cover
                    </button>
                  </div>
                </div>

                {/* Center Spine Shadow Seam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-6 -translate-x-1/2 bg-gradient-to-r from-black/22 via-black/38 to-black/22 opacity-40"
                />

                {/* 4 PHYSICAL DOUBLE-SIDED SHEETS (pivoting right → left) */}
                {SHEETS.map((sheet, i) => (
                  <div
                    key={sheet.id}
                    ref={(el) => {
                      sheetRefs.current[i] = el;
                    }}
                    className="book-sheet absolute inset-y-0 left-1/2 w-1/2 cursor-pointer"
                    style={{
                      transform: 'rotateY(0deg)',
                      zIndex: sheetCount - i,
                    }}
                    onClick={() => {
                      const currentAngle = computeBookSpreadState(
                        currentProgressRef.current,
                        sheetCount
                      ).sheets[i].angleDeg;
                      if (currentAngle <= -90) {
                        jumpToSpread(i);
                      } else {
                        jumpToSpread(i + 1);
                      }
                    }}
                    title="Turn page"
                  >
                    {/* FRONT FACE */}
                    <div className="book-face absolute inset-0 overflow-hidden border-l border-r-[2px] border-l-[var(--hairline)]/80 border-r-[var(--gilt-bright)]/70 bg-[var(--paper)]">
                      {sheet.front.kind === 'cover' ? (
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
                          <div className="absolute inset-0 p-5 sm:p-8">
                            <div className="flex h-full w-full flex-col items-center justify-center border border-[var(--gilt-bright)]/70 p-3.5 text-center">
                              <div className="flex h-full w-full flex-col items-center justify-center border border-[var(--gilt-bright)]/35 px-5">
                                <p className="font-ornament text-xl text-[#EED59F]">
                                  Bound Monograph
                                </p>
                                <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[0.04em] text-[#FFF6E5] lg:text-[40px]">
                                  Certificates
                                  <span className="mt-1.5 block text-[#E5C682]">
                                    &amp; Honors
                                  </span>
                                </h2>
                                <div className="my-5 h-px w-14 bg-[var(--gilt-bright)]/85" />
                                <p className="font-editorial text-lg font-medium tracking-[0.04em] text-[#F7E8CC] lg:text-xl">
                                  Jaideep Chouhan
                                </p>
                                {/* Single scroll instruction lives strictly on the cover */}
                                <p className="mt-8 border border-[var(--gilt-bright)]/55 px-4 py-1.5 font-mono-archival text-[10px] font-medium uppercase tracking-[0.2em] text-[#F3DCB0]">
                                  Scroll to turn pages
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <CertificateFace
                          plate={sheet.front.plate}
                          side="right"
                          onInspect={openZoomPlate}
                        />
                      )}

                      <div
                        ref={(el) => {
                          shadowRefs.current[i] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/55 via-black/15 to-transparent"
                        style={{ opacity: 0 }}
                      />
                    </div>

                    {/* BACK FACE / VERSO */}
                    <div className="book-face book-verso absolute inset-0 overflow-hidden border-r border-[var(--hairline)]/80 bg-[var(--paper)]">
                      {sheet.back.kind === 'plate' ? (
                        <CertificateFace
                          plate={sheet.back.plate}
                          side="left"
                          onInspect={openZoomPlate}
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between bg-[var(--paper)] book-gutter-left p-5 sm:p-7">
                          <div className="flex h-full flex-col justify-between border border-[var(--hairline)] p-5 sm:p-6">
                            <div className="border-b border-[var(--hairline)] pb-2.5">
                              <span className="font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.2em] text-[var(--gilt)]">
                                Index of Plates
                              </span>
                            </div>
                            <ul className="my-auto space-y-3 text-left">
                              {CERTIFICATE_PLATES.slice(1).map((p) => (
                                <li
                                  key={p.id}
                                  className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--hairline)]/80 pb-2"
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openZoomPlate(p, e.currentTarget);
                                    }}
                                    className="truncate text-left font-editorial text-[15px] font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                                  >
                                    <span className="mr-2.5 font-mono-archival text-[10px] font-medium text-[var(--gilt)]">
                                      {p.plateNumber}
                                    </span>
                                    {p.title}
                                  </button>
                                </li>
                              ))}
                            </ul>
                            <span className="font-mono-archival text-[9.5px] uppercase tracking-[0.14em] text-[var(--muted)]">
                              Verified Archive
                            </span>
                          </div>
                        </div>
                      )}

                      <div
                        ref={(el) => {
                          sheenRefs.current[i] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-white/25"
                        style={{ opacity: 0 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Spread Selector Rail (no duplicate instructions) */}
            <div className="mt-5 flex items-center justify-center">
              <div className="flex flex-wrap items-center gap-1.5">
                {SPREAD_LABELS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => jumpToSpread(idx)}
                    className={`font-mono-archival px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] transition-colors ${
                      activeSpread === idx
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'text-[var(--muted)] hover:bg-[var(--band)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {idx === 0 ? 'Cover' : idx === 4 ? 'Index' : `Spread ${idx}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Sheet Zoom Modal — scroll locked, pops out from & returns to exact certificate page */}
      {zoomPlate && (
        <PopOutOverlay
          isOpen={zoomOpen}
          onRequestClose={requestCloseZoom}
          onCloseComplete={finishCloseZoom}
          originEl={zoomOriginEl}
          originRect={zoomOriginRect}
          ariaLabel={zoomPlate.title}
          backdropClassName="bg-[rgba(20,13,18,0.54)] backdrop-blur-[5px]"
          panelClassName="glass-popup relative w-full max-w-2xl border-[3px] border-[var(--gilt-bright)]/85 p-3"
        >
          <button
            type="button"
            onClick={requestCloseZoom}
            className="glass-control absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            aria-label="Close certificate view"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="border border-[var(--hairline)] p-6 text-center sm:p-12">
            <p className="font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)] sm:text-[11px]">
              {zoomPlate.plateNumber}
            </p>
            <p className="mt-2 font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--accent)] sm:text-[11px]">
              {zoomPlate.category}
            </p>
            <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-[var(--ink)] sm:mt-5 sm:text-3xl">
              {zoomPlate.title}
            </h2>
            <p className="mt-2.5 font-editorial text-lg font-semibold text-[var(--gilt)] sm:mt-3 sm:text-xl">
              {zoomPlate.issuer}
            </p>
            <div className="ornament-rule mx-auto my-5 max-w-[160px] text-xs text-[var(--gilt)] sm:my-6">
              ✦
            </div>
            <p className="mx-auto max-w-lg text-[14px] leading-[1.82] text-[var(--ink-soft)]">
              {zoomPlate.detail}
            </p>
            <p className="mt-6 border-t border-[var(--hairline)] pt-3.5 text-xs text-[var(--muted)] sm:mt-8 sm:pt-4">
              {zoomPlate.credentialNote}
            </p>
          </div>
        </PopOutOverlay>
      )}
    </section>
  );
}
