export type RepoCategory =
  | 'All'
  | 'Robotics & ROS 2'
  | 'AI & Perception'
  | 'Embedded'
  | 'Creative';

export type ContactReason =
  | 'Collaboration'
  | 'Robotics Role'
  | 'Event'
  | 'Research'
  | 'Just Say Hi';

export interface RepoItem {
  id: number | string;
  name: string;
  description: string;
  language: string;
  stars: number;
  forks?: number;
  htmlUrl: string;
  topics?: string[];
  updatedAt?: string;
  category?: Exclude<RepoCategory, 'All'>;
  visualKey?:
    | 'hexapod'
    | 'voice'
    | 'lidar'
    | 'arm'
    | 'circuit'
    | 'radar'
    | 'slam'
    | 'grid'
    | 'sketch';
  image?: string;
  featured?: boolean;
}

export const CONTACT_REASONS: ContactReason[] = [
  'Collaboration',
  'Robotics Role',
  'Event',
  'Research',
  'Just Say Hi',
];

export const WHATSAPP_NUMBER_E164 = '917878944425';

export function categorizeRepo(
  repo: Pick<RepoItem, 'name' | 'description' | 'language' | 'topics' | 'category'>
): Exclude<RepoCategory, 'All'> {
  if (repo.category) return repo.category;

  const haystack = [
    repo.name,
    repo.description,
    repo.language,
    ...(repo.topics ?? []),
  ]
    .join(' ')
    .toLowerCase();

  if (
    /ros\s?2|ros2|hexapod|slam|nav2|biped|kinect|drone|uav|usgv|rws|turret|robotic-arm|legged|spark/.test(
      haystack
    )
  ) {
    return 'Robotics & ROS 2';
  }
  if (
    /pytorch|pointnet|lidar|yolo|opencv|vision|perception|voice|pipecat|detroit|llm|ai|ml|drainage|neural|dtm/.test(
      haystack
    )
  ) {
    return 'AI & Perception';
  }
  if (
    /arduino|esp32|stm32|embedded|earthing|sensor|uart|spi|i2c|can|power-grid|angad|hardware|pcb|iot|c\+\+/.test(
      haystack
    )
  ) {
    return 'Embedded';
  }
  return 'Creative';
}

export function filterRepos(repos: RepoItem[], category: RepoCategory): RepoItem[] {
  if (category === 'All') return repos;
  return repos.filter((repo) => categorizeRepo(repo) === category);
}

export interface BookSheetState {
  angleDeg: number; // 0 (flat right) -> -180 (flipped flat left)
  zIndex: number;
  shadowOpacity: number;
  sheenOpacity: number;
}

/**
 * Pure frame-by-frame physics for a true open-book spread flipping right-to-left.
 * Each sheet turns strictly linearly/smoothly with scrollProgress so micro-scrolls
 * immediately show partial views of underlying certificates.
 */
export function computeBookSpreadState(
  scrollProgress: number,
  sheetCount: number
): {
  activeSpread: number;
  continuousTurn: number;
  sheets: BookSheetState[];
} {
  const safeCount = Math.max(1, Math.floor(sheetCount));
  const clamped = Math.min(1, Math.max(0, Number.isFinite(scrollProgress) ? scrollProgress : 0));
  const continuousTurn = clamped * safeCount;
  const activeSpread = Math.min(safeCount, Math.round(continuousTurn));

  const sheets: BookSheetState[] = [];
  for (let i = 0; i < safeCount; i++) {
    // Raw linear segment [0..1] gives immediate tactile response to every tiny scroll step
    const local = Math.min(1, Math.max(0, continuousTurn - i));
    // Gentle sine-influenced easing so turning feels weighted yet immediately responsive
    const angleDeg = Number((-local * 180).toFixed(3));
    const radians = (Math.abs(angleDeg) * Math.PI) / 180;
    const arc = Math.sin(radians);

    // Leaves still on the right stack top-down (sheet 0 topmost).
    // Once past -90deg over the spine, turned leaves stack bottom-up on the left.
    const zIndex = angleDeg <= -90 ? i + 1 : safeCount - i;

    sheets.push({
      angleDeg,
      zIndex,
      shadowOpacity: Number((arc * 0.42).toFixed(3)),
      sheenOpacity: Number((arc * 0.2).toFixed(3)),
    });
  }

  return { activeSpread, continuousTurn, sheets };
}

export function formatPlateNumber(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const clamped = Math.min(safeTotal, Math.max(1, index + 1));
  return `${String(clamped).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}

export function buildWhatsAppConnectUrl(params: {
  name: string;
  reason: ContactReason;
  context: string;
}): { ok: true; url: string; preview: string } | { ok: false; error: string } {
  const name = params.name.trim();
  const context = params.context.trim();

  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: 'Please share your name (2–80 characters).' };
  }
  if (!CONTACT_REASONS.includes(params.reason)) {
    return { ok: false, error: 'Please select a reason for reaching out.' };
  }
  if (context.length < 8 || context.length > 500) {
    return { ok: false, error: 'Please add a brief note (at least 8 characters).' };
  }

  const preview = `Hello Jaideep, I'm ${name}. I'm reaching out regarding: ${params.reason}.\n\n${context}`;
  const url = `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(preview)}`;
  return { ok: true, url, preview };
}

export function validateGuestbookInput(input: {
  authorName: string;
  affiliation: string;
  message: string;
}):
  | { ok: true; data: { authorName: string; affiliation: string; message: string } }
  | { ok: false; error: string } {
  const authorName = input.authorName.trim();
  const affiliation = input.affiliation.trim();
  const message = input.message.trim();

  if (authorName.length < 2 || authorName.length > 60) {
    return { ok: false, error: 'Name must be between 2 and 60 characters.' };
  }
  if (affiliation.length > 60) {
    return { ok: false, error: 'City or studio note must be 60 characters or fewer.' };
  }
  if (message.length < 4 || message.length > 320) {
    return { ok: false, error: 'Please write between 4 and 320 characters for your signature.' };
  }
  return { ok: true, data: { authorName, affiliation, message } };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactNoteInput(input: {
  senderName: string;
  senderEmail: string;
  reason: ContactReason;
  message: string;
}):
  | {
      ok: true;
      data: {
        senderName: string;
        senderEmail: string;
        reason: ContactReason;
        message: string;
      };
    }
  | { ok: false; error: string } {
  const senderName = input.senderName.trim();
  const senderEmail = input.senderEmail.trim();
  const message = input.message.trim();

  if (senderName.length < 2 || senderName.length > 80) {
    return { ok: false, error: 'Name must be between 2 and 80 characters.' };
  }
  if (senderEmail.length < 5 || senderEmail.length > 120 || !EMAIL_PATTERN.test(senderEmail)) {
    return { ok: false, error: 'Please enter a valid reply email address.' };
  }
  if (!CONTACT_REASONS.includes(input.reason)) {
    return { ok: false, error: 'Please select a topic for your note.' };
  }
  if (message.length < 8 || message.length > 1200) {
    return { ok: false, error: 'Please write between 8 and 1,200 characters.' };
  }
  return {
    ok: true,
    data: { senderName, senderEmail, reason: input.reason, message },
  };
}
