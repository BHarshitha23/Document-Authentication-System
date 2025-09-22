// Demo users (for real app, use server-side auth)
const users = [
  { username: "Harshitha@12", password: "151862260" },
  { username: "alice", password: "alice123" }
];

const MAX_ATTEMPTS = 5;          // allowed failed attempts before lock
const LOCK_DURATION_MS = 60_000; // lock for 1 minute

const form = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const errorMsg = document.getElementById('error-msg');
const strengthEl = document.getElementById('strength');
const rememberChk = document.getElementById('remember');
const togglePassword = document.getElementById('togglePassword');

document.addEventListener('DOMContentLoaded', () => {
  // restore "remember me"
  const saved = localStorage.getItem('rememberUser');
  if (saved) {
    usernameInput.value = saved;
    rememberChk.checked = true;
  }
  checkLockState();
});

// Show / hide password
togglePassword.addEventListener('change', () => {
  passwordInput.type = togglePassword.checked ? 'text' : 'password';
});

// Password strength indicator
passwordInput.addEventListener('input', () => {
  const s = getPasswordStrength(passwordInput.value);
  strengthEl.textContent = s ? `💪 Strength: ${s}` : '';
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (isLocked()) {
    displayError('Too many failed attempts. Try later.');
    return;
  }

  const u = usernameInput.value.trim();
  const p = passwordInput.value;

  const found = users.find(x => x.username === u && x.password === p);
  if (found) {
    alert(`✅ Login Successsful! Welcome ${u} 🎉`)
    // success
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', u);
    localStorage.removeItem('loginAttempts');
    localStorage.removeItem('lockUntil');

    if (rememberChk.checked) localStorage.setItem('rememberUser', u);
    else localStorage.removeItem('rememberUser');

    window.location.href = 'dashboard.html';
  } else {
    // failure handling
    incrementFailedAttempts();
    const attemptsLeft = MAX_ATTEMPTS - (Number(localStorage.getItem('loginAttempts')) || 0);
    alert(`❌ Wrong username or password! ${attemptsLeft} attempts left.`);
    displayError(`❌ Invalid credentials. ${attemptsLeft} attempts left.`);


    if (attemptsLeft <= 0) {
      // lock
      const until = Date.now() + LOCK_DURATION_MS;
      localStorage.setItem('lockUntil', String(until));
      displayError('⏳ Too many failed attempts. Locked for 1 minute.');
      checkLockState();
    } else {
      displayError(`❌ Invalid credentials. ${attemptsLeft} attempts left.`);
    }
  }
});

/* Helper functions */

function displayError(msg) {
  errorMsg.textContent = msg;
}

function incrementFailedAttempts() {
  const cur = Number(localStorage.getItem('loginAttempts') || 0) + 1;
  localStorage.setItem('loginAttempts', String(cur));
}

function isLocked() {
  const lockUntil = Number(localStorage.getItem('lockUntil') || 0);
  return Date.now() < lockUntil;
}

function checkLockState() {
  const lockUntil = Number(localStorage.getItem('lockUntil') || 0);
  if (Date.now() < lockUntil) {
    const remaining = Math.ceil((lockUntil - Date.now()) / 1000);
    displayError(`⏳ Locked. Try again in ${remaining}s.`);
    disableForm(true);
    // refresh countdown every second
    const timer = setInterval(() => {
      if (Date.now() >= lockUntil) {
        clearInterval(timer);
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lockUntil');
        displayError('');
        disableForm(false);
      } else {
        const r = Math.ceil((lockUntil - Date.now()) / 1000);
        displayError(`⏳ Locked. Try again in ${r}s.`);
      }
    }, 1000);
  } else {
    disableForm(false);
  }
}

function disableForm(state) {
  usernameInput.disabled = state;
  passwordInput.disabled = state;
  togglePassword.disabled = state;
  rememberChk.disabled = state;
  form.querySelector('button[type="submit"]').disabled = state;
}

// Simple password strength detector
function getPasswordStrength(pw) {
  if (!pw) return '';
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Very weak', 'Weak', 'Medium', 'Strong', 'Very strong'];
  return labels[score];
}
