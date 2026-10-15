import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBonus,
  calculateTotalDepositCredit,
  validateBet,
  calculatePayout,
  determineBullWinner,
  validateWithdrawal,
} from './bettingRules.ts';

test('calculateBonus computes 100% bonus correctly', () => {
  assert.equal(calculateBonus(10), 10);
  assert.equal(calculateBonus(100), 100);
  assert.equal(calculateBonus(25.5), 25.5);
  assert.equal(calculateBonus(0), 0);
  assert.equal(calculateBonus(-5), 0);
});

test('calculateTotalDepositCredit breaks down deposit, bonus and total balance', () => {
  const result10 = calculateTotalDepositCredit(10);
  assert.equal(result10.deposit, 10);
  assert.equal(result10.bonus, 10);
  assert.equal(result10.total, 20);

  const result100 = calculateTotalDepositCredit(100);
  assert.equal(result100.deposit, 100);
  assert.equal(result100.bonus, 100);
  assert.equal(result100.total, 200);
});

test('validateBet checks balance and minimum thresholds', () => {
  // Low balance triggers insufficient balance error
  const insErr = validateBet(5, 10);
  assert.equal(insErr.valid, false);
  assert.match(insErr.error || '', /Insufficient balance/i);

  // Sufficient balance passes
  const validBet = validateBet(50, 10);
  assert.equal(validBet.valid, true);
  assert.equal(validBet.error, undefined);

  // Below minimum
  const belowMin = validateBet(50, 0.5, 1);
  assert.equal(belowMin.valid, false);
});

test('calculatePayout multiplies winning bet and zeroes losing bet', () => {
  // Win on Red
  const winRed = calculatePayout(10, 'red', 'red', 2.0);
  assert.equal(winRed, 20);

  // Lose on Red
  const loseRed = calculatePayout(10, 'red', 'black', 2.0);
  assert.equal(loseRed, 0);

  // Win on Black
  const winBlack = calculatePayout(25, 'black', 'black', 2.0);
  assert.equal(winBlack, 50);
});

test('determineBullWinner returns red or black deterministically', () => {
  assert.equal(determineBullWinner(0.2), 'red');
  assert.equal(determineBullWinner(0.4999), 'red');
  assert.equal(determineBullWinner(0.5), 'black');
  assert.equal(determineBullWinner(0.85), 'black');
});

test('validateWithdrawal enforces minimum $10 and balance limit', () => {
  // Below $10 min
  const belowMin = validateWithdrawal(100, 5, 10);
  assert.equal(belowMin.valid, false);
  assert.match(belowMin.error || '', /Minimum withdrawal is \$10/i);

  // Exceeds balance
  const exceeds = validateWithdrawal(15, 20, 10);
  assert.equal(exceeds.valid, false);
  assert.match(exceeds.error || '', /exceeds your current balance/i);

  // Valid withdrawal
  const valid = validateWithdrawal(100, 50, 10);
  assert.equal(valid.valid, true);
});
