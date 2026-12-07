// VINGUP CHAT — SECURE AUTHENTICATION
// Supabase Password + Mandatory TOTP MFA

const SUPABASE_URL = 'https://cazgotgxstywzcieksgi.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL = 'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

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
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

function setButtonText(button, text) {
  if (button) button.textContent = text;
}

function openModal(type) {
  authMode = type === 'login' ? 'login' : 'signup';

  if (!modal) return;

  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('open');

  $('#modalTitle').textContent =
    authMode === 'login' ? 'Log in to Vingup Chat' : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Enter your Gmail and password.'
      : 'Create your Vingup Chat account.';

  const button = $('#authForm button[type="submit"]');

  setButtonText(
    button,
    authMode === 'login' ? 'Log in' : 'Create account'
  );

  $('#authPass').value = '';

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
}

function closeModal() {
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

document.addEventListener('click', event => {
  const target = event.target.closest('[data-modal]');

  if (target) {
    openModal(target.dataset.modal);
  }
});

$('#closeModal')?.addEventListener('click', closeModal);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModal();
});

modal?.addEventListener('click', event => {
  if (event.target === modal) closeModal();
});

// ---------------- ACCOUNT DASHBOARD ----------------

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
        <div class="eyebrow">SECURE ACCOUNT</div>
        <h2>Welcome to Vingup Chat!</h2>
        <p>Your account is protected with password and authenticator verification.</p>
        <p><b>Gmail:</b> <span id="accountEmail"></span></p>
        <p><b>Account ID:</b></p>
        <small id="accountUid" style="overflow-wrap:anywhere"></small>
        <br><br>
        <button class="gradient-btn" id="dashboardLogout">Log out</button>
      </div>

      <div class="creator-profile">
        <div class="hex-avatar">V</div>
        <h3>Vingup Chat Account</h3>
        <p>Account security active</p>
        <span>✓ Password verified</span><br>
        <span>✓ Authenticator verified</span>
      </div>
    </div>
  `;

  document.querySelector('main')?.after(dashboard);

  $('#dashboardLogout')?.addEventListener('click', logout);

  return dashboard;
}

function showDashboard(session) {
  if (!session?.user) return;

  const dashboard = createDashboard();

  if ($('#main')) $('#main').hidden = true;

  dashboard.hidden = false;

  $('#accountEmail').textContent = session.user.email || '';
  $('#accountUid').textContent = session.user.id;

  const footer = document.querySelector('footer');
  if (footer) footer.hidden = true;

  document.querySelectorAll('[data-modal]').forEach(button => {
    button.hidden = true;
  });

  let logoutButton = $('#headerLogout');

  if (!logoutButton) {
    logoutButton = document.createElement('button');
    logoutButton.id = 'headerLogout';
    logoutButton.className = 'ghost';
    logoutButton.textContent = 'Log out';

    document.querySelector('.header-actions')?.appendChild(logoutButton);

    logoutButton.addEventListener('click', logout);
  }

  logoutButton.hidden = false;
}

function showLandingPage() {
  if ($('#main')) $('#main').hidden = false;

  const dashboard = $('#accountDashboard');
  if (dashboard) dashboard.hidden = true;

  const footer = document.querySelector('footer');
  if (footer) footer.hidden = false;

  document.querySelectorAll('[data-modal]').forEach(button => {
    button.hidden = false;
  });

  const logoutButton = $('#headerLogout');
  if (logoutButton) logoutButton.hidden = true;
}

async function logout() {
  const { error } = await db.auth.signOut();

  if (error) {
    showToast(error.message);
    return;
  }

  showLandingPage();
  showToast('You have logged out securely.');
}

// ---------------- MFA SECURITY SCREEN ----------------

function createSecurityScreen() {
  let screen = $('#mfaSecurityScreen');

  if (screen) return screen;

  screen = document.createElement('div');
  screen.id = 'mfaSecurityScreen';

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
    <div style="
      width:100%;
      max-width:430px;
      padding:26px;
      border:1px solid #34364a;
      border-radius:20px;
      background:#111321;
      text-align:center;
    ">
      <div style="font-size:38px;color:#75dfff">V</div>

      <h2 id="mfaTitle">Account verification</h2>

      <p id="mfaMessage">
        Complete your second verification step.
      </p>

      <div id="mfaQrArea"></div>

      <input
        id="mfaCode"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="6"
        placeholder="Enter 6-digit code"
        style="
          box-sizing:border-box;
          width:100%;
          padding:15px;
          margin:15px 0;
          border-radius:10px;
          border:1px solid #555;
          background:#080a13;
          color:white;
          font-size:20px;
          text-align:center;
          letter-spacing:5px;
        "
      >

      <button
        id="mfaVerify"
        class="gradient-btn"
        style="width:100%"
      >
        Verify code
      </button>

      <button
        id="mfaCancel"
        style="
          margin-top:18px;
          background:none;
          border:0;
          color:#aaa;
          cursor:pointer;
        "
      >
        Cancel and log out
      </button>

      <p id="mfaError" style="color:#ff8888"></p>
    </div>
  `;

  document.body.appendChild(screen);

  $('#mfaCancel').addEventListener('click', logout);

  return screen;
}

