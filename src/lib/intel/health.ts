// Maintenance health for GitHub-backed projects. A transparent heuristic, not
// a quality rating: every point awarded is listed in `signals`, and the score
// is measured at snapshot time (`fetchedAt`) so it is stable while cached.

const DAY = 24 * 60 * 60 * 1000;

export type HealthInput = {
  archived: boolean;
  pushedAt: number | null;
  commitsLast30d?: number | null;
  latestRelease?: { tag: string; publishedAt: number } | null;
  fetchedAt: number;
};

export type HealthLevel = "active" | "maintained" | "slowing" | "inactive" | "archived";

export type Health = {
  level: HealthLevel;
  score: number;
  signals: { label: string; points: number; max: number }[];
  daysSincePush: number | null;
  daysSinceRelease: number | null;
};

export const HEALTH_LABEL: Record<HealthLevel, string> = {
  active: "Very active",
  maintained: "Maintained",
  slowing: "Slowing down",
  inactive: "Inactive",
  archived: "Archived",
};

export const HEALTH_HELP: Record<HealthLevel, string> = {
  active: "Frequent commits and recent activity.",
  maintained: "Regular activity, though less frequent.",
  slowing: "Little recent activity — check the issue tracker before adopting.",
  inactive: "No meaningful activity for months.",
  archived: "Read-only on GitHub; no further changes will be accepted.",
};

/** Text colour classes per level, readable in both themes. */
export const HEALTH_TONE: Record<HealthLevel, string> = {
  active: "text-emerald-700 bg-emerald-50 border-emerald-200",
  maintained: "text-sky-800 bg-sky-50 border-sky-200",
  slowing: "text-amber-800 bg-amber-50 border-amber-200",
  inactive: "text-red-800 bg-red-50 border-red-200",
  archived: "text-red-800 bg-red-50 border-red-200",
};

export function repoHealth(repo: HealthInput): Health {
  const asOf = repo.fetchedAt;
  const daysSincePush = repo.pushedAt ? Math.max(0, Math.floor((asOf - repo.pushedAt) / DAY)) : null;
  const daysSinceRelease = repo.latestRelease ? Math.max(0, Math.floor((asOf - repo.latestRelease.publishedAt) / DAY)) : null;

  if (repo.archived) {
    return {
      level: "archived",
      score: 0,
      signals: [{ label: "Repository is archived on GitHub", points: 0, max: 100 }],
      daysSincePush,
      daysSinceRelease,
    };
  }

  const signals: Health["signals"] = [];

  const push =
    daysSincePush === null ? 0 : daysSincePush <= 14 ? 40 : daysSincePush <= 30 ? 35 : daysSincePush <= 90 ? 28 : daysSincePush <= 180 ? 18 : daysSincePush <= 365 ? 8 : 0;
  signals.push({
    label: daysSincePush === null ? "No push date reported" : `Last push ${daysSincePush === 0 ? "today" : `${daysSincePush} days before the snapshot`}`,
    points: push,
    max: 40,
  });

  const commits = repo.commitsLast30d ?? null;
  const commitPoints = commits === null ? 12 : commits >= 30 ? 30 : commits >= 10 ? 24 : commits >= 3 ? 15 : commits >= 1 ? 8 : 0;
  signals.push({
    label: commits === null ? "Commit count unavailable (neutral)" : `${commits} commits on the default branch in 30 days`,
    points: commitPoints,
    max: 30,
  });

  // Many healthy projects don't publish GitHub releases, so "none" is mildly neutral.
  const release =
    daysSinceRelease === null ? 6 : daysSinceRelease <= 60 ? 20 : daysSinceRelease <= 180 ? 15 : daysSinceRelease <= 365 ? 8 : 3;
  signals.push({
    label:
      daysSinceRelease === null
        ? "No GitHub releases published (partly neutral)"
        : `Latest release ${repo.latestRelease!.tag}, ${daysSinceRelease} days before the snapshot`,
    points: release,
    max: 20,
  });

  signals.push({ label: "Not archived", points: 10, max: 10 });

  const score = signals.reduce((sum, s) => sum + s.points, 0);
  const level: HealthLevel = score >= 75 ? "active" : score >= 50 ? "maintained" : score >= 30 ? "slowing" : "inactive";
  return { level, score, signals, daysSincePush, daysSinceRelease };
}
