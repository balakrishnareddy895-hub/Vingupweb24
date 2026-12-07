// VINGUP CHAT — AUTHENTICATION AND WEBSITE CONTROLS

const SUPABASE_URL = 'https://cazgotgxstywzcieksgi.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL =
  'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce'
    }
  }
);

const $ = selector => document.querySelector(selector);

const modal = $('#modal');
const toast = $('#toast');

let authMode = 'signup';
let securityBusy = false;

function showToast(message) {
  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => toast.classList.remove('show'), 3500);
}

// OPEN LOGIN OR SIGNUP

function openModal(type) {
  authMode = type === 'login' ? 'login' : 'signup';

  if (!modal) {
    showToast('Login window not found.');
    return;
  }

  $('#modalTitle').textContent =
    authMode === 'login'
      ? 'Log in to Vingup Chat'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Enter your Gmail and password.'
      : 'Create your Vingup Chat account.';

  $('#authPass').value = '';

  const submit = $('#authForm button[type="submit"]');

  submit.textContent =
    authMode === 'login' ? 'Log in' : 'Create account';

  let forgot = $('#forgotPasswordBtn');

  if (!forgot) {
    forgot = document.createElement('button');
    forgot.id = 'forgotPasswordBtn';
    forgot.type = 'button';
    forgot.textContent = 'Forgot password?';

    forgot.style.cssText =
      'display:block;margin:12px auto;background:none;border:0;color:#75dfff;cursor:pointer;';

    $('#authForm').appendChild(forgot);
    forgot.addEventListener('click', sendPasswordReset);
  }

  forgot.hidden = authMode !== 'login';

  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal?.classList.remove('show');
  modal?.setAttribute('aria-hidden', 'true');
}

// BUTTON EVENTS

document.addEventListener('click', event => {
  const button = event.target.closest('[data-modal]');

  if (button) {
    event.preventDefault();
    openModal(button.dataset.modal);
  }
});

$('#closeModal')?.addEventListener('click', closeModal);

modal?.addEventListener('click', event => {
  if (event.target === modal) closeModal();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModal();
});

// ACCOUNT DASHBOARD

function createDashboard() {
  let dashboard = $('#accountDashboard');

  if (dashboard) return dashboard;

  dashboard = document.createElement('section');
  dashboard.id = 'accountDashboard';
  dashboard.className = 'section';
  dashboard.hidden = true;

  dashboard.innerHTML = `
    <div class="creator-banner">
      <div>
        <div class="eyebrow">YOUR SECURE ACCOUNT</div>
        <h2>Welcome to Vingup Chat!</h2>
        <p>Your account is connected successfully.</p>
        <p><b>Gmail:</b> <span id="accountEmail"></span></p>
        <p><b>Account ID:</b></p>
        <small id="accountUid" style="overflow-wrap:anywhere"></small>
        <br><br>
        <button class="gradient-btn" id="dashboardLogout">
          Log out
        </button>
      </div>
      <div class="creator-profile">
        <div class="hex-avatar">V</div>
        <h3>Vingup Chat</h3>
        <p>Personal account</p>
      </div>
    </div>
  `;

  document.querySelector('main').after(dashboard);

  $('#dashboardLogout').addEventListener('click', logout);

  return dashboard;
}

function showDashboard(session) {
  if (!session?.user) return;

  const dashboard = createDashboard();

  $('#main').hidden = true;
  dashboard.hidden = false;

  $('#accountEmail').textContent = session.user.email || '';
  $('#accountUid').textContent = session.user.id;

  document.querySelector('footer').hidden = true;

  document.querySelectorAll('[data-modal]').forEach(button => {
    button.hidden = true;
  });

  let logoutButton = $('#headerLogout');

  if (!logoutButton) {
    logoutButton = document.createElement('button');
    logoutButton.id = 'headerLogout';
    logoutButton.className = 'ghost';
    logoutButton.textContent = 'Log out';

    document.querySelector('.header-actions').appendChild(logoutButton);
    logoutButton.addEventListener('click', logout);
  }

  logoutButton.hidden = false;
}

function showLandingPage() {
  $('#main').hidden = false;

  if ($('#accountDashboard')) {
    $('#accountDashboard').hidden = true;
  }

  document.querySelector('footer').hidden = false;

  document.querySelectorAll('[data-modal]').forEach(button => {
    button.hidden = false;
  });

  if ($('#headerLogout')) {
    $('#headerLogout').hidden = true;
  }
}

async function logout() {
  const { error } = await db.auth.signOut();

  if (error) {
    showToast(error.message);
    return;
  }

  showLandingPage();
  showToast('Logged out successfully.');
}

