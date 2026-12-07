// ==========================================
// VINGUP CHAT — AUTHENTICATION
// Supabase Email + Password + TOTP MFA
// ==========================================

const SUPABASE_URL =
  'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY =
  'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL =
  'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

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
// NOTIFICATIONS
// ==========================================

function message(text) {
  const toast = $('#toast');

  if (toast) {
    toast.textContent = text;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  } else {
    alert(text);
  }
}

// ==========================================
// OPEN LOGIN / SIGNUP POPUP
// ==========================================

function openModal(type) {

  authMode = type === 'login' ? 'login' : 'signup';

  if (!modal) {
    message('Login window not found.');
    return;
  }

  $('#modalTitle').textContent =
    authMode === 'login'
      ? 'Log in to Vingup Chat'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Welcome back! Enter your account details.'
      : 'Create your Vingup Chat account.';

  $('#authPass').value = '';

  const submitButton =
    $('#authForm button[type="submit"]');

  submitButton.textContent =
    authMode === 'login'
      ? 'Log in'
      : 'Create account';

  submitButton.disabled = false;

  const oldStep = $('#mfaStep');

  if (oldStep) oldStep.remove();

  authForm.style.display = 'block';

  // Forgot password button

  let forgot = $('#forgotPasswordBtn');

  if (!forgot) {

    forgot = document.createElement('button');

    forgot.id = 'forgotPasswordBtn';
    forgot.type = 'button';
    forgot.textContent = 'Forgot password?';

    forgot.style.cssText =
      'display:block;margin:12px auto;background:none;border:0;color:#75dfff;cursor:pointer;';

    authForm.appendChild(forgot);

    forgot.addEventListener(
      'click',
      sendPasswordReset
    );
  }

  forgot.hidden = authMode !== 'login';

  // SIGN IN / CREATE ACCOUNT SWITCH

  let switchBtn = $('#authSwitchBtn');

  if (!switchBtn) {

    switchBtn = document.createElement('button');

    switchBtn.id = 'authSwitchBtn';
    switchBtn.type = 'button';

    switchBtn.style.cssText =
      'display:block;margin:15px auto;background:none;border:0;color:#75dfff;cursor:pointer;font-size:14px;';

    authForm.appendChild(switchBtn);

    switchBtn.addEventListener('click', () => {

      openModal(
        authMode === 'signup'
          ? 'login'
          : 'signup'
      );

    });
  }

  switchBtn.textContent =
    authMode === 'signup'
      ? 'Already have an account? Sign in'
      : 'New to Vingup Chat? Create account';

  modal.hidden = false;
  modal.style.display = 'flex';
  modal.style.visibility = 'visible';
  modal.style.opacity = '1';
  modal.style.pointerEvents = 'auto';

  modal.classList.add('open', 'active', 'show');

  modal.setAttribute('aria-hidden', 'false');
}

// ==========================================
// CLOSE POPUP
// ==========================================

function closeModal() {

  if (!modal) return;

  modal.classList.remove(
    'open',
    'active',
    'show'
  );

  modal.setAttribute('aria-hidden', 'true');

  modal.style.display = 'none';
  modal.style.pointerEvents = 'none';
}

// ==========================================
// CONNECT WEBSITE BUTTONS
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
// FORGOT PASSWORD — GMAIL
// ==========================================

async function sendPasswordReset() {

  const email = $('#authUser').value
    .trim()
    .toLowerCase();

  if (!email) {
    message('Enter your Gmail address first.');
    return;
  }

  const { error } =
    await db.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: REDIRECT_URL
      }
    );

  if (error) {
    message(error.message);
  } else {
    message(
      'Password reset email sent. Check your Gmail.'
    );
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

  const { error } = await db.auth.mfa.verify({

    factorId: currentFactorId,

    challengeId: currentChallengeId,

    code

  });

  if (error) {

    button.disabled = false;
    button.textContent = 'Verify code';

    message('Incorrect code. Try again.');

    return;
  }

  message('Security verification successful.');

  showAccount();
}

// ==========================================
// CHALLENGE EXISTING MFA
// ==========================================

async function challengeFactor(factorId) {

  currentFactorId = factorId;

  const { data, error } =
    await db.auth.mfa.challenge({
      factorId
    });

  if (error) {
    message(error.message);
    return;
  }

  currentChallengeId = data.id;

  showMfaScreen(`

    <h3>Security verification</h3>

    <p>Open your authenticator app.</p>

    <p>Enter your 6-digit security code.</p>

    <input
      id="mfaCode"
      type="text"
      inputmode="numeric"
      maxlength="6"
      autocomplete="one-time-code"
      placeholder="000000"
      style="width:100%;padding:14px;margin:15px 0;text-align:center;font-size:22px;"
    >

    <button
      class="gradient-btn"
      id="verifyMfa"
      type="button"
    >
      Verify code
    </button>

  `);

  $('#verifyMfa').addEventListener(
    'click',
    verifyCode
  );
}

