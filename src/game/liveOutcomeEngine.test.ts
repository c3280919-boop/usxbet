import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getLiveMaxSafeSteps, evaluateChickenStepSafe } from './liveOutcomeEngine';

describe('Chicken Road 2.0 — Demo vs Live Outcome Engine', () => {
  it('Demo mode always allows Step 1 safely and respects difficulty winRate for Step 2+', () => {
    assert.equal(
      evaluateChickenStepSafe({
        accountMode: 'demo',
        betAmount: 100,
        difficulty: 'Hardcore',
        liveRoundNumber: 1,
        targetStep: 1,
        randomVal: 0.99,
      }),
      true
    );

    assert.equal(
      evaluateChickenStepSafe({
        accountMode: 'demo',
        betAmount: 10,
        difficulty: 'Easy',
        liveRoundNumber: 1,
        targetStep: 2,
        randomVal: 0.5,
      }),
      true
    );
  });

  it('Live mode ($1 Easy): 1st round WINS, 2nd+ rounds lose 95% of the time', () => {
    // Round 1 at $1 Easy -> allows 2 safe steps
    assert.equal(getLiveMaxSafeSteps(1, 'Easy', 1), 2);
    assert.equal(
      evaluateChickenStepSafe({
        accountMode: 'live',
        betAmount: 1,
        difficulty: 'Easy',
        liveRoundNumber: 1,
        targetStep: 1,
      }),
      true
    );

    // Rounds 2..11 at $1 Easy -> immediate loss (0 safe steps)
    for (let r = 2; r <= 11; r++) {
      assert.equal(getLiveMaxSafeSteps(1, 'Easy', r), 0);
      assert.equal(
        evaluateChickenStepSafe({
          accountMode: 'live',
          betAmount: 1,
          difficulty: 'Easy',
          liveRoundNumber: r,
          targetStep: 1,
        }),
        false
      );
    }
  });

  it('Live mode ($2 Easy): 1st round LOSES, 2nd round WINS, next rounds lose 90%', () => {
    // Round 1 -> Loss
    assert.equal(getLiveMaxSafeSteps(2, 'Easy', 1), 0);
    // Round 2 -> Win
    assert.equal(getLiveMaxSafeSteps(2, 'Easy', 2), 2);
    // Rounds 3, 4, 5, 6 -> Loss
    for (let r = 3; r <= 6; r++) {
      assert.equal(getLiveMaxSafeSteps(2, 'Easy', r), 0);
    }
  });

  it('Live mode (High bet > $5 or Hard/Hardcore): loses first 6 rounds in a row', () => {
    for (let r = 1; r <= 6; r++) {
      assert.equal(getLiveMaxSafeSteps(20, 'Easy', r), 0);
      assert.equal(getLiveMaxSafeSteps(2, 'Hardcore', r), 0);
    }
    // Round 7 allows 1 safe step
    assert.equal(getLiveMaxSafeSteps(20, 'Easy', 7), 1);
    // Round 8 loses again
    assert.equal(getLiveMaxSafeSteps(20, 'Easy', 8), 0);
  });
});