// AUTHENTICATOR VERIFICATION

function securityScreen() {
  let screen = $('#mfaScreen');

  if (screen) return screen;

  screen = document.createElement('div');
  screen.id = 'mfaScreen';

  screen.style.cssText = `
    position:fixed;
    inset:0;
    z-index:99999;
    background:#070810;
    color:white;
    display:flex;
    align-items:center;
    justify-content:center;
    padding:20px;
    overflow:auto;
  `;

  screen.innerHTML = `
    <div style="width:100%;max-width:430px;padding:25px;background:#111321;border:1px solid #5730a3;border-radius:20px;text-align:center">
      <div class="vmark" style="margin:auto">V</div>
      <h2 id="mfaTitle">Account security</h2>
      <p id="mfaMessage"></p>
      <div id="mfaQr"></div>
      <input id="mfaCode" inputmode="numeric" maxlength="6"
        placeholder="6-digit authenticator code"
        style="box-sizing:border-box;width:100%;padding:15px;margin:15px 0;background:#080910;color:white;border:1px solid #555;border-radius:10px;text-align:center;font-size:20px">
      <button id="mfaSubmit" class="gradient-btn" style="width:100%">
        Verify
      </button>
      <button id="mfaCancel" style="margin-top:18px;background:none;border:0;color:#aaa">
        Cancel and log out
      </button>
      <p id="mfaError" style="color:#ff8888"></p>
    </div>
  `;

  document.body.appendChild(screen);

  $('#mfaCancel').addEventListener('click', logout);

  return screen;
}

async function verifyCode(factorId, challengeId) {
  const code = $('#mfaCode').value.trim();
  const errorBox = $('#mfaError');
  const button = $('#mfaSubmit');

  if (!/^[0-9]{6}$/.test(code)) {
    errorBox.textContent = 'Enter the 6-digit code.';
    return;
  }

  button.disabled = true;
  button.textContent = 'Verifying...';

  try {
    const { error } = await db.auth.mfa.verify({
      factorId,
      challengeId,
      code
    });

    if (error) throw error;

    $('#mfaScreen')?.remove();

    const { data } = await db.auth.getSession();

    if (data.session) {
      showDashboard(data.session);
      showToast('Account verified successfully.');
    }

  } catch (error) {
    errorBox.textContent = error.message;
    button.disabled = false;
    button.textContent = 'Verify';
  }
}

async function requireMfa(session) {
  if (securityBusy || !session?.user) return;

  securityBusy = true;

  try {
    const { data: level, error: levelError } =
      await db.auth.mfa.getAuthenticatorAssuranceLevel();

    if (levelError) throw levelError;

    if (level.currentLevel === 'aal2') {
      $('#mfaScreen')?.remove();
      showDashboard(session);
      return;
    }

    const { data: factors, error: factorsError } =
      await db.auth.mfa.listFactors();

    if (factorsError) throw factorsError;

    let factor = factors.totp?.find(
      item => item.status === 'verified'
    );

    const screen = securityScreen();

    $('#mfaQr').innerHTML = '';
    $('#mfaCode').value = '';
    $('#mfaError').textContent = '';

    if (!factor) {
      $('#mfaTitle').textContent = 'Set up two-step security';

      $('#mfaMessage').textContent =
        'Scan the QR code using Google Authenticator. Then enter its 6-digit code.';

      const { data: enrollment, error } =
        await db.auth.mfa.enroll({
          factorType: 'totp',
          friendlyName: 'Vingup Chat'
        });

      if (error) throw error;

      factor = { id: enrollment.id };

      const qr = document.createElement('img');
      qr.src = enrollment.totp.qr_code;
      qr.alt = 'Authenticator QR code';
      qr.style.cssText =
        'width:190px;height:190px;background:white;padding:8px;border-radius:10px';

      $('#mfaQr').appendChild(qr);

      const secret = document.createElement('p');
      secret.textContent =
        'Manual setup key: ' + enrollment.totp.secret;
      secret.style.cssText =
        'font-size:12px;overflow-wrap:anywhere;color:#aaa';

      $('#mfaQr').appendChild(secret);

    } else {
      $('#mfaTitle').textContent = 'Two-step verification';

      $('#mfaMessage').textContent =
        'Open your authenticator app and enter the current code.';
    }

    const { data: challenge, error: challengeError } =
      await db.auth.mfa.challenge({
        factorId: factor.id
      });

    if (challengeError) throw challengeError;

    $('#mfaSubmit').onclick = () =>
      verifyCode(factor.id, challenge.id);

    screen.style.display = 'flex';

  } catch (error) {
    showToast('Security error: ' + error.message);
  } finally {
    securityBusy = false;
  }
}

