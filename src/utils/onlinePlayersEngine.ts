/**
 * Realistic Online Player Count Engine
 * Simulates organic multi-hour traffic ebbs and flows between ~1,000 and ~9,850 players
 * so the count visibly rises and falls over 5-20 minute intervals and across page refreshes
 * instead of staying frozen around ~7,400.
 */

const STORAGE_KEY = 'monkey_road_online_state_v1';
const MIN_ONLINE = 1020;
const MAX_ONLINE = 9850;

interface StoredOnlineState {
  count: number;
  updatedAt: number;
}

/**
 * Pure deterministic baseline curve anchored to real wall-clock time.
 * Combines:
 * - 6-hour primary traffic wave spanning ~1,150 to ~9,350 players
 * - 42-minute medium fluctuation (+/- 380 players)
 * - 9-minute short wave (+/- 135 players)
 */
export function computeOnlineBaseline(timestampMs: number): number {
  const sixHoursMs = 6 * 60 * 60 * 1000;
  const fortyTwoMinMs = 42 * 60 * 1000;
  const nineMinMs = 9 * 60 * 1000;

  const primaryPhase = (timestampMs / sixHoursMs) * Math.PI * 2;
  const mediumPhase = (timestampMs / fortyTwoMinMs) * Math.PI * 2 + 0.85;
  const microPhase = (timestampMs / nineMinMs) * Math.PI * 2 + 2.1;

  const primary = 5250 + 4100 * Math.cos(primaryPhase);
  const medium = 380 * Math.sin(mediumPhase);
  const micro = 135 * Math.cos(microPhase);

  return clampOnlineCount(Math.round(primary + medium + micro));
}

export function clampOnlineCount(value: number): number {
  return Math.min(MAX_ONLINE, Math.max(MIN_ONLINE, Math.round(value)));
}

function readStoredState(): StoredOnlineState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredOnlineState>;
    if (
      typeof parsed.count === 'number' &&
      Number.isFinite(parsed.count) &&
      typeof parsed.updatedAt === 'number' &&
      Number.isFinite(parsed.updatedAt)
    ) {
      return {
        count: clampOnlineCount(parsed.count),
        updatedAt: parsed.updatedAt,
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return null;
}

function writeStoredState(state: StoredOnlineState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Computes the next realistic online count given the previous count, elapsed time,
 * current wall-clock baseline, and an optional random factor [0, 1).
 *
 * - Over short intervals (a few seconds): gently drifts +/- 1 to 14 players toward the
 *   live multi-hour baseline so numbers look alive without jumping erratically.
 * - Over longer intervals (5, 10, 20+ minutes between refreshes): smoothly converges toward
 *   the current wall-clock wave (dropping 40-200+ or rising naturally).
 */
export function advanceOnlineCount(
  prevCount: number,
  elapsedMs: number,
  nowMs: number,
  randomUnit: number = Math.random()
): number {
  const baseline = computeOnlineBaseline(nowMs);
  const clampedElapsed = Math.max(0, elapsedMs);

  // If more than 2 minutes passed (e.g., returning/refreshing later), move strongly toward baseline
  if (clampedElapsed >= 120_000) {
    const blend = Math.min(1, clampedElapsed / (12 * 60 * 1000));
    const jitter = Math.round((randomUnit - 0.5) * 70);
    return clampOnlineCount(prevCount + (baseline - prevCount) * Math.max(0.35, blend) + jitter);
  }

  // Short live tick (every 2.5s - 4s): drift gently toward baseline + natural player churn
  const deltaToTarget = baseline - prevCount;
  const pull = Math.max(-8, Math.min(8, Math.round(deltaToTarget * 0.04)));
  const randomChurn = Math.round((randomUnit - 0.5) * 14);
  return clampOnlineCount(prevCount + pull + randomChurn);
}

/**
 * Initializes or refreshes the synchronized online player count on mount/refresh.
 */
export function getRealisticOnlineCount(nowMs: number = Date.now()): number {
  const stored = readStoredState();
  if (!stored) {
    const initial = computeOnlineBaseline(nowMs);
    writeStoredState({ count: initial, updatedAt: nowMs });
    return initial;
  }

  const elapsedMs = Math.max(0, nowMs - stored.updatedAt);
  // Even on immediate refresh within seconds, apply a tiny realistic +/- 1..6 churn so refresh feels alive
  if (elapsedMs < 1500) {
    const tweaked = clampOnlineCount(stored.count + Math.round((Math.random() - 0.5) * 6));
    writeStoredState({ count: tweaked, updatedAt: nowMs });
    return tweaked;
  }

  const next = advanceOnlineCount(stored.count, elapsedMs, nowMs, Math.random());
  writeStoredState({ count: next, updatedAt: nowMs });
  return next;
}

/**
 * Advances and persists the live online count on interval ticks.
 */
export function stepRealisticOnlineCount(
  currentDisplayed: number,
  elapsedMs: number = 3000,
  nowMs: number = Date.now()
): number {
  const stored = readStoredState();
  const base = stored && Math.abs(stored.updatedAt - nowMs) < 10_000 ? stored.count : currentDisplayed;
  const next = advanceOnlineCount(base, elapsedMs, nowMs, Math.random());
  writeStoredState({ count: next, updatedAt: nowMs });
  return next;
}
