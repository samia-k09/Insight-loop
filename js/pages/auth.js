/**
 * InsightLoop — js/pages/auth.js
 * Handles both login.html and register.html logic.
 * Requires: js/config.js to be loaded first.
 */

// ── Detect which page we're on ───────────────────────────────────────────────
const IS_LOGIN    = !!document.getElementById('login-form');
const IS_REGISTER = !!document.getElementById('register-form');

// ── GSAP Entrance Animation (shared) ────────────────────────────────────────
(function animateAuthPanel() {
  const panel = document.getElementById('auth-form-panel');
  if (!panel || typeof gsap === 'undefined') return;

  gsap.from(panel, {
    opacity: 0,
    x: 50,
    duration: 0.7,
    ease: 'power3.out'
  });

  // Stagger form elements
  const formEls = panel.querySelectorAll('.il-form-group, .auth-form__submit, .auth-form__footer');
  gsap.from(formEls, {
    opacity: 0,
    y: 15,
    stagger: 0.07,
    duration: 0.5,
    ease: 'power2.out',
    delay: 0.3
  });

  // Brand panel
  const brand = document.getElementById('brand-features');
  if (brand) {
    gsap.from(brand.children, {
      opacity: 0,
      x: -25,
      stagger: 0.15,
      duration: 0.6,
      ease: 'power2.out',
      delay: 0.2
    });
  }

  // Generate dot grid
  const dotContainer = document.getElementById('brand-dots');
  if (dotContainer) {
    for (let i = 0; i < 64; i++) {
      const d = document.createElement('div');
      d.className = 'auth-brand__dot';
      dotContainer.appendChild(d);
    }
  }
})();

// ── Shared: Password Visibility Toggle ──────────────────────────────────────
function initPwToggle(toggleId, inputId, iconId) {
  const btn  = document.getElementById(toggleId);
  const inp  = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!btn || !inp || !icon) return;

  btn.addEventListener('click', () => {
    const isHidden = inp.type === 'password';
    inp.type = isHidden ? 'text' : 'password';
    icon.className = isHidden ? 'bi bi-eye-slash' : 'bi bi-eye';
  });
}

// ── Shared: Show / Hide error text ───────────────────────────────────────────
function showFieldError(errorId, show = true) {
  const el = document.getElementById(errorId);
  if (el) el.style.display = show ? 'flex' : 'none';
}

function markInput(inputId, invalid = true) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.classList.toggle('is-invalid', invalid);
  el.classList.toggle('is-valid', !invalid && el.value.length > 0);
}

// ── Shared: Set button loading state ────────────────────────────────────────
function setButtonLoading(btnId, textId, iconId, loading) {
  const btn  = document.getElementById(btnId);
  const text = document.getElementById(textId);
  const icon = document.getElementById(iconId);
  if (!btn) return;

  btn.disabled = loading;
  if (loading) {
    btn.classList.add('il-btn--loading');
    if (text) text.textContent = 'Please wait...';
    if (icon) icon.style.display = 'none';
  } else {
    btn.classList.remove('il-btn--loading');
    if (icon) icon.style.display = '';
  }
}

// ── Shared: Shake animation on error ────────────────────────────────────────
function shakeForm(formId) {
  const form = document.getElementById(formId);
  if (!form || typeof gsap === 'undefined') return;
  gsap.from(form, { x: -8, duration: 0.05, repeat: 5, yoyo: true, ease: 'power1.inOut' });
}

// ════════════════════════════════════════════════════════════
//  LOGIN PAGE
// ════════════════════════════════════════════════════════════
if (IS_LOGIN) {

  // Show success banner if redirected from register
  if (getParam('registered') === 'true') {
    const banner = document.getElementById('register-success');
    if (banner) banner.classList.add('visible');
  }

  // Password toggle
  initPwToggle('pw-toggle', 'login-password', 'pw-toggle-icon');

  // Form submission
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email    = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      // Client-side validation
      let valid = true;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError('email-error', true);
        markInput('login-email', true);
        valid = false;
      } else {
        showFieldError('email-error', false);
        markInput('login-email', false);
      }

      if (!password) {
        showFieldError('password-error', true);
        markInput('login-password', true);
        valid = false;
      } else {
        showFieldError('password-error', false);
        markInput('login-password', false);
      }

      if (!valid) {
        shakeForm('login-form');
        return;
      }

      // Hide any previous error
      document.getElementById('login-error').classList.remove('visible');

      // Set loading state
      setButtonLoading('login-btn', 'login-btn-text', 'login-btn-icon', true);

      try {
        const data = await fetchAPI('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        // Save auth
        saveAuth(data.token, data.business);

        // Redirect
        window.location.href = '/pages/dashboard.html';

      } catch (err) {
        // Show error
        document.getElementById('login-error-msg').textContent = err.message || 'Login failed. Please try again.';
        document.getElementById('login-error').classList.add('visible');
        shakeForm('login-form');
        setButtonLoading('login-btn', 'login-btn-text', 'login-btn-icon', false);
        document.getElementById('login-btn-text').textContent = 'Sign In';
      }
    });

    // Clear errors on input
    document.getElementById('login-email').addEventListener('input', () => {
      showFieldError('email-error', false);
      markInput('login-email', false);
      document.getElementById('login-error').classList.remove('visible');
    });
    document.getElementById('login-password').addEventListener('input', () => {
      showFieldError('password-error', false);
      markInput('login-password', false);
      document.getElementById('login-error').classList.remove('visible');
    });
  }
}