// REGISTRATION AND LOGIN

$('#authForm').addEventListener('submit', async event => {
  event.preventDefault();

  const email = $('#authUser').value.trim().toLowerCase();
  const password = $('#authPass').value;
  const button = $('#authForm button[type="submit"]';

  if (!email || !password) {
    showToast('Enter your Gmail and password.');
    return;
  }

  button.disabled = true;
  button.textContent = 'Please wait...';

  try {
    let result;

    if (authMode === 'signup') {
      result = await db.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: REDIRECT_URL
        }
      });

      if (result.error) throw result.error;

      closeModal();

      if (result.data.session) {
        await requireMfa(result.data.session);
      } else {
        showToast('Check your Gmail and verify your account.');
      }

    } else {
      result = await db.auth.signInWithPassword({
        email,
        password
      });

      if (result.error) throw result.error;

      closeModal();

      await requireMfa(result.data.session);
    }

  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.textContent =
      authMode === 'login' ? 'Log in' : 'Create account';
  }
});

// FORGOT PASSWORD

async function sendPasswordReset() {
  const email = $('#authUser').value.trim().toLowerCase();

  if (!email) {
    showToast('Enter your registered Gmail first.');
    return;
  }

  const { error } = await db.auth.resetPasswordForEmail(email, {
    redirectTo: REDIRECT_URL
  });

  if (error) {
    showToast(error.message);
    return;
  }

  closeModal();
  showToast('Check your Gmail for the password reset link.');
}

// PASSWORD RECOVERY

db.auth.onAuthStateChange((event) => {
  if (event === 'PASSWORD_RECOVERY') {
    setTimeout(() => {
      const screen = securityScreen();

      $('#mfaTitle').textContent = 'Create a new password';
      $('#mfaMessage').textContent = 'Enter your new password.';
      $('#mfaQr').innerHTML = '';

      $('#mfaCode').type = 'password';
      $('#mfaCode').maxLength = 100;
      $('#mfaCode').placeholder = 'New password';

      $('#mfaSubmit').textContent = 'Save password';

      $('#mfaSubmit').onclick = async () => {
        const password = $('#mfaCode').value;

        if (password.length < 8) {
          $('#mfaError').textContent =
            'Use at least 8 characters.';
          return;
        }

        const { error } = await db.auth.updateUser({ password });

        if (error) {
          $('#mfaError').textContent = error.message;
          return;
        }

        $('#mfaScreen')?.remove();
        await logout();
        showToast('Password updated successfully.');
      };

      screen.style.display = 'flex';
    }, 0);
  }

  if (event === 'SIGNED_OUT') {
    $('#mfaScreen')?.remove();
    showLandingPage();
  }
});

// STARTUP

async function startApp() {
  try {
    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    if (data.session) {
      await requireMfa(data.session);
    } else {
      showLandingPage();
    }

  } catch (error) {
    showLandingPage();
    showToast(error.message);
  }
}

// MOBILE MENU

const menuBtn = $('#menuBtn');
const nav = $('#nav');

menuBtn?.addEventListener('click', () => {
  const expanded =
    menuBtn.getAttribute('aria-expanded') === 'true';

  menuBtn.setAttribute('aria-expanded', String(!expanded));
  nav?.classList.toggle('open');
});

document.querySelectorAll('.nav a').forEach(link => {
  link.addEventListener('click', () => {
    nav?.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

// EXPLORE REFRESH

$('#refreshBtn')?.addEventListener('click', () => {
  const grid = $('#exploreGrid');

  if (!grid) return;

  grid.animate(
    [
      { opacity: 0.5, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ],
    { duration: 400 }
  );

  showToast('Explore refreshed.');
});

// APK AND PLAY STORE LINKS

async function loadReleaseLinks() {
  try {
    const response = await fetch('update.json', {
      cache: 'no-store'
    });

    if (!response.ok) return;

    const release = await response.json();

    if (release.apkUrl && $('#downloadApkBtn')) {
      $('#downloadApkBtn').href = release.apkUrl;
      $('#downloadApkBtn').style.display = 'inline-flex';
    }

    if (release.playStoreUrl && $('#playStoreBtn')) {
      $('#playStoreBtn').href = release.playStoreUrl;
      $('#playStoreBtn').style.display = 'inline-flex';
    }

  } catch (error) {
    console.log('Release information unavailable.');
  }
}

loadReleaseLinks();
startApp();
