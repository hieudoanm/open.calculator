import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  API_URL,
  FALLBACK_EUR,
  FIAT,
  NAMES,
  QUICK,
  convert,
  fallbackRates,
  fetchLiveRates,
  fmt,
  money,
} from './currency';

describe('currency constants and conversion', () => {
  it('contains named fiat currencies and quick majors', () => {
    expect(FIAT).toContain('VND');
    expect(FIAT).toContain('USD');
    expect(QUICK).toContain('EUR');
    for (const code of FIAT) expect(NAMES[code]).toBeTruthy();
    for (const code of FIAT) expect(FALLBACK_EUR[code]).toBeGreaterThan(0);
  });

  it('normalizes the EUR snapshot into a VND base', () => {
    const rates = fallbackRates();
    expect(rates.VND).toBe(1);
    expect(rates.EUR).toBeCloseTo(1 / FALLBACK_EUR.VND, 10);
    expect(rates.USD).toBeCloseTo(FALLBACK_EUR.USD / FALLBACK_EUR.VND, 10);
  });

  it('converts through base rates and rejects unavailable currencies', () => {
    const rates = { VND: 1, USD: 0.00004, EUR: 0.000036 };
    expect(convert(1_000_000, 'VND', 'USD', rates)).toBeCloseTo(40);
    expect(convert(40, 'USD', 'VND', rates)).toBeCloseTo(1_000_000);
    expect(convert(100, 'USD', 'EUR', rates)).toBeCloseTo(90);
    expect(convert(100, 'NOPE', 'USD', rates)).toBeNull();
    expect(convert(100, 'USD', 'NOPE', rates)).toBeNull();
  });
});

describe('currency formatting', () => {
  it('formats numbers and money values', () => {
    expect(fmt(1234.567, 0, 2)).toContain('1,234.57');
    expect(money(null, 'USD')).toBe('—');
    expect(money(Number.NaN, 'USD')).toBe('—');
    expect(money(39, 'USD')).toContain('39');
    expect(money(0.00012345, 'USD')).toContain('USD');
    expect(money(12, 'NOPE')).toBe('12.00 NOPE');
  });
});

describe('live rate fetching', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('fetches and normalizes a successful API payload', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          result: 'success',
          rates: { USD: 0.00004, EUR: 0.000036, BAD: 'x' },
          time_last_update_utc: 'Tue, 01 Jan 2030 00:00:00 +0000',
        }),
      })
    );
    const payload = await fetchLiveRates();
    expect(fetch).toHaveBeenCalledWith(API_URL);
    expect(payload.rates).toEqual({
      USD: 0.00004,
      EUR: 0.000036,
      VND: 1,
    });
    expect(payload.updated).toContain('2030');
  });

  it('uses the API VND rate when present', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          result: 'success',
          rates: { VND: 1, USD: 0.00004 },
        }),
      })
    );
    const payload = await fetchLiveRates();
    expect(payload.rates.VND).toBe(1);
    expect(payload.updated).toBe('now');
  });

  it('rejects HTTP errors and malformed payloads', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500 })
    );
    await expect(fetchLiveRates()).rejects.toThrow('HTTP 500');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 'error', rates: null }),
      })
    );
    await expect(fetchLiveRates()).rejects.toThrow('bad payload');
  });
});
