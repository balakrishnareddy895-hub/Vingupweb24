// ==========================================
// VINGUP CHAT — SECURE AUTHENTICATION
// Supabase Email + Password
// Gmail Verification + Password Recovery
// NO MANDATORY AUTHENTICATOR
// ==========================================

const SUPABASE_URL =
  'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY =
  'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL =
  'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);

const $ = selector => document.querySelector(selector);

const modal = $('#modal');
const authForm = $('#authForm');

let authMode = 'signup';
let recoveryMode = false;
let authBusy = false;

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
// PASSWORD VALIDATION
// ==========================================

function validPassword(password) {
  return password.length >= 8;
}

// ==========================================
// OPEN LOGIN / SIGNUP
// ==========================================

function openModal(type) {

  recoveryMode = false;

  authMode =
    type === 'login' ? 'login' : 'signup';

  if (!modal) return;

  $('#modalTitle').textContent =
    authMode === 'login'
      ? 'Log in to Vingup Chat'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Welcome back! Enter your account details.'
      : 'Create your Vingup Chat account.';

  $('#authPass').value = '';

  const submit = $('#authForm button[type="submit"]');

  submit.textContent =
    authMode === 'login'
      ? 'Log in'
      : 'Create account';

  submit.disabled = false;

  $('#authPass').autocomplete =
    authMode === 'login'
      ? 'current-password'
      : 'new-password';

  authForm.style.display = 'block';

  const oldStep = $('#mfaStep');

  if (oldStep) oldStep.remove();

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
        authMode === 'signup' ? 'login' : 'signup'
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
// CLOSE MODAL
// ==========================================

function closeModal() {

  if (!modal) return;

  modal.classList.remove('open', 'active', 'show');

  modal.setAttribute('aria-hidden', 'true');

  modal.style.display = 'none';
  modal.style.pointerEvents = 'none';
}

// ==========================================
// BUTTON EVENTS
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

  const email = $('#authUser').value
    .trim()
    .toLowerCase();

  if (!email) {
    message('Enter your Gmail address first.');
    return;
  }

  if (authBusy) return;

  authBusy = true;

  try {

    const { error } =
      await db.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: REDIRECT_URL
        }
      );

    if (error) throw error;

    message(
      'Recovery email sent. Check your Gmail.'
    );

  } catch (error) {

    message(error.message);

  } finally {

    authBusy = false;

  }
}

// ==========================================
// PASSWORD RECOVERY SCREEN
// ==========================================

function showRecoveryScreen() {

  recoveryMode = true;

  closeModal();

  let screen = $('#recoveryScreen');

  if (!screen) {

    screen = document.createElement('section');

    screen.id = 'recoveryScreen';

    screen.style.cssText = `
      position:fixed;
      inset:0;
      z-index:100000;
      background:#070810;
      color:white;
      display:flex;
      align-items:center;
      justify-content:center;
      padding:20px;
      text-align:center;
    `;

    document.body.appendChild(screen);
  }

  screen.innerHTML = `
    <div style="width:100%;max-width:420px">

      <div style="font-size:55px;color:#75dfff">V</div>

      <h2>Reset your password</h2>

      <p>Enter a new password for your Vingup Chat account.</p>

      <form id="newPasswordForm">

        <input
          id="newPassword"
          type="password"
          minlength="8"
          autocomplete="new-password"
          placeholder="New password"
          required
          style="width:100%;box-sizing:border-box;padding:15px;margin:10px 0;border-radius:10px;"
        >

        <input
          id="confirmPassword"
          type="password"
          minlength="8"
          autocomplete="new-password"
          placeholder="Confirm new password"
          required
          style="width:100%;box-sizing:border-box;padding:15px;margin:10px 0;border-radius:10px;"
        >

        <button
          id="saveNewPassword"
          class="gradient-btn"
          type="submit"
          style="width:100%;margin-top:15px"
        >
          Save new password
        </button>

      </form>

      <p id="recoveryMessage"></p>

    </div>
  `;

  screen.style.display = 'flex';

  $('#newPasswordForm').addEventListener(
    'submit',
    saveNewPassword
  );
}

