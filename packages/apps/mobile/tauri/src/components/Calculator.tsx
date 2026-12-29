import { useEffect, useState } from 'react';
import {
  backspace,
  chooseOperation,
  clearCalculator,
  equals,
  formatNumber,
  initialCalculatorState,
  inputDecimal,
  inputDigit,
  operationSymbols,
  percent,
  toggleSign,
} from '../utils/calculator';
import type { CalculatorState, Operation } from '../utils/calculator';

const operationKeys: Record<string, Operation> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  x: 'multiply',
  X: 'multiply',
  '/': 'divide',
};

export const Calculator = () => {
  const [state, setState] = useState<CalculatorState>(initialCalculatorState);

  const pending =
    state.accumulator !== null && state.operation !== null
      ? `${formatNumber(state.accumulator)} ${operationSymbols[state.operation]}`
      : state.lastOperation !== null && state.lastOperand !== null
        ? `${formatNumber(state.lastOperand)} ${operationSymbols[state.lastOperation]} repeated`
        : '';

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (/^[0-9]$/.test(event.key))
        setState((current) => inputDigit(current, event.key));
      else if (event.key === '.' || event.key === ',')
        setState((current) => inputDecimal(current));
      else if (event.key in operationKeys)
        setState((current) =>
          chooseOperation(current, operationKeys[event.key])
        );
      else if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault();
        setState((current) => equals(current));
      } else if (event.key === 'Backspace')
        setState((current) => backspace(current));
      else if (event.key === 'Escape') setState(clearCalculator());
      else if (event.key === '%') setState((current) => percent(current));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section className="calculator-card" aria-label="Calculator">
      <div className="calculator-display">
        <div className="calculator-pending">{pending || 'Ready'}</div>
        <output className="calculator-value" aria-live="polite">
          {state.display}
        </output>
      </div>
      <div className="calculator-grid">
        <button
          type="button"
          className="calc-key key-muted"
          onClick={() => setState(clearCalculator())}>
          AC
        </button>
        <button
          type="button"
          className="calc-key key-muted"
          onClick={() => setState((s) => backspace(s))}>
          ⌫
        </button>
        <button
          type="button"
          className="calc-key key-muted"
          onClick={() => setState((s) => percent(s))}>
          %
        </button>
        <button
          type="button"
          className="calc-key key-operator"
          onClick={() => setState((s) => chooseOperation(s, 'divide'))}>
          ÷
        </button>

        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '7'))}>
          7
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '8'))}>
          8
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '9'))}>
          9
        </button>
        <button
          type="button"
          className="calc-key key-operator"
          onClick={() => setState((s) => chooseOperation(s, 'multiply'))}>
          ×
        </button>

        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '4'))}>
          4
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '5'))}>
          5
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '6'))}>
          6
        </button>
        <button
          type="button"
          className="calc-key key-operator"
          onClick={() => setState((s) => chooseOperation(s, 'subtract'))}>
          −
        </button>

        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '1'))}>
          1
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '2'))}>
          2
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '3'))}>
          3
        </button>
        <button
          type="button"
          className="calc-key key-operator"
          onClick={() => setState((s) => chooseOperation(s, 'add'))}>
          +
        </button>

        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => toggleSign(s))}>
          ±
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDigit(s, '0'))}>
          0
        </button>
        <button
          type="button"
          className="calc-key"
          onClick={() => setState((s) => inputDecimal(s))}>
          .
        </button>
        <button
          type="button"
          className="calc-key key-equals"
          onClick={() => setState((s) => equals(s))}>
          =
        </button>
      </div>
    </section>
  );
};
