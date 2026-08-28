/**
 * CalcPro — Calculator Logic (Vanilla JavaScript, NO eval())
 * Handles: operator chaining, division-by-zero, backspace, sign toggle,
 * percentage, decimal point, keyboard input.
 */

// ─── State ────────────────────────────────────────────────────────────────────
let currentInput    = '0';   // What is shown in the main display
let storedValue     = null;  // Left-hand operand
let pendingOperator = null;  // Stored operator symbol (+, -, *, /)
let justEvaluated   = false; // True right after = is pressed
let hasError        = false; // True when a division-by-zero error is shown

// ─── DOM References ───────────────────────────────────────────────────────────
const mainDisplay       = document.getElementById('main-display');
const expressionDisplay = document.getElementById('expression-display');
const calculator        = document.getElementById('calculator');

// ─── Display Update ───────────────────────────────────────────────────────────
function updateDisplay() {
  // Adjust font size for long numbers
  if (currentInput.length > 10) {
    mainDisplay.classList.add('small-text');
  } else {
    mainDisplay.classList.remove('small-text');
  }
  mainDisplay.textContent = currentInput;
}

function updateExpression(text) {
  expressionDisplay.textContent = text;
}

// ─── Format Result ────────────────────────────────────────────────────────────
function formatResult(num) {
  // Round to 10 decimal places to avoid floating-point noise
  let result = parseFloat(num.toFixed(10));
  // If result is too large or too small, show exponential
  if (Math.abs(result) > 1e12 || (Math.abs(result) < 1e-7 && result !== 0)) {
    return result.toExponential(4);
  }
  return String(result);
}

// ─── Core Calculate (no eval) ─────────────────────────────────────────────────
function calculate(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/':
      if (b === 0) return null; // Division by zero
      return a / b;
    default:  return b;
  }
}

// ─── Actions ──────────────────────────────────────────────────────────────────

function inputNumber(digit) {
  if (hasError) return;

  if (justEvaluated) {
    // After pressing =, start fresh with new number
    currentInput = String(digit);
    justEvaluated = false;
  } else if (currentInput === '0' && digit !== '.') {
    currentInput = String(digit);
  } else {
    // Limit display length
    if (currentInput.replace('.', '').replace('-', '').length >= 12) return;
    currentInput += String(digit);
  }
  updateDisplay();
}

function inputDecimal() {
  if (hasError) return;
  if (justEvaluated) {
    currentInput = '0.';
    justEvaluated = false;
    updateDisplay();
    return;
  }
  if (!currentInput.includes('.')) {
    currentInput += '.';
    updateDisplay();
  }
}

function inputOperator(op) {
  if (hasError) return;
  clearActiveOperators();

  const current = parseFloat(currentInput);

  if (storedValue !== null && pendingOperator && !justEvaluated) {
    // Operator chaining: calculate the pending operation first
    const result = calculate(storedValue, current, pendingOperator);
    if (result === null) {
      showDivisionByZeroError();
      return;
    }
    storedValue = result;
    currentInput = formatResult(result);
    updateDisplay();
    updateExpression(formatResult(result) + ' ' + operatorSymbol(op));
  } else {
    storedValue = current;
    updateExpression(formatResult(current) + ' ' + operatorSymbol(op));
  }

  pendingOperator = op;
  justEvaluated = true; // Next number input will clear the display

  // Highlight active operator button
  const btn = document.querySelector(`.btn-operator[data-operator="${op}"]`);
  if (btn) btn.classList.add('active-op');
}

function pressEquals() {
  if (hasError || storedValue === null || pendingOperator === null) return;
  clearActiveOperators();

  const b = parseFloat(currentInput);
  const expr = `${formatResult(storedValue)} ${operatorSymbol(pendingOperator)} ${formatResult(b)} =`;

  const result = calculate(storedValue, b, pendingOperator);

  if (result === null) {
    showDivisionByZeroError();
    updateExpression(expr);
    return;
  }

  updateExpression(expr);
  currentInput = formatResult(result);
  storedValue = null;
  pendingOperator = null;
  justEvaluated = true;
  updateDisplay();
}

function pressClear() {
  currentInput    = '0';
  storedValue     = null;
  pendingOperator = null;
  justEvaluated   = false;
  hasError        = false;
  clearActiveOperators();
  mainDisplay.classList.remove('error');
  updateDisplay();
  updateExpression('');
}

function pressBackspace() {
  if (hasError) { pressClear(); return; }
  if (justEvaluated) { pressClear(); return; }
  if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
    currentInput = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

function pressSign() {
  if (hasError) return;
  if (currentInput === '0') return;
  if (currentInput.startsWith('-')) {
    currentInput = currentInput.slice(1);
  } else {
    currentInput = '-' + currentInput;
  }
  updateDisplay();
}

function pressPercent() {
  if (hasError) return;
  const val = parseFloat(currentInput);
  currentInput = formatResult(val / 100);
  updateDisplay();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function operatorSymbol(op) {
  const map = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  return map[op] || op;
}

function clearActiveOperators() {
  document.querySelectorAll('.btn-operator.active-op').forEach(btn => {
    btn.classList.remove('active-op');
  });
}

function showDivisionByZeroError() {
  currentInput = 'Cannot divide by 0';
  hasError = true;
  mainDisplay.classList.add('error');
  storedValue = null;
  pendingOperator = null;
  justEvaluated = false;
  updateDisplay();
  // Shake the display
  calculator.classList.add('shake');
  setTimeout(() => calculator.classList.remove('shake'), 350);
}

// ─── Event Listeners (no inline onclick) ─────────────────────────────────────
document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;

    switch (action) {
      case 'number':
        inputNumber(button.dataset.value);
        break;
      case 'decimal':
        inputDecimal();
        break;
      case 'operator':
        inputOperator(button.dataset.operator);
        break;
      case 'equals':
        pressEquals();
        break;
      case 'clear':
        pressClear();
        break;
      case 'backspace':
        pressBackspace();
        break;
      case 'sign':
        pressSign();
        break;
      case 'percent':
        pressPercent();
        break;
    }
  });
});

// ─── Keyboard Support ─────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    inputNumber(e.key);
    highlightButton(`[data-value="${e.key}"]`);
  } else if (e.key === '.') {
    inputDecimal();
  } else if (e.key === '+') {
    inputOperator('+');
  } else if (e.key === '-') {
    inputOperator('-');
  } else if (e.key === '*') {
    inputOperator('*');
  } else if (e.key === '/') {
    e.preventDefault();
    inputOperator('/');
  } else if (e.key === 'Enter' || e.key === '=') {
    pressEquals();
    highlightButton('#btn-equals');
  } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
    pressClear();
    highlightButton('#btn-clear');
  } else if (e.key === 'Backspace') {
    pressBackspace();
    highlightButton('#btn-backspace');
  } else if (e.key === '%') {
    pressPercent();
  }
});

function highlightButton(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add('active-flash');
  setTimeout(() => btn.classList.remove('active-flash'), 120);
}

// ─── Initial Display ──────────────────────────────────────────────────────────
updateDisplay();