// ==========================================
// SAVE NEW PASSWORD
// ==========================================

async function saveNewPassword(event) {

  event.preventDefault();

  const password = $('#newPassword').value;
  const confirm = $('#confirmPassword').value;

  const button = $('#saveNewPassword');

  if (!validPassword(password)) {
    message('Password must contain at least 8 characters.');
    return;
  }

  if (password !== confirm) {
    message('Passwords do not match.');
    return;
  }

  button.disabled = true;
  button.textContent = 'Updating...';

  try {

    const { data: sessionData } =
      await db.auth.getSession();

    if (!sessionData.session) {
      throw new Error(
        'Recovery session expired. Request a new recovery email.'
      );
    }

    const { error } =
      await db.auth.updateUser({
        password
      });

    if (error) throw error;

    recoveryMode = false;

    message('Password updated successfully!');

    const screen = $('#recoveryScreen');

    if (screen) screen.remove();

    await db.auth.signOut();

    openModal('login');

    message('Please log in with your new password.');

  } catch (error) {

    $('#recoveryMessage').textContent = error.message;

    button.disabled = false;
    button.textContent = 'Save new password';

  }
}

// ==========================================
// ACCOUNT DASHBOARD
// ==========================================

function showAccount() {

  if (recoveryMode) return;

  closeModal();

  let dashboard = $('#accountDashboard');

  if (!dashboard) {

    dashboard = document.createElement('section');

    dashboard.id = 'accountDashboard';

    dashboard.style.cssText = `
      position:fixed;
      inset:0;
      z-index:9999;
      background:#070810;
      color:white;
      padding:30px 20px;
      overflow:auto;
      text-align:center;
    `;

    document.body.appendChild(dashboard);
  }

  dashboard.innerHTML = `

    <div style="max-width:500px;margin:60px auto">

      <div style="font-size:60px;color:#75dfff">V</div>

      <h1>Welcome to Vingup Chat</h1>

      <p>Your account is signed in.</p>

      <button class="gradient-btn" id="logoutBtn">
        Log out
      </button>

    </div>

  `;

  dashboard.style.display = 'block';

  $('#logoutBtn').addEventListener('click', async () => {

    const { error } = await db.auth.signOut();

    if (error) {
      message(error.message);
      return;
    }

    dashboard.remove();

    message('You have logged out.');

  });
}

// ==========================================
// REGISTRATION AND LOGIN
// ==========================================

authForm.addEventListener('submit', async event => {

  event.preventDefault();

  if (authBusy || recoveryMode) return;

  const email = $('#authUser').value
    .trim()
    .toLowerCase();

  const password = $('#authPass').value;

  const button = $('#authForm button[type="submit"]');

  if (!email) {
    message('Enter your email address.');
    return;
  }

  if (!validPassword(password)) {
    message('Password must contain at least 8 characters.');
    return;
  }

  authBusy = true;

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
          'Account registration submitted. Check your Gmail and verify your email before logging in.'
        );

        closeModal();

        return;
      }

      message('Account created successfully!');

      showAccount();

    } else {

      const { data, error } =
        await db.auth.signInWithPassword({

          email,
          password

        });

      if (error) throw error;

      if (!data.session) {
        throw new Error('Login session was not created.');
      }

      message('Welcome back to Vingup Chat!');

      showAccount();

    }

  } catch (error) {

    message(error.message);

  } finally {

    authBusy = false;

    button.disabled = false;

    button.textContent =
      authMode === 'login'
        ? 'Log in'
        : 'Create account';

  }

});

// ==========================================
// AUTHENTICATION CALLBACK
// ==========================================

db.auth.onAuthStateChange((event, session) => {

  if (event === 'PASSWORD_RECOVERY') {

    showRecoveryScreen();

    return;
  }

  if (
    event === 'SIGNED_IN' &&
    session &&
    !recoveryMode
  ) {

    setTimeout(() => {
      showAccount();
    }, 0);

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

  if (data.session && !recoveryMode) {
    showAccount();
  }

}

// ==========================================
// START VINGUP CHAT
// ==========================================

startApp();

console.log(
  'Vingup Chat authentication loaded successfully.'
);