// ==========================================
// ENROL AUTHENTICATOR
// ==========================================

async function enrollAuthenticator() {

  const { data, error } =
    await db.auth.mfa.enroll({

      factorType: 'totp',

      friendlyName: 'Vingup Chat Authenticator'

    });

  if (error) {
    message(error.message);
    return;
  }

  currentFactorId = data.id;

  showMfaScreen(`

    <h3>Activate account security</h3>

    <p>Install Google Authenticator or a compatible app.</p>

    <img
      id="totpQr"
      alt="Authenticator QR code"
      style="width:200px;height:200px;background:white;padding:10px;"
    >

    <p>Scan the QR code using your authenticator app.</p>

    <input
      id="mfaCode"
      type="text"
      inputmode="numeric"
      maxlength="6"
      autocomplete="one-time-code"
      placeholder="Enter 6-digit code"
      style="width:100%;padding:14px;margin:15px 0;text-align:center;font-size:22px;"
    >

    <button
      class="gradient-btn"
      id="verifyMfa"
      type="button"
    >
      Activate security
    </button>

  `);

  $('#totpQr').src = data.totp.qr_code;

  const { data: challenge, error: challengeError } =
    await db.auth.mfa.challenge({

      factorId: currentFactorId

    });

  if (challengeError) {
    message(challengeError.message);
    return;
  }

  currentChallengeId = challenge.id;

  $('#verifyMfa').addEventListener(
    'click',
    verifyCode
  );
}

// ==========================================
// REQUIRE MFA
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
    factors.totp?.find(
      factor => factor.status === 'verified'
    );

  if (verifiedFactor) {

    await challengeFactor(verifiedFactor.id);

  } else {

    await enrollAuthenticator();

  }
}

// ==========================================
// REGISTRATION AND LOGIN
// ==========================================

authForm.addEventListener('submit', async event => {

  event.preventDefault();

  const email = $('#authUser').value
    .trim()
    .toLowerCase();

  const password = $('#authPass').value;

  const button =
    $('#authForm button[type="submit"]');

  button.disabled = true;
  button.textContent = 'Please wait...';

  try {

    if (authMode === 'signup') {

      const { data, error } =
        await db.auth.signUp({

          email,

          password,

          options: {
            emailRedirectTo: REDIRECT_URL
          }

        });

      if (error) throw error;

      if (!data.session) {

        message(
          'Registration successful! Check your Gmail verification link, then return here and sign in.'
        );

        closeModal();

        return;
      }

      await requireMfa();

    } else {

      const { error } =
        await db.auth.signInWithPassword({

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
      authMode === 'login'
        ? 'Log in'
        : 'Create account';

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

      <div style="font-size:60px;color:#75dfff;">V</div>

      <h1>Welcome to Vingup Chat</h1>

      <p>Your account is signed in.</p>

      <button
        class="gradient-btn"
        id="logoutBtn"
      >
        Log out
      </button>

    </div>

  `;

  dashboard.style.display = 'block';

  $('#logoutBtn').addEventListener(
    'click',
    async () => {

      const { error } = await db.auth.signOut();

      if (error) {
        message(error.message);
        return;
      }

      dashboard.remove();

      message('You have logged out.');

    }
  );
}

// ==========================================
// PASSWORD RECOVERY
// ==========================================

db.auth.onAuthStateChange(event => {

  if (event === 'PASSWORD_RECOVERY') {

    const newPassword = prompt(
      'Enter your new password (minimum 6 characters):'
    );

    if (!newPassword || newPassword.length < 6) {

      message('Password must contain at least 6 characters.');

      return;
    }

    db.auth.updateUser({

      password: newPassword

    }).then(({ error }) => {

      if (error) {
        message(error.message);
      } else {
        message('Password updated successfully.');
      }

    });

  }

});

// ==========================================
// MOBILE NAVIGATION
// ==========================================

const menuBtn = $('#menuBtn');
const nav = $('#nav');

if (menuBtn && nav) {

  menuBtn.addEventListener('click', () => {

    nav.classList.toggle('open');

    menuBtn.setAttribute(
      'aria-expanded',
      nav.classList.contains('open')
        ? 'true'
        : 'false'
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
// CHECK EXISTING SESSION
// ==========================================

async function startApp() {

  const { data, error } =
    await db.auth.getSession();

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
// START VINGUP CHAT
// ==========================================

startApp();

console.log(
  'Vingup Chat authentication loaded successfully.'
);
