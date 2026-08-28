/**
 * ThermoPulse — Temperature Converter Logic
 * Precision conversion, physical limit validation, and thermal visualizer.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const tempInput = document.getElementById('temp-input');
  const clearInputBtn = document.getElementById('clear-input-btn');
  const convertBtn = document.getElementById('convert-btn');
  const resetBtn = document.getElementById('reset-btn');
  const inputErrorMsg = document.getElementById('input-error-msg');
  const absoluteZeroWarning = document.getElementById('absolute-zero-warning');
  
  // Results Elements
  const resCelsius = document.getElementById('res-celsius');
  const resFahrenheit = document.getElementById('res-fahrenheit');
  const resKelvin = document.getElementById('res-kelvin');
  const resRankine = document.getElementById('res-rankine');
  const formulaText = document.getElementById('formula-text');

  // Visualizer Elements
  const mercuryFill = document.getElementById('mercury-fill');
  const bulbFill = document.getElementById('bulb-fill');
  const heroTempVal = document.getElementById('hero-temp-val');
  const heroTempUnit = document.getElementById('hero-temp-unit');
  const thermalStateBadge = document.getElementById('thermal-state-badge');
  const visDescription = document.getElementById('vis-description');
  const toast = document.getElementById('toast');

  // Radio unit selector
  const unitRadios = document.querySelectorAll('input[name="source-unit"]');
  const presetChips = document.querySelectorAll('.preset-chip');
  const copyButtons = document.querySelectorAll('.copy-btn');

  // Constants
  const ABSOLUTE_ZERO_CELSIUS = -273.15;
  const ABSOLUTE_ZERO_FAHRENHEIT = -459.67;
  const ABSOLUTE_ZERO_KELVIN = 0;

  /**
   * Helper: Get currently selected source unit
   */
  function getSelectedUnit() {
    const checkedRadio = document.querySelector('input[name="source-unit"]:checked');
    return checkedRadio ? checkedRadio.value : 'celsius';
  }

  /**
   * Formats a floating number to 2 decimal places (or clean integer if .00)
   */
  function formatNumber(num) {
    if (isNaN(num)) return '--';
    const fixed = num.toFixed(2);
    return fixed;
  }

  /**
   * Show temporary toast notification
   */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  }

  /**
   * Core conversion calculation
   */
  function performConversion() {
    const rawVal = tempInput.value.trim();

    // 1. Validation: check if empty or non-numeric
    if (rawVal === '' || isNaN(rawVal)) {
      inputErrorMsg.style.display = 'flex';
      absoluteZeroWarning.style.display = 'none';
      tempInput.style.borderColor = '#ef4444';
      return;
    }

    // Clear error
    inputErrorMsg.style.display = 'none';
    tempInput.style.borderColor = '';

    const inputNum = parseFloat(rawVal);
    const sourceUnit = getSelectedUnit();

    // 2. Convert input into base Celsius
    let celsius;
    let formulaDerivation = '';

    switch (sourceUnit) {
      case 'celsius':
        celsius = inputNum;
        break;
      case 'fahrenheit':
        celsius = (inputNum - 32) * (5 / 9);
        break;
      case 'kelvin':
        celsius = inputNum - 273.15;
        break;
      default:
        celsius = inputNum;
    }

    // 3. Convert Celsius to all scales
    const fahrenheit = (celsius * 9 / 5) + 32;
    const kelvin = celsius + 273.15;
    const rankine = (celsius + 273.15) * (9 / 5);

    // 4. Check for Absolute Zero violations
    const isBelowAbsoluteZero = celsius < (ABSOLUTE_ZERO_CELSIUS - 0.001);
    if (isBelowAbsoluteZero) {
      absoluteZeroWarning.style.display = 'flex';
    } else {
      absoluteZeroWarning.style.display = 'none';
    }

    // 5. Update Output Display Cards
    resCelsius.textContent = formatNumber(celsius);
    resFahrenheit.textContent = formatNumber(fahrenheit);
    resKelvin.textContent = formatNumber(kelvin);
    resRankine.textContent = formatNumber(rankine);

    // 6. Update Formula Step-by-Step Breakdown
    if (sourceUnit === 'celsius') {
      formulaDerivation = `(${formatNumber(inputNum)}°C × 9/5) + 32 = ${formatNumber(fahrenheit)}°F &nbsp;|&nbsp; ${formatNumber(inputNum)}°C + 273.15 = ${formatNumber(kelvin)} K`;
    } else if (sourceUnit === 'fahrenheit') {
      formulaDerivation = `(${formatNumber(inputNum)}°F − 32) × 5/9 = ${formatNumber(celsius)}°C &nbsp;|&nbsp; (${formatNumber(inputNum)}°F + 459.67) × 5/9 = ${formatNumber(kelvin)} K`;
    } else {
      formulaDerivation = `${formatNumber(inputNum)} K − 273.15 = ${formatNumber(celsius)}°C &nbsp;|&nbsp; (${formatNumber(inputNum)} K − 273.15) × 9/5 + 32 = ${formatNumber(fahrenheit)}°F`;
    }
    formulaText.innerHTML = formulaDerivation;

    // 7. Update Visualizer & Thermometer
    updateVisualizer(celsius, inputNum, sourceUnit);
  }

  /**
   * Updates Thermometer fluid height, color, and descriptive badges
   */
  function updateVisualizer(celsius, originalVal, sourceUnit) {
    let unitSymbol = '°C';
    if (sourceUnit === 'fahrenheit') unitSymbol = '°F';
    if (sourceUnit === 'kelvin') unitSymbol = 'K';

    heroTempVal.textContent = formatNumber(originalVal);
    heroTempUnit.textContent = unitSymbol;

    // Map temperature to visual percentage (from -50°C [5%] to 105°C [95%])
    const minC = -50;
    const maxC = 110;
    let clampedC = Math.max(minC, Math.min(maxC, celsius));
    let heightPercent = ((clampedC - minC) / (maxC - minC)) * 90 + 5;
    mercuryFill.style.height = `${heightPercent}%`;

    // Dynamic Thermal States & Colors
    let stateClass = 'badge-room';
    let stateName = 'Room Comfort';
    let themeColor = 'var(--color-room)';
    let contextDesc = 'Standard ambient living temperature.';

    if (celsius < -10) {
      stateClass = 'badge-freeze';
      stateName = 'Deep Freeze';
      themeColor = 'var(--color-freeze)';
      contextDesc = 'Extreme freezing conditions. Liquids solidify rapidly.';
    } else if (celsius <= 10) {
      stateClass = 'badge-cool';
      stateName = 'Cold / Chilled';
      themeColor = 'var(--color-cool)';
      contextDesc = 'Crisp, winter chills or standard refrigeration temperature.';
    } else if (celsius <= 26) {
      stateClass = 'badge-room';
      stateName = 'Mild / Room Temp';
      themeColor = 'var(--color-room)';
      contextDesc = 'Standard comfortable room temperature for daily living.';
    } else if (celsius <= 45) {
      stateClass = 'badge-warm';
      stateName = 'Warm / Body Heat';
      themeColor = 'var(--color-warm)';
      contextDesc = 'Warm climate or typical mammalian biological body temperature (37°C).';
    } else {
      stateClass = 'badge-hot';
      stateName = 'Boiling / Extreme Heat';
      themeColor = 'var(--color-hot)';
      contextDesc = 'Approaching or exceeding the boiling point of pure water (100°C).';
    }

    thermalStateBadge.className = `state-badge ${stateClass}`;
    thermalStateBadge.textContent = stateName;
    mercuryFill.style.background = themeColor;
    mercuryFill.style.boxShadow = `0 0 12px ${themeColor}`;
    bulbFill.style.background = themeColor;
    bulbFill.style.boxShadow = `0 0 14px ${themeColor}`;
    visDescription.textContent = contextDesc;
  }

  // --- Event Listeners ---

  // Real-time calculation on input change
  tempInput.addEventListener('input', () => {
    performConversion();
  });

  // Calculate on clicking "Convert" button
  convertBtn.addEventListener('click', () => {
    performConversion();
  });

  // Source unit radio button change
  unitRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      performConversion();
    });
  });

  // Clear button
  clearInputBtn.addEventListener('click', () => {
    tempInput.value = '';
    tempInput.focus();
    inputErrorMsg.style.display = 'none';
  });

  // Reset button
  resetBtn.addEventListener('click', () => {
    tempInput.value = '25';
    document.querySelector('input[name="source-unit"][value="celsius"]').checked = true;
    inputErrorMsg.style.display = 'none';
    absoluteZeroWarning.style.display = 'none';
    performConversion();
  });

  // Preset chips click
  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-val');
      const unit = chip.getAttribute('data-unit');
      
      tempInput.value = val;
      const targetRadio = document.querySelector(`input[name="source-unit"][value="${unit}"]`);
      if (targetRadio) targetRadio.checked = true;

      performConversion();
    });
  });

  // Copy buttons
  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const textToCopy = targetEl.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied ${textToCopy} to clipboard!`);
        }).catch(() => {
          showToast('Copied to clipboard!');
        });
      }
    });
  });

  // Initial calculation on page load
  performConversion();
});
