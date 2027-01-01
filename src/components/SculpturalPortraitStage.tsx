import { ASSETS } from '../data/portfolioData';

const CHAMFER_CLIP =
  'polygon(16% 8%, 92% 8%, 100% 18%, 100% 100%, 0 100%, 0 24%)';

export function SculpturalPortraitStage() {
  return (
    <div className="relative w-full max-w-[540px] select-none pr-2 pt-5 sm:pr-4 sm:pt-12 lg:max-w-[600px]">
      {/* Plane 1 (Rear): Offset hairline chamfered drafting frame & archival figure mark */}
      <div
        aria-hidden="true"
        className="portrait-plane-rear pointer-events-none absolute bottom-0 left-2 right-0 top-3 sm:left-3.5 sm:top-10"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polygon
            points="16,8 92,8 100,18 100,100 0,100 0,24"
            fill="none"
            stroke="rgba(15, 23, 42, 0.18)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          {/* Subtle upper-right corner drafting tick extension */}
          <path
            d="M92,8 L92,3.5 M96.5,13 L100,13"
            fill="none"
            stroke="rgba(65, 105, 134, 0.42)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Crisp readable monograph label tucked in the open light zone above the chamfer */}
        <div className="font-mono-archival absolute left-[16%] top-[1.2%] hidden items-center gap-2 text-[9.5px] tracking-[0.2em] text-[#475569] sm:flex">
          <span className="font-medium text-[#0F172A]">FIG. 00</span>
          <span className="inline-block h-px w-6 bg-[#94A3B8]" />
          <span>PORTRAIT</span>
        </div>

        <span className="font-mono-archival absolute right-[8%] top-[1.2%] hidden text-[9.5px] tracking-[0.18em] text-[#64748B] sm:block">
          00 / 04
        </span>
      </div>

      {/* Plane 2 (Middle): Classic engraved midnight-slate topographic plate */}
      <div
        aria-hidden="true"
        className="portrait-plane-mid pointer-events-none absolute bottom-0 left-0 right-2 top-7 sm:right-4 sm:top-14"
        style={{
          filter:
            'drop-shadow(0 26px 44px rgba(11, 18, 32, 0.24)) drop-shadow(0 8px 16px rgba(11, 18, 32, 0.12))',
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 76% 62% at 50% 34%, #24354E 0%, #131F33 54%, #0B1220 100%)',
            clipPath: CHAMFER_CLIP,
          }}
        >
          {/* Fine archival blueprint drafting grid */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(203, 213, 225, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 213, 225, 0.055) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          {/* Subtle engraved topographic elevation contours (nod to DTMPointNet2 LiDAR terrain) */}
          <svg
            viewBox="0 0 600 620"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <g fill="none" strokeLinecap="round">
              {/* Upper flowing ridge contours */}
              <path
                d="M-30,190 C55,165 115,215 190,175 C255,140 290,95 360,110 C445,128 505,180 630,140"
                stroke="rgba(216, 195, 152, 0.21)"
                strokeWidth="1"
              />
              <path
                d="M-30,222 C60,194 126,246 208,200 C274,162 315,120 390,136 C470,152 520,204 630,170"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="0.9"
              />
              <path
                d="M-30,256 C68,224 140,278 228,228 C295,188 340,146 418,164 C495,182 536,232 630,202"
                stroke="rgba(216, 195, 152, 0.15)"
                strokeWidth="0.85"
              />
              <path
                d="M-30,292 C78,258 156,310 248,260 C318,222 365,176 445,194 C520,210 554,262 630,234"
                stroke="rgba(148, 163, 184, 0.13)"
                strokeWidth="0.8"
              />
              {/* Mid-flank subtle horizon contours */}
              <path
                d="M-30,360 C72,330 148,378 242,336 C332,296 392,262 490,288 C550,304 590,322 630,306"
                stroke="rgba(148, 163, 184, 0.11)"
                strokeWidth="0.8"
              />
              <path
                d="M-30,398 C82,368 164,412 262,372 C352,336 414,304 508,330 C562,344 598,358 630,344"
                stroke="rgba(216, 195, 152, 0.12)"
                strokeWidth="0.8"
              />
              {/* Lower flanking elevation echoes */}
              <path
                d="M-30,486 C75,456 155,498 250,466 C348,432 425,402 528,430 C575,442 605,456 630,442"
                stroke="rgba(148, 163, 184, 0.12)"
                strokeWidth="0.8"
              />
              <path
                d="M-30,526 C88,498 170,536 268,504 C368,472 440,446 544,474 C584,484 610,496 630,484"
                stroke="rgba(216, 195, 152, 0.11)"
                strokeWidth="0.8"
              />
              {/* Delicate elevation crosshairs clear of labels and portrait silhouette */}
              <path
                d="M524,458 h12 M530,452 v12 M56,214 h12 M62,208 v12"
                stroke="rgba(216, 195, 152, 0.36)"
                strokeWidth="0.9"
              />
            </g>
          </svg>

          {/* Subtle matte archival slate texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
            }}
          />

          {/* Straight classic brass/slate drafting ticks tucked clear of portrait edges */}
          <div
            className="pointer-events-none absolute right-3.5 top-[27%] h-24 w-2.5 sm:right-5 sm:top-[28%] sm:h-28 sm:w-3"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(216, 195, 152, 0.42) 0 1px, transparent 1px 10px)',
            }}
          />
          <div
            className="pointer-events-none absolute left-3.5 top-[34%] h-20 w-2.5 sm:left-5 sm:top-[32%] sm:h-24 sm:w-3"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(216, 195, 152, 0.36) 0 1px, transparent 1px 10px)',
            }}
          />
          <div className="pointer-events-none absolute inset-x-[18%] top-[10%] h-[1px] bg-[#D8C398]/32" />
          <div className="pointer-events-none absolute inset-x-[5%] bottom-4 h-[1px] bg-[#D8C398]/22" />

          {/* Calm editorial monograph plate typography positioned strictly clear of silhouette */}
          <span className="font-mono-archival absolute left-3.5 top-[26%] text-[9.5px] tracking-[0.16em] text-[#D8C398] sm:left-[18%] sm:top-[12.5%] sm:text-[10px]">
            PLATE 00
          </span>
          <span className="font-mono-archival absolute right-[6.5%] top-[12.5%] hidden text-[9.5px] tracking-[0.16em] text-[#F1F5F9]/90 sm:block sm:text-[10px]">
            JAIPUR · IN
          </span>
          <span className="font-mono-archival absolute bottom-7 left-2.5 rotate-180 text-[9px] tracking-[0.18em] text-[#CBD5E1]/90 [writing-mode:vertical-rl] sm:bottom-9 sm:left-4 sm:text-[10px]">
            12-DOF SYSTEM
          </span>
          <span className="font-mono-archival absolute bottom-7 right-2.5 text-[9px] tracking-[0.18em] text-[#D8C398]/85 [writing-mode:vertical-rl] sm:bottom-9 sm:right-4 sm:text-[10px]">
            CAD / PERCEPTION
          </span>
        </div>

        {/* Classic inset hairline antique-champagne border tracing the chamfered plate */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon
            points="16,8 92,8 100,18 100,100 0,100 0,24"
            fill="none"
            stroke="rgba(216, 195, 152, 0.36)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <polygon
            points="17.2,9.2 91.2,9.2 98.6,18.6 98.6,98.6 1.4,98.6 1.4,24.8"
            fill="none"
            stroke="rgba(203, 213, 225, 0.14)"
            strokeWidth="0.7"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Plane 3 (Front): Natural-color seamless cutout anchored flush to bottom-0, rising above chamfer */}
      <div className="portrait-plane-front relative z-10 pr-2 sm:pr-4">
        <img
          src={ASSETS.studioPortrait}
          alt="Jaideep Chouhan, Robotics Engineer"
          referrerPolicy="no-referrer"
          draggable={false}
          className="mx-auto block h-auto w-[min(78%,440px)] object-contain object-bottom contrast-[1.04] saturate-[0.98] [filter:drop-shadow(0_16px_24px_rgba(6,10,20,0.42))] sm:w-[min(80%,465px)]"
        />
      </div>
    </div>
  );
}
