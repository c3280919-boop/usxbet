/**
 * MONKEY ROAD CROSS - Core Betting Rules and Financial Logic
 * Decoupled pure logic module
 */

export interface DepositCalculation {
  deposit: number;
  bonus: number;
  total: number;
}

export interface BetValidationResult {
  valid: boolean;
  error?: string;
}

export interface WithdrawalValidationResult {
  valid: boolean;
  error?: string;
}

export type BullChoice = 'red' | 'black';

/**
 * Calculates the promotional bonus for a deposit.
 * Special promotion: 70% welcome bonus (0.7 ratio).
 */
export function calculateBonus(depositAmount: number, bonusMultiplier: number = 0.7): number {
  if (depositAmount <= 0) return 0;
  return Math.round(depositAmount * bonusMultiplier * 100) / 100;
}

/**
 * Computes full deposit breakdown: principal, 70% bonus, and total credited.
 */
export function calculateTotalDepositCredit(
  depositAmount: number,
  bonusMultiplier: number = 0.7
): DepositCalculation {
  const safeDeposit = Math.max(0, Math.round(depositAmount * 100) / 100);
  const bonus = calculateBonus(safeDeposit, bonusMultiplier);
  return {
    deposit: safeDeposit,
    bonus,
    total: Math.round((safeDeposit + bonus) * 100) / 100,
  };
}

/**
 * Validates a bet against minimum requirements and current user balance.
 */
export function validateBet(
  balance: number,
  betAmount: number,
  minBet: number = 1
): BetValidationResult {
  if (isNaN(betAmount) || betAmount <= 0) {
    return { valid: false, error: 'Please enter a valid bet amount.' };
  }
  if (betAmount < minBet) {
    return { valid: false, error: `Minimum bet is $${minBet.toFixed(2)}.` };
  }
  if (betAmount > balance) {
    return {
      valid: false,
      error: `Insufficient balance ($${balance.toFixed(2)}). Please deposit to place this bet and claim your 100% bonus!`,
    };
  }
  return { valid: true };
}

/**
 * Calculates payout for a round.
 * Standard win gives 2.0x (double return).
 */
export function calculatePayout(
  betAmount: number,
  choice: BullChoice,
  winner: BullChoice,
  multiplier: number = 2.0
): number {
  if (betAmount <= 0) return 0;
  if (choice === winner) {
    return Math.round(betAmount * multiplier * 100) / 100;
  }
  return 0;
}

/**
 * Deterministic winner generator given a 0..1 random factor.
 */
export function determineBullWinner(randomFactor: number): BullChoice {
  return randomFactor < 0.5 ? 'red' : 'black';
}

/**
 * Validates withdrawal requests. Min withdrawal is $10 as requested.
 */
export function validateWithdrawal(
  balance: number,
  withdrawAmount: number,
  minWithdrawal: number = 10
): WithdrawalValidationResult {
  if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
    return { valid: false, error: 'Please enter a valid withdrawal amount.' };
  }
  if (withdrawAmount < minWithdrawal) {
    return { valid: false, error: `Minimum withdrawal is $${minWithdrawal.toFixed(2)}.` };
  }
  if (withdrawAmount > balance) {
    return {
      valid: false,
      error: `Withdrawal amount exceeds your current balance of $${balance.toFixed(2)}.`,
    };
  }
  return { valid: true };
}
