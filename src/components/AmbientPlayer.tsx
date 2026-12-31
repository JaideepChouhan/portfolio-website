import { Music, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface ChamberPiece {
  id: string;
  title: string;
  instrument: string;
  tempoMs: number;
  filterHz: number;
  oscType: OscillatorType;
  overtoneType: OscillatorType;
  overtoneGain: number;
  attackSec: number;
  progression: number[][];
}

// Five soft, minimalist classical-inspired studies synthesized locally with Web Audio API
const CHAMBER_PIECES: ChamberPiece[] = [
  {
    id: 'nocturne-f',
    title: 'Nocturne in F',
    instrument: 'Felt Piano',
    tempoMs: 1220,
    filterHz: 1120,
    oscType: 'sine',
    overtoneType: 'triangle',
    overtoneGain: 0.14,
    attackSec: 0.08,
    progression: [
      [174.61, 220.0, 261.63, 349.23, 440.0], // Fmaj7
      [146.83, 220.0, 261.63, 329.63, 392.0], // Dm9
      [196.0, 233.08, 293.66, 349.23, 440.0], // Gm9
      [130.81, 196.0, 233.08, 293.66, 329.63], // C9
    ],
  },
  {
    id: 'atelier-d',
    title: 'Atelier Study in D',
    instrument: 'Warm Strings',
    tempoMs: 1460,
    filterHz: 940,
    oscType: 'triangle',
    overtoneType: 'sine',
    overtoneGain: 0.18,
    attackSec: 0.28,
    progression: [
      [146.83, 220.0, 293.66, 369.99, 440.0], // Dmaj
      [123.47, 185.0, 246.94, 293.66, 369.99], // Bm7
      [196.0, 246.94, 293.66, 369.99, 493.88], // Gmaj7
      [110.0, 164.81, 220.0, 277.18, 329.63], // A
    ],
  },
  {
    id: 'moonlight-rain',
    title: 'Moonlight Rain',
    instrument: 'Soft Keys',
    tempoMs: 1340,
    filterHz: 1260,
    oscType: 'sine',
    overtoneType: 'sine',
    overtoneGain: 0.1,
    attackSec: 0.12,
    progression: [
      [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
      [174.61, 220.0, 261.63, 329.63, 440.0], // Fmaj7
      [130.81, 196.0, 246.94, 293.66, 392.0], // Cmaj9
      [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
    ],
  },
  {
    id: 'ivory-stillness',
    title: 'Ivory Stillness',
    instrument: 'Glass Harp',
    tempoMs: 1580,
    filterHz: 1520,
    oscType: 'sine',
    overtoneType: 'sine',
    overtoneGain: 0.22,
    attackSec: 0.22,
    progression: [
      [155.56, 233.08, 293.66, 349.23, 466.16], // Ebmaj9
      [130.81, 196.0, 233.08, 293.66, 392.0], // Cm9
      [207.65, 261.63, 311.13, 392.0, 466.16], // Abmaj9
      [116.54, 174.61, 233.08, 261.63, 349.23], // Bbsus2
    ],
  },
  {
    id: 'velvet-dusk',
    title: 'Velvet Dusk',
    instrument: 'Chamber Cello',
    tempoMs: 1680,
    filterHz: 760,
    oscType: 'triangle',
    overtoneType: 'sine',
    overtoneGain: 0.12,
    attackSec: 0.34,
    progression: [
      [98.0, 146.83, 196.0, 233.08, 293.66], // Gm
      [155.56, 196.0, 233.08, 293.66, 349.23], // Ebmaj9
      [116.54, 174.61, 233.08, 293.66, 349.23], // Bb
      [87.31, 130.81, 174.61, 220.0, 261.63], // F
    ],
  },
];

export function AmbientPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [pieceIndex, setPieceIndex] = useState(0);
  const [volume, setVolume] = useState(0.42);
  const [muted, setMuted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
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

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = currentPiece.filterHz;
      filter.Q.value = 0.65;

      master.connect(filter);
      filter.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
      filterRef.current = filter;
    }
    return audioCtxRef.current;
  }, [muted, volume, currentPiece.filterHz]);

  const playNote = useCallback(
    (ctx: AudioContext, dest: AudioNode, freq: number, duration: number, level: number, piece: ChamberPiece) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = piece.oscType;
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = piece.overtoneType;
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = piece.overtoneGain;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + piece.attackSec);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(dest);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + duration + 0.08);
      harmonic.stop(now + duration + 0.08);
    },
    []
  );

  const startPlayback = useCallback(
    async (piece: ChamberPiece) => {
      const ctx = ensureAudio();
      if (!ctx || !masterGainRef.current) return;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (filterRef.current) {
        filterRef.current.frequency.setTargetAtTime(piece.filterHz, ctx.currentTime, 0.25);
      }
      stopScheduler();

      const tick = () => {
        if (!masterGainRef.current || !audioCtxRef.current) return;
        const chordIdx = Math.floor(stepRef.current / 4) % piece.progression.length;
        const arpIdx = stepRef.current % 4;
        const chord = piece.progression[chordIdx];

        if (arpIdx === 0) {
          playNote(audioCtxRef.current, masterGainRef.current, chord[0], piece.tempoMs * 0.0044, 0.34, piece);
          playNote(audioCtxRef.current, masterGainRef.current, chord[1], piece.tempoMs * 0.0038, 0.18, piece);
        }

        const melodyFreq = chord[(arpIdx + 1) % chord.length];
        playNote(
          audioCtxRef.current,
          masterGainRef.current,
          melodyFreq,
          piece.tempoMs * 0.0026,
          0.19,
          piece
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
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      stopScheduler();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopScheduler]);

  const handleSelectTrack = (index: number) => {
    if (index === pieceIndex && isPlaying) {
      setIsPlaying(false);
      return;
    }
    stepRef.current = 0;
    setPieceIndex(index);
    setIsPlaying(true);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end sm:bottom-5 sm:right-5"
      role="region"
      aria-label="Ambient classical music player"
    >
      {/* Curved Thick-Glass Song Selector Popover */}
      {menuOpen && (
        <div
          className="glass-popup animate-roadmap-pop mb-2.5 w-[248px] rounded-[22px] border-[1.5px] border-white/85 p-3.5"
          style={{ transformOrigin: 'bottom right' }}
        >
          <div className="flex items-center justify-between border-b border-[var(--hairline)]/70 pb-2.5">
            <span className="font-mono-archival text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--gilt)]">
              Soft Soundscapes
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--band)] hover:text-[var(--ink)]"
              aria-label="Close music menu"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <ul className="mt-2 space-y-1">
            {CHAMBER_PIECES.map((piece, idx) => {
              const isCurrent = idx === pieceIndex;
              const isTrackPlaying = isCurrent && isPlaying;
              return (
                <li key={piece.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectTrack(idx)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-[14px] px-3 py-2 text-left transition-colors ${
                      isCurrent
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'text-[var(--ink)] hover:bg-[var(--band)]/75'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-editorial text-[13.5px] font-semibold leading-snug">
                        {piece.title}
                      </span>
                      <span
                        className={`block font-mono-archival text-[9px] uppercase tracking-[0.12em] ${
                          isCurrent ? 'text-[var(--gilt-bright)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {piece.instrument}
                      </span>
                    </span>
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                      {isTrackPlaying ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3 translate-x-[0.5px]" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Minimal Volume Strip */}
          <div className="mt-3 flex items-center gap-2.5 border-t border-[var(--hairline)]/70 pt-2.5">
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-[var(--ink-soft)] transition-colors hover:text-[var(--accent)]"
              aria-label={muted ? 'Unmute ambient music' : 'Mute ambient music'}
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
              className="h-1 flex-1 cursor-pointer accent-[var(--accent)]"
              aria-label="Ambient music volume"
            />
          </div>
        </div>
      )}

      {/* Minimalistic Fixed "Music" Capsule Button */}
      <div className="glass-header flex items-center gap-1 p-1">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm transition-colors hover:bg-[var(--accent-hover)]"
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          title={isPlaying ? 'Pause music' : 'Play music'}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="relative z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
        >
          <Music className="h-3.5 w-3.5 text-[var(--gilt)]" />
          <span>Music</span>
        </button>
      </div>
    </div>
  );
}
