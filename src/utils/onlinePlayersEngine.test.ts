import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOnlineBaseline,
  advanceOnlineCount,
  clampOnlineCount,
} from './onlinePlayersEngine.ts';

describe('Monkey Road Cross — Realistic Online Player Count Engine', () => {
  it('oscillates organically across the full ~1,000 to ~9,850 range over a 6-hour cycle (never stuck around 7,400)', () => {
    const t0 = 1_700_000_000_000;
    const samples: number[] = [];
    for (let mins = 0; mins <= 360; mins += 15) {
      samples.push(computeOnlineBaseline(t0 + mins * 60_000));
    }
    const minVal = Math.min(...samples);
    const maxVal = Math.max(...samples);

    assert.ok(minVal <= 2000, `Expected low traffic phase <= 2000, got ${minVal}`);
    assert.ok(maxVal >= 8500, `Expected peak traffic phase >= 8500, got ${maxVal}`);
    assert.ok(minVal >= 1000 && maxVal <= 9850, `Expected bounds 1000..9850, got ${minVal}..${maxVal}`);
  });

  it('drops significantly over 10-20 minute refresh intervals when traffic is declining', () => {
    // Pick a time near peak->mid downward slope
    const sixHoursMs = 6 * 60 * 60 * 1000;
    const peakTime = sixHoursMs * 100; // cos(0) = +1 (peak ~9350)
    const twentyMinsLater = peakTime + 60 * 60 * 1000; // 1h later on downward slope

    const startCount = computeOnlineBaseline(peakTime);
    const refreshedCount = advanceOnlineCount(startCount, 60 * 60 * 1000, twentyMinsLater, 0.5);

    assert.ok(
      refreshedCount < startCount - 400,
      `Expected noticeable decline after 1h refresh: start=${startCount}, next=${refreshedCount}`
    );
  });

  it('keeps live 3-second ticks smooth and always clamped between 1,020 and 9,850', () => {
    const t0 = 1_700_000_000_000;
    const prev = 5200;
    const next = advanceOnlineCount(prev, 3000, t0, 0.25);
    assert.ok(Math.abs(next - prev) <= 25, `3s live tick jumped too much: ${prev} -> ${next}`);
    assert.equal(clampOnlineCount(200), 1020);
    assert.equal(clampOnlineCount(15000), 9850);
  });
});
