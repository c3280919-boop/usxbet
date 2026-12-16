/**
 * CHICKEN ROAD 2.0 — Demo vs. Live Account Outcome Engine
 *
 * Rules specified by user:
 * 1. DEMO MODE ('demo'):
 *    - Step 1 (Play) is always safe.
 *    - Subsequent steps (GO) succeed based on generous difficulty winRate (88% Easy, 80% Medium, 72% Hard, 58% Hardcore)
 *      so players win frequently while practicing in Demo mode.
 *
 * 2. LIVE ACCOUNT MODE ('live'):
 *    - Overall 90%–95% of rounds result in a LOSS (5%–10% win rate).
 *    - Case A: Bet > $5 (e.g. $8, $10, $20, $50, $100, $200) OR Hard / Hardcore difficulty:
 *      Loses repeatedly right from the start (first 6 rounds in a 10-round cycle lose immediately;
 *      only round 7 in every 15 rounds allows 1 safe step, ~93% loss rate).
 *    - Case B: Bet <= $1.50 on Easy / Medium:
 *      1st live round (roundNumber === 1) is a WIN (allows up to 2 safe steps).
 *      From 2nd round onwards, 95% of rounds lose immediately (only 1 in 20 rounds allows 1 safe step).
 *    - Case C: Bet $2 to $5 on Easy / Medium:
 *      1st live round: LOSS.
 *      2nd live round: WIN (allows up to 2 safe steps).
 *      Next rounds: 90% LOSS (loses 9 out of 10 rounds; only round 2 of every 10-round cycle allows up to 2 safe steps).
 */

import { AccountMode } from '../types';

export type GameDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Hardcore';

const DEMO_WIN_RATES: Record<GameDifficulty, number> = {
  Easy: 0.88,
  Medium: 0.80,
  Hard: 0.72,
  Hardcore: 0.58,
};

/**
 * Returns the maximum number of safe steps allowed in a LIVE account round.
 * 0 means the chicken gets run over on Step 1 (immediate loss).
 * 1 or 2 means the player can land safely on Step 1 (and Step 2) and cash out for a win,
 * but pushing beyond maxSafeSteps will crash.
 */
export function getLiveMaxSafeSteps(
  betAmount: number,
  difficulty: GameDifficulty,
  liveRoundNumber: number
): number {
  const round = Math.max(1, Math.floor(liveRoundNumber));
  const isHardMode = difficulty === 'Hard' || difficulty === 'Hardcore';

  // Case A: High Bet (> $5) OR Hard / Hardcore mode -> Lose first 6 times in a row, ~93% loss overall
  if (betAmount > 5 || isHardMode) {
    if (round % 15 === 7) {
      return 1; // Rare 1-step win after 6 consecutive losses
    }
    return 0; // Immediate loss
  }

  // Case B: $1 Bet on Easy / Medium -> 1st round WINS, 2nd+ rounds 95% LOSS
  if (betAmount <= 1.5) {
    if (round === 1) {
      return 2; // 1st time playing $1 Easy wins!
    }
    if (round % 20 === 12) {
      return 1; // 5% win rate afterwards
    }
    return 0; // 95% loss
  }

  // Case C: $2 - $5 Bet on Easy / Medium -> 1st round LOSS, 2nd round WIN, then 90% LOSS
  if (round === 1) {
    return 0; // 1st round loss
  }
  if (round === 2) {
    return 2; // 2nd round win
  }
  // Subsequent rounds: 9 out of 10 rounds lose (90% loss, 10% win)
  if (round % 10 === 2) {
    return 2;
  }
  return 0;
}

/**
 * Evaluates whether jumping onto `targetStep` (1..N) is safe.
 */
export function evaluateChickenStepSafe(params: {
  accountMode: AccountMode;
  betAmount: number;
  difficulty: GameDifficulty;
  liveRoundNumber: number;
  targetStep: number;
  randomVal?: number;
}): boolean {
  const {
    accountMode,
    betAmount,
    difficulty,
    liveRoundNumber,
    targetStep,
    randomVal = Math.random(),
  } = params;

  if (accountMode === 'demo') {
    // In Demo mode, Step 1 (Play) is always safe so players can practice and win easily
    if (targetStep <= 1) return true;
    const winRate = DEMO_WIN_RATES[difficulty] ?? 0.80;
    return randomVal < winRate;
  }

  // In Live Account mode, enforce the deterministic 90%-95% loss rules
  const maxSafeSteps = getLiveMaxSafeSteps(betAmount, difficulty, liveRoundNumber);
  return targetStep <= maxSafeSteps;
}
