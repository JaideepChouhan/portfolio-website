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
    <div className="sticky top-2.5 z-40 mx-auto w-full max-w-[1680px] px-3 sm:top-3.5 sm:px-6 lg:px-8 xl:px-10">
      <header className="glass-header">
        <div className="relative z-10 flex h-13 items-center justify-between gap-2 px-4 sm:h-14 sm:gap-4 sm:px-6 md:px-7">
          {/* Zone 1: Upright Royal Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('studio')}
            className="whitespace-nowrap shrink-0 text-left transition-opacity hover:opacity-80 focus:outline-none"
            aria-label="Return to studio landing page"
          >
            <span className="font-display text-[14.5px] font-semibold tracking-[0.04em] text-[var(--ink)] sm:text-[17px]">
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
                      className="absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full"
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
              className="whitespace-nowrap shrink-0 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)] shadow-[0_6px_14px_-6px_rgba(15,23,42,0.32)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] sm:px-4.5 sm:text-[11px] sm:tracking-[0.15em]"
            >
              Guestbook
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="glass-control inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:border-[var(--accent)] md:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Curved Thick-Glass Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile studio rooms"
          className="glass-popup mt-2 overflow-hidden rounded-[24px] border-[1.5px] border-white/85 px-5 py-3 md:hidden"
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
    </div>
  );
}
