import { ArrowUpRight, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CURATED_REPOS_FALLBACK, PROFILE } from '../data/portfolioData';
import {
  categorizeRepo,
  filterRepos,
  type RepoCategory,
  type RepoItem,
} from '../utils/portfolioLogic';
import { RepoPlateArt } from './RepoPlateArt';

const CATEGORIES: RepoCategory[] = [
  'All',
  'Robotics & ROS 2',
  'AI & Perception',
  'Embedded',
  'Creative',
];

function inferVisualKey(name: string, category: Exclude<RepoCategory, 'All'>): NonNullable<RepoItem['visualKey']> {
  const lower = name.toLowerCase();
  if (lower.includes('hexapod') || lower.includes('spark') || lower.includes('gait')) return 'hexapod';
  if (lower.includes('detroit') || lower.includes('voice')) return 'voice';
  if (lower.includes('slam') || lower.includes('vio')) return 'slam';
  if (lower.includes('kinect') || lower.includes('lidar') || lower.includes('dtm')) return 'lidar';
  if (lower.includes('angad') || lower.includes('grid')) return 'grid';
  if (lower.includes('rws') || lower.includes('turret') || lower.includes('yolo')) return 'radar';
  if (lower.includes('arm') || lower.includes('isaac')) return 'arm';
  if (lower.includes('earthing') || lower.includes('esp32')) return 'circuit';
  if (category === 'Robotics & ROS 2') return 'hexapod';
  if (category === 'AI & Perception') return 'lidar';
  if (category === 'Embedded') return 'circuit';
  return 'sketch';
}

interface GitHubApiRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  topics?: string[];
  updated_at?: string;
  fork: boolean;
}

export function GitHubPage() {
  const [repos, setRepos] = useState<RepoItem[]>(CURATED_REPOS_FALLBACK);
  const [activeCategory, setActiveCategory] = useState<RepoCategory>('All');
  const [loading, setLoading] = useState(true);
  const [sourceNote, setSourceNote] = useState<'live' | 'archive'>('archive');

  useEffect(() => {
    let cancelled = false;

    async function fetchRepos() {
      try {
        const response = await fetch(
          `https://api.github.com/users/${PROFILE.githubUsername}/repos?per_page=100&sort=updated`,
          { headers: { Accept: 'application/vnd.github+json' } }
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as GitHubApiRepo[];
        if (cancelled) return;

        const fallbackMap = new Map(
          CURATED_REPOS_FALLBACK.map((item) => [item.name.toLowerCase(), item])
        );

        const normalized: RepoItem[] = data
          .filter((r) => !r.fork)
          .map((r) => {
            const matched = fallbackMap.get(r.name.toLowerCase());
            const category = categorizeRepo({
              name: r.name,
              description: r.description || matched?.description || '',
              language: r.language || matched?.language || 'Code',
              topics: r.topics,
              category: matched?.category,
            });
            const rawDesc = r.description?.trim() ?? '';
            const bestDesc =
              rawDesc.length >= 35
                ? rawDesc
                : matched?.description ||
                  rawDesc ||
                  'Public engineering repository archived from the robotics studio.';
            return {
              id: r.id,
              name: r.name,
              description: bestDesc,
              language: r.language || matched?.language || 'Code',
              stars: r.stargazers_count,
              forks: r.forks_count,
              htmlUrl: r.html_url,
              topics: r.topics,
              updatedAt: r.updated_at,
              category,
              visualKey: matched?.visualKey ?? inferVisualKey(r.name, category),
              image: matched?.image,
              featured: matched?.featured ?? false,
            };
          });

        if (normalized.length > 0) {
          normalized.sort(
            (a, b) =>
              Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.stars - a.stars
          );
          setRepos(normalized);
          setSourceNote('live');
        }
      } catch {
        if (!cancelled) setSourceNote('archive');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchRepos();
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const map: Record<RepoCategory, number> = {
      All: repos.length,
      'Robotics & ROS 2': 0,
      'AI & Perception': 0,
      Embedded: 0,
      Creative: 0,
    };
    repos.forEach((repo) => {
      const cat = categorizeRepo(repo);
      map[cat] += 1;
    });
    return map;
  }, [repos]);

  const filtered = useMemo(
    () => filterRepos(repos, activeCategory),
    [repos, activeCategory]
  );

  return (
    <section className="mx-auto max-w-[1680px] px-4 pb-20 pt-8 animate-atelier-in sm:px-6 sm:pb-24 sm:pt-12 lg:px-8 xl:px-10 md:pt-16">
      <div className="flex flex-col justify-between gap-5 border-b border-[var(--hairline)] pb-6 sm:gap-6 sm:pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono-archival text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--gilt)]">
            Room II · Repository Index
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl md:text-[42px]">
            Public <span className="text-[var(--accent)]">GitHub</span> Archive
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-soft)]">
            Open-source repositories presented like exhibition cards—pairing <span className="royal-mark">studio plates</span> with concise engineering summaries.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 md:items-end">
          <a
            href={PROFILE.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border-b border-[var(--accent)] pb-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent)] transition-opacity hover:opacity-75"
          >
            @{PROFILE.githubUsername}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <span className="font-mono-archival text-[11px] text-[var(--muted)]">
            {loading
              ? 'Refreshing catalog…'
              : sourceNote === 'live'
                ? `${repos.length} repositories · Live GitHub feed`
                : `${repos.length} repositories · Curated studio archive`}
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter repositories by discipline"
        className="-mx-4 mt-6 flex flex-nowrap gap-x-5 overflow-x-auto border-b border-[var(--hairline)]/80 px-4 sm:mx-0 sm:mt-8 sm:flex-wrap sm:gap-x-7 sm:gap-y-3 sm:overflow-visible sm:px-0 sm:pb-4"
      >
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category)}
              className={`relative shrink-0 whitespace-nowrap pb-3 text-[12.5px] transition-colors sm:pb-1 sm:text-[13px] ${
                isActive
                  ? 'font-medium text-[var(--accent)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{category}</span>
              <span className="ml-1.5 font-mono-archival text-[11px] text-[var(--gilt)]">
                {counts[category]}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] sm:-bottom-[17px]"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="parchment-sheet mt-10 p-10 text-center sm:mt-12 sm:p-12">
          <p className="font-editorial text-lg font-medium text-[var(--muted)]">
            No repositories currently filed under {activeCategory}.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((repo) => {
            const category = categorizeRepo(repo);
            return (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col parchment-sheet transition-all duration-300 hover:-translate-y-1.5"
              >
                <RepoPlateArt
                  visualKey={repo.visualKey ?? inferVisualKey(repo.name, category)}
                  label={repo.name}
                  image={repo.image}
                />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-[17px] font-semibold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] break-words">
                      {repo.name}
                    </h2>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--gilt)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                  <p className="mt-2.5 line-clamp-3 flex-1 text-[13.5px] leading-relaxed text-[var(--ink-soft)]">
                    {repo.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--hairline)]/80 pt-3.5 text-xs text-[var(--muted)]">
                    <span className="truncate font-mono-archival text-[11px]">
                      {repo.language} · {category}
                    </span>
                    <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-mono-archival text-[11px] text-[var(--gilt)]">
                      <Star className="h-3 w-3" />
                      {repo.stars}
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
