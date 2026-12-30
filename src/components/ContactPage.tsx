import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PROFILE } from '../data/portfolioData';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';
import {
  buildWhatsAppConnectUrl,
  CONTACT_REASONS,
  validateContactNoteInput,
  type ContactReason,
} from '../utils/portfolioLogic';

type ContactMode = 'note' | 'whatsapp';

export function ContactPage() {
  const [mode, setMode] = useState<ContactMode>('note');
  const [copied, setCopied] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [noteReason, setNoteReason] = useState<ContactReason>('Collaboration');
  const [noteMessage, setNoteMessage] = useState('');
  const [noteError, setNoteError] = useState('');
  const [noteSuccess, setNoteSuccess] = useState(false);
  const [submittingNote, setSubmittingNote] = useState(false);

  const [waName, setWaName] = useState('');
  const [waReason, setWaReason] = useState<ContactReason>('Collaboration');
  const [waContext, setWaContext] = useState('');
  const [waError, setWaError] = useState('');
  const [waDraft, setWaDraft] = useState<{ url: string; preview: string } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNoteError('');
    setNoteSuccess(false);

    const validated = validateContactNoteInput({
      senderName,
      senderEmail,
      reason: noteReason,
      message: noteMessage,
    });

    if (!validated.ok) {
      setNoteError(validated.error);
      return;
    }

    setSubmittingNote(true);
    try {
      const noteRef = doc(collection(db, 'contactNotes'));
      await setDoc(noteRef, {
        ...validated.data,
        createdAt: serverTimestamp(),
      });
      setSenderName('');
      setSenderEmail('');
      setNoteMessage('');
      setNoteSuccess(true);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'contactNotes');
      } catch {
        setNoteError('Unable to deliver your note right now. Please email directly instead.');
      }
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleWhatsAppDraft = (e: FormEvent) => {
    e.preventDefault();
    setWaError('');
    const result = buildWhatsAppConnectUrl({
      name: waName,
      reason: waReason,
      context: waContext,
    });
    if (!result.ok) {
      setWaError(result.error);
      setWaDraft(null);
      return;
    }
    setWaDraft({ url: result.url, preview: result.preview });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 animate-atelier-in sm:px-5 sm:pb-24 sm:pt-12 md:px-10 md:pt-16">
      <div className="border-b border-[var(--hairline)] pb-6 sm:pb-8">
        <p className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
          Room V · Correspondence Desk
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl md:text-[42px]">
          Write to the <span className="text-[var(--accent)]">Studio</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-soft)]">
          Send a note directly to my desk or prepare a brief <span className="royal-mark">WhatsApp introduction</span> explaining why you are reaching out.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 sm:mt-12 sm:gap-14 lg:grid-cols-12">
        <aside className="lg:col-span-5">
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.18em] text-[var(--gilt)]">
            Direct Channels
          </p>

          <div className="mt-5 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
            <div className="flex items-center justify-between gap-4 py-5">
              <div className="min-w-0">
                <span className="font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Electronic Mail
                </span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="mt-1 flex items-center gap-2 text-[13px] text-[var(--ink)] hover:text-[var(--accent)] break-all sm:text-sm"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--gilt)]" />
                  {PROFILE.email}
                </a>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--hairline)] text-[var(--ink-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                aria-label="Copy email address"
                title="Copy email"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>

            {[
              { label: 'LinkedIn', value: 'in/jd0214', href: PROFILE.links.linkedin },
              { label: 'GitHub', value: '@JaideepChouhan', href: PROFILE.links.github },
              { label: 'X (Twitter)', value: '@JDchouhan22', href: PROFILE.links.x },
              { label: 'Instagram', value: '@_jaideep_chouhan_', href: PROFILE.links.instagram },
            ].map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-4 transition-colors hover:text-[var(--accent)]"
              >
                <div>
                  <span className="block font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    {channel.label}
                  </span>
                  <span className="mt-0.5 block text-sm text-[var(--ink)] group-hover:text-[var(--accent)]">
                    {channel.value}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--gilt)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-[var(--muted)]">
            Direct WhatsApp details stay private on this page—switch to{' '}
            <button
              type="button"
              onClick={() => setMode('whatsapp')}
              className="text-[var(--accent)] underline underline-offset-2 hover:opacity-75"
            >
              WhatsApp Connect
            </button>{' '}
            to draft a brief introduction first.
          </p>
        </aside>

        <div className="mat-frame p-5 sm:p-10 lg:col-span-7">
          <div
            role="tablist"
            aria-label="Correspondence method"
            className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[var(--hairline)] pb-3 sm:flex-nowrap sm:gap-6 sm:pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'note'}
              onClick={() => setMode('note')}
              className={`relative inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] transition-colors sm:gap-2 sm:text-xs sm:tracking-[0.15em] ${
                mode === 'note' ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              Send Note
              {mode === 'note' && (
                <span className="absolute inset-x-0 -bottom-[13px] h-[2px] sm:-bottom-[17px]" style={{ backgroundColor: 'var(--accent)' }} />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'whatsapp'}
              onClick={() => setMode('whatsapp')}
              className={`relative inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] transition-colors sm:gap-2 sm:text-xs sm:tracking-[0.15em] ${
                mode === 'whatsapp' ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="sm:hidden">WhatsApp Connect</span>
              <span className="hidden sm:inline">Request WhatsApp Connect</span>
              {mode === 'whatsapp' && (
                <span className="absolute inset-x-0 -bottom-[13px] h-[2px] sm:-bottom-[17px]" style={{ backgroundColor: 'var(--accent)' }} />
              )}
            </button>
          </div>

          {mode === 'note' ? (
            <form onSubmit={(e) => void handleNoteSubmit(e)} className="mt-8 space-y-6" noValidate>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="note-name" className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                    Your Name
                  </label>
                  <input
                    id="note-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Ananya Verma"
                    className="mt-2 w-full border-b border-[var(--hairline)] bg-transparent py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="note-email" className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                    Reply Email
                  </label>
                  <input
                    id="note-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="ananya@example.com"
                    className="mt-2 w-full border-b border-[var(--hairline)] bg-transparent py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                  Topic
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CONTACT_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setNoteReason(reason)}
                      className={`border px-3 py-1.5 text-xs transition-colors ${
                        noteReason === reason
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--gilt)]'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="note-message" className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                  Why are you reaching out to me?
                </label>
                <textarea
                  id="note-message"
                  rows={4}
                  required
                  value={noteMessage}
                  onChange={(e) => setNoteMessage(e.target.value)}
                  placeholder="Share a brief note about your project, role, event, or idea..."
                  className="mt-2 w-full resize-none border-b border-[var(--hairline)] bg-transparent py-2.5 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {noteError && (
                <p role="alert" className="text-xs text-[#8A2D1E]">
                  {noteError}
                </p>
              )}

              {noteSuccess && (
                <div role="status" className="border border-[var(--accent)]/30 bg-[var(--band)]/70 px-4 py-3 text-sm text-[var(--accent)]">
                  Your note has been sealed and saved to the studio desk. I will respond via email soon.
                </div>
              )}

              <button
                type="submit"
                disabled={submittingNote}
                className="inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submittingNote ? 'Delivering…' : 'Send Note'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleWhatsAppDraft} className="mt-8 space-y-6" noValidate>
              <div>
                <label htmlFor="wa-name" className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                  Your Name
                </label>
                <input
                  id="wa-name"
                  type="text"
                  required
                  value={waName}
                  onChange={(e) => {
                    setWaName(e.target.value);
                    setWaDraft(null);
                  }}
                  placeholder="Rohan Kulkarni"
                  className="mt-2 w-full border-b border-[var(--hairline)] bg-transparent py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <span className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                  Reason for Connect
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CONTACT_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => {
                        setWaReason(reason);
                        setWaDraft(null);
                      }}
                      className={`border px-3 py-1.5 text-xs transition-colors ${
                        waReason === reason
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--gilt)]'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="wa-context" className="block font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                  Brief context before connecting
                </label>
                <textarea
                  id="wa-context"
                  rows={3}
                  required
                  value={waContext}
                  onChange={(e) => {
                    setWaContext(e.target.value);
                    setWaDraft(null);
                  }}
                  placeholder="Mention how we met or what you would like to discuss on WhatsApp..."
                  className="mt-2 w-full resize-none border-b border-[var(--hairline)] bg-transparent py-2.5 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {waError && (
                <p role="alert" className="text-xs text-[#8A2D1E]">
                  {waError}
                </p>
              )}

              {!waDraft ? (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
                >
                  Prepare WhatsApp Request
                </button>
              ) : (
                <div className="space-y-4 border border-[var(--hairline)] bg-[var(--band)]/65 p-4 sm:p-5">
                  <p className="font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[var(--gilt)]">
                    Ready Draft Preview
                  </p>
                  <p className="whitespace-pre-line font-editorial text-[16px] leading-relaxed text-[var(--ink)]">
                    {waDraft.preview}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href={waDraft.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Open in WhatsApp
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setWaDraft(null)}
                      className="text-xs text-[var(--muted)] underline underline-offset-2 hover:text-[var(--ink)]"
                    >
                      Edit request
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
