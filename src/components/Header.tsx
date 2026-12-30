import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type PageId = 'studio' | 'github' | 'projects' | 'certificates' | 'contact';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenGuestbook: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'github', label: 'GitHub' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

export function Header({
  activePage,
  onNavigate,
  onOpenGuestbook,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--canvas)]/96 backdrop-blur-sm">
      {/* Royal Plum & Ochre hairline crown */}
      <div className="h-[3px] w-full" style={{ backgroundColor: 'var(--accent)' }} />

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-16 sm:gap-4 sm:px-5 md:px-10">
        {/* Zone 1: Upright Royal Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('studio')}
          className="whitespace-nowrap shrink-0 text-left transition-opacity hover:opacity-80 focus:outline-none"
          aria-label="Return to studio landing page"
        >
          <span className="font-display text-[15px] font-semibold tracking-[0.04em] text-[var(--ink)] sm:text-[18px]">
            Jaideep <span className="text-[var(--accent)]">Chouhan</span>
          </span>
        </button>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav
          aria-label="Primary studio rooms"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1 text-[13px] tracking-[0.06em] transition-colors ${
                  isActive
                    ? 'font-semibold text-[var(--accent)]'
                    : 'font-medium text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[2px]"
                    style={{ backgroundColor: 'var(--gilt)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Guestbook CTA + Mobile Trigger */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenGuestbook();
            }}
            className="whitespace-nowrap shrink-0 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] sm:px-4 sm:text-[11px] sm:tracking-[0.15em]"
          >
            Guestbook
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile studio rooms"
          className="border-t border-[var(--hairline)] bg-[var(--paper)] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[var(--hairline)]/65">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center justify-between py-3 text-left text-sm transition-colors ${
                    isActive
                      ? 'font-semibold text-[var(--accent)]'
                      : 'font-medium text-[var(--ink-soft)]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-mono-archival text-[11px] text-[var(--gilt)]">
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
