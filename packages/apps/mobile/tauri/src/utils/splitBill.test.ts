import { describe, expect, it } from 'vitest';
import {
  calculateSettlements,
  computedPersons,
  computedTotalOwes,
  equalResult,
  equalShare,
  money,
  summaryText,
  totalPaid,
} from './splitBill';

describe('split bill calculations', () => {
  it('calculates equal-split totals and guards zero people', () => {
    const result = equalResult(100, 4, 10, 5);
    expect(result.tipAmount).toBe(10);
    expect(result.taxAmount).toBe(5);
    expect(result.total).toBe(115);
    expect(result.perPerson).toBe(28.75);
    expect(equalResult(90, 0, 0, 0).perPerson).toBe(90);
  });

  it('computes totals, equal shares and manual owes', () => {
    const persons = [
      { name: 'An', paid: 90, owes: 10 },
      { name: 'Binh', paid: 0, owes: 20 },
      { name: 'Chi', paid: 30, owes: 30 },
    ];
    expect(totalPaid(persons)).toBe(120);
    expect(equalShare(persons)).toBe(40);
    expect(totalPaid([])).toBe(0);
    expect(equalShare([])).toBe(0);
    expect(computedPersons(persons, false)).toBe(persons);
    expect(computedTotalOwes(persons, false)).toBe(60);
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

  it('settles multiple creditors and debtors with fallback names', () => {
    const settlements = calculateSettlements([
      { name: '', paid: 0, owes: 30 },
      { name: 'Bao', paid: 50, owes: 0 },
      { name: 'Cuc', paid: 10, owes: 0 },
      { name: 'Dung', paid: 0, owes: 30 },
    ]);
    expect(settlements).toEqual([
      { from: '?', to: 'Bao', amount: 30 },
      { from: 'Dung', to: 'Bao', amount: 20 },
      { from: 'Dung', to: 'Cuc', amount: 10 },
    ]);
  });
});

describe('split bill formatting and summaries', () => {
  it('formats money with fallback behavior', () => {
    expect(money(null, 'USD')).toBe('—');
    expect(money(Number.NaN, 'USD')).toBe('—');
    expect(money(12, 'USD')).toContain('12');
    expect(money(12, 'NOPE')).toBe('12.00 NOPE');
  });

  it('builds an equal-split summary', () => {
    const text = summaryText(
      'equal',
      {
        bill: 100,
        people: 4,
        tip: 10,
        tax: 5,
        persons: [],
        splitEqually: true,
        settlements: null,
      },
      'USD'
    );
    expect(text).toContain('Split Bill — Equal Split');
    expect(text).toContain('People: 4');
    expect(text).toContain('Tip (10%)');
    expect(text).toContain('Tax (5%)');
    expect(text).toContain('Per person');
  });

  it('builds a settlement summary with transfers', () => {
    const persons = [
      { name: 'An', paid: 60, owes: 30 },
      { name: '', paid: 0, owes: 30 },
    ];
    const settlements = calculateSettlements(persons);
    const text = summaryText(
      'settle',
      {
        bill: 0,
        people: 2,
        tip: 0,
        tax: 0,
        persons,
        splitEqually: false,
        settlements,
      },
      'USD'
    );
    expect(text).toContain('Split Bill — Who Owes Who');
    expect(text).toContain('Settlements:');
    expect(text).toContain('? pays An');
  });

  it('builds an all-settled summary', () => {
    const text = summaryText(
      'settle',
      {
        bill: 0,
        people: 2,
        tip: 0,
        tax: 0,
        persons: [
          { name: 'An', paid: 30, owes: 30 },
          { name: 'Binh', paid: 30, owes: 30 },
        ],
        splitEqually: false,
        settlements: [],
      },
      'USD'
    );
    expect(text).toContain('All settled ✓');
  });
});
