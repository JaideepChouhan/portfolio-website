import { useCallback, useEffect, useState } from 'react';
import { AmbientPlayer } from './components/AmbientPlayer';
import { CertificatesPage } from './components/CertificatesPage';
import { ContactPage } from './components/ContactPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GitHubPage } from './components/GitHubPage';
import { GuestbookModal } from './components/GuestbookModal';
import { Header, type PageId } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { ProjectsPage } from './components/ProjectsPage';
import { PROFILE } from './data/portfolioData';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('studio');
  const [guestbookOpen, setGuestbookOpen] = useState(false);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    document.title =
      activePage === 'studio'
        ? `${PROFILE.studioName} — ${PROFILE.name}`
        : `${activePage.charAt(0).toUpperCase() + activePage.slice(1)} · ${PROFILE.name}`;
  }, [activePage]);

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col">
        <Header
          activePage={activePage}
          onNavigate={navigate}
          onOpenGuestbook={() => setGuestbookOpen(true)}
        />

        <main className="flex-1">
          {activePage === 'studio' && (
            <LandingPage
              onNavigate={navigate}
              onOpenGuestbook={() => setGuestbookOpen(true)}
            />
          )}
          {activePage === 'github' && <GitHubPage />}
          {activePage === 'projects' && <ProjectsPage />}
          {activePage === 'certificates' && <CertificatesPage />}
          {activePage === 'contact' && <ContactPage />}
        </main>

        {/* Clean Royal Plum & Ochre Archival Footer */}
        <footer className="border-t border-[var(--hairline)] bg-[var(--band)]/75 pb-20 pt-10 md:pb-12 md:pt-12">
          <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8 xl:px-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="font-display text-lg font-semibold tracking-[0.04em] text-[var(--ink)] sm:text-xl">
                  {PROFILE.studioName}
                </p>
                <p className="mt-1 font-editorial text-base text-[var(--muted)]">
                  {PROFILE.name} · {PROFILE.location}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                <button
                  type="button"
                  onClick={() => navigate('github')}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  GitHub
                </button>
                <button
                  type="button"
                  onClick={() => navigate('projects')}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  Projects
                </button>
                <button
                  type="button"
                  onClick={() => navigate('certificates')}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  Certificates
                </button>
                <button
                  type="button"
                  onClick={() => setGuestbookOpen(true)}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  Guestbook
                </button>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  Contact
                </button>
              </div>
            </div>
          </div>
        </footer>

        <AmbientPlayer />

        <GuestbookModal
          isOpen={guestbookOpen}
          onClose={() => setGuestbookOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
