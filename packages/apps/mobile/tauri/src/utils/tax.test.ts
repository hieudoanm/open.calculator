import { describe, expect, it } from 'vitest';
import {
  bracketTax,
  deIncomeTax,
  deResults,
  money,
  num,
  ukResults,
  usResults,
  vnResults,
  type ResultBox,
} from './tax';

const rowsByKey = (box: ResultBox): Record<string, string> =>
  Object.fromEntries(box.rows.map((row) => [row.key, row.value]));

describe('tax primitives', () => {
  it('parses numeric input with a zero fallback', () => {
    expect(num('12.5')).toBe(12.5);
    expect(num('not-a-number')).toBe(0);
    expect(num('')).toBe(0);
  });

  it('formats money and invalid currencies safely', () => {
    expect(money(null, 'USD')).toBe('—');
    expect(money(undefined, 'USD')).toBe('—');
    expect(money(Number.NaN, 'USD')).toBe('—');
    expect(money(999.99, 'USD')).toContain('999.99');
    expect(money(1200, 'NOPE')).toBe('1200 NOPE');
  });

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

  it('skips brackets that do not create positive taxable income', () => {
    const result = bracketTax(50, [
      { upTo: -10, rate: 0.5 },
      { upTo: 100, rate: 0.1 },
    ]);
    expect(result.detail).toEqual([{ rate: 0.1, taxable: 60, tax: 6 }]);
  });
});

describe('Vietnam personal income tax', () => {
  it('produces deduction, result and bracket sections for gross monthly income', () => {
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
    expect(sections[0].note).toBeNull();
    expect(rowsByKey(sections[1])['Gross']).toContain('20');
    expect(sections[2].table?.body.length).toBeGreaterThan(0);
  });

  it('caps insurance and reports the cap for high incomes', () => {
    const sections = vnResults({
      period: 'monthly',
      mode: 'gross',
      income: 100_000_000,
      dependents: 2,
      insurance: true,
    });
    expect(sections[0].note).toContain('capped');
    expect(rowsByKey(sections[0])['Dependents (2)']).toBeDefined();
    expect(sections[2].table?.body.length).toBeGreaterThan(4);
  });

  it('supports annual input, net-to-gross mode and disabled insurance', () => {
    const annual = vnResults({
      period: 'annual',
      mode: 'gross',
      income: 240_000_000,
      dependents: -1,
      insurance: false,
    });
    const netMode = vnResults({
      period: 'monthly',
      mode: 'net',
      income: 20_000_000,
      dependents: 1,
      insurance: true,
    });
    expect(rowsByKey(annual[1])['Gross']).toContain('20');
    expect(annual[0].rows[1].key).toBe('Dependents (0)');
    expect(rowsByKey(netMode[1])['Net take-home']).toBeDefined();
    expect(rowsByKey(netMode[1])['Income tax']).not.toBe('—');
  });

  it('handles zero income', () => {
    const sections = vnResults({
      period: 'monthly',
      mode: 'gross',
      income: 0,
      dependents: 0,
      insurance: true,
    });
    expect(rowsByKey(sections[1])['Effective rate']).toBe('0.00%');
    expect(sections[2].table?.body).toEqual([]);
  });
});

describe('United Kingdom tax', () => {
  it('uses the standard personal allowance below the taper threshold', () => {
    const sections = ukResults(45_000);
    expect(rowsByKey(sections[0])['Personal allowance']).toContain('12,570');
    expect(sections[0].table?.body.length).toBe(1);
    expect(rowsByKey(sections[1])['Net take-home']).toBeDefined();
  });

  it('tapers the personal allowance above £100,000', () => {
    const sections = ukResults(110_000);
    expect(rowsByKey(sections[0])['Personal allowance']).toContain('7,570');
    expect(sections[0].table?.body.length).toBeGreaterThan(1);
  });

  it('removes the allowance and applies the additional rate for high incomes', () => {
    const sections = ukResults(150_000);
    expect(rowsByKey(sections[0])['Personal allowance']).toContain('0');
    expect(sections[0].table?.body.map((row) => row[0])).toContain(
      'Additional 45%'
    );
  });

  it('handles zero income', () => {
    const sections = ukResults(-10);
    expect(rowsByKey(sections[1])['Effective rate (tax + NIC)']).toBe('0.0%');
  });
});

describe('United States federal tax', () => {
  it('calculates single filer federal tax and FICA', () => {
    const sections = usResults('single', 85_000);
    expect(rowsByKey(sections[0])['Standard deduction']).toContain('15,750');
    expect(sections[0].table?.body.length).toBeGreaterThan(1);
    expect(rowsByKey(sections[1])['Net take-home']).toBeDefined();
  });

  it('uses married-filing-jointly deduction and brackets', () => {
    const sections = usResults('mfj', 120_000);
    expect(rowsByKey(sections[0])['Standard deduction']).toContain('31,500');
    expect(sections[0].table?.body.length).toBeGreaterThan(1);
  });

  it('caps Social Security and applies additional Medicare for high earners', () => {
    const sections = usResults('single', 700_000);
    expect(sections[0].table?.body.map((row) => row[0])).toContain('37%');
    expect(rowsByKey(sections[1])['Social Security 6.2%']).toBeDefined();
    expect(
      rowsByKey(sections[1])['Medicare 1.45% (+0.9% high earner)']
    ).toBeDefined();
  });

  it('handles zero income', () => {
    const sections = usResults('mfj', 0);
    expect(rowsByKey(sections[1])['Effective rate']).toBe('0.0%');
  });
});

describe('German tax', () => {
  it('implements the zero and progressive formula zones', () => {
    expect(deIncomeTax(12_096)).toBe(0);
    expect(deIncomeTax(13_000)).toBeGreaterThan(0);
    expect(deIncomeTax(20_000)).toBeGreaterThan(deIncomeTax(13_000));
    expect(deIncomeTax(70_000)).toBeGreaterThan(deIncomeTax(20_000));
  });

  it('implements the linear 42% and 45% zones', () => {
    expect(deIncomeTax(70_000)).toBe(Math.floor(0.42 * 70_000 - 10_911.92));
    expect(deIncomeTax(300_000)).toBe(Math.floor(0.45 * 300_000 - 19_246.67));
  });

  it('includes social insurance when enabled', () => {
    const sections = deResults(60_000, true);
    expect(rowsByKey(sections[1])['Employee social insurance']).toBeDefined();
    expect(rowsByKey(sections[1])['Net take-home']).toBeDefined();
    expect(sections[0].note).toContain('standard deductions');
  });

  it('omits social insurance when disabled and handles zero income', () => {
    const withoutSocial = deResults(60_000, false);
    const zero = deResults(0, true);
    expect(rowsByKey(withoutSocial[1])['Employee social insurance']).toBe(
      '€0.00'
    );
    expect(rowsByKey(zero[1])['Effective rate']).toBe('0.0%');
  });
});
