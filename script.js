const expressionDisplay = document.getElementById('expression');
const currentValueDisplay = document.getElementById('currentValue');
const buttonGrid = document.getElementById('buttonGrid');

const state = {
  expression: '',
  currentValue: '0',
  lastInputType: null,
  hasDecimal: false,
};

const operators = ['+', '-', '*', '/', '%'];

function updateDisplay() {
  expressionDisplay.textContent = state.expression || '0';
  currentValueDisplay.textContent = state.currentValue;
}

function clearDisplay() {
  state.expression = '';
  state.currentValue = '0';
  state.lastInputType = null;
  state.hasDecimal = false;
  updateDisplay();
}

function deleteLastCharacter() {
  if (state.lastInputType === 'result') {
    clearDisplay();
    return;
  }

  const value = state.currentValue;
  if (value.length === 1 || value === '0') {
    state.currentValue = '0';
  } else {
    state.currentValue = value.slice(0, -1);
  }

  if (!state.currentValue.includes('.')) {
    state.hasDecimal = false;
  }

  if (operators.includes(state.currentValue.slice(-1))) {
    state.lastInputType = 'operator';
  } else {
    state.lastInputType = 'number';
  }

  state.expression = state.expression.slice(0, -1) || '';
  updateDisplay();
}

function handleNumber(number) {
  if (state.lastInputType === 'result') {
    state.expression = '';
    state.currentValue = number;
    state.lastInputType = 'number';
    updateDisplay();
    return;
  }

  if (state.currentValue === '0' || operators.includes(state.currentValue)) {
    state.currentValue = number;
  } else {
    state.currentValue += number;
  }

  state.expression += number;
  state.lastInputType = 'number';
  updateDisplay();
}

function handleOperator(operator) {
  if (state.lastInputType === 'operator') {
    state.expression = state.expression.slice(0, -1) + operator;
    state.currentValue = operator;
    return updateDisplay();
  }

  if (state.lastInputType === 'result') {
    state.expression = state.currentValue;
  }

  state.expression += operator;
  state.currentValue = operator;
  state.lastInputType = 'operator';
  state.hasDecimal = false;
  updateDisplay();
}

function handleDecimal() {
  if (state.lastInputType === 'result') {
    clearDisplay();
  }

  if (!state.hasDecimal) {
    if (operators.includes(state.currentValue) || state.currentValue === '0') {
      state.currentValue = '0.';
      state.expression += '0.';
    } else {
      state.currentValue += '.';
      state.expression += '.';
    }
    state.hasDecimal = true;
    state.lastInputType = 'decimal';
    updateDisplay();
  }
}

function calculateResult() {
  if (state.lastInputType === 'operator') {
    state.expression = state.expression.slice(0, -1);
  }

  try {
    const sanitized = state.expression.replace(/[^0-9.+\-*/()%]/g, '');
    const result = Function(`"use strict"; return (${sanitized})`)();

    if (Number.isFinite(result)) {
      state.currentValue = String(result);
      state.expression = `${sanitized} =`;
      state.lastInputType = 'result';
      state.hasDecimal = state.currentValue.includes('.');
    } else {
      state.currentValue = 'Error';
      state.lastInputType = null;
    }
  } catch {
    state.currentValue = 'Error';
    state.lastInputType = null;
  }

  updateDisplay();
}

function handleButtonClick(event) {
  const button = event.target.closest('button');
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === 'clear') {
    clearDisplay();
    return;
  }

  if (action === 'delete') {
    deleteLastCharacter();
    return;
  }

  if (action === 'calculate') {
    calculateResult();
    return;
  }

  if (value) {
    if (operators.includes(value)) {
      handleOperator(value);
    } else if (value === '.') {
      handleDecimal();
    } else {
      handleNumber(value);
    }
  }
}

function handleKeyboardInput(event) {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    handleNumber(key);
    return;
  }

  if (['+', '-', '*', '/'].includes(key)) {
    handleOperator(key);
    return;
  }

  if (key === '.') {
    handleDecimal();
    return;
  }

  if (key === 'Enter') {
    event.preventDefault();
    calculateResult();
    return;
  }

  if (key === 'Backspace') {
    deleteLastCharacter();
    return;
  }

  if (key === 'Escape') {
    clearDisplay();
  }
}

buttonGrid.addEventListener('click', handleButtonClick);
window.addEventListener('keydown', handleKeyboardInput);

clearDisplay();
