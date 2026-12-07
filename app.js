// ==========================================
// VINGUP CHAT — AUTHENTICATION SYSTEM
// Supabase Email + Password + TOTP MFA
// ==========================================

const SUPABASE_URL = 'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY = 'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL = 'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const $ = selector => document.querySelector(selector);

const modal = $('#modal');
const authForm = $('#authForm');

let authMode = 'signup';
let currentFactorId = null;
let currentChallengeId = null;
let securityBusy = false;

// ==========================================
// MESSAGE
// ==========================================

function message(text) {
  const toast = $('#toast');

  if (toast) {
    toast.textContent = text;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 4500);
  } else {
    alert(text);
  }
}

// ==========================================
// BUTTON TEXT
// ==========================================

function setButtonText(button, text) {
  if (button) button.textContent = text;
}

// ==========================================
// OPEN LOGIN / SIGNUP
// ==========================================

function openModal(type) {

  authMode = type === 'login' ? 'login' : 'signup';

  if (!modal) {
    alert('Login popup not found.');
    return;
  }

  $('#modalTitle').textContent =
    authMode === 'login'
      ? 'Log in to Vingup Chat'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Enter your email and password.'
      : 'Create your Vingup Chat account.';

  $('#authPass').value = '';

  const button = $('#authForm button[type="submit"]');

  setButtonText(
    button,
    authMode === 'login' ? 'Log in' : 'Create account'
  );

  const oldStep = $('#mfaStep');
  if (oldStep) oldStep.remove();

  authForm.style.display = 'block';

  modal.hidden = false;
  modal.style.display = 'flex';
  modal.style.visibility = 'visible';
  modal.style.opacity = '1';
  modal.style.pointerEvents = 'auto';

  modal.classList.add('open', 'active', 'show');
  modal.setAttribute('aria-hidden', 'false');

  let forgot = $('#forgotPasswordBtn');

  if (!forgot) {

    forgot = document.createElement('button');

    forgot.id = 'forgotPasswordBtn';
    forgot.type = 'button';
    forgot.textContent = 'Forgot password?';

    forgot.style.cssText =
      'display:block;margin:12px auto;background:none;border:0;color:#75dfff;cursor:pointer;';

    authForm.appendChild(forgot);

    forgot.addEventListener('click', sendPasswordReset);
  }

  forgot.hidden = authMode !== 'login';
}

// ==========================================
// CLOSE POPUP
// ==========================================

function closeModal() {

  if (!modal) return;

  modal.classList.remove('open', 'active', 'show');

  modal.setAttribute('aria-hidden', 'true');

  modal.style.display = 'none';
  modal.style.pointerEvents = 'none';
}

// ==========================================
// CONNECT ALL LOGIN BUTTONS
// ==========================================

document.addEventListener('click', event => {

  const target = event.target.closest('[data-modal]');

  if (target) {
    event.preventDefault();
    openModal(target.dataset.modal);
    return;
  }

  if (
    event.target.id === 'closeModal' ||
    event.target === modal
  ) {
    closeModal();
  }
});

// ==========================================
// FORGOT PASSWORD
// ==========================================

async function sendPasswordReset() {

  const email = $('#authUser').value.trim();

  if (!email) {
    message('Enter your email address first.');
    return;
  }

  const { error } = await db.auth.resetPasswordForEmail(
    email,
    {
      redirectTo: REDIRECT_URL
    }
  );

  if (error) {
    message(error.message);
  } else {
    message('Password reset link sent. Check your Gmail.');
  }
}

// ==========================================
// MFA SCREEN
// ==========================================

function showMfaScreen(html) {

  authForm.style.display = 'none';

  let step = $('#mfaStep');

  if (!step) {

    step = document.createElement('div');

    step.id = 'mfaStep';

    step.style.cssText =
      'text-align:center;margin-top:20px;';

    $('.modal-card').appendChild(step);
  }

  step.innerHTML = html;

  step.style.display = 'block';
}

// ==========================================
// VERIFY AUTHENTICATOR CODE
// ==========================================

async function verifyCode() {

  const code = $('#mfaCode')?.value.trim();

  if (!code || !/^\d{6}$/.test(code)) {
    message('Enter the 6-digit authenticator code.');
    return;
  }

  const button = $('#verifyMfa');

  button.disabled = true;
  button.textContent = 'Verifying...';

  const { data, error } = await db.auth.mfa.verify({

    factorId: currentFactorId,
    challengeId: currentChallengeId,
    code: code

  });

  button.disabled = false;
  button.textContent = 'Verify code';

  if (error) {
    message('Incorrect code. Please try again.');
    return;
  }

  if (data) {
    showAccount();
    message('Vingup Chat login successful.');
  }
}

// ==========================================
// CHALLENGE EXISTING MFA FACTOR
// ==========================================

async function challengeFactor(factorId) {

  currentFactorId = factorId;

  const { data, error } = await db.auth.mfa.challenge({
    factorId
  });

  if (error) {
    message(error.message);
    return;
  }

  currentChallengeId = data.id;

  showMfaScreen(`
    <h3>Security verification</h3>
    <p>Open your authenticator app and enter its 6-digit code.</p>

    <input
      id="mfaCode"
      type="text"
      inputmode="numeric"
      maxlength="6"
      placeholder="000000"
      autocomplete="one-time-code"
      style="width:100%;padding:14px;margin:15px 0;text-align:center;font-size:22px;"
    >

    <button class="gradient-btn" id="verifyMfa" type="button">
      Verify code
    </button>
  `);

  $('#verifyMfa').addEventListener('click', verifyCode);
}

// ==========================================
// ENROL NEW AUTHENTICATOR
// ==========================================