// ════════════════════════════════════════════════════════════
//  REGISTER PAGE
// ════════════════════════════════════════════════════════════
if (IS_REGISTER) {

  // Password toggles
  initPwToggle('pw-toggle',  'reg-password',   'pw-toggle-icon');
  initPwToggle('cpw-toggle', 'reg-confirm-pw', 'cpw-toggle-icon');

  // ── Password Strength Meter ──────────────────────────────
  const pwInput    = document.getElementById('reg-password');
  const pwStrength = document.getElementById('pw-strength');
  const pwLabel    = document.getElementById('pw-strength-label');
  const segs       = [
    document.getElementById('pw-seg-1'),
    document.getElementById('pw-seg-2'),
    document.getElementById('pw-seg-3'),
    document.getElementById('pw-seg-4'),
  ];

  const strengthLevels = [
    { label: 'Too weak',  cls: 'weak',   segs: 1 },
    { label: 'Fair',      cls: 'fair',   segs: 2 },
    { label: 'Good',      cls: 'good',   segs: 3 },
    { label: 'Strong 💪', cls: 'strong', segs: 4 },
  ];

  function calcStrength(pw) {
    if (!pw || pw.length < 1) return -1;
    let score = 0;
    if (pw.length >= 8)  score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    // Cap to 0-3
    return Math.min(3, Math.max(0, Math.floor(score / 1.3)));
  }

  if (pwInput) {
    pwInput.addEventListener('input', () => {
      const val = pwInput.value;
      if (val.length === 0) {
        if (pwStrength) pwStrength.style.display = 'none';
        return;
      }
      if (pwStrength) pwStrength.style.display = 'block';

      const level = calcStrength(val);
      const info  = strengthLevels[level];

      segs.forEach((seg, i) => {
        seg.className = 'pw-strength__seg';
        if (i < info.segs) seg.classList.add(info.cls);
      });
      if (pwLabel) pwLabel.textContent = info.label;
    });
  }

  // ── Form Validation Helpers ──────────────────────────────
  function validateField(inputId, errorId, condition, errorMsg) {
    const input = document.getElementById(inputId);
    const isValid = condition(input ? input.value : '');
    showFieldError(errorId, !isValid);
    markInput(inputId, !isValid);
    return isValid;
  }

  // ── Form Submission ──────────────────────────────────────
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Hide previous global error
      document.getElementById('register-error').classList.remove('visible');

      const name      = document.getElementById('reg-name').value.trim();
      const email     = document.getElementById('reg-email').value.trim();
      const industry  = document.getElementById('reg-industry').value;
      const phone     = document.getElementById('reg-phone').value.trim();
      const password  = document.getElementById('reg-password').value;
      const confirm   = document.getElementById('reg-confirm-pw').value;
      const terms     = document.getElementById('reg-terms').checked;

      let valid = true;

      // Name
      if (!validateField('reg-name', 'name-error', v => v.length >= 2, '')) valid = false;
      // Email
      if (!validateField('reg-email', 'reg-email-error', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), '')) valid = false;
      // Industry
      if (!validateField('reg-industry', 'industry-error', v => v !== '', '')) valid = false;
      // Phone (optional but validate format if filled)
      if (phone && !/^[0-9]{10,15}$/.test(phone)) {
        showFieldError('phone-error', true);
        markInput('reg-phone', true);
        valid = false;
      } else {
        showFieldError('phone-error', false);
        markInput('reg-phone', phone.length > 0 ? false : false);
      }
      // Password
      if (!validateField('reg-password', 'reg-pw-error', v => v.length >= 8, '')) valid = false;
      // Confirm password
      if (password !== confirm) {
        showFieldError('confirm-pw-error', true);
        markInput('reg-confirm-pw', true);
        valid = false;
      } else {
        showFieldError('confirm-pw-error', false);
        markInput('reg-confirm-pw', confirm.length > 0);
      }
      // Terms
      if (!terms) {
        showFieldError('terms-error', true);
        valid = false;
      } else {
        showFieldError('terms-error', false);
      }

      if (!valid) {
        shakeForm('register-form');
        return;
      }

      // Loading state
      setButtonLoading('register-btn', 'register-btn-text', 'register-btn-icon', true);

      const payload = { name, email, password, industry };
      if (phone) payload.phone = phone;

      try {
        await fetchAPI('/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        // Redirect to login with success flag
        window.location.href = 'login.html?registered=true';

      } catch (err) {
        document.getElementById('register-error-msg').textContent = err.message || 'Registration failed. Please try again.';
        document.getElementById('register-error').classList.add('visible');
        shakeForm('register-form');
        setButtonLoading('register-btn', 'register-btn-text', 'register-btn-icon', false);
        document.getElementById('register-btn-text').textContent = 'Create Account';
      }
    });

    // Clear errors on input for each field
    ['reg-name', 'reg-email', 'reg-industry', 'reg-phone', 'reg-password', 'reg-confirm-pw'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          // Clear global error on any input change
          document.getElementById('register-error').classList.remove('visible');
        });
      }
    });

    // Realtime confirm password match
    document.getElementById('reg-confirm-pw').addEventListener('input', function () {
      const pw = document.getElementById('reg-password').value;
      if (this.value && this.value !== pw) {
        showFieldError('confirm-pw-error', true);
        markInput('reg-confirm-pw', true);
      } else if (this.value === pw) {
        showFieldError('confirm-pw-error', false);
        markInput('reg-confirm-pw', false);
      }
    });
  }
}
