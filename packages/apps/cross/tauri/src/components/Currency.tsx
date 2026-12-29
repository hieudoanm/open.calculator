import { useEffect, useState } from 'react';
import {
  FIAT,
  NAMES,
  QUICK,
  convert,
  fallbackRates,
  fetchLiveRates,
  fmt,
  money,
} from '../utils/currency';
import type { Rates } from '../utils/currency';

const OFFLINE_SOURCE = 'offline — fallback rates (ECB snapshot + approx VND)';

export const Currency = () => {
  const [amount, setAmount] = useState('1000000');
  const [from, setFrom] = useState('VND');
  const [to, setTo] = useState('USD');
  const [rates, setRates] = useState<Rates | null>(fallbackRates);
  const [source, setSource] = useState(OFFLINE_SOURCE);

  useEffect(() => {
    let cancelled = false;
    fetchLiveRates()
      .then(({ rates: liveRates, updated }) => {
        if (cancelled) return;
        setRates(liveRates);
        setSource(`rates: open.er-api.com · base VND · updated ${updated}`);
      })
      .catch(() => {
        if (!cancelled) setSource(OFFLINE_SOURCE);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const codes = FIAT.filter(
    (code) => rates && typeof rates[code] === 'number'
  ).sort();

  const parsedAmount = Number.parseFloat(amount);
  const amountValid =
    amount !== '' && !Number.isNaN(parsedAmount) && parsedAmount >= 0;
  const converted =
    amountValid && rates ? convert(parsedAmount, from, to, rates) : null;
  const unitRate = amountValid && rates ? convert(1, from, to, rates) : null;

  const quickRows =
    !rates || !amountValid
      ? []
      : QUICK.filter(
          (code) => code !== from && typeof rates[code] === 'number'
        ).map((code) => ({
          code,
          value: convert(parsedAmount, from, code, rates),
        }));

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Exchange rates</p>
          <h2>Currency</h2>
        </div>
      </div>

      <div className="form-stack">
        <label className="field">
          <span>Amount</span>
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            value={amount}
            placeholder="1,000,000"
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>

        <div className="currency-converter-row">
          <label className="field">
            <span>From</span>
            <select
              className="select"
              value={from}
              onChange={(event) => setFrom(event.target.value)}>
              {codes.map((code) => (
                <option key={code} value={code}>
                  {code} — {NAMES[code] || code}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button secondary currency-swap"
            onClick={swap}>
            ⇅
          </button>
          <label className="field">
            <span>To</span>
            <select
              className="select"
              value={to}
              onChange={(event) => setTo(event.target.value)}>
              {codes.map((code) => (
                <option key={code} value={code}>
                  {code} — {NAMES[code] || code}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="result-panel currency-result">
        {!amountValid ? (
          <p className="muted small-copy">Enter a valid amount</p>
        ) : converted == null ? (
          <p className="muted small-copy">Rate unavailable</p>
        ) : (
          <>
            <p className="muted small-copy">
              {fmt(parsedAmount, 0, 4)} {from} =
            </p>
            <div className="result-row hero-result">
              <strong>{money(converted, to)}</strong>
              <span>{to}</span>
            </div>
            <p className="muted small-copy">
              1 {from} = {unitRate != null ? fmt(unitRate, 4, 6) : '—'} {to}
            </p>
          </>
        )}
      </div>

      <div className="panel-heading currency-majors-heading">
        <div>
          <p className="eyebrow">Quick compare</p>
          <h3>
            {amountValid
              ? `${fmt(parsedAmount, 0, 4)} ${from} vs majors`
              : 'vs majors'}
          </h3>
        </div>
      </div>
      <div className="settlement-list">
        {quickRows.map(({ code, value }) => (
          <button
            key={code}
            type="button"
            className={`settlement-row conversion-row ${
              code === to ? 'active-conversion' : ''
            }`}
            onClick={() => setTo(code)}>
            <span>
              <strong>{code}</strong>{' '}
              <span className="muted">{(NAMES[code] || '').split(' ')[0]}</span>
            </span>
            <strong>{value != null ? money(value, code) : '—'}</strong>
          </button>
        ))}
      </div>

      <div className="panel-footer">
        <p className="muted small-copy">{source}</p>
      </div>
    </section>
  );
};
