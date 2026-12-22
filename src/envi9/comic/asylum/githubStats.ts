import { useEffect, useState } from "react";

/**
 * Live GitHub numbers for a developer's file, fetched in the visitor's browser only when the file opens:
 * the public GitHub REST API (profile and public repositories, unauthenticated: 60 requests an hour per visitor)
 * and the open-source github-contributions-api (https://github.com/grubersjoe/github-contributions-api) for the
 * contribution calendar. Results are kept in localStorage for six hours, so reopening a file or coming back later
 * costs nothing; if GitHub refuses (rate limit, offline), the last saved numbers are shown instead.
 */
export type GithubStats = {
  login: string;
  repos: number;
  followers: number;
  stars: number;
  since: number;
  languages: { name: string; share: number }[];
  contributions: number | null;
  /** The last weeks of the contribution calendar, oldest first: 0–4 intensity per day. */
  weeks: number[][];
};
export type GithubState = { status: "loading" } | { status: "ready"; stats: GithubStats } | { status: "error" };

const WEEKS = 40;
const cacheKey = (login: string) => `envi9-gh-${login.toLowerCase()}`;
const FRESH_MS = 6 * 60 * 60 * 1000;
type Saved = { at: number; stats: GithubStats };
const readSaved = (login: string): Saved | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey(login)) ?? "null");
    return saved && typeof saved.at === "number" && saved.stats ? saved : null;
  } catch { return null; }
};

/** "https://github.com/MrNihalT/" → "MrNihalT". */
export const githubLogin = (url: string) => url.match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]+)\/?$/)?.[1] ?? "";

async function load(login: string, signal: AbortSignal): Promise<GithubStats> {
  const json = async (url: string) => {
    const res = await fetch(url, { signal, headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json();
  };
  const [user, repos, calendar] = await Promise.all([
    json(`https://api.github.com/users/${login}`),
    json(`https://api.github.com/users/${login}/repos?per_page=100&type=owner`),
    // The calendar is a bonus: the file still shows the rest without it.
    json(`https://github-contributions-api.jogruber.de/v4/${login}?y=last`).catch(() => null),
  ]);
  const own = (repos as { fork: boolean; stargazers_count: number; language: string | null }[]).filter(repo => !repo.fork);
  const counts = new Map<string, number>();
  own.forEach(repo => { if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1); });
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const days: { level: number }[] = calendar?.contributions ?? [];
  const recent = days.slice(-WEEKS * 7);
  const weeks: number[][] = [];
  for (let i = 0; i < recent.length; i += 7) weeks.push(recent.slice(i, i + 7).map(day => day.level));
  return {
    login: user.login,
    repos: user.public_repos,
    followers: user.followers,
    stars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    since: new Date(user.created_at).getFullYear(),
    languages: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, n]) => ({ name, share: total ? n / total : 0 })),
    contributions: typeof calendar?.total?.lastYear === "number" ? calendar.total.lastYear : null,
    weeks,
  };
}

export function useGithubStats(login: string): GithubState {
  const [state, setState] = useState<GithubState>(() => {
    const saved = login ? readSaved(login) : null;
    return saved ? { status: "ready", stats: saved.stats } : { status: "loading" };
  });
  useEffect(() => {
    if (!login) return;
    const saved = readSaved(login);
    if (saved && Date.now() - saved.at < FRESH_MS) return;
    const controller = new AbortController();
    load(login, controller.signal)
      .then(stats => {
        try { localStorage.setItem(cacheKey(login), JSON.stringify({ at: Date.now(), stats } satisfies Saved)); } catch { /* storage full or blocked */ }
        setState({ status: "ready", stats });
      })
      .catch(error => {
        if (controller.signal.aborted) return;
        console.warn("GitHub stats unavailable", error);
        // Keep showing older numbers when there are any; only an empty file says GitHub is not answering.
        if (!saved) setState({ status: "error" });
      });
    return () => controller.abort();
  }, [login]);
  return state;
}
