/**
 * auth.js — Shared Authentication Logic
 * Approach: Front-end only, localStorage for user store, sessionStorage for session.
 * Password hashing: SHA-256 via Web Crypto API (SubtleCrypto — browser built-in).
 * NO plain-text password storage.
 */

// ─── SHA-256 via Web Crypto API ───────────────────────────────────────────────
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── User Store (localStorage) ────────────────────────────────────────────────
function getUsers() {
  return JSON.parse(localStorage.getItem('auth_users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('auth_users', JSON.stringify(users));
}

function findUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}

// ─── Session (sessionStorage — clears when tab/browser is closed) ─────────────
function getSession() {
  const s = sessionStorage.getItem('auth_session');
  return s ? JSON.parse(s) : null;
}

function setSession(user) {
  sessionStorage.setItem('auth_session', JSON.stringify({
    email: user.email,
    username: user.username,
    loginTime: new Date().toISOString()
  }));
}

function clearSession() {
  sessionStorage.removeItem('auth_session');
}

function isLoggedIn() {
  return getSession() !== null;
}

// ─── Validation Helpers ───────────────────────────────────────────────────────
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  // Minimum 8 characters, at least 1 number
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/\d/.test(password))  return 'Password must contain at least 1 number.';
  return null; // null = valid
}

// ─── Password Strength ────────────────────────────────────────────────────────
function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8)  score++;
  if (password.length >= 12) score++;
  if (/\d/.test(password))   score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return score; // 0-5
}

function strengthLabel(score) {
  if (score <= 1) return { label: 'Too weak', color: '#dc2626', width: '20%' };
  if (score === 2) return { label: 'Weak', color: '#f59e0b', width: '40%' };
  if (score === 3) return { label: 'Fair', color: '#f59e0b', width: '60%' };
  if (score === 4) return { label: 'Strong', color: '#059669', width: '80%' };
  return { label: 'Very strong', color: '#059669', width: '100%' };
}

// ─── UI Helpers ───────────────────────────────────────────────────────────────
function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) { el.textContent = message; el.classList.add('visible'); }
}

function hideError(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.classList.remove('visible');
}

function showSuccess(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) { el.textContent = message; el.classList.add('visible'); }
}
