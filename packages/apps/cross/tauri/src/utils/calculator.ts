export type Operation = 'add' | 'subtract' | 'multiply' | 'divide';

export interface CalculatorState {
  display: string;
  accumulator: number | null;
  operation: Operation | null;
  overwrite: boolean;
  lastOperand: number | null;
  lastOperation: Operation | null;
}

export const initialCalculatorState: CalculatorState = {
  display: '0',
  accumulator: null,
  operation: null,
  overwrite: true,
  lastOperand: null,
  lastOperation: null,
};

export const operationSymbols: Record<Operation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
};

export const evaluate = (
  left: number,
  right: number,
  operation: Operation
): number => {
  switch (operation) {
    case 'add':
      return left + right;
    case 'subtract':
      return left - right;
    case 'multiply':
      return left * right;
    case 'divide':
      return right === 0 ? NaN : left / right;
  }
};

export const formatNumber = (value: number): string => {
  if (!Number.isFinite(value)) return 'Error';
  const normalized = Object.is(value, -0) ? 0 : value;
  const absolute = Math.abs(normalized);
  if (absolute !== 0 && (absolute >= 1e12 || absolute < 1e-9)) {
    return normalized
      .toExponential(7)
      .replace(/(\.\d*?)0+e/, '$1e')
      .replace(/\.e/, 'e');
  }
  return String(Number(normalized.toPrecision(12)));
};

const errorState = (): CalculatorState => ({
  ...initialCalculatorState,
  display: 'Error',
});

const parseDisplay = (display: string): number => Number.parseFloat(display);

const stateForNewEntry = (
  state: CalculatorState,
  entry: string
): CalculatorState => {
  if (state.operation === null) {
    return {
      ...initialCalculatorState,
      display: entry,
      overwrite: false,
    };
  }
  return { ...state, display: entry, overwrite: false };
};

export const inputDigit = (
  state: CalculatorState,
  digit: string
): CalculatorState => {
  if (state.display === 'Error' || state.overwrite)
    return stateForNewEntry(state, digit);
  const digits = state.display.replace(/[^0-9]/g, '').length;
  if (digits >= 12) return state;
  if (state.display === '0') return { ...state, display: digit };
  if (state.display === '-0') return { ...state, display: `-${digit}` };
  return { ...state, display: state.display + digit };
};

export const inputDecimal = (state: CalculatorState): CalculatorState => {
  if (state.display === 'Error' || state.overwrite)
    return stateForNewEntry(state, '0.');
  if (state.display.includes('.')) return state;
  return { ...state, display: `${state.display}.` };
};

export const clearCalculator = (): CalculatorState => initialCalculatorState;

export const backspace = (state: CalculatorState): CalculatorState => {
  if (state.display === 'Error' || state.overwrite) return state;
  const next = state.display.slice(0, -1);
  return { ...state, display: next === '' || next === '-' ? '0' : next };
};

export const toggleSign = (state: CalculatorState): CalculatorState => {
  if (state.display === 'Error' || state.display === '0') return state;
  return {
    ...state,
    display: state.display.startsWith('-')
      ? state.display.slice(1)
      : `-${state.display}`,
  };
};

export const percent = (state: CalculatorState): CalculatorState => {
  if (state.display === 'Error') return state;
  return { ...state, display: formatNumber(parseDisplay(state.display) / 100) };
};

export const chooseOperation = (
  state: CalculatorState,
  operation: Operation
): CalculatorState => {
  if (state.display === 'Error') return state;
  const current = parseDisplay(state.display);
  let accumulator = state.accumulator ?? current;

  if (
    state.accumulator !== null &&
    state.operation !== null &&
    !state.overwrite
  ) {
    accumulator = evaluate(state.accumulator, current, state.operation);
    if (!Number.isFinite(accumulator)) return errorState();
  }

  return {
    display: formatNumber(accumulator),
    accumulator,
    operation,
    overwrite: true,
    lastOperand: null,
    lastOperation: null,
  };
};

export const equals = (state: CalculatorState): CalculatorState => {
  if (state.display === 'Error') return state;
  const current = parseDisplay(state.display);

  if (state.accumulator !== null && state.operation !== null) {
    const result = evaluate(state.accumulator, current, state.operation);
    if (!Number.isFinite(result)) return errorState();
    return {
      display: formatNumber(result),
      accumulator: null,
      operation: null,
      overwrite: true,
      lastOperand: current,
      lastOperation: state.operation,
    };
  }

  if (state.lastOperand !== null && state.lastOperation !== null) {
    const result = evaluate(current, state.lastOperand, state.lastOperation);
    if (!Number.isFinite(result)) return errorState();
    return { ...state, display: formatNumber(result), overwrite: true };
  }

  return state;
};