async function enrollAuthenticator() {

  const { data, error } = await db.auth.mfa.enroll({

    factorType: 'totp',

    friendlyName: 'Vingup Chat Authenticator'

  });

  if (error) {
    message(error.message);
    return;
  }

  currentFactorId = data.id;

  const qr = data.totp.qr_code;

  showMfaScreen(`
    <h3>Set up two-step verification</h3>

    <p>Install Google Authenticator or another compatible authenticator app.</p>

    <div style="background:white;padding:12px;display:inline-block;">
      ${qr}
    </div>

    <p>Scan the QR code with your authenticator app.</p>

    <input
      id="mfaCode"
      type="text"
      inputmode="numeric"
      maxlength="6"
      placeholder="Enter 6-digit code"
      autocomplete="one-time-code"
      style="width:100%;padding:14px;margin:15px 0;text-align:center;font-size:22px;"
    >

    <button class="gradient-btn" id="verifyMfa" type="button">
      Activate security
    </button>
  `);

  const { data: challenge, error: challengeError } =
    await db.auth.mfa.challenge({
      factorId: currentFactorId
    });

  if (challengeError) {
    message(challengeError.message);
    return;
  }

  currentChallengeId = challenge.id;

  $('#verifyMfa').addEventListener('click', verifyCode);
}

// ==========================================
// REQUIRE MFA AFTER PASSWORD LOGIN
// ==========================================

async function requireMfa() {

  const { data, error } =
    await db.auth.mfa.getAuthenticatorAssuranceLevel();

  if (error) {
    message(error.message);
    return;
  }

  if (data.currentLevel === 'aal2') {
    showAccount();
    return;
  }

  const { data: factors, error: factorError } =
    await db.auth.mfa.listFactors();

  if (factorError) {
    message(factorError.message);
    return;
  }

  const verifiedFactor =
    factors.totp?.find(factor => factor.status === 'verified');

  if (verifiedFactor) {
    await challengeFactor(verifiedFactor.id);
  } else {
    await enrollAuthenticator();
  }
}

// ==========================================
// REGISTRATION / LOGIN
// ==========================================

authForm.addEventListener('submit', async event => {

  event.preventDefault();

  const email = $('#authUser').value.trim().toLowerCase();

  const password = $('#authPass').value;

  const button = $('#authForm button[type="submit"]');

  button.disabled = true;
  button.textContent = 'Please wait...';

  try {

    if (authMode === 'signup') {

      const { data, error } = await db.auth.signUp({

        email,
        password,

        options: {
          emailRedirectTo: REDIRECT_URL
        }

      });

      if (error) throw error;

      if (!data.session) {

        message('Registration successful. Verify your email using the Gmail link, then log in.');

        closeModal();

        return;
      }

      message('Registration successful.');

      await requireMfa();

    } else {

      const { error } = await db.auth.signInWithPassword({

        email,
        password

      });

      if (error) throw error;

      await requireMfa();

    }

  } catch (error) {

    message(error.message);

  } finally {

    button.disabled = false;

    button.textContent =
      authMode === 'login' ? 'Log in' : 'Create account';
  }

});

// ==========================================
// ACCOUNT DASHBOARD
// ==========================================

function showAccount() {

  closeModal();

  let dashboard = $('#accountDashboard');

  if (!dashboard) {

    dashboard = document.createElement('section');

    dashboard.id = 'accountDashboard';

    dashboard.style.cssText =
      'position:fixed;inset:0;z-index:9999;background:#070810;color:white;padding:30px 20px;overflow:auto;text-align:center;';

    document.body.appendChild(dashboard);
  }

  dashboard.innerHTML = `

    <div style="max-width:500px;margin:60px auto;">

      <div style="font-size:55px;color:#75dfff;">V</div>

      <h1>Welcome to Vingup Chat</h1>

      <p>Your account is securely signed in.</p>

      <button class="gradient-btn" id="logoutBtn">
        Log out
      </button>

    </div>

  `;

  dashboard.style.display = 'block';

  $('#logoutBtn').addEventListener('click', async () => {

    await db.auth.signOut();

    dashboard.remove();

    message('You have logged out.');

  });
}

// ==========================================
// CHECK EXISTING LOGIN
// ==========================================

async function startApp() {

  const { data, error } = await db.auth.getSession();

  if (error) {
    message(error.message);
    return;
  }

  if (data.session && !securityBusy) {

    securityBusy = true;

    try {
      await requireMfa();
    } finally {
      securityBusy = false;
    }

  }
}

// ==========================================
// PASSWORD RECOVERY
// ==========================================

db.auth.onAuthStateChange((event) => {

  if (event === 'PASSWORD_RECOVERY') {

    const newPassword = prompt('Enter your new password:');

    if (newPassword && newPassword.length >= 6) {

      db.auth.updateUser({
        password: newPassword
      }).then(({ error }) => {

        if (error) {
          message(error.message);
        } else {
          message('Password updated successfully.');
        }

      });

    } else {
      message('Password must contain at least 6 characters.');
    }
  }

});

// ==========================================
// MOBILE MENU
// ==========================================

const menuBtn = $('#menuBtn');
const nav = $('#nav');

if (menuBtn && nav) {

  menuBtn.addEventListener('click', () => {

    nav.classList.toggle('open');

    menuBtn.setAttribute(
      'aria-expanded',
      nav.classList.contains('open') ? 'true' : 'false'
    );

  });

}

// ==========================================
// EXPLORE REFRESH
// ==========================================

const refreshBtn = $('#refreshBtn');

if (refreshBtn) {

  refreshBtn.addEventListener('click', () => {

    message('Explore refreshed.');

  });

}

// ==========================================
// START
// ==========================================

startApp();

console.log('Vingup Chat authentication loaded.');
