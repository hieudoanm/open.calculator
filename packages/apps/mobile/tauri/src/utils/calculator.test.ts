import { describe, expect, it } from 'vitest';
import {
  backspace,
  chooseOperation,
  clearCalculator,
  equals,
  evaluate,
  formatNumber,
  initialCalculatorState,
  inputDecimal,
  inputDigit,
  operationSymbols,
  percent,
  toggleSign,
  type CalculatorState,
} from './calculator';

const pressDigits = (state: CalculatorState, digits: string): CalculatorState =>
  digits
    .split('')
    .reduce((current, digit) => inputDigit(current, digit), state);

const stateWith = (patch: Partial<CalculatorState>): CalculatorState => ({
  ...initialCalculatorState,
  ...patch,
});

describe('calculator primitives', () => {
  it('evaluates every arithmetic operation', () => {
    expect(evaluate(7, 5, 'add')).toBe(12);
    expect(evaluate(7, 5, 'subtract')).toBe(2);
    expect(evaluate(7, 5, 'multiply')).toBe(35);
    expect(evaluate(7, 5, 'divide')).toBe(1.4);
    expect(evaluate(7, 0, 'divide')).toBeNaN();
  });

  it('exposes operator symbols', () => {
    expect(operationSymbols).toEqual({
      add: '+',
      subtract: '−',
      multiply: '×',
      divide: '÷',
    });
  });

  it('formats finite values and errors', () => {
    expect(formatNumber(1e12)).toBe('1e+12');
    expect(formatNumber(1e-10)).toBe('1e-10');
    expect(formatNumber(0.1 + 0.2)).toBe('0.3');
    expect(formatNumber(-0)).toBe('0');
    expect(formatNumber(Infinity)).toBe('Error');
    expect(formatNumber(NaN)).toBe('Error');
  });
});

describe('calculator state machine', () => {
  it('enters digits and decimals without duplicate decimal separators', () => {
    let state = inputDigit(initialCalculatorState, '1');
    state = inputDigit(state, '2');
    state = inputDecimal(state);
    state = inputDecimal(state);
    state = inputDigit(state, '5');
    expect(state.display).toBe('12.5');
  });

  it('replaces zero and negative zero when digits are entered', () => {
    expect(
      inputDigit(stateWith({ display: '0', overwrite: false }), '4').display
    ).toBe('4');
    expect(
      inputDigit(stateWith({ display: '-0', overwrite: false }), '4').display
    ).toBe('-4');
  });

  it('starts a new entry after overwrite or an error', () => {
    const overwritten = inputDigit(
      stateWith({ display: '99', overwrite: true, operation: 'add' }),
      '3'
    );
    expect(overwritten.display).toBe('3');
    expect(overwritten.operation).toBe('add');

    const recovered = inputDigit(stateWith({ display: 'Error' }), '5');
    expect(recovered).toMatchObject({
      display: '5',
      accumulator: null,
      operation: null,
      overwrite: false,
    });
  });

  it('limits manually entered digits to twelve digits', () => {
    const state = pressDigits(initialCalculatorState, '123456789012');
    expect(inputDigit(state, '3').display).toBe('123456789012');
  });

  it('starts decimal input as zero point after overwrite', () => {
    expect(inputDecimal(stateWith({ overwrite: true })).display).toBe('0.');
    expect(inputDecimal(stateWith({ display: 'Error' })).display).toBe('0.');
  });

  it('evaluates chained operations using the pending operation', () => {
    let state = pressDigits(initialCalculatorState, '12');
    state = chooseOperation(state, 'add');
    state = pressDigits(state, '8');
    state = chooseOperation(state, 'multiply');
    expect(state.display).toBe('20');
    state = pressDigits(state, '3');
    state = equals(state);
    expect(state.display).toBe('60');
  });

  it('stores a new pending operation without evaluating while overwriting', () => {
    let state = pressDigits(initialCalculatorState, '9');
    state = chooseOperation(state, 'add');
    state = chooseOperation(state, 'subtract');
    expect(state).toMatchObject({
      display: '9',
      accumulator: 9,
      operation: 'subtract',
      overwrite: true,
    });
  });

  it('repeats the last operation when equals is pressed again', () => {
    let state = pressDigits(initialCalculatorState, '10');
    state = chooseOperation(state, 'subtract');
    state = pressDigits(state, '3');
    state = equals(state);
    expect(state.display).toBe('7');
    state = equals(state);
    expect(state.display).toBe('4');
  });

  it('returns unchanged when equals has no pending or repeated operation', () => {
    const state = stateWith({ display: '42', overwrite: false });
    expect(equals(state)).toBe(state);
  });

  it('supports percent, sign toggling, backspace and clear', () => {
    let state = pressDigits(initialCalculatorState, '25');
    state = percent(state);
    expect(state.display).toBe('0.25');
    state = toggleSign(state);
    expect(state.display).toBe('-0.25');
    state = backspace(state);
    expect(state.display).toBe('-0.2');
    expect(clearCalculator()).toEqual(initialCalculatorState);
  });

  it('handles sign toggling edge cases', () => {
    const zero = stateWith({ display: '0', overwrite: false });
    expect(toggleSign(zero)).toBe(zero);
    expect(
      toggleSign(stateWith({ display: '-4', overwrite: false })).display
    ).toBe('4');
    const error = stateWith({ display: 'Error' });
    expect(toggleSign(error)).toBe(error);
  });

  it('handles backspace edge cases', () => {
    const error = stateWith({ display: 'Error' });
    expect(backspace(error)).toBe(error);
    const overwrite = stateWith({ display: '12', overwrite: true });
    expect(backspace(overwrite)).toBe(overwrite);
    expect(
      backspace(stateWith({ display: '7', overwrite: false })).display
    ).toBe('0');
    expect(
      backspace(stateWith({ display: '-7', overwrite: false })).display
    ).toBe('0');
  });

  it('leaves percent and operations unchanged in error state', () => {
    const error = stateWith({ display: 'Error' });
    expect(percent(error)).toBe(error);
    expect(chooseOperation(error, 'add')).toBe(error);
    expect(equals(error)).toBe(error);
  });

  it('shows an error for division by zero in chained and direct evaluation', () => {
    let state = pressDigits(initialCalculatorState, '1');
    state = chooseOperation(state, 'divide');
    state = inputDigit(state, '0');
    state = equals(state);
    expect(state.display).toBe('Error');

    let chained = pressDigits(initialCalculatorState, '1');
    chained = chooseOperation(chained, 'divide');
    chained = inputDigit(chained, '0');
    chained = chooseOperation(chained, 'add');
    expect(chained.display).toBe('Error');
  });
});
