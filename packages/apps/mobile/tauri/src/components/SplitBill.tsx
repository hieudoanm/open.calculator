import { useMemo, useState } from 'react';
import {
  CURRENCIES,
  calculateSettlements,
  computedPersons,
  computedTotalOwes,
  equalResult,
  equalShare,
  money,
  summaryText,
  totalPaid,
} from '../utils/splitBill';
import type { Person, Settlement } from '../utils/splitBill';

type Tab = 'equal' | 'settle';

const DEFAULT_PERSONS: Person[] = [
  { name: 'Alice', paid: 100, owes: 25 },
  { name: 'Bob', paid: 0, owes: 40 },
  { name: 'Carol', paid: 0, owes: 35 },
];

const num = (value: string, fallback = 0): number => {
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const SplitBill = () => {
  const [tab, setTab] = useState<Tab>('equal');
  const [bill, setBill] = useState('100');
  const [people, setPeople] = useState('2');
  const [tip, setTip] = useState('10');
  const [tax, setTax] = useState('0');
  const [currency, setCurrency] = useState('VND');
  const [persons, setPersons] = useState<Person[]>(DEFAULT_PERSONS);
  const [splitEqually, setSplitEqually] = useState(true);
  const [settlements, setSettlements] = useState<Settlement[] | null>(null);
  const [copied, setCopied] = useState(false);

  const formatMoney = (value: number | null | undefined) =>
    money(value, currency);
  const billNumber = num(bill);
  const peopleNumber = Math.max(1, num(people, 1));
  const tipNumber = num(tip);
  const taxNumber = num(tax);
  const equal = equalResult(billNumber, peopleNumber, tipNumber, taxNumber);

  const share = equalShare(persons);
  const shownPersons = useMemo(
    () => computedPersons(persons, splitEqually),
    [persons, splitEqually]
  );
  const totalOwes = useMemo(
    () => computedTotalOwes(persons, splitEqually),
    [persons, splitEqually]
  );
  const totalPaidAmount = totalPaid(persons);

  const updatePerson = (index: number, patch: Partial<Person>) => {
    setPersons((previous) =>
      previous.map((person, i) =>
        i === index ? { ...person, ...patch } : person
      )
    );
    setSettlements(null);
  };

  const copy = async () => {
    const text = summaryText(
      tab,
      {
        bill: billNumber,
        people: peopleNumber,
        tip: tipNumber,
        tax: taxNumber,
        persons,
        splitEqually,
        settlements,
      },
      currency
    );
    await navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const numberField = (
    label: string,
    value: string,
    setValue: (value: string) => void,
    min?: number
  ) => (
    <label className="field">
      <span>{label}</span>
      <input
        className="input"
        type="number"
        min={min}
        step="any"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          setValue(min == null ? next : String(Math.max(min, num(next, min))));
        }}
      />
    </label>
  );

  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Shared expenses</p>
          <h2>Split Bill</h2>
        </div>
        <select
          className="select compact-select"
          aria-label="Currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}>
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>

      <div className="tabs" role="tablist" aria-label="Split bill mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'equal'}
          className={`tab ${tab === 'equal' ? 'active' : ''}`}
          onClick={() => setTab('equal')}>
          Equal Split
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'settle'}
          className={`tab ${tab === 'settle' ? 'active' : ''}`}
          onClick={() => setTab('settle')}>
          Who Owes Who
        </button>
      </div>

      {tab === 'equal' ? (
        <>
          <div className="form-grid four-columns">
            {numberField('Total bill', bill, setBill)}
            {numberField('People', people, setPeople, 1)}
            {numberField('Tip (%)', tip, setTip)}
            {numberField('Tax (%)', tax, setTax)}
          </div>

          <div className="result-panel">
            <div className="result-row">
              <span>Tip amount</span>
              <strong>{formatMoney(equal.tipAmount)}</strong>
            </div>
            <div className="result-row">
              <span>Tax amount</span>
              <strong>{formatMoney(equal.taxAmount)}</strong>
            </div>
            <div className="divider" />
            <div className="result-row emphasis">
              <span>Total</span>
              <strong>{formatMoney(equal.total)}</strong>
            </div>
            <div className="result-row hero-result">
              <span>Per person</span>
              <strong>{formatMoney(equal.perPerson)}</strong>
            </div>
          </div>
        </>
      ) : (
        <>
          <p className="muted small-copy">
            Enter what each person paid. The calculator figures out the minimal
            transfers needed to settle up.
          </p>
          <label className="check-row">
            <input
              type="checkbox"
              checked={splitEqually}
              onChange={(event) => {
                setSplitEqually(event.target.checked);
                setSettlements(null);
              }}
            />
            <span>
              Split equally — auto-fill owes as{' '}
              <strong>{formatMoney(share)}</strong> each
            </span>
          </label>

          <div className="person-list">
            {shownPersons.map((person, index) => (
              <div key={index} className="person-row">
                <input
                  className="input person-name"
                  type="text"
                  placeholder="Name"
                  aria-label={`Person ${index + 1} name`}
                  value={person.name}
                  onChange={(event) =>
                    updatePerson(index, { name: event.target.value })
                  }
                />
                <input
                  className="input money-input"
                  type="number"
                  placeholder="Paid"
                  min="0"
                  step="0.01"
                  aria-label={`${person.name || `Person ${index + 1}`} paid`}
                  value={person.paid || ''}
                  onChange={(event) =>
                    updatePerson(index, { paid: num(event.target.value) })
                  }
                />
                <span className="muted slash">/</span>
                {splitEqually ? (
                  <output className="owed-output">
                    {formatMoney(person.owes)}
                  </output>
                ) : (
                  <input
                    className="input money-input"
                    type="number"
                    placeholder="Owes"
                    min="0"
                    step="0.01"
                    aria-label={`${person.name || `Person ${index + 1}`} owes`}
                    value={person.owes || ''}
                    onChange={(event) =>
                      updatePerson(index, { owes: num(event.target.value) })
                    }
                  />
                )}
                <button
                  type="button"
                  className="icon-button danger"
                  title="Remove person"
                  aria-label="Remove person"
                  onClick={() => {
                    setPersons((previous) =>
                      previous.filter((_, i) => i !== index)
                    );
                    setSettlements(null);
                  }}>
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="button-row">
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setPersons((previous) => [
                  ...previous,
                  { name: '', paid: 0, owes: 0 },
                ]);
                setSettlements(null);
              }}>
              Add person
            </button>
            <button
              type="button"
              className="button primary"
              disabled={persons.length < 2}
              onClick={() =>
                setSettlements(calculateSettlements(shownPersons))
              }>
              Settle up
            </button>
          </div>

          {(totalPaidAmount > 0 || totalOwes > 0) && (
            <div className="totals-row">
              <span>
                Total paid <strong>{formatMoney(totalPaidAmount)}</strong>
              </span>
              <span>
                Total owes <strong>{formatMoney(totalOwes)}</strong>
              </span>
            </div>
          )}

          {settlements && (
            <div className="settlement-list">
              {settlements.length === 0 ? (
                <p className="success-copy">All settled</p>
              ) : (
                settlements.map((settlement, index) => (
                  <div key={index} className="settlement-row">
                    <span>
                      <strong>{settlement.from}</strong> pays{' '}
                      <strong>{settlement.to}</strong>
                    </span>
                    <strong>{formatMoney(settlement.amount)}</strong>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      <div className="panel-footer">
        <p className="muted small-copy">
          Equal Split computes tip, tax, total and per-person share. Who Owes
          Who minimizes settlement transfers.
        </p>
        <button type="button" className="button secondary" onClick={copy}>
          {copied ? 'Copied' : 'Copy summary'}
        </button>
      </div>
    </section>
  );
};
