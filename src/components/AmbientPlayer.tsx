import { Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface ChamberPiece {
  id: string;
  title: string;
  subtitle: string;
  tempoMs: number;
  progression: number[][];
}

// Gentle classical-inspired voicings synthesized locally with Web Audio API (no external URLs)
const CHAMBER_PIECES: ChamberPiece[] = [
  {
    id: 'nocturne-f',
    title: 'Nocturne in F',
    subtitle: 'Felt Piano · Study I',
    tempoMs: 1180,
    progression: [
      [174.61, 220.0, 261.63, 349.23, 440.0], // Fmaj
      [146.83, 220.0, 261.63, 329.63, 392.0], // Dm7
      [196.0, 233.08, 293.66, 349.23, 440.0], // Gm9
      [130.81, 196.0, 233.08, 293.66, 329.63], // C7
    ],
  },
  {
    id: 'atelier-d',
    title: 'Atelier Study in D',
    subtitle: 'Warm Strings · Study II',
    tempoMs: 1320,
    progression: [
      [146.83, 220.0, 293.66, 369.99, 440.0], // Dmaj
      [123.47, 185.0, 246.94, 293.66, 369.99], // Bm7
      [196.0, 246.94, 293.66, 369.99, 493.88], // Gmaj7
      [110.0, 164.81, 220.0, 277.18, 329.63], // A
    ],
  },
];

export function AmbientPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [pieceIndex, setPieceIndex] = useState(0);
  const [volume, setVolume] = useState(0.42);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const currentPiece = CHAMBER_PIECES[pieceIndex];

  const stopScheduler = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      const ctx = new AudioCtor();
      const master = ctx.createGain();
      master.gain.value = muted ? 0 : volume * 0.24;

      // Soft warm chamber low-pass filter
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.6;

      master.connect(filter);
      filter.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }
    return audioCtxRef.current;
  }, [muted, volume]);

  const playNote = useCallback((ctx: AudioContext, dest: AudioNode, freq: number, duration: number, level: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(dest);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }, []);

  const startPlayback = useCallback(
    async (piece: ChamberPiece) => {
      const ctx = ensureAudio();
      if (!ctx || !masterGainRef.current) return;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      stopScheduler();

      const tick = () => {
        if (!masterGainRef.current || !audioCtxRef.current) return;
        const chordIdx = Math.floor(stepRef.current / 4) % piece.progression.length;
        const arpIdx = stepRef.current % 4;
        const chord = piece.progression[chordIdx];

        if (arpIdx === 0) {
          // Warm bass root sustaining through the measure
          playNote(audioCtxRef.current, masterGainRef.current, chord[0], piece.tempoMs * 0.0042, 0.34);
          playNote(audioCtxRef.current, masterGainRef.current, chord[1], piece.tempoMs * 0.0036, 0.18);
        }

        const melodyFreq = chord[(arpIdx + 1) % chord.length];
        playNote(
          audioCtxRef.current,
          masterGainRef.current,
          melodyFreq * (arpIdx === 3 ? 1.0 : 1.0),
          piece.tempoMs * 0.0024,
          0.2
        );

        stepRef.current += 1;
      };

      tick();
      timerRef.current = window.setInterval(tick, piece.tempoMs);
    },
    [ensureAudio, playNote, stopScheduler]
  );

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const target = muted ? 0 : volume * 0.24;
      masterGainRef.current.gain.setTargetAtTime(target, audioCtxRef.current.currentTime, 0.12);
    }
  }, [volume, muted]);

  useEffect(() => {
    if (isPlaying) {
      void startPlayback(currentPiece);
    } else {
      stopScheduler();
    }
    return stopScheduler;
  }, [isPlaying, currentPiece, startPlayback, stopScheduler]);

  useEffect(() => {
    return () => {
      stopScheduler();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopScheduler]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleNextPiece = () => {
    stepRef.current = 0;
    setPieceIndex((prev) => (prev + 1) % CHAMBER_PIECES.length);
  };

  return (
    <div
      className="fixed bottom-3 right-3 z-30 flex max-w-[calc(100vw-1.5rem)] items-center gap-2 border border-[var(--hairline)] bg-[var(--paper)]/96 px-2 py-1.5 shadow-[0_14px_30px_-14px_rgba(27,20,17,0.32)] backdrop-blur-sm sm:bottom-4 sm:right-4 sm:px-3 sm:py-2"
      role="region"
      aria-label="Ambient classical music player"
    >
      <button
        type="button"
        onClick={handleTogglePlay}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
        aria-label={isPlaying ? 'Pause ambient classical music' : 'Play ambient classical music'}
      >
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
      </button>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className={`${expanded ? 'flex' : 'hidden sm:flex'} flex-col text-left leading-tight focus:outline-none`}
        aria-expanded={expanded}
        title="Toggle audio controls"
      >
        <span className="font-editorial text-[14.5px] font-semibold text-[var(--ink)] whitespace-nowrap">
          {currentPiece.title}
        </span>
        <span className="font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.12em] text-[var(--gilt)] whitespace-nowrap">
          {isPlaying ? 'Playing' : 'Ambient Audio'}
        </span>
      </button>

      {expanded && (
        <div className="ml-1 flex items-center gap-2 border-l border-[var(--hairline)] pl-2.5">
          <button
            type="button"
            onClick={handleNextPiece}
            className="inline-flex h-7 w-7 items-center justify-center text-[var(--ink-soft)] transition-colors hover:text-[var(--accent)]"
            aria-label="Next chamber study"
            title="Switch piece"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            className="inline-flex h-7 w-7 items-center justify-center text-[var(--ink-soft)] transition-colors hover:text-[var(--accent)]"
            aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="hidden h-1 w-16 cursor-pointer accent-[var(--accent)] sm:block"
            aria-label="Ambient audio volume"
          />
        </div>
      )}
    </div>
  );
}
