import { REPO_IMAGES } from '../data/portfolioData';
import type { RepoItem } from '../utils/portfolioLogic';

type VisualKey = NonNullable<RepoItem['visualKey']>;

interface RepoPlateArtProps {
  visualKey?: VisualKey;
  label: string;
  image?: string;
}

export function RepoPlateArt({
  visualKey = 'sketch',
  label,
  image,
}: RepoPlateArtProps) {
  const src = image || REPO_IMAGES[visualKey] || REPO_IMAGES.sketch;

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--band)]">
      <img
        src={src}
        alt={`${label} studio plate`}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.045]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[var(--gilt)]/20"
      />
    </div>
  );
}
