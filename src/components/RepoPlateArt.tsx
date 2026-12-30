import type { RepoItem } from '../utils/portfolioLogic';

type VisualKey = NonNullable<RepoItem['visualKey']>;

export function RepoPlateArt({ visualKey = 'sketch', label }: { visualKey?: VisualKey; label: string }) {
  return (
    <div
      className="relative flex h-32 w-full items-center justify-center overflow-hidden border-b border-[var(--hairline)] bg-[var(--band)]/75"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 280 120"
        className="h-full w-full"
        style={{ color: 'var(--ink-soft)' }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="16" y1="16" x2="264" y2="16" stroke="var(--hairline)" strokeWidth="0.7" />
        <line x1="16" y1="104" x2="264" y2="104" stroke="var(--hairline)" strokeWidth="0.7" />

        {visualKey === 'hexapod' && (
          <g stroke="currentColor" strokeWidth="1.2">
            <polygon points="116,44 164,44 176,60 164,76 116,76 104,60" stroke="var(--accent)" fill="var(--paper)" />
            <circle cx="140" cy="60" r="9" stroke="var(--gilt)" />
            <path d="M116 48 L88 32 L68 42" />
            <path d="M104 60 L74 60 L54 70" />
            <path d="M116 72 L88 88 L68 78" />
            <path d="M164 48 L192 32 L212 42" />
            <path d="M176 60 L206 60 L226 70" />
            <path d="M164 72 L192 88 L212 78" />
            <circle cx="68" cy="42" r="2.2" fill="var(--gilt)" stroke="none" />
            <circle cx="54" cy="70" r="2.2" fill="var(--gilt)" stroke="none" />
            <circle cx="68" cy="78" r="2.2" fill="var(--gilt)" stroke="none" />
            <circle cx="212" cy="42" r="2.2" fill="var(--gilt)" stroke="none" />
            <circle cx="226" cy="70" r="2.2" fill="var(--gilt)" stroke="none" />
            <circle cx="212" cy="78" r="2.2" fill="var(--gilt)" stroke="none" />
          </g>
        )}

        {visualKey === 'voice' && (
          <g strokeWidth="1.4">
            {[10, 18, 12, 26, 36, 19, 44, 28, 38, 16, 42, 22, 30, 14, 24, 11].map((h, i) => (
              <line
                key={i}
                x1={64 + i * 10}
                y1={60 - h / 2}
                x2={64 + i * 10}
                y2={60 + h / 2}
                stroke={i % 3 === 0 ? 'var(--gilt)' : 'var(--accent)'}
              />
            ))}
          </g>
        )}

        {visualKey === 'lidar' && (
          <g strokeWidth="1.1">
            <ellipse cx="140" cy="60" rx="88" ry="30" stroke="var(--hairline)" />
            <ellipse cx="140" cy="60" rx="68" ry="23" stroke="var(--gilt)" />
            <ellipse cx="136" cy="58" rx="46" ry="16" stroke="var(--accent)" />
            <ellipse cx="132" cy="56" rx="26" ry="9" stroke="var(--accent)" />
            <circle cx="130" cy="55" r="2.4" fill="var(--gilt)" stroke="none" />
          </g>
        )}

        {visualKey === 'slam' && (
          <g stroke="var(--accent)" strokeWidth="1.15">
            <path d="M56 80 Q95 36 132 62 T218 42" fill="none" strokeDasharray="3 3" stroke="var(--gilt)" />
            {[[56, 80], [96, 48], [132, 62], [174, 58], [218, 42]].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="4.5" fill="var(--paper)" stroke="var(--accent)" />
                <line x1={cx} y1={cy} x2={cx + 8} y2={cy - 8} stroke="var(--gilt)" />
              </g>
            ))}
          </g>
        )}

        {visualKey === 'arm' && (
          <g stroke="var(--accent)" strokeWidth="1.35">
            <rect x="114" y="88" width="52" height="8" fill="var(--paper)" />
            <line x1="140" y1="88" x2="112" y2="54" />
            <line x1="112" y1="54" x2="168" y2="34" />
            <line x1="168" y1="34" x2="188" y2="52" />
            <circle cx="140" cy="84" r="4" fill="var(--gilt)" stroke="none" />
            <circle cx="112" cy="54" r="5" fill="var(--paper)" stroke="var(--gilt)" />
            <circle cx="168" cy="34" r="4.5" fill="var(--paper)" stroke="var(--gilt)" />
          </g>
        )}

        {visualKey === 'circuit' && (
          <g stroke="var(--accent)" strokeWidth="1.2">
            <rect x="116" y="42" width="48" height="36" fill="var(--paper)" />
            <line x1="68" y1="50" x2="116" y2="50" />
            <line x1="68" y1="60" x2="116" y2="60" stroke="var(--gilt)" />
            <line x1="68" y1="70" x2="116" y2="70" />
            <line x1="164" y1="50" x2="212" y2="50" />
            <line x1="164" y1="60" x2="212" y2="60" stroke="var(--gilt)" />
            <line x1="164" y1="70" x2="212" y2="70" />
            <circle cx="68" cy="50" r="2.3" fill="var(--accent)" stroke="none" />
            <circle cx="212" cy="60" r="2.3" fill="var(--gilt)" stroke="none" />
            <circle cx="212" cy="70" r="2.3" fill="var(--accent)" stroke="none" />
          </g>
        )}

        {visualKey === 'grid' && (
          <g stroke="var(--accent)" strokeWidth="1.15">
            <line x1="64" y1="42" x2="216" y2="42" stroke="var(--hairline)" />
            <line x1="64" y1="78" x2="216" y2="78" stroke="var(--hairline)" />
            <polygon points="140,28 168,60 140,92 112,60" fill="var(--paper)" />
            <circle cx="140" cy="60" r="10" stroke="var(--gilt)" />
            <line x1="88" y1="60" x2="112" y2="60" />
            <line x1="168" y1="60" x2="192" y2="60" />
          </g>
        )}

        {visualKey === 'radar' && (
          <g strokeWidth="1.2">
            <path d="M90 88 A50 50 0 0 1 190 88" stroke="var(--hairline)" />
            <path d="M108 88 A32 32 0 0 1 172 88" stroke="var(--gilt)" />
            <line x1="140" y1="88" x2="168" y2="46" stroke="var(--accent)" strokeWidth="1.5" />
            <circle cx="140" cy="88" r="3.2" fill="var(--gilt)" stroke="none" />
            <circle cx="164" cy="52" r="2.6" fill="var(--accent)" stroke="none" />
          </g>
        )}

        {visualKey === 'sketch' && (
          <g stroke="var(--accent)" strokeWidth="1.1">
            <rect x="92" y="34" width="96" height="52" fill="var(--paper)" />
            <line x1="92" y1="34" x2="188" y2="86" stroke="var(--hairline)" />
            <line x1="188" y1="34" x2="92" y2="86" stroke="var(--hairline)" />
            <circle cx="140" cy="60" r="14" stroke="var(--gilt)" />
          </g>
        )}
      </svg>

      <span className="sr-only">{label} drafting plate</span>
    </div>
  );
}