function hideSecurityScreen() {
  const screen = $('#mfaSecurityScreen');
  if (screen) screen.remove();
}

async function verifyMfa(factorId, challengeId) {
  const code = $('#mfaCode').value.trim();
  const errorBox = $('#mfaError');
  const button = $('#mfaVerify');

  errorBox.textContent = '';

  if (!/^[0-9]{6}$/.test(code)) {
    errorBox.textContent = 'Enter a valid 6-digit code.';
    return;
  }

  button.disabled = true;
  button.textContent = 'Verifying...';

  const { error } = await db.auth.mfa.verify({
    factorId,
    challengeId,
    code
  });

  if (error) {
    errorBox.textContent = error.message;
    button.disabled = false;
    button.textContent = 'Verify code';
    return;
  }

  hideSecurityScreen();

  const { data } = await db.auth.getSession();

  if (data.session) {
    showDashboard(data.session);
    showToast('Two-step verification successful.');
  }
}

async function requireMfa(session) {
  if (securityBusy || !session?.user) return;

  securityBusy = true;

  try {
    const { data: assurance, error: assuranceError } =
      await db.auth.mfa.getAuthenticatorAssuranceLevel();

    if (assuranceError) throw assuranceError;

    if (assurance.currentLevel === 'aal2') {
      hideSecurityScreen();
      showDashboard(session);
      return;
    }

    const { data: factors, error: factorsError } =
      await db.auth.mfa.listFactors();

    if (factorsError) throw factorsError;

    const verifiedFactor = factors.totp?.find(
      factor => factor.status === 'verified'
    );

    const screen = createSecurityScreen();

    screen.style.display = 'flex';

    $('#mfaQrArea').innerHTML = '';

    if (verifiedFactor) {
      $('#mfaTitle').textContent = 'Two-step verification';

      $('#mfaMessage').textContent =
        'Open your authenticator app and enter the current 6-digit code.';

      const { data: challenge, error: challengeError } =
        await db.auth.mfa.challenge({
          factorId: verifiedFactor.id
        });

      if (challengeError) throw challengeError;

      $('#mfaVerify').onclick = () =>
        verifyMfa(verifiedFactor.id, challenge.id);

    } else {
      $('#mfaTitle').textContent = 'Set up account security';

      $('#mfaMessage').textContent =
        'Scan this QR code using Google Authenticator or another TOTP authenticator app. Then enter the 6-digit code.';

      const { data: enrollment, error: enrollmentError } =
        await db.auth.mfa.enroll({
          factorType: 'totp',
          friendlyName: 'Vingup Chat Authenticator'
        });

      if (enrollmentError) throw enrollmentError;

      const qr = document.createElement('img');

      qr.src = enrollment.totp.qr_code;
      qr.alt = 'Authenticator setup QR code';

      qr.style.cssText =
        'width:190px;height:190px;background:white;padding:8px;border-radius:10px;';

      $('#mfaQrArea').appendChild(qr);

      const secret = document.createElement('p');

      secret.textContent =
        'Manual setup key: ' + enrollment.totp.secret;

      secret.style.cssText =
        'font-size:12px;overflow-wrap:anywhere;color:#aaa;';

      $('#mfaQrArea').appendChild(secret);

      const factorId = enrollment.id;

      $('#mfaVerify').onclick = async () => {
        const code = $('#mfaCode').value.trim();

        if (!/^[0-9]{6}$/.test(code)) {
          $('#mfaError').textContent =
            'Enter a valid 6-digit code.';
          return;
        }

        const { data: challenge, error: challengeError } =
          await db.auth.mfa.challenge({ factorId });

        if (challengeError) {
          $('#mfaError').textContent = challengeError.message;
          return;
        }

        await verifyMfa(factorId, challenge.id);
      };
    }

  } catch (error) {
    showToast('Security verification error: ' + error.message);
  } finally {
    securityBusy = false;
  }
}

