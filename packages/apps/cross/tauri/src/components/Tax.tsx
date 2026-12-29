import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { deResults, num, ukResults, usResults, vnResults } from '../utils/tax';
import type { ResultBox, UsStatus } from '../utils/tax';

type Country = 'vn' | 'uk' | 'us' | 'de';

const COUNTRIES: { id: Country; label: string }[] = [
  { id: 'vn', label: 'Vietnam' },
  { id: 'uk', label: 'United Kingdom' },
  { id: 'us', label: 'United States' },
  { id: 'de', label: 'Germany' },
];

const resultClass = (className?: string): string => {
  if (className === 'net') return 'net-result';
  if (className === 'total') return 'total-result';
  return '';
};

const ResultView = ({ boxes }: { boxes: ResultBox[] }) => (
  <div className="result-stack">
    {boxes.map((box) => (
      <section key={box.title} className="result-panel tax-result-panel">
        <h3>{box.title}</h3>
        <div className="result-lines">
          {box.rows.map((row) => (
            <div key={row.key} className={`result-row ${resultClass(row.cls)}`}>
              <span>{row.key}</span>
              <strong>{row.value}</strong>
            </div>
          ))}
        </div>
        {box.table && box.table.body.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {box.table.head.map((heading) => (
                    <th key={heading}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {box.table.body.map((cells, rowIndex) => (
                  <tr key={rowIndex}>
                    {cells.map((cell, cellIndex) => (
                      <td key={cellIndex}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {box.note && <p className="muted small-copy">{box.note}</p>}
      </section>
    ))}
  </div>
);

export const Tax = () => {
  const [country, setCountry] = useState<Country>('vn');

  const [vnPeriod, setVnPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [vnMode, setVnMode] = useState<'gross' | 'net'>('gross');
  const [vnIncome, setVnIncome] = useState('20000000');
  const [vnDependents, setVnDependents] = useState('0');
  const [vnInsurance, setVnInsurance] = useState(true);

  const [ukIncome, setUkIncome] = useState('45000');
  const [usStatus, setUsStatus] = useState<UsStatus>('single');
  const [usIncome, setUsIncome] = useState('85000');
  const [deIncome, setDeIncome] = useState('60000');
  const [deSocial, setDeSocial] = useState(true);

  const results = useMemo<ResultBox[]>(() => {
    switch (country) {
      case 'uk':
        return ukResults(num(ukIncome));
      case 'us':
        return usResults(usStatus, num(usIncome));
      case 'de':
        return deResults(num(deIncome), deSocial);
      default:
        return vnResults({
          period: vnPeriod,
          mode: vnMode,
          income: num(vnIncome),
          dependents: num(vnDependents),
          insurance: vnInsurance,
        });
    }
  }, [
    country,
    vnPeriod,
    vnMode,
    vnIncome,
    vnDependents,
    vnInsurance,
    ukIncome,
    usStatus,
    usIncome,
    deIncome,
    deSocial,
  ]);

  const field = (label: string, input: ReactNode) => (
    <label className="field">
      <span>{label}</span>
      {input}
    </label>
  );

  const numberInput = (value: string, setValue: (value: string) => void) => (
    <input
      className="input"
      type="number"
      min="0"
      step="any"
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );

  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Income tax estimator</p>
          <h2>Tax</h2>
        </div>
      </div>

      <div className="tabs scrollable-tabs" role="tablist" aria-label="Country">
        {COUNTRIES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={country === item.id}
            className={`tab ${country === item.id ? 'active' : ''}`}
            onClick={() => setCountry(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {country === 'vn' && (
        <div className="form-grid two-columns">
          {field(
            'Tax period',
            <select
              className="select"
              value={vnPeriod}
              onChange={(event) =>
                setVnPeriod(event.target.value as 'monthly' | 'annual')
              }>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
            </select>
          )}
          <div className="field">
            <span>Salary mode</span>
            <button
              type="button"
              className="button secondary full-width"
              onClick={() => setVnMode(vnMode === 'gross' ? 'net' : 'gross')}>
              {vnMode === 'gross' ? 'Gross → Net' : 'Net → Gross'}
            </button>
          </div>
          {field(
            vnMode === 'gross' ? 'Gross income (₫)' : 'Net income (₫)',
            numberInput(vnIncome, setVnIncome)
          )}
          {field('Dependents', numberInput(vnDependents, setVnDependents))}
          <label className="check-row spanning-field">
            <input
              type="checkbox"
              checked={vnInsurance}
              onChange={(event) => setVnInsurance(event.target.checked)}
            />
            <span>Social insurance (BHXH/BHYT/BHTN)</span>
          </label>
        </div>
      )}

      {country === 'uk' && (
        <div className="form-grid two-columns">
          {field('Annual gross income (£)', numberInput(ukIncome, setUkIncome))}
        </div>
      )}

      {country === 'us' && (
        <div className="form-grid two-columns">
          {field(
            'Filing status',
            <select
              className="select"
              value={usStatus}
              onChange={(event) => setUsStatus(event.target.value as UsStatus)}>
              <option value="single">Single</option>
              <option value="mfj">Married filing jointly</option>
            </select>
          )}
          {field('Annual gross income ($)', numberInput(usIncome, setUsIncome))}
        </div>
      )}

      {country === 'de' && (
        <div className="form-grid two-columns">
          {field('Annual gross salary (€)', numberInput(deIncome, setDeIncome))}
          <label className="check-row spanning-field">
            <input
              type="checkbox"
              checked={deSocial}
              onChange={(event) => setDeSocial(event.target.checked)}
            />
            <span>Employee social insurance (~19.6%, capped)</span>
          </label>
        </div>
      )}

      <ResultView boxes={results} />

      <p className="muted small-copy">
        Figures use 2025/26 official rates and are estimates for salaried
        employees. They exclude credits, deductions, state/local taxes, surtaxes
        and edge cases.
      </p>
    </section>
  );
};
