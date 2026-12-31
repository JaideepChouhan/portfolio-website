import { ArrowRight, Maximize2, X } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  ASSETS,
  EXPERIENCE_SUMMARY,
  GALLERY_PLATES,
  LIFE_CHAPTERS,
  PROFILE,
  type GalleryPlate,
} from '../data/portfolioData';
import type { PageId } from './Header';
import {
  PopOutOverlay,
  snapshotElementRect,
  type RectSnapshot,
} from './PopOutOverlay';

interface LandingPageProps {
  onNavigate: (page: PageId) => void;
  onOpenGuestbook: () => void;
}

export function LandingPage({
  onNavigate,
  onOpenGuestbook,
}: LandingPageProps) {
  const [selectedPlate, setSelectedPlate] = useState<GalleryPlate | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [originEl, setOriginEl] = useState<HTMLElement | null>(null);
  const [originRect, setOriginRect] = useState<RectSnapshot | null>(null);
  const plateRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const openPlate = (plate: GalleryPlate) => {
    const el = plateRefs.current[plate.id] ?? null;
    setOriginEl(el);
    setOriginRect(snapshotElementRect(el));
    setSelectedPlate(plate);
    setModalOpen(true);
  };

  const requestClosePlate = () => {
    setModalOpen(false);
  };

  const finishClosePlate = () => {
    setSelectedPlate(null);
    setOriginEl(null);
    setOriginRect(null);
  };

  return (
    <div className="animate-atelier-in">
      {/* Monumental Asymmetric Split Studio Hero */}
      <section className="mx-auto max-w-[1680px] px-4 pb-10 pt-4 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8 xl:px-10 md:pb-24 md:pt-14">
        <div className="grid grid-cols-1 items-center gap-6 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Double-Framed Exhibition Portrait */}
          <figure className="mx-auto w-full max-w-[235px] sm:max-w-[340px] lg:col-span-5 lg:max-w-[500px]">
            <div className="mat-frame p-2.5 sm:p-3.5 md:p-4">
              <div className="relative aspect-[3/4] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--band)]">
                <img
                  src={ASSETS.studioPortrait}
                  alt="Editorial studio portrait of Jaideep Chouhan"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[var(--muted)] sm:mt-4 sm:text-[13px]">
              <span className="truncate font-editorial font-medium text-[var(--ink-soft)]">
                Studio Portrait · Jaipur
              </span>
              <span className="font-ornament shrink-0 text-sm text-[var(--gilt)] sm:text-base">
                Ex Libris
              </span>
            </figcaption>
          </figure>

          {/* Right: Commanding Upright Royal Intro */}
          <div className="text-center lg:col-span-7 lg:pl-4 lg:text-left">
            <p className="inline-block border-b border-[var(--gilt)] pb-1 font-mono-archival text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)] sm:text-[11px] sm:tracking-[0.26em]">
              The Robotics Atelier
            </p>

            <h1 className="mt-4 font-display text-[38px] font-semibold leading-[1.06] tracking-[0.03em] text-[var(--ink)] sm:mt-5 sm:text-5xl lg:text-[62px]">
              Jaideep
              <span className="mt-1 block text-[var(--accent)]">
                Chouhan
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-lg font-editorial text-[18px] leading-[1.52] text-[var(--ink-soft)] sm:mt-6 sm:text-[22px] md:text-[24px] lg:mx-0">
              <span className="royal-mark">Robotics Engineer</span> building machines that{' '}
              <span className="royal-mark">move</span>,{' '}
              <span className="royal-mark">see</span>, and{' '}
              <span className="royal-mark">speak</span>.
            </p>

            <div className="ornament-rule mx-auto my-4 max-w-[220px] text-xs text-[var(--gilt)] sm:my-6 sm:max-w-md lg:mx-0">
              <span className="font-ornament text-base text-[var(--gilt)]">✦</span>
            </div>

            <p className="mx-auto max-w-md font-editorial text-[15px] font-medium text-[var(--muted)] sm:text-[17px] lg:mx-0">
              {PROFILE.motto}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:mt-9 sm:gap-6 lg:justify-start">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex items-center gap-2.5 border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.18em]"
              >
                Explore Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('certificates')}
                className="border-b-2 border-[var(--gilt)] pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:text-xs sm:tracking-[0.16em]"
              >
                Open Certificate Book
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Rich Full-Bleed Royal Plum Velvet Band: Four Life Acts (no dates) */}
      <section aria-label="Life chapters" className="velvet-band border-y-2 border-[var(--gilt-bright)]/55">
        <div className="mx-auto max-w-[1680px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 xl:px-10 md:py-20">
          <p className="mb-8 text-center font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.26em] text-[var(--gilt-bright)] sm:mb-10 sm:text-[11px]">
            A Four-Act Studio Journey
          </p>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-10">
            {LIFE_CHAPTERS.map((chapter) => (
              <article
                key={chapter.index}
                className="glass-velvet-card flex flex-col p-5 sm:p-6 transition-transform duration-300 hover:-translate-y-1"
              >
                <span className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--gilt-bright)]">
                  {chapter.index}
                </span>
                <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-[0.04em] text-[#FFF8EC]">
                  {chapter.title}
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#EFE3D2]">
                  {chapter.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Art Gallery Wall */}
      <section
        aria-labelledby="gallery-wall-heading"
        className="mx-auto max-w-[1680px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 xl:px-10 md:py-24"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--hairline)] pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
              Gallery Wall · Select a plate to inspect
            </p>
            <h2
              id="gallery-wall-heading"
              className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl md:text-[42px]"
            >
              Studies from the <span className="text-[var(--accent)]">Workbench</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-soft)]">
            Physical builds, <span className="royal-mark">LiDAR terrain reliefs</span>, and sculptural form studies curated as framed exhibition plates.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 sm:mt-12 sm:gap-9 md:grid-cols-12 md:gap-10">
          {GALLERY_PLATES.map((plate, index) => {
            const spanClass =
              index === 0 || index === 3 ? 'md:col-span-7' : 'md:col-span-5';
            const isPopped = selectedPlate?.id === plate.id;
            return (
              <figure key={plate.id} className={`${spanClass} flex`}>
                <button
                  type="button"
                  onClick={() => openPlate(plate)}
                  className="group flex w-full flex-col text-left focus:outline-none"
                  aria-label={`Inspect ${plate.title}`}
                >
                  <div
                    ref={(el) => {
                      plateRefs.current[plate.id] = el;
                    }}
                    className={`mat-frame flex h-full w-full flex-col p-2.5 transition-all duration-300 sm:p-3.5 md:p-4 ${
                      isPopped
                        ? 'scale-[0.985] opacity-15'
                        : 'group-hover:-translate-y-1'
                    }`}
                  >
                    <div className="relative h-[220px] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--band)] sm:h-[320px] md:h-[380px] xl:h-[420px]">
                      <img
                        src={plate.image}
                        alt={plate.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--paper)]/96 text-[var(--ink)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="mt-3.5 flex items-baseline justify-between gap-3 px-1 sm:mt-4 sm:gap-4">
                      <span className="font-display text-[15px] font-semibold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-[17px]">
                        {plate.title}
                      </span>
                      <span className="font-mono-archival shrink-0 text-[10.5px] font-medium text-[var(--gilt)]">
                        {plate.accession}
                      </span>
                    </div>
                    <p className="mt-1 px-1 text-xs text-[var(--muted)]">
                      {plate.medium}
                    </p>
                  </div>
                </button>
              </figure>
            );
          })}
        </div>
      </section>

      {/* Disciplines & Experience Monograph Ledger */}
      <section className="border-t border-white/70 bg-[rgba(255,252,248,0.34)] backdrop-blur-xl">
        <div className="mx-auto max-w-[1680px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 xl:px-10">
          <div className="grid grid-cols-1 gap-12 sm:gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
                Disciplines &amp; Craft
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-[34px]">
                Hardware &amp; <span className="text-[var(--accent)]">Stillness</span>
              </h2>
              <p className="classic-dropcap mt-6 text-[14.5px] leading-[1.85] text-[var(--ink-soft)]">
                {PROFILE.education}. Combining rigorous <span className="royal-mark">embedded electronics</span>, <span className="royal-mark">ROS 2 autonomy</span> pipelines, and Blender 4.3 sculptural design so every machine reads with mechanical honesty.
              </p>

              <dl className="mt-8 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
                {PROFILE.skills.map((skill) => (
                  <div key={skill.label} className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--gilt)]">
                      {skill.label}
                    </dt>
                    <dd className="text-[13.5px] leading-relaxed text-[var(--ink-soft)] sm:col-span-2">
                      {skill.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-7 lg:pl-8">
              <p className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
                Leadership &amp; Roles
              </p>
              <div className="mt-6 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
                {EXPERIENCE_SUMMARY.map((item) => (
                  <div key={item.role} className="py-6">
                    <h3 className="font-display text-lg font-semibold text-[var(--ink)] sm:text-xl">
                      {item.role}
                    </h3>
                    <p className="mt-1.5 font-editorial text-[16px] font-medium text-[var(--accent)]">
                      {item.org}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={onOpenGuestbook}
                  className="inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
                >
                  Sign the Guestbook
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('github')}
                  className="border-b-2 border-[var(--gilt)] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Browse GitHub Archive
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Plate Lightbox — scroll locked, pops out from & returns to exact home card */}
      {selectedPlate && (
        <PopOutOverlay
          isOpen={modalOpen}
          onRequestClose={requestClosePlate}
          onCloseComplete={finishClosePlate}
          originEl={originEl}
          originRect={originRect}
          ariaLabel={selectedPlate.title}
          backdropClassName="bg-[rgba(20,13,18,0.54)] backdrop-blur-[5px]"
          panelClassName="glass-popup relative grid max-h-[90vh] w-full max-w-5xl grid-cols-1 overflow-y-auto border-2 border-[var(--gilt-bright)]/80 md:grid-cols-12"
        >
          <button
            type="button"
            onClick={requestClosePlate}
            className="glass-control absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            aria-label="Close plate viewer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center justify-center bg-[var(--band)]/75 p-4 sm:p-5 md:col-span-7 md:p-8">
            <img
              src={selectedPlate.image}
              alt={selectedPlate.title}
              referrerPolicy="no-referrer"
              className="max-h-[45vh] w-full object-contain shadow-sm sm:max-h-[65vh]"
            />
          </div>

          <div className="flex flex-col justify-center bg-[rgba(255,252,248,0.62)] p-5 backdrop-blur-md sm:p-7 md:col-span-5 md:p-10">
            <p className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--gilt)]">
              {selectedPlate.accession}
            </p>
            <h3 className="mt-2.5 font-display text-2xl font-semibold leading-snug text-[var(--ink)] sm:mt-3 sm:text-[26px]">
              {selectedPlate.title}
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-[var(--ink-soft)]">
              {selectedPlate.curatorNote}
            </p>

            <dl className="mt-7 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] text-xs">
              <div className="py-3">
                <dt className="font-mono-archival font-medium uppercase tracking-[0.14em] text-[var(--gilt)]">
                  Medium
                </dt>
                <dd className="mt-1 text-[var(--ink-soft)]">{selectedPlate.medium}</dd>
              </div>
              <div className="py-3">
                <dt className="font-mono-archival font-medium uppercase tracking-[0.14em] text-[var(--gilt)]">
                  Scale / Result
                </dt>
                <dd className="mt-1 text-[var(--ink-soft)]">{selectedPlate.dimensions}</dd>
              </div>
            </dl>
          </div>
        </PopOutOverlay>
      )}
    </div>
  );
}
