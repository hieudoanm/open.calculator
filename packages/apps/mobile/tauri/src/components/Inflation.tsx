import { useState } from 'react';
import countriesCurrenciesJson from '../data/inflation/countries_currencies.json';
import currenciesJson from '../data/inflation/currencies.json';
import historyJson from '../data/inflation/history.json';
import { calculateInflation } from '../utils/inflation';
import type { Country, InflationResult, Tab } from '../types/inflation';

const countriesCurrencies = countriesCurrenciesJson as Record<string, string[]>;
const currencies = currenciesJson as string[];
const allCountries = Object.values(
  historyJson as unknown as Record<string, Country>
);

const yearsFor = (country: Country | null): string[] =>
  Object.keys(country?.data ?? {}).filter(
    (year) => country?.data[year] !== null
  );

const currencyLocaleMap: Record<string, string> = {
  USD: 'en-US',
  VND: 'vi-VN',
  JPY: 'ja-JP',
  EUR: 'de-DE',
  GBP: 'en-GB',
  AUD: 'en-AU',
  CAD: 'en-CA',
  CHF: 'de-CH',
  CNY: 'zh-CN',
  SEK: 'sv-SE',
  NOK: 'nb-NO',
  DKK: 'da-DK',
  INR: 'en-IN',
  RUB: 'ru-RU',
  BRL: 'pt-BR',
  MXN: 'es-MX',
  ZAR: 'en-ZA',
  SGD: 'en-SG',
  HKD: 'zh-HK',
  NZD: 'en-NZ',
  KRW: 'ko-KR',
  TRY: 'tr-TR',
  ARS: 'es-AR',
  PLN: 'pl-PL',
  PHP: 'en-PH',
  IDR: 'id-ID',
  MYR: 'ms-MY',
  THB: 'th-TH',
  ILS: 'he-IL',
  CLP: 'es-CL',
  COP: 'es-CO',
  SAR: 'ar-SA',
  AED: 'ar-AE',
  EGP: 'ar-EG',
  NGN: 'en-NG',
  PKR: 'en-PK',
  BD: 'bn-BD',
  KES: 'en-KE',
  CZK: 'cs-CZ',
  HUF: 'hu-HU',
  RON: 'ro-RO',
  BGN: 'bg-BG',
  HRK: 'hr-HR',
  VEF: 'es-VE',
  UAH: 'uk-UA',
  LKR: 'si-LK',
};

const healthLabels: Record<InflationResult['health'], string> = {
  deflation: 'Deflation',
  low: 'Low inflation',
  moderate: 'Moderate inflation',
  high: 'High inflation',
};

const initialCountry =
  allCountries.find(
    (country) => country.countryName.toLowerCase() === 'viet nam'
  ) ??
  allCountries[0] ??
  null;
const initialYears = yearsFor(initialCountry);

export const Inflation = () => {
  const [tab, setTab] = useState<Tab>('options');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(
    initialCountry
  );
  const [currency, setCurrency] = useState(
    () => countriesCurrencies[initialCountry?.countryCode ?? '']?.[0] ?? 'VND'
  );
  const [selectedYear, setSelectedYear] = useState(initialYears[0] ?? '');
  const [targetYear, setTargetYear] = useState(
    initialYears[initialYears.length - 1] ?? ''
  );
  const [amount, setAmount] = useState(1_000_000);

  const availableYears = yearsFor(selectedCountry);
  const result = calculateInflation(
    selectedCountry?.data ?? {},
    Number(selectedYear),
    Number(targetYear),
    amount
  );
  const locale = currencyLocaleMap[currency] ?? 'en-US';

  const formatCurrency = (value: number, decimals = false) =>
    value.toLocaleString(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals ? 2 : 0,
      maximumFractionDigits: decimals ? 2 : 0,
    });

  const onCountryChange = (name: string) => {
    const country =
      allCountries.find((item) => item.countryName === name) ?? null;
    const nextCurrency =
      countriesCurrencies[country?.countryCode ?? '']?.[0] ?? 'USD';
    const nextYears = yearsFor(country);
    setSelectedCountry(country);
    setCurrency(nextCurrency);
    setSelectedYear(nextYears[0] ?? '');
    setTargetYear(nextYears[nextYears.length - 1] ?? '');
  };

  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Purchasing power</p>
          <h2>Inflation</h2>
        </div>
      </div>

      <div
        className="tabs"
        role="tablist"
        aria-label="Inflation calculator sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'options'}
          className={`tab ${tab === 'options' ? 'active' : ''}`}
          onClick={() => setTab('options')}>
          Options
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'result'}
          className={`tab ${tab === 'result' ? 'active' : ''}`}
          onClick={() => setTab('result')}>
          Result
        </button>
      </div>

      {tab === 'options' && (
        <div className="form-stack">
          <label className="field">
            <span>Country</span>
            <select
              className="select"
              value={selectedCountry?.countryName ?? ''}
              onChange={(event) => onCountryChange(event.target.value)}>
              <option value="" disabled>
                Select a country
              </option>
              {[...allCountries]
                .sort((a, b) => a.countryName.localeCompare(b.countryName))
                .map((country) => (
                  <option key={country.countryCode} value={country.countryName}>
                    {country.countryName}
                  </option>
                ))}
            </select>
          </label>

          <label className="field">
            <span>Currency</span>
            <select
              className="select"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}>
              {currencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>

          <div className="form-grid two-columns">
            <label className="field">
              <span>From</span>
              <select
                className="select"
                value={selectedYear}
                onChange={(event) => setSelectedYear(event.target.value)}>
                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>To</span>
              <select
                className="select"
                value={targetYear}
                onChange={(event) => setTargetYear(event.target.value)}>
                {[...availableYears]
                  .sort((a, b) => Number(b) - Number(a))
                  .map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span>Amount</span>
            <input
              className="input"
              type="number"
              min={0}
              value={amount}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (value >= 0) setAmount(value);
              }}
            />
          </label>

          <button
            type="button"
            className="button primary full-width"
            onClick={() => setTab('result')}>
            Calculate
          </button>
        </div>
      )}

      {tab === 'result' && (
        <div>
          {result ? (
            <div
              className={`result-panel inflation-result health-${result.health}`}>
              <div className="inflation-result-heading">
                <div>
                  <p className="eyebrow">{selectedCountry?.countryName}</p>
                  <h3>
                    {selectedYear}–{targetYear}
                  </h3>
                </div>
                <span className="health-pill">
                  {healthLabels[result.health]}
                </span>
              </div>
              <div className="result-lines">
                <div className="result-row">
                  <span>Original</span>
                  <strong>{formatCurrency(amount)}</strong>
                </div>
                <div className="result-row hero-result">
                  <span>Adjusted</span>
                  <strong>{formatCurrency(result.adjustedAmount, true)}</strong>
                </div>
                <div className="result-row">
                  <span>Cumulative</span>
                  <strong>
                    {result.cumulativeRate.toLocaleString(locale, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    %
                  </strong>
                </div>
                <div className="result-row">
                  <span>Average per year</span>
                  <strong>
                    {result.averageRate.toLocaleString(locale, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    %
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>
                No data is available for <em>{selectedCountry?.countryName}</em>{' '}
                in the selected year range. Choose an earlier start year than
                the target year.
              </p>
              <button
                type="button"
                className="button secondary"
                onClick={() => setTab('options')}>
                Back to options
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
