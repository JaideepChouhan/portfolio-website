import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

let activeScrollLocks = 0;
let savedScrollY = 0;
let savedBodyStyles: {
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
  overflow: string;
  paddingRight: string;
} | null = null;
let savedHtmlOverflow = '';

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    if (activeScrollLocks === 0) {
      savedScrollY = window.scrollY;
      savedHtmlOverflow = document.documentElement.style.overflow;
      savedBodyStyles = {
        position: document.body.style.position,
        top: document.body.style.top,
        left: document.body.style.left,
        right: document.body.style.right,
        width: document.body.style.width,
        overflow: document.body.style.overflow,
        paddingRight: document.body.style.paddingRight,
      };

      const scrollbarWidth = Math.max(
        0,
        window.innerWidth - document.documentElement.clientWidth
      );

      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    activeScrollLocks += 1;

    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0 && savedBodyStyles) {
        const yToRestore = savedScrollY;
        document.documentElement.style.overflow = savedHtmlOverflow;
        document.body.style.position = savedBodyStyles.position;
        document.body.style.top = savedBodyStyles.top;
        document.body.style.left = savedBodyStyles.left;
        document.body.style.right = savedBodyStyles.right;
        document.body.style.width = savedBodyStyles.width;
        document.body.style.overflow = savedBodyStyles.overflow;
        document.body.style.paddingRight = savedBodyStyles.paddingRight;
        savedBodyStyles = null;
        window.scrollTo({ top: yToRestore, behavior: 'auto' });
      }
    };
  }, [locked]);
}

function getPreferredReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface RectSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function snapshotElementRect(el: HTMLElement | null): RectSnapshot | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function computeFlipTransform(
  origin: RectSnapshot | null,
  target: RectSnapshot
): { transform: string; scale: number } {
  if (!origin || target.width === 0 || target.height === 0) {
    return {
      transform: 'translate3d(0px, 24px, 0px) scale(0.92)',
      scale: 0.92,
    };
  }
  const originCx = origin.left + origin.width / 2;
  const originCy = origin.top + origin.height / 2;
  const targetCx = target.left + target.width / 2;
  const targetCy = target.top + target.height / 2;

  const dx = originCx - targetCx;
  const dy = originCy - targetCy;

  const scaleX = origin.width / target.width;
  const scaleY = origin.height / target.height;
  // Uniform aspect-preserving scale prevents distorted text/photos during flight
  const scale = Math.max(0.16, Math.min(0.92, Math.min(scaleX, scaleY)));

  return {
    transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`,
    scale,
  };
}

interface PopOutOverlayProps {
  /** Whether the modal should be open (starts exit animation when flipped to false) */
  isOpen: boolean;
  /** Called once the exit animation has completed and the overlay is ready to unmount */
  onCloseComplete: () => void;
  /** Called when the user requests closing (backdrop click or Escape key) */
  onRequestClose: () => void;
  /** Live source element to animate out of and fly back home to */
  originEl: HTMLElement | null;
  /** Fallback rect captured at the instant the card/button was clicked */
  originRect: RectSnapshot | null;
  /** Accessible dialog label */
  ariaLabel: string;
  /** Optional class override on the fixed backdrop wrapper */
  backdropClassName?: string;
  /** Optional class override on the animated dialog card wrapper */
  panelClassName?: string;
  children: ReactNode;
}

const OPEN_DURATION_MS = 460;
const CLOSE_DURATION_MS = 380;

export function PopOutOverlay({
  isOpen,
  onCloseComplete,
  onRequestClose,
  originEl,
  originRect,
  ariaLabel,
  backdropClassName = 'bg-black/62 backdrop-blur-[4px]',
  panelClassName = '',
  children,
}: PopOutOverlayProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'measuring' | 'entering' | 'open' | 'exiting'>('measuring');
  const [flipTransform, setFlipTransform] = useState<string>('translate3d(0px, 24px, 0px) scale(0.92)');
  const reducedMotionRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useBodyScrollLock(true);

  // Escape key closes smoothly back to home position
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onRequestClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onRequestClose]);

  // Measure target resting rect before first paint and launch FLIP enter animation
  useLayoutEffect(() => {
    reducedMotionRef.current = getPreferredReducedMotion();
    const panel = panelRef.current;
    if (!panel) {
      setPhase('open');
      return;
    }

    if (reducedMotionRef.current) {
      setPhase('open');
      return;
    }

    // Measure untransformed resting box
    const rect = panel.getBoundingClientRect();
    const target: RectSnapshot = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
    const source = snapshotElementRect(originEl) ?? originRect;
    const { transform } = computeFlipTransform(source, target);

    setFlipTransform(transform);
    setPhase('entering');

    rafRef.current = window.requestAnimationFrame(() => {
      // Force one reflow frame so browser commits the origin transform before animating to center
      void panel.offsetWidth;
      rafRef.current = window.requestAnimationFrame(() => {
        setPhase('open');
      });
    });

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // Only run once when overlay mounts for a selected item
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger return-to-home animation when isOpen turns false
  useEffect(() => {
    if (isOpen) return;

    if (reducedMotionRef.current) {
      onCloseComplete();
      return;
    }

    const panel = panelRef.current;
    if (panel) {
      const rect = panel.getBoundingClientRect();
      // Only recompute target if panel is currently resting at scale(1)
      if (phase === 'open') {
        const target: RectSnapshot = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };
        const source = snapshotElementRect(originEl) ?? originRect;
        const { transform } = computeFlipTransform(source, target);
        setFlipTransform(transform);
      }
    }

    setPhase('exiting');

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onCloseComplete();
    }, CLOSE_DURATION_MS);

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const isVisible = phase === 'open';
  const isExiting = phase === 'exiting';
  const isMeasuring = phase === 'measuring';

  const backdropStyle: CSSProperties = reducedMotionRef.current
    ? { opacity: isOpen ? 1 : 0 }
    : {
        opacity: isVisible ? 1 : 0,
        transition: `opacity ${isExiting ? CLOSE_DURATION_MS - 40 : 320}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      };

  const panelStyle: CSSProperties = reducedMotionRef.current
    ? { opacity: 1, transform: 'none' }
    : {
        transformOrigin: 'center center',
        transform: isVisible ? 'translate3d(0px, 0px, 0px) scale(1)' : flipTransform,
        opacity: isMeasuring ? 0 : isExiting ? 0.14 : isVisible ? 1 : 0.88,
        transition:
          phase === 'entering' || phase === 'measuring'
            ? 'none'
            : isExiting
              ? `transform ${CLOSE_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${CLOSE_DURATION_MS}ms cubic-bezier(0.45, 0, 0.75, 1)`
              : `transform ${OPEN_DURATION_MS}ms cubic-bezier(0.19, 1, 0.22, 1), opacity 220ms ease-out`,
        willChange: 'transform, opacity',
      };

  const overlayNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      className={`fixed inset-0 z-50 flex items-center justify-center overscroll-contain p-3 sm:p-4 md:p-8 ${backdropClassName}`}
      style={backdropStyle}
      onClick={onRequestClose}
    >
      <div
        ref={panelRef}
        className={panelClassName}
        style={panelStyle}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  if (typeof document === 'undefined') return overlayNode;
  return createPortal(overlayNode, document.body);
}
