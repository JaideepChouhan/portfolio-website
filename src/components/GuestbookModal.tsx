import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { LogOut, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { auth, db, googleProvider, OWNER_EMAIL } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';
import { validateGuestbookInput } from '../utils/portfolioLogic';
import { useBodyScrollLock } from './PopOutOverlay';

interface GuestbookEntry {
  id: string;
  authorName: string;
  affiliation: string;
  message: string;
  createdAt?: Timestamp | null;
}

interface StoredContactNote {
  id: string;
  senderName: string;
  senderEmail: string;
  reason: string;
  message: string;
  createdAt?: Timestamp | null;
}

interface GuestbookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GuestbookModal({ isOpen, onClose }: GuestbookModalProps) {
  const [tab, setTab] = useState<'guestbook' | 'inbox'>('guestbook');
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [authorName, setAuthorName] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signedNotice, setSignedNotice] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [notes, setNotes] = useState<StoredContactNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  useBodyScrollLock(rendered);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setRendered(false), 320);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const isOwner = Boolean(
    user && user.emailVerified && user.email === OWNER_EMAIL
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const q = query(
        collection(db, 'guestbook'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const list: GuestbookEntry[] = snap.docs.map((d) => ({
        id: d.id,
        authorName: String(d.data().authorName ?? 'Visitor'),
        affiliation: String(d.data().affiliation ?? ''),
        message: String(d.data().message ?? ''),
        createdAt: (d.data().createdAt as Timestamp | null) ?? null,
      }));
      setEntries(list);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'guestbook');
      } catch {
        setLoadError('Unable to load studio guestbook signatures right now.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadOwnerNotes = useCallback(async () => {
    if (!isOwner) return;
    setNotesLoading(true);
    try {
      const q = query(
        collection(db, 'contactNotes'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      setNotes(
        snap.docs.map((d) => ({
          id: d.id,
          senderName: String(d.data().senderName ?? ''),
          senderEmail: String(d.data().senderEmail ?? ''),
          reason: String(d.data().reason ?? ''),
          message: String(d.data().message ?? ''),
          createdAt: (d.data().createdAt as Timestamp | null) ?? null,
        }))
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'contactNotes');
      } catch {
        setNotes([]);
      }
    } finally {
      setNotesLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    if (!isOpen) return;
    void loadEntries();
    if (isOwner && tab === 'inbox') {
      void loadOwnerNotes();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, loadEntries, isOwner, tab, loadOwnerNotes, onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSignedNotice(false);

    const validated = validateGuestbookInput({
      authorName,
      affiliation,
      message,
    });
    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    setSubmitting(true);
    try {
      const entryRef = doc(collection(db, 'guestbook'));
      await setDoc(entryRef, {
        ...validated.data,
        createdAt: serverTimestamp(),
      });
      setAuthorName('');
      setAffiliation('');
      setMessage('');
      setSignedNotice(true);
      await loadEntries();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'guestbook');
      } catch {
        setFormError('Could not save your signature right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (!isOwner) return;
    try {
      await deleteDoc(doc(db, 'guestbook', id));
      setEntries((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `guestbook/${id}`);
    }
  };

  const handleOwnerSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // Cancelled popup
    }
  };

  if (!rendered) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visitor Guestbook"
      className="fixed inset-0 z-50 flex justify-end overscroll-contain bg-[rgba(20,13,18,0.48)] backdrop-blur-[5px] transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col border-l border-white/90 bg-[rgba(255,255,255,0.84)] shadow-[-20px_0_54px_-18px_rgba(15,23,42,0.22)] backdrop-blur-2xl transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]"
        style={{ transform: visible ? 'translateX(0)' : 'translateX(100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[var(--hairline)] px-4 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.22em] text-[var(--gilt)]">
              Studio Ledger · Persistent Archive
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)] sm:text-[26px]">
              Visitor <span className="text-[var(--accent)]">Guestbook</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--hairline)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            aria-label="Close guestbook"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isOwner && (
          <div className="flex gap-6 border-b border-[var(--hairline)] px-6 pt-3 sm:px-8">
            <button
              type="button"
              onClick={() => setTab('guestbook')}
              className={`pb-2.5 text-xs uppercase tracking-[0.14em] ${
                tab === 'guestbook'
                  ? 'border-b-2 border-[var(--accent)] font-medium text-[var(--accent)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Signatures
            </button>
            <button
              type="button"
              onClick={() => setTab('inbox')}
              className={`pb-2.5 text-xs uppercase tracking-[0.14em] ${
                tab === 'inbox'
                  ? 'border-b-2 border-[var(--accent)] font-medium text-[var(--accent)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Private Notes
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
          {tab === 'guestbook' ? (
            <>
              <form
                onSubmit={(e) => void handleSubmit(e)}
                className="space-y-4 border-b border-[var(--hairline)] pb-7"
                noValidate
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gb-name" className="block font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[var(--gilt)]">
                      Name
                    </label>
                    <input
                      id="gb-name"
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full border-b border-[var(--hairline)] bg-transparent py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="gb-city" className="block font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[var(--gilt)]">
                      Role or City (Optional)
                    </label>
                    <input
                      id="gb-city"
                      type="text"
                      value={affiliation}
                      onChange={(e) => setAffiliation(e.target.value)}
                      placeholder="Engineer · Jaipur"
                      className="mt-1.5 w-full border-b border-[var(--hairline)] bg-transparent py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="gb-message" className="block font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[var(--gilt)]">
                    Leave a short note
                  </label>
                  <textarea
                    id="gb-message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="A thought on the studio, a robot, or simply hello..."
                    className="mt-1.5 w-full resize-none border-b border-[var(--hairline)] bg-transparent py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#8A2D1E]">
                    {formError}
                  </p>
                )}

                {signedNotice && (
                  <p role="status" className="text-xs text-[var(--accent)]">
                    Thank you for signing the atelier guestbook.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="border border-[var(--accent)] bg-[var(--accent)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {submitting ? 'Signing…' : 'Sign Guestbook'}
                </button>
              </form>

              <div className="mt-6">
                {loading ? (
                  <p className="py-8 text-center font-editorial text-base text-[var(--muted)]">
                    Opening ledger pages…
                  </p>
                ) : loadError ? (
                  <p className="py-6 text-sm text-[#8A2D1E]">{loadError}</p>
                ) : entries.length === 0 ? (
                  <p className="py-10 text-center font-editorial text-lg text-[var(--muted)]">
                    The first page is waiting for your signature.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--hairline)]/80">
                    {entries.map((entry) => (
                      <li key={entry.id} className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-display text-base font-semibold text-[var(--ink)]">
                              {entry.authorName}
                            </p>
                            {entry.affiliation && (
                              <p className="font-mono-archival text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--gilt)]">
                                {entry.affiliation}
                              </p>
                            )}
                          </div>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteEntry(entry.id)}
                              className="p-1.5 text-[#8A2D1E] hover:bg-[var(--band)]"
                              aria-label={`Remove signature by ${entry.authorName}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="mt-2 font-editorial text-[15.5px] leading-relaxed text-[var(--ink-soft)]">
                          “{entry.message}”
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <div>
              {notesLoading ? (
                <p className="py-8 text-center font-editorial text-base text-[var(--muted)]">
                  Loading private correspondence…
                </p>
              ) : notes.length === 0 ? (
                <p className="py-10 text-center font-editorial text-lg text-[var(--muted)]">
                  No correspondence notes received yet.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--hairline)]">
                  {notes.map((n) => (
                    <li key={n.id} className="py-5">
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
                        <p className="font-display text-base font-semibold text-[var(--ink)]">{n.senderName}</p>
                        <span className="font-mono-archival text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--gilt)]">
                          {n.reason}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[var(--accent)]">{n.senderEmail}</p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-soft)]">
                        {n.message}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--hairline)] bg-[var(--band)]/65 px-4 py-3.5 text-xs sm:px-8">
          {user ? (
            <>
              <span className="truncate text-[var(--ink-soft)]">
                {isOwner ? 'Signed in as studio owner' : `Signed in: ${user.email ?? 'Guest'}`}
              </span>
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="inline-flex shrink-0 items-center gap-1.5 font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] hover:text-[var(--accent)]"
              >
                <LogOut className="h-3 w-3" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <span className="text-[11px] text-[var(--muted)]">
                Public ledger · Owner moderation
              </span>
              <button
                type="button"
                onClick={() => void handleOwnerSignIn()}
                className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] underline underline-offset-2 hover:opacity-75"
              >
                Owner Sign-In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
