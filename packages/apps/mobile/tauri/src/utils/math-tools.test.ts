import { describe, expect, it } from 'vitest';
import { calculateInflation } from './inflation';
import {
  calculateSettlements,
  computedPersons,
  equalResult,
} from './splitBill';
import { bracketTax, deIncomeTax, vnResults } from './tax';

describe('split bill utilities', () => {
  it('calculates equal-split totals', () => {
    const result = equalResult(100, 4, 10, 5);
    expect(result.tipAmount).toBe(10);
    expect(result.taxAmount).toBe(5);
    expect(result.total).toBe(115);
    expect(result.perPerson).toBe(28.75);
  });

  it('computes equal shares and minimal settlements', () => {
    const persons = computedPersons(
      [
        { name: 'An', paid: 90, owes: 0 },
        { name: 'Binh', paid: 0, owes: 0 },
        { name: 'Chi', paid: 30, owes: 0 },
      ],
      true
    );
    expect(persons.map((person) => person.owes)).toEqual([40, 40, 40]);
    expect(calculateSettlements(persons)).toEqual([
      { from: 'Binh', to: 'An', amount: 40 },
      { from: 'Chi', to: 'An', amount: 10 },
    ]);
  });
});

describe('tax utilities', () => {
  it('applies progressive brackets cumulatively', () => {
    const result = bracketTax(150, [
      { upTo: 100, rate: 0.1 },
      { upTo: Infinity, rate: 0.2 },
    ]);
    expect(result.tax).toBe(20);
    expect(result.detail).toEqual([
      { rate: 0.1, taxable: 100, tax: 10 },
      { rate: 0.2, taxable: 50, tax: 10 },
    ]);
  });

  it('returns zero German income tax below the basic allowance', () => {
    expect(deIncomeTax(12096)).toBe(0);
  });

  it('produces Vietnam deduction, result and bracket sections', () => {
    const sections = vnResults({
      period: 'monthly',
      mode: 'gross',
      income: 20_000_000,
      dependents: 0,
      insurance: true,
    });
    expect(sections.map((section) => section.title)).toEqual([
      'Deductions',
      'Result (monthly)',
      'Tax brackets',
    ]);
    expect(sections[2].table?.body.length).toBeGreaterThan(0);
  });
});

describe('inflation utility', () => {
  it('compounds adjusted amounts and summarizes the migrated annual-rate model', () => {
    const result = calculateInflation(
      { '2020': 10, '2021': 10, '2022': null },
      2020,
      2022,
      100
    );
    expect(result).toEqual({
      adjustedAmount: 121,
      cumulativeRate: 20,
      averageRate: 10,
      health: 'high',
    });
  });

  it('returns null for missing years or reversed ranges', () => {
    expect(calculateInflation({ '2020': null }, 2020, 2021, 100)).toBeNull();
    expect(calculateInflation({ '2020': 1 }, 2021, 2020, 100)).toBeNull();
  });
});
