import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full parchment-sheet p-10 text-center">
            <p className="font-mono-archival text-xs uppercase tracking-[0.2em] text-[var(--gilt)]">
              Atelier Notice
            </p>
            <h1 className="mt-3 text-3xl text-[var(--ink)]">Something paused on the desk.</h1>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              The exhibition encountered an interruption. Please refresh the page to return to the studio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-7 inline-flex items-center justify-center border border-[var(--accent)] bg-[var(--accent)] px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
