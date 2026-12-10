// Verified through GitHub's repository API; used only when refresh fails.
export const githubStarsSnapshot = {
  repository: 'https://github.com/ShuaiMXu/happyhands',
  count: 548,
  checkedAt: '2026-12-10T04:00:42Z',
};

// Johor's original same-origin cache predates the explicit repository field.
export function parseGitHubStarsPayload(data, now = Date.now()) {
  const { repository } = githubStarsSnapshot;
  if (!data || typeof data !== 'object' || !Number.isSafeInteger(data.count) ||
      data.count < 0 || typeof data.checkedAt !== 'string') return null;
  const checked = Date.parse(data.checkedAt);
  if (!Number.isFinite(checked)) return null;
  const { count, checkedAt } = data;
  if (data.repository === repository) return { repository, count, checkedAt, stale: data.stale !== false };
  if (Object.keys(data).length !== 2 || !Object.hasOwn(data, 'count') || !Object.hasOwn(data, 'checkedAt')) return null;
  const age = now - checked;
  return { repository, count, checkedAt, stale: age < -60_000 || age > 60 * 60_000 };
}
