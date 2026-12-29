import { describe, expect, it } from 'vitest';
import { calculateInflation } from './inflation';

describe('inflation utility', () => {
  it('compounds adjusted amounts and summarizes high inflation', () => {
    expect(
      calculateInflation({ '2020': 10, '2021': 10 }, 2020, 2022, 100)
    ).toEqual({
      adjustedAmount: 121,
      cumulativeRate: 20,
      averageRate: 10,
      health: 'high',
    });
  });

  it('classifies deflation, low and moderate inflation', () => {
    expect(calculateInflation({ '2020': -2 }, 2020, 2021, 100)?.health).toBe(
      'deflation'
    );
    expect(calculateInflation({ '2020': 2 }, 2020, 2021, 100)?.health).toBe(
      'low'
    );
    expect(calculateInflation({ '2020': 4 }, 2020, 2021, 100)?.health).toBe(
      'moderate'
    );
  });

  it('rounds adjusted and rate values', () => {
    const result = calculateInflation(
      { '2020': 3.333, '2021': 4.444 },
      2020,
      2022,
      99.99
    );
    expect(result?.adjustedAmount).toBe(107.91);
    expect(result?.cumulativeRate).toBe(7.78);
    expect(result?.averageRate).toBe(3.89);
  });

  it('returns null for missing years or reversed ranges', () => {
    expect(calculateInflation({ '2020': null }, 2020, 2021, 100)).toBeNull();
    expect(calculateInflation({ '2020': 1 }, 2021, 2020, 100)).toBeNull();
    expect(calculateInflation({}, 2020, 2021, 100)).toBeNull();
  });
});