// ---------------- SIGN UP AND LOGIN ----------------

$('#authForm')?.addEventListener('submit', async event => {
  event.preventDefault();

  const email = $('#authUser').value.trim().toLowerCase();
  const password = $('#authPass').value;
  const button = $('#authForm button[type="submit"]');

  if (!email || !password) {
    showToast('Enter your Gmail and password.');
    return;
  }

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

      if (data.session) {
        closeModal();
        await requireMfa(data.session);
      } else {
        showToast(
          'Registration started. Verify your Gmail before logging in.'
        );
        closeModal();
      }

    } else {
      const { data, error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      closeModal();

      if (data.session) {
        await requireMfa(data.session);
      }
    }

  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.textContent =
      authMode === 'login' ? 'Log in' : 'Create account';
  }
});

// ---------------- FORGOT PASSWORD ----------------

async function sendPasswordReset() {
  const email = $('#authUser').value.trim().toLowerCase();

  if (!email) {
    showToast('Enter your registered Gmail first.');
    $('#authUser').focus();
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

  showToast(
    'If the account exists, a password reset link will be sent to its Gmail.'
  );
}

// ---------------- PASSWORD RECOVERY ----------------

function showNewPasswordScreen() {
  const screen = createSecurityScreen();

  screen.style.display = 'flex';

  $('#mfaTitle').textContent = 'Create a new password';

  $('#mfaMessage').textContent =
    'Enter your new Vingup Chat password.';

  $('#mfaQrArea').innerHTML = '';

  $('#mfaCode').type = 'password';
  $('#mfaCode').maxLength = 100;
  $('#mfaCode').placeholder = 'New password';

  $('#mfaVerify').textContent = 'Save new password';

  $('#mfaVerify').onclick = async () => {
    const password = $('#mfaCode').value;

    if (password.length < 8) {
      $('#mfaError').textContent =
        'Use at least 8 characters.';
      return;
    }

    const { error } = await db.auth.updateUser({
      password
    });

    if (error) {
      $('#mfaError').textContent = error.message;
      return;
    }

    hideSecurityScreen();
    showToast('Password updated successfully. Please log in again.');

    await db.auth.signOut();
    showLandingPage();
  };
}

// ---------------- AUTH SESSION ----------------

db.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    setTimeout(showNewPasswordScreen, 0);
    return;
  }

  if (event === 'SIGNED_OUT') {
    hideSecurityScreen();
    showLandingPage();
  }
});

async function startApp() {
  const { data, error } = await db.auth.getSession();

  if (error) {
    showToast(error.message);
    return;
  }

  if (!data.session) {
    showLandingPage();
    return;
  }

  await requireMfa(data.session);
}

// ---------------- MOBILE MENU ----------------

const menuBtn = $('#menuBtn');
const nav = $('#nav');

menuBtn?.addEventListener('click', () => {
  const expanded = menuBtn.getAttribute('aria-expanded') === 'true';

  menuBtn.setAttribute('aria-expanded', String(!expanded));

  nav?.classList.toggle('open');
});

document.querySelectorAll('.nav a').forEach(link => {
  link.addEventListener('click', () => {
    nav?.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

// ---------------- EXPLORE REFRESH ----------------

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

// ---------------- RELEASE LINKS ----------------

async function loadReleaseLinks() {
  try {
    const response = await fetch('update.json', {
      cache: 'no-store'
    });

    if (!response.ok) return;

    const release = await response.json();

    const apkButton = $('#downloadApkBtn');
    const playButton = $('#playStoreBtn');

    if (release.apkUrl && apkButton) {
      apkButton.href = release.apkUrl;
      apkButton.style.display = 'inline-flex';
    }

    if (release.playStoreUrl && playButton) {
      playButton.href = release.playStoreUrl;
      playButton.style.display = 'inline-flex';
    }

  } catch (error) {
    console.log('Release links not available yet.');
  }
}

// ---------------- START ----------------

loadReleaseLinks();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

startApp();
