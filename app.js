// VINGUP CHAT — COMPLETE AUTHENTICATION AND DASHBOARD

// ==========================================
// VINGUP CHAT — COMPLETE APP
// Supabase Authentication + Dashboard
// ==========================================
const SUPABASE_URL =
'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY =
'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL =
'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

if (!window.supabase) {
  alert('Authentication service could not load.');
  throw new Error('Supabase library missing');
}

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

let authMode = 'signup';
let authBusy = false;
let currentUser = null;
let recoveryMode = false;

let posts = [
  {
    name: 'Vingup Community',
    username: '@vingup',
    text: 'Welcome to Vingup Chat! Create, connect and inspire. ✨',
    time: 'Welcome',
    likes: 0
  }
];

// ==========================================
// MESSAGE
// ==========================================

function message(text) {
  const toast = $('#toast');

  if (!toast) {
    alert(text);
    return;
  }

  toast.textContent = text;
  toast.classList.add('show');

  clearTimeout(window.vingupToastTimer);

  window.vingupToastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ==========================================
// MODAL
// ==========================================

function openModal(type = 'signup') {

  const modal = $('#modal');
  const form = $('#authForm');

  if (!modal || !form) {
    message('Login window unavailable.');
    return;
  }

  authMode = type === 'login' ? 'login' : 'signup';
  recoveryMode = false;

  const title = $('#modalTitle');
  const description = $('#modalText');
  const password = $('#authPass');

  title.textContent =
    authMode === 'login'
      ? 'Sign in to Vingup Chat'
      : 'Create your Vingup Chat account';

  description.textContent =
    authMode === 'login'
      ? 'Welcome back! Enter your Gmail and password.'
      : 'Join Vingup Chat and create your account.';

  password.value = '';

  password.autocomplete =
    authMode === 'login' ? 'current-password' : 'new-password';

  const submit = form.querySelector('[type="submit"]');

  submit.textContent =
    authMode === 'login' ? 'Sign in' : 'Create account';

  submit.disabled = false;

  form.style.display = 'block';

  // FORGOT PASSWORD

  let forgot = $('#forgotPasswordBtn');

  if (!forgot) {
    forgot = document.createElement('button');

    forgot.id = 'forgotPasswordBtn';
    forgot.type = 'button';

    forgot.style.cssText =
      'display:block;margin:15px auto;background:none;border:0;color:#75dfff;cursor:pointer;font-size:14px;';

    form.appendChild(forgot);

    forgot.addEventListener('click', sendPasswordReset);
  }

  forgot.textContent = 'Forgot password?';
  forgot.hidden = authMode !== 'login';

  // SWITCH SIGNUP / LOGIN

  let switchButton = $('#authSwitchBtn');

  if (!switchButton) {

    switchButton = document.createElement('button');

    switchButton.id = 'authSwitchBtn';
    switchButton.type = 'button';

    switchButton.style.cssText =
      'display:block;margin:15px auto;background:none;border:0;color:#75dfff;cursor:pointer;font-size:14px;';

    form.appendChild(switchButton);

    switchButton.addEventListener('click', () => {
      openModal(
        authMode === 'signup' ? 'login' : 'signup'
      );
    });
  }

  switchButton.textContent =
    authMode === 'signup'
      ? 'Already have an account? Sign in'
      : 'New here? Create account';

  // OPEN MODAL

  modal.hidden = false;

  modal.classList.add('vingup-visible', 'show');

  modal.style.setProperty('display', 'grid', 'important');
  modal.style.setProperty('visibility', 'visible', 'important');
  modal.style.setProperty('opacity', '1', 'important');
  modal.style.setProperty('pointer-events', 'auto', 'important');
  modal.style.setProperty('z-index', '999999', 'important');

  modal.setAttribute('aria-hidden', 'false');

  document.body.style.overflow = 'hidden';
}

window.vingupOpenAuth = openModal;

// ==========================================
// CLOSE MODAL
// ==========================================

function closeModal() {

  const modal = $('#modal');

  if (!modal) return;

  modal.classList.remove('vingup-visible', 'show');

  modal.style.setProperty('display', 'none', 'important');

  modal.setAttribute('aria-hidden', 'true');

  document.body.style.overflow = '';
}

window.vingupCloseAuth = closeModal;

// ==========================================
// PASSWORD VALIDATION
// ==========================================

function validPassword(password) {
  return password.length >= 8;
}

// ==========================================
// AUTHENTICATION FORM
// ==========================================

$('#authForm').addEventListener('submit', async event => {

  event.preventDefault();

  if (authBusy) return;

  const email =
    $('#authUser').value.trim().toLowerCase();

  const password =
    $('#authPass').value;

  if (!email || !password) {
    message('Enter Gmail and password.');
    return;
  }

  if (!validPassword(password)) {
    message('Password must contain at least 8 characters.');
    return;
  }

  const submit =
    $('#authForm').querySelector('[type="submit"]');

  authBusy = true;

  submit.disabled = true;
  submit.textContent = 'Please wait...';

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
        message('Account created successfully!');
        showAccount(data.session);
      } else {
        closeModal();
        message(
          'Account registered! Please verify your Gmail before signing in.'
        );
      }

    } else {

      const { data, error } =
        await db.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      if (!data.session) {
        throw new Error('Login session could not be created.');
      }

      message('Welcome back to Vingup Chat!');
      showAccount(data.session);

    }

  } catch (error) {

    console.error('Authentication error:', error);

    const errorText = (error?.message || '').toLowerCase();

    if (
      errorText.includes('invalid login credentials') ||
      errorText.includes('invalid_credentials')
    ) {
      message('Incorrect email or password. Please try again.');

    } else if (errorText.includes('email not confirmed')) {
      message('Please verify your email before signing in.');

    } else if (
      errorText.includes('fetch') ||
      errorText.includes('network')
    ) {
      message('Connection problem. Please try again.');

    } else {
      message('Unable to sign in. Please check your details and try again.');
    }

  } finally {

    authBusy = false;
    submit.disabled = false;

    submit.textContent =
      authMode === 'login'
        ? 'Sign in'
        : 'Create account';

  }
    

});

// ==========================================
// FORGOT PASSWORD
// ==========================================

async function sendPasswordReset() {

  const email =
    $('#authUser').value.trim().toLowerCase();

  if (!email) {
    message('Enter your Gmail address first.');
    $('#authUser').focus();
    return;
  }

  if (authBusy) return;

  authBusy = true;

  try {

    const { error } =
      await db.auth.resetPasswordForEmail(email, {
        redirectTo: REDIRECT_URL
      });

    if (error) throw error;

    message('Password recovery email sent. Check Gmail.');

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
      z-index:1000000;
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

      <p>Choose a new password for your account.</p>

      <form id="newPasswordForm">

        <input
          id="newPassword"
          type="password"
          minlength="8"
          autocomplete="new-password"
          placeholder="New password"
          required
          style="width:100%;padding:15px;margin:10px 0">

        <input
          id="confirmPassword"
          type="password"
          minlength="8"
          autocomplete="new-password"
          placeholder="Confirm password"
          required
          style="width:100%;padding:15px;margin:10px 0">

        <button
          type="submit"
          id="saveNewPassword"
          class="gradient-btn">
          Save new password
        </button>

      </form>

      <p id="recoveryMessage"></p>

    </div>
  `;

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

    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    if (!sessionData.session) {
      throw new Error(
        'Recovery session expired. Request a new recovery email.'
      );
    }

    const { error } = await db.auth.updateUser({
      password
    });

    if (error) throw error;

    recoveryMode = false;

    $('#recoveryScreen').remove();

    await db.auth.signOut();

    openModal('login');

    message('Password updated successfully. Please sign in.');

  } catch (error) {

    $('#recoveryMessage').textContent = error.message;

    button.disabled = false;
    button.textContent = 'Save new password';

  }

}

// ==========================================
// DASHBOARD STYLES
// ==========================================

function addDashboardStyles() {

  if ($('#vingupDashboardStyles')) return;

  const style = document.createElement('style');

  style.id = 'vingupDashboardStyles';

  style.textContent = `

  #vingupApp {
    position:fixed;
    inset:0;
    width:100vw;
    height:100dvh;
    z-index:9998;
    background:#050611;
    color:#fff;
    font-family:Arial,sans-serif;
    overflow:hidden;
  }

  #vingupApp * {
    box-sizing:border-box;
  }

  #vingupApp[data-appearance="dim"] { background:#101321; }
  #vingupApp[data-appearance="dim"] .v-header,
  #vingupApp[data-appearance="dim"] .v-nav { background:#101321; }
  #vingupApp[data-appearance="dim"] .v-card,
  #vingupApp[data-appearance="dim"] .v-post,
  #vingupApp[data-appearance="dim"] .v-settings-card { background:#1a2031; }

  .v-theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
  .v-theme-choice{min-width:0;text-align:left;padding:10px;border:1px solid rgba(160,150,190,.22);border-radius:14px;background:rgba(255,255,255,.035);color:inherit;display:flex;flex-direction:column;gap:5px;cursor:pointer}
  .v-theme-choice[aria-pressed="true"]{border:2px solid var(--v-theme-accent,#9b63ff);background:rgba(155,99,255,.12)}
  .v-theme-choice strong{font-size:13px}.v-theme-choice small{font-size:11px;opacity:.7}
  .v-theme-swatch{height:35px;width:100%;border-radius:9px;background:linear-gradient(115deg,var(--swatch),var(--swatch2));border:1px solid rgba(255,255,255,.15)}
  .v-theme-current{font-size:12px;color:var(--v-theme-accent,#b99aff);margin:12px 0 0}

  .v-header {
    position:sticky;
    top:0;
    z-index:20;
    width:100%;
    min-height:58px;
    background:#050611;
    border-bottom:1px solid rgba(143,112,255,.18);
    padding:10px 16px;
    display:flex;
    align-items:center;
    justify-content:space-between;
  }

  .v-logo {
    font-size:27px;
    font-weight:900;
    color:#77e7ff;
  }

  .v-header small {
    color:#aab3c5;
    font-size:11px;
  }

  .v-icon {
    background:#171e30;
    border:1px solid #29344b;
    color:white;
    padding:10px 13px;
    border-radius:12px;
  }

  .v-content {
    width:100%;
    max-width:none;
    height:calc(100dvh - 122px);
    margin:0;
    padding:14px 12px 22px;
    overflow-x:hidden;
    overflow-y:auto;
    overscroll-behavior:contain;
  }

  .v-card,
  .v-post {
    background:#111725;
    border:1px solid #222e42;
    border-radius:17px;
    padding:18px;
    margin-bottom:15px;
  }

  .v-title {
    font-size:23px;
  }

  .v-muted {
    color:#9daac0;
    font-size:13px;
  }

  .v-gradient {
    background:linear-gradient(110deg,#54cfff,#806bff);
    border:0;
    border-radius:12px;
    color:#07101d;
    font-weight:bold;
    padding:12px 18px;
    cursor:pointer;
  }

  .v-input {
    width:100%;
    padding:14px;
    border-radius:11px;
    background:#080e1a;
    border:1px solid #29344b;
    color:white;
    margin:8px 0;
  }

  .v-nav {
    position:fixed;
    bottom:0;
    left:0;
    right:0;
    z-index:30;
    width:100%;
    min-height:64px;
    background:rgba(5,6,17,.98);
    border-top:1px solid rgba(143,112,255,.22);
    display:grid;
    grid-template-columns:1fr 1fr 1.12fr 1fr 1fr;
    align-items:center;
    justify-items:center;
    padding:6px 8px calc(6px + env(safe-area-inset-bottom));
    backdrop-filter:blur(18px);
  }

  .v-nav button {
    position:relative;
    width:100%;
    min-height:48px;
    border:0;
    background:none;
    color:#a9a9c0;
    font-size:10px;
    font-weight:600;
    cursor:pointer;
    padding:4px 2px;
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    gap:3px;
  }

  .v-nav button span {
    display:block;
    font-size:21px;
    line-height:1;
  }

  .v-nav button.active {
    color:#a77aff;
  }

  .v-nav button.v-nav-create {
    width:48px;
    height:48px;
    min-height:48px;
    margin-top:-20px;
    border-radius:50%;
    border:3px solid #a020ff;
    background:linear-gradient(145deg,#6d18ff,#a20cff 55%,#641cff);
    color:#fff;
    box-shadow:0 0 0 4px rgba(133,35,255,.16),0 0 22px rgba(143,35,255,.58);
    font-size:0;
  }

  .v-nav button.v-nav-create span {
    font-size:27px;
    font-weight:800;
  }

  .v-nav button.v-nav-create.active {
    color:#fff;
  }

  @media (min-width:700px) {
    #vingupApp { max-width:480px; left:50%; transform:translateX(-50%); border-left:1px solid #292044; border-right:1px solid #292044; }
  }

  .v-messages-heading {
    display:flex;
    align-items:center;
    justify-content:space-between;
    padding:2px 2px 12px;
  }

  .v-message-tabs {
    display:grid;
    grid-template-columns:repeat(3,1fr);
    border-bottom:1px solid #29243d;
    margin-bottom:16px;
  }

  .v-message-tabs button {
    background:none;
    border:0;
    color:#a8a4bb;
    padding:12px 4px;
    font-weight:650;
    border-bottom:2px solid transparent;
  }

  .v-message-tabs button.active {
    color:#fff;
    border-bottom-color:#a020ff;
  }

  .v-message-search {
    display:flex;
    align-items:center;
    gap:9px;
    padding:0 13px;
    border-radius:13px;
    background:#111020;
    border:1px solid #29243d;
  }

  .v-message-search input {
    flex:1;
    min-width:0;
    background:transparent;
    border:0;
    outline:0;
    color:#fff;
    padding:13px 0;
  }

  .v-message-empty {
    min-height:48vh;
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    text-align:center;
    padding:24px;
  }

  .v-message-empty-icon {
    width:64px;
    height:64px;
    display:grid;
    place-items:center;
    border-radius:22px;
    color:#fff;
    font-size:28px;
    background:linear-gradient(145deg,#641cff,#b000ff);
    box-shadow:0 0 28px rgba(143,35,255,.35);
  }

  .v-avatar {
    width:42px;
    height:42px;
    border-radius:50%;
    background:linear-gradient(135deg,#55dfff,#826aff);
    display:inline-flex;
    align-items:center;
    justify-content:center;
    color:#07101d;
    font-weight:bold;
    margin-right:9px;
  }

  .v-post-text {
    line-height:1.6;
    margin:18px 0;
  }

  .v-post-actions {
    display:flex;
    gap:20px;
    border-top:1px solid #263044;
    padding-top:12px;
  }

  .v-post-actions button {
    border:0;
    background:none;
    color:#aebbd0;
    cursor:pointer;
  }

  .v-section {
    display:none;
  }

  .v-section.active {
    display:block;
  }

  /* ==========================================
     VINGUP CHAT - FULL SCREEN REELS
  ========================================== */
  #vingupApp:has(#tab-reels.active) .v-header {
    display:none;
  }

  #vingupApp:has(#tab-reels.active) .v-content {
    max-width:none;
    padding:0 0 75px;
    margin:0;
  }

  #tab-reels.active {
    width:100%;
    min-height:100%;
  }

  #vReelsFeed {
    width:100%;
    min-height:100%;
    background:#05060a;
  }

  .v-reels-header {
    position:sticky;
    top:0;
    z-index:25;
    width:100%;
    padding:12px 16px 9px;
    background:rgba(8,10,18,.97);
    border-bottom:1px solid #25283b;
  }

  .v-reels-heading {
    display:flex;
    justify-content:space-between;
    align-items:center;
    font-size:15px;
    letter-spacing:1.5px;
  }

  .v-reels-heading button {
    width:38px;
    height:38px;
    border:0;
    border-radius:12px;
    background:linear-gradient(135deg,#54cfff,#806bff);
    color:#080a12;
    font-size:25px;
    cursor:pointer;
  }

  .v-reels-tabs {
    display:flex;
    gap:24px;
    margin-top:12px;
  }

  .v-reels-tabs button {
    border:0;
    border-bottom:2px solid transparent;
    padding:7px 2px;
    background:none;
    color:#9daac0;
    font-weight:600;
    cursor:pointer;
  }
  /* FIX REELS HEADER AND FEED TABS */

#vReelsFeed .v-reels-header {
  display:block !important;
  position:relative !important;
  visibility:visible !important;
  opacity:1 !important;
  z-index:100 !important;
  width:100%;
  min-height:90px;
  background:#080a12 !important;
}

#vReelsFeed .v-reels-heading {
  display:flex !important;
  visibility:visible !important;
  opacity:1 !important;
  justify-content:space-between;
  align-items:center;
}

#vReelsFeed .v-reels-tabs {
  display:flex !important;
  visibility:visible !important;
  opacity:1 !important;
  position:relative;
  z-index:101;
  justify-content:center;
  align-items:center;
  gap:35px;
  min-height:42px;
}

#vReelsFeed .v-reels-tabs button {
  display:inline-flex !important;
  visibility:visible !important;
  opacity:1 !important;
  color:#ffffff !important;
  font-size:15px;
  font-weight:700;
  padding:10px 8px;
  border:0;
  border-bottom:2px solid transparent;
  background:transparent !important;
  cursor:pointer;
}

#vReelsFeed .v-reels-tabs button.active {
  color:#75dfff !important;
  border-bottom:2px solid #75dfff !important;
}

  .v-reels-tabs button.active {
    color:#fff;
    border-bottom-color:#75dfff;
  }

  .v-reels-stream {
    width:100%;
    height:calc(100dvh - 155px);
    min-height:420px;
    overflow-y:auto;
    overflow-x:hidden;
    scroll-snap-type:y mandatory;
    overscroll-behavior-y:contain;
    -webkit-overflow-scrolling:touch;
    background:#000;
  }

  .v-reel-item {
    position:relative;
    width:100%;
    height:calc(100dvh - 155px);
    min-height:420px;
    scroll-snap-align:start;
    scroll-snap-stop:always;
    overflow:hidden;
    background:#000;
  }

  .v-reel-stage {
    position:absolute;
    inset:0;
    width:100%;
    height:100%;
    overflow:hidden;
    background:#000;
  }

  .v-reel-video {
    display:block;
    width:100%;
    height:100%;
    object-fit:cover;
    background:#000;
  }

  .v-reel-actions {
    position:absolute;
    z-index:5;
    right:12px;
    bottom:95px;
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:19px;
  }

  .v-reel-actions button {
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:4px;
    border:0;
    background:rgba(10,12,20,.35);
    color:#fff;
    font-size:25px;
    cursor:pointer;
    text-shadow:0 2px 5px #000;
  }

  .v-reel-actions small {
    font-size:10px;
    color:#fff;
  }

  .v-reel-actions button:disabled {
    opacity:.5;
  }

  .v-reel-item button,
  .v-reel-item video {
    -webkit-tap-highlight-color:transparent;
  }

  .v-reel-item [data-reel-like] {
    color:#fff;
  }

  .v-reel-item .v-reel-info,
  .v-reel-item .v-reel-overlay {
    position:absolute;
    z-index:4;
    left:14px;
    right:75px;
    bottom:24px;
    color:#fff;
    text-shadow:0 1px 5px #000;
  }

  .v-reel-item .v-reel-info {
    line-height:1.5;
  }

  .v-reel-item .v-reel-caption {
    margin-top:8px;
    font-size:14px;
    overflow-wrap:anywhere;
  }

  .v-reel-item .v-reel-audio {
    margin-top:8px;
    font-size:12px;
  }

  .v-reel-item .v-reel-creator {
    font-weight:700;
    margin-bottom:5px;
  }

  .v-reels-stream::-webkit-scrollbar {
    display:none;
  }

  .v-reels-stream {
    scrollbar-width:none;
  }

  @media (min-width:700px) {
    #tab-reels.active {
      max-width:520px;
      margin:0 auto;
    }

    .v-reels-stream {
      height:calc(100dvh - 155px);
    }
  }

  @media (max-width:380px) {
    .v-reel-actions {
      right:8px;
      gap:15px;
    }

    .v-reel-actions button {
      font-size:22px;
    }
  }
  

  /* Explore screen: edge-to-edge reference layout */
  #vingupApp:has(#tab-explore.active) .v-header{display:flex!important;position:relative!important;inset:auto!important;width:100%!important;padding:12px 18px 8px!important;background:#050611!important}
  #vingupApp:has(#tab-explore.active) .v-header-actions{display:flex!important}
  #vingupApp:has(#tab-explore.active) .v-notification-button{display:none!important}
  #vingupApp:has(#tab-explore.active) .v-content{width:100%!important;max-width:none!important;padding:8px 0 92px!important}
  #vingupApp:has(#tab-explore.active) #tab-explore{width:100%!important;max-width:none!important;padding:10px 18px 24px!important;overflow-y:auto!important}
  #tab-explore .v-explore-search{height:52px;display:flex;align-items:center;gap:12px;padding:0 16px;border-radius:28px;background:#19152c;margin:8px 0 18px}
  #tab-explore .v-explore-search svg{width:25px;height:25px;flex:none;fill:none;stroke:#e9e5ff;stroke-width:2;stroke-linecap:round}
  #tab-explore .v-explore-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#fff;font-size:15px}
  #tab-explore .v-explore-search input::placeholder{color:#aaa4bd}
  #tab-explore .v-explore-categories{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0 12px;margin:0 -2px 18px}
  #tab-explore .v-explore-categories::-webkit-scrollbar{display:none}
  #tab-explore .v-explore-categories button{flex:none;border:1px solid transparent;border-radius:28px;padding:12px 18px;background:#19152c;color:#fff;font-weight:700}
  #tab-explore .v-explore-categories button.active{border-color:#8c25ff;background:#21133c;box-shadow:0 0 0 1px #8c25ff inset}
  #tab-explore .v-explore-section-heading{display:flex;align-items:center;justify-content:space-between;margin:8px 0 16px}
  #tab-explore .v-explore-section-heading h2{margin:0;font-size:23px}
  #tab-explore .v-explore-section-heading button{border:0;background:transparent;color:#f5f1ff;font-size:15px;font-weight:700}
  #tab-explore .v-explore-section-heading button span{font-size:27px;vertical-align:-2px;margin-left:5px}
  #tab-explore #vExploreResults{width:100%}
  #tab-explore .v-explore-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  #tab-explore .v-explore-result{min-width:0;padding:0;border:0;background:#151222;border-radius:9px;overflow:hidden;color:#fff;text-align:left}
  #tab-explore .v-explore-tile{height:clamp(150px,31vh,270px);width:100%;overflow:hidden;background:#171326}
  #tab-explore .v-explore-tile img{width:100%;height:100%;object-fit:cover}
  #tab-explore .v-explore-result>span{display:block;padding:7px 8px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #tab-explore .v-explore-video{display:grid;place-items:center;background:linear-gradient(145deg,#27104a,#071d36)}
  #tab-explore .v-explore-video span{font-size:32px}
  #tab-explore .v-explore-text{display:flex;align-items:center;padding:12px;box-sizing:border-box;font-size:13px}
  #tab-explore .v-explore-empty{padding:26px 10px;text-align:center}
  #vingupApp .v-nav{grid-template-columns:repeat(5,minmax(0,1fr))!important}
  #vingupApp .v-nav button{min-width:0}
  #vingupApp .v-nav .v-nav-create{width:58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#7900f5,#a000ff);color:#fff;justify-self:center}
  #vingupApp .v-nav .v-nav-create span{font-size:36px;font-weight:900}
  @media(max-width:380px){#tab-explore .v-explore-grid{gap:7px}#tab-explore .v-explore-categories button{padding:10px 14px;font-size:13px}}

  `;

  document.head.appendChild(style);

}

// ==========================================
// HTML SECURITY
// ==========================================

function escapeHTML(value) {

  return String(value).replace(/[&<>"']/g, char => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[char]));

}

// ==========================================
// SHOW DASHBOARD
// ==========================================

function showAccount(session) {

  if (recoveryMode || !session?.user) return;

  currentUser = session.user;

  closeModal();

  addDashboardStyles();

  let app = $('#vingupApp');

  if (!app) {

    app = document.createElement('div');

    app.id = 'vingupApp';

    document.body.appendChild(app);

  }

  const email = currentUser.email || 'Vingup member';

  const username = email.split('@')[0];

  app.innerHTML = `

    <header class="v-header">
      <a class="v-brand-lockup" href="#" data-tab="home" aria-label="Vingup Chat Home">
        <span class="v-logo">V</span><strong>Vingup Chat</strong>
      </a>
      <div class="v-header-actions">
        <button class="v-icon" type="button" data-tab="explore" aria-label="Search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
        </button>
        <button class="v-icon v-notification-button" type="button" data-tab="notifications" aria-label="Notifications">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg><i aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <main class="v-content">

      <section id="tab-home" class="v-section active">

        <div class="v-home-heading"><h2 class="v-title">Home Feed</h2><button class="v-icon" type="button" data-open-camera aria-label="Create story">＋</button></div>
        <div class="v-stories" aria-label="Stories">
          <button class="v-story-item" type="button" data-open-camera data-camera-default="story"><span class="v-story-ring v-story-add">＋</span><small>Your Story</small></button>
          <div class="v-story-empty" role="status">Stories from people you follow will appear here.</div>
        </div>
        <h3 class="v-feed-label">Community Feed</h3>

        <div id="vFeed"></div>

      </section>

      <!-- ADD REELS SECTION HERE -->

    <section id="tab-reels" class="v-section">

  <!-- REELS HEADER -->
  <div class="v-reels-header">
    <h2 class="v-title">Vingup Reels 🎬</h2>

    <button class="v-reels-camera" type="button" data-open-camera data-camera-default="story" aria-label="Open story camera">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="4"/></svg>
    </button>
  </div>

 <!-- REELS CATEGORIES -->
<div class="v-reels-tabs">
  <button type="button" class="active" data-reel-feed="for_you">
    For You
  </button>

  <button type="button" data-reel-feed="following">
    Following
  </button>
</div>

  <!-- FULL SCREEN REELS FEED -->
  <div id="vReelsFeed" class="v-reels-fullscreen">

    <div class="v-card">
      <h3>Welcome to Vingup Reels ✨</h3>
      <p class="v-muted">
        Discover videos, creativity and moments from your community.
      </p>

      <button class="v-gradient" data-reel-upload>
        ＋ Upload your first Reel
      </button>
    </div>

  </div>

</section>
<!-- EXISTING EXPLORE SECTION -->

      <section id="tab-explore" class="v-section v-explore-screen">
        <label class="v-explore-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
          <input id="vSearch" type="search" autocomplete="off" placeholder="Search users, channels, hashtags..." aria-label="Search users, channels and hashtags">
        </label>
        <div class="v-explore-categories" aria-label="Explore categories">
          <button class="active" type="button" data-explore-category="trending">Trending 🔥</button>
          <button type="button" data-explore-category="music">Music</button>
          <button type="button" data-explore-category="travel">Travel</button>
          <button type="button" data-explore-category="food">Food</button>
          <button type="button" data-explore-category="fashion">Fashion</button>
          <button type="button" data-explore-category="gaming">Gaming</button>
        </div>
        <div class="v-explore-section-heading"><h2>Discover</h2><button type="button" data-explore-see-all>See all <span>›</span></button></div>
        <div id="vExploreResults" aria-live="polite"></div>
      </section>

      <section id="tab-create" class="v-section">

        <div class="v-create-chooser" id="vCreateChooser" hidden>
          <div class="v-story-camera" id="vStoryCamera" aria-label="Vingup story camera" hidden>
            <video id="vStoryCameraVideo" autoplay muted playsinline></video>
            <div class="v-story-camera-shade"></div>
            <button class="v-story-camera-close" type="button" data-camera-close aria-label="Back to Reels">×</button>
            <button class="v-story-camera-settings" type="button" data-camera-tool="settings" aria-label="Camera settings">⚙</button>
            <div class="v-story-camera-tools" aria-label="Camera tools">
              <button type="button" data-camera-tool="music"><span>♫</span><small>Music</small></button>
              <button type="button" data-camera-tool="effects"><span>✧</span><small>Effects</small></button>
              <button type="button" data-camera-tool="filters"><span>☻</span><small>Filters</small></button>
              <button type="button" data-camera-tool="undo"><span>↶</span><small>Undo</small></button>
              <button type="button" data-camera-tool="timer"><span>◴</span><small>Timer</small></button>
              <button type="button" data-camera-tool="zoom"><span>⌕</span><small>Zoom</small></button>
              <button type="button" data-camera-tool="layout"><span>▦</span><small>Layout</small></button>
              <button type="button" data-camera-tool="more"><span>⌄</span><small>More</small></button>
            </div>
            <button class="v-story-camera-gallery" type="button" data-camera-gallery><span>▧</span><small>Gallery</small></button>
            <button class="v-story-camera-shutter" type="button" data-camera-shutter aria-label="Tap to take a photo, hold to record video"><span></span></button>
            <div class="v-camera-tool-panel" id="vCameraToolPanel" hidden aria-live="polite"></div>
            <input id="vCameraMusicFile" type="file" accept="audio/*" hidden>
            <audio id="vCameraMusicPreview" hidden controls></audio>
            <div class="v-story-camera-recording" id="vStoryRecording" hidden>● Recording… release to stop</div>
            <button class="v-story-camera-flip" type="button" data-camera-flip><span>⟳</span><small>Flip</small></button>
            <div class="v-story-camera-bottom">
              <button type="button" data-camera-mode="post">POST</button>
              <button type="button" data-camera-mode="story" class="active">STORY</button>
              <button type="button" data-camera-mode="instants">INSTANTS</button>
              <button type="button" data-camera-mode="reels">REELS</button>
              <button type="button" data-camera-mode="live">LIVE</button>
            </div>
            <input id="vCameraMedia" type="file" accept="image/*,video/*" hidden>
            <input id="vCameraGallery" type="file" accept="image/*,video/*" hidden>
            <div id="vCameraPreview" class="v-camera-preview" hidden></div>
            <p id="vCameraStatus" class="v-muted v-camera-status" aria-live="polite"></p>
          </div>
          <div class="v-create-legacy" id="vCreateLegacy">
            <h2 class="v-title">Create something ✨</h2>
            <p class="v-muted">Choose what you want to share.</p>
            <div class="v-camera-modes" role="group" aria-label="Create type">
              <button type="button" data-camera-mode="post">Post</button><button type="button" data-camera-mode="story" class="active">Story</button><button type="button" data-camera-mode="instants">Instants</button><button type="button" data-camera-mode="reels">Reels</button><button type="button" data-camera-mode="live">Live</button>
            </div>
            <div class="v-card v-create-mode-info"><h3 id="vCameraModeTitle">Create a Story</h3><p id="vCameraModeDescription" class="v-muted">Choose a photo or video.</p><button class="v-gradient" type="button" data-open-post-editor>Choose media</button></div>
          </div>
        </div>

        <div class="v-create-editor" id="vCreateEditor">
        <h2 class="v-title">Create Post ✨</h2>

        <div class="v-card">

          <textarea
            id="vPostInput"
            class="v-input"
            rows="5"
            maxlength="1000"
            placeholder="What's happening?">
          </textarea>
          <div style="margin:15px 0;">

  <label style="display:block;margin-bottom:8px;">
    📷 Add photo or video
  </label>

  <input
    type="file"
    id="vPostMedia"
    accept="image/*,video/*"
    class="v-input"
  >

</div>

<div style="margin:15px 0;">

  <label for="vPostVisibility">
    Post visibility
  </label>

  <select id="vPostVisibility" class="v-input">

    <option value="public">🌍 Public</option>

    <option value="followers">👥 Followers</option>

    <option value="private">🔒 Only me</option>

  </select>

</div>

          <div class="v-media-edit-tools" aria-label="Media editing tools">
            <h3>Photo &amp; Video Studio</h3>
            <div class="v-edit-tool-grid">
              <label>Caption <input id="vMediaCaption" class="v-input" maxlength="220" placeholder="Add a caption"></label>
              <label>Music / song <input id="vMediaMusic" class="v-input" maxlength="100" placeholder="Song name (when licensed audio is connected)"></label>
              <label>Crop <select id="vMediaCrop" class="v-input"><option value="original">Original</option><option value="square">Square 1:1</option><option value="portrait">Portrait 4:5</option><option value="story">Story 9:16</option></select></label>
              <label>Video start (seconds) <input id="vTrimStart" class="v-input" type="number" min="0" step="0.1" value="0"></label>
              <label>Video end (seconds) <input id="vTrimEnd" class="v-input" type="number" min="0" step="0.1" placeholder="End time"></label>
            </div>
            <p class="v-muted">Editing controls are a preparation interface. Actual export, licensed music and video trimming require a media-processing workflow.</p>
          </div>
          <button class="v-gradient" id="vPublish">
            Publish post
          </button>

          <p class="v-muted">
  Share your moments with the Vingup Chat community.
</p>

        </div>
        </div>

      </section>

      <section id="tab-notifications" class="v-section">

        <h2 class="v-title">Notifications 🔔</h2>

        <div class="v-card">
          <h3>Welcome to Vingup Chat!</h3>
          <p class="v-muted">Your account is ready.</p>
        </div>

      </section>

      <section id="tab-messages" class="v-section">

        <div class="v-messages-heading v-messages-topbar">
          <h2 class="v-title">Messages</h2>
          <div class="v-messages-top-actions">
            <button class="v-icon" type="button" aria-label="Search messages" data-message-action="search">⌕</button>
            <button class="v-icon" type="button" aria-label="Compose new message" data-message-action="compose">↗</button>
          </div>
        </div>

        <div class="v-message-tabs" role="tablist" aria-label="Message types">
          <button type="button" class="active" data-message-view="chats">Chats</button>
          <button type="button" data-message-view="groups">Groups</button>
          <button type="button" data-message-view="channels">Channels</button>
        </div>

        <div class="v-message-search v-message-search-collapsed" id="vMessageSearchWrap">
          <span>⌕</span>
          <input id="vMessageSearch" type="search" placeholder="Search chats, groups and channels" autocomplete="off">
          <button type="button" data-message-action="search-close" aria-label="Close search">×</button>
        </div>

        <div class="v-message-empty" id="vMessageContent" data-message-content="chats" aria-live="polite">
          <div class="v-message-empty-icon">▣</div>
          <h3>Your chats</h3>
          <p class="v-muted">Your conversations will appear here when messaging is connected.</p>
          <button type="button" class="v-message-cta" data-message-action="people">Find people</button>
        </div>

      </section>

      <section id="tab-profile" class="v-section">

        <div class="v-profile-heading v-profile-topbar">
          <button class="v-profile-back" type="button" data-tab="home" aria-label="Back">‹</button>
          <div class="v-profile-top-actions">
            <button class="v-profile-icon" type="button" aria-label="Share profile" data-profile-action="share">⇧</button>
            <button class="v-profile-icon" type="button" aria-label="More profile options" data-profile-action="more">⋮</button>
          </div>
        </div>
        <div id="vProfileOverview" class="v-profile-overview v-profile-edge">
          <div class="v-profile-cover" id="vProfileCover" aria-label="Profile cover photo"><span>Vingup Chat</span></div>
          <div class="v-profile-center">
            <div class="v-avatar v-profile-avatar">${escapeHTML(username.charAt(0).toUpperCase())}</div>
            <h2 class="v-profile-handle">@${escapeHTML(username)}</h2>
            <p class="v-profile-display-name">${escapeHTML(username)}</p>
            <p class="v-profile-bio">Dream Big · Create More · Vingup Chat 💜<br>India 🇮🇳</p>
          </div>
          <div class="v-profile-stats">
            <button type="button" data-profile-stat="posts"><strong id="vProfilePostCount">0</strong><span>Posts</span></button>
            <button type="button" data-profile-stat="followers"><strong id="vProfileFollowerCount">0</strong><span>Followers</span></button>
            <button type="button" data-profile-stat="following"><strong id="vProfileFollowingCount">0</strong><span>Following</span></button>
          </div>
          <div class="v-profile-quick-actions">
            <button type="button" class="v-outline" data-profile-action="invite">Invite friends</button>
            <button type="button" class="v-outline" data-tab="settings">Settings &amp; privacy</button>
          </div>
          <div class="v-profile-tools v-profile-primary-actions">
            <button type="button" class="v-gradient" data-settings-action="edit-profile">Edit profile</button>
            <button type="button" class="v-outline" data-profile-action="share">Share profile</button>
          </div>
          <div class="v-profile-highlights" aria-label="Story highlights">
            <button type="button" data-open-camera data-camera-default="story"><span>＋</span><small>New</small></button>
            <button type="button" data-profile-highlight="travel"><span>✈</span><small>Travel</small></button>
            <button type="button" data-profile-highlight="family"><span>♡</span><small>Family</small></button>
            <button type="button" data-profile-highlight="vibes"><span>✦</span><small>Vibes</small></button>
            <button type="button" data-profile-highlight="nature"><span>◉</span><small>Nature</small></button>
            <button type="button" data-profile-highlight="more"><span>•••</span><small>More</small></button>
          </div>
          <div class="v-profile-tabs" role="tablist" aria-label="Profile content">
            <button type="button" class="active" data-profile-view="posts" aria-label="Posts">▦</button>
            <button type="button" data-profile-view="reels" aria-label="Videos and Reels">▣</button>
            <button type="button" data-profile-view="saved" aria-label="Saved posts">♧</button>
          </div>
          <div id="vProfileGrid" class="v-profile-grid"><p class="v-muted">Your posts will appear here.</p></div>
        </div>
        <div class="v-profile-account-actions">
          <button class="v-outline" type="button" data-settings-action="edit-profile">Edit profile</button>
          <button class="v-outline" type="button" data-profile-action="invite">Invite friends</button>
          <button class="v-outline" type="button" data-tab="settings">Settings &amp; privacy</button>
          <button class="v-outline" type="button" id="vLogout">Sign out</button>
          <button class="v-danger" type="button" data-settings-action="delete-account">Delete account</button>
        </div>

      </section>

    </main>

      <section id="tab-settings" class="v-section v-settings-page">
        <div class="v-settings-heading"><button class="v-back" type="button" data-tab="profile">‹ Profile</button><div><h2 class="v-title">Vingup Chat Settings &amp; Activity</h2><p class="v-muted">Your account, privacy and app controls</p></div></div>
        <div class="v-settings-card"><h3>?</h3>
          <button type="button" data-settings-action="help">Help <span>Support, FAQs and report a problem　›</span></button>
          <button type="button" data-settings-action="ai-help">✦ Vingup Chat AI Support Assistant <span>Get help with your account and app　›</span></button>
          <button type="button" data-settings-action="privacy-centre">Privacy Centre <span>Manage your privacy and visibility　›</span></button>
          <button type="button" data-settings-action="account-status">Account Status <span>Review account health and restrictions　›</span></button>
          <button type="button" data-settings-action="about">About Vingup Chat <span>App information and version　›</span></button>
        </div>
        <div class="v-settings-card"><h3>ALSO FROM VINGUP CHAT</h3>
          <button type="button" data-settings-action="ai-help">Vingup Chat AI <span>Get answers, ideas and creative assistance　›</span></button>
          <button type="button" data-settings-action="pulse">Vingup Chat Pulse <span>Share ideas and join community conversations　›</span></button>
          <button type="button" data-settings-action="create">Vingup Chat Create <span>Create and edit photos and videos　›</span></button>
          <button type="button" data-settings-action="more-services">More from Vingup Chat <span>Explore creator tools and Vingup Chat services　›</span></button>
          <button type="button" data-settings-action="creator-earnings">Creator Earnings <span>View earnings and withdrawal availability　›</span></button>
        </div>
        <div class="v-settings-card"><h3>ACCOUNT <small>Account management</small></h3>
          <p class="v-muted">Review account access, recovery and lifecycle options.</p>
          <button type="button" data-settings-action="email">Account information <span>Email, profile details and sign-in　›</span></button>
          <button type="button" data-settings-action="add-profile">Add profile <span>Set up another profile　›</span></button>
          <button type="button" data-settings-action="account-switch">Sign in to another Vingup Chat account <span>Switch account　›</span></button>
          <button type="button" data-settings-action="password">Password &amp; security <span>Login activity and security guidance　›</span></button>
        </div>
        <div class="v-settings-card"><h3>YOUR ACTIVITY &amp; SECURITY</h3>
          <button type="button" data-settings-action="login-activity">Login activity <span>Review this device and app session details　›</span></button>
          <button type="button" data-settings-action="security-checkup">Security checkup <span>Review important account security settings　›</span></button>
          <button type="button" data-settings-action="your-information">Your information <span>Learn about account data and export options　›</span></button>
        </div>
        <div class="v-settings-card"><h3>WHO CAN INTERACT WITH YOU</h3>
          <label class="v-setting-toggle"><span>Private account<small>Limit visibility to approved followers</small></span><input type="checkbox" id="vPrivateAccount"></label>
          <label class="v-setting-toggle"><span>Activity status<small>Show when you are active</small></span><input type="checkbox" id="vActivityStatus" checked></label>
          <label class="v-setting-toggle"><span>Message requests<small>Allow message requests from other members</small></span><input type="checkbox" id="vMessageRequests" checked></label>
          <label class="v-setting-toggle"><span>Comment filtering<small>Filter potentially unwanted comments</small></span><input type="checkbox" id="vCommentFilter" checked></label>
          <button type="button" data-settings-action="blocked">Blocked and restricted accounts　›</button>
          <button type="button" data-settings-action="story-audience">Story audience <span>Choose who can view your stories　›</span></button>
          <button type="button" data-settings-action="discoverability">Profile discoverability <span>Allow your profile to appear in discovery　›</span></button>
          <label class="v-setting-toggle"><span>Read receipts<small>Show when you have read a message</small></span><input type="checkbox" id="vReadReceipts" checked></label>
          <label class="v-setting-toggle"><span>Allow mentions<small>Let other members mention your profile</small></span><input type="checkbox" id="vAllowTags" checked></label>
          <p class="v-muted">Privacy preferences save on this device. Server-side enforcement across accounts and devices requires connected backend policies.</p>
        </div>
        <div class="v-settings-card"><h3>APP PREFERENCES</h3>
          <button type="button" data-settings-action="content-preferences">Content preferences <span>Tune recommendations and topics　›</span></button>
          <button type="button" data-settings-action="language">Language and translations <span>English　›</span></button>
          <label class="v-setting-toggle"><span>Data saver<small>Reduce media data use where supported</small></span><input type="checkbox" id="vDataSaver"></label>
          <button type="button" data-settings-action="notifications">Notifications <span>Enable notification delivery preferences　›</span></button>
          <button type="button" data-settings-action="notification-preferences">Notification preferences <span>Choose the updates you want to receive　›</span></button>
          <button type="button" data-settings-action="device-permissions">Device permissions <span>Camera, microphone, photos and files　›</span></button>
          <button type="button" data-settings-action="storage">Storage and downloads <span>Media quality and local storage guidance　›</span></button>
        </div>

        <div class="v-settings-card v-theme-gallery" id="vThemeGallery">
          <h3>THEME GALLERY</h3>
          <p class="v-muted">Choose your personal Vingup Chat look. Your selection is saved separately for this account on this device.</p>
          <div class="v-theme-grid">
            <button type="button" class="v-theme-choice" data-v-theme="purple"><span class="v-theme-swatch" style="--swatch:#9b63ff;--swatch2:#160b2c"></span><strong>Royal Purple</strong><small>Classic Vingup</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="blue"><span class="v-theme-swatch" style="--swatch:#27b9ff;--swatch2:#071c35"></span><strong>Midnight Blue</strong><small>Cool and modern</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="emerald"><span class="v-theme-swatch" style="--swatch:#28d69a;--swatch2:#06251d"></span><strong>Emerald</strong><small>Fresh green glow</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="gold"><span class="v-theme-swatch" style="--swatch:#e8bd62;--swatch2:#2a1c08"></span><strong>Royal Gold</strong><small>Luxury finish</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="pearl"><span class="v-theme-swatch" style="--swatch:#8c7bca;--swatch2:#f4f2fa"></span><strong>Pearl White</strong><small>Bright and clean</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="sunset"><span class="v-theme-swatch" style="--swatch:#ff795e;--swatch2:#351126"></span><strong>Sunset</strong><small>Warm orange and pink</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="pink"><span class="v-theme-swatch" style="--swatch:#ff55b8;--swatch2:#2b0b27"></span><strong>Neon Pink</strong><small>Bold neon style</small></button>
            <button type="button" class="v-theme-choice" data-v-theme="ocean"><span class="v-theme-swatch" style="--swatch:#36d4cf;--swatch2:#06282d"></span><strong>Ocean</strong><small>Deep teal glow</small></button>
          </div>
          <p class="v-theme-current" id="vThemeCurrent" aria-live="polite">Current theme: Royal Purple</p>
        </div>
        <div class="v-settings-card"><h3>MORE INFO AND SUPPORT</h3>
          <button type="button" data-settings-action="community-guidelines">Community guidelines　›</button>
          <button type="button" data-settings-action="privacy-terms">Privacy policy and terms <span>Read how Vingup Chat is intended to work　›</span></button>
          <button type="button" data-settings-action="logout">Log out <span>Sign out of this device　›</span></button>
          <p class="v-muted">Proudly developed in India. Vingup Chat uses its own names, icons and interface. Some controls are stored locally in this build; cloud enforcement and account switching require connected backend services.</p>
        </div>
        <div class="v-settings-card v-owner-card" id="vOwnerSettings" hidden>
          <h3>♛ Vingup Chat Owner Control Centre</h3>
          <p class="v-muted">Owner-only console. Each of the 40 controls has a protected configuration record and audit trail. Account enforcement, content actions, notifications, payments and analytics remain unavailable until their dedicated services are connected and tested.</p>
          <div class="v-owner-summary"><strong>40 controls</strong><span id="vOwnerBackendStatus" class="v-muted">Checking secure owner services…</span></div>
          <h3>User Management (9)</h3>
          <div class="v-owner-control-grid">
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_search"><span>Search and inspect users</span><small id="owner40-status-user_search">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_account_details"><span>View account and profile details</span><small id="owner40-status-user_account_details">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_suspend"><span>Suspend a user account</span><small id="owner40-status-user_suspend">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_ban"><span>Ban a user account</span><small id="owner40-status-user_ban">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_restore"><span>Restore or reactivate an account</span><small id="owner40-status-user_restore">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_verification"><span>Review user and creator verification</span><small id="owner40-status-user_verification">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_roles"><span>Manage user roles and permissions</span><small id="owner40-status-user_roles">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_badges"><span>Manage official and creator badges</span><small id="owner40-status-user_badges">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-user_appeals"><span>Review user account appeals</span><small id="owner40-status-user_appeals">Configuration not loaded</small></button>
          </div>
          <h3>Content Moderation (8)</h3>
          <div class="v-owner-control-grid">
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_reports"><span>Reports and moderation queue</span><small id="owner40-status-mod_reports">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_posts_review"><span>Review reported posts</span><small id="owner40-status-mod_posts_review">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_posts_action"><span>Remove or restore posts</span><small id="owner40-status-mod_posts_action">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_reels_review"><span>Review reported reels and videos</span><small id="owner40-status-mod_reels_review">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_reels_action"><span>Remove or restore reels and videos</span><small id="owner40-status-mod_reels_action">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_comments"><span>Moderate comments</span><small id="owner40-status-mod_comments">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_appeals"><span>Review content moderation appeals</span><small id="owner40-status-mod_appeals">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-mod_safety_filters"><span>Safety filters and blocked terms</span><small id="owner40-status-mod_safety_filters">Configuration not loaded</small></button>
          </div>
          <h3>App Controls & Settings (7)</h3>
          <div class="v-owner-control-grid">
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_features"><span>Feature switches and rollout</span><small id="owner40-status-app_features">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_maintenance"><span>Maintenance mode and service status</span><small id="owner40-status-app_maintenance">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_registration"><span>Registration and access controls</span><small id="owner40-status-app_registration">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_themes"><span>Official theme presets</span><small id="owner40-status-app_themes">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_branding"><span>Branding and app icon</span><small id="owner40-status-app_branding">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_upload_limits"><span>Media upload limits</span><small id="owner40-status-app_upload_limits">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-app_privacy_defaults"><span>Default privacy and safety settings</span><small id="owner40-status-app_privacy_defaults">Configuration not loaded</small></button>
          </div>
          <h3>Notifications & Announcements (4)</h3>
          <div class="v-owner-control-grid">
            <button type="button" class="v-owner-control" data-settings-action="owner40-notify_announcement"><span>Global in-app announcements</span><small id="owner40-status-notify_announcement">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-notify_push"><span>Push notification settings</span><small id="owner40-status-notify_push">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-notify_targeting"><span>Targeted audience notices</span><small id="owner40-status-notify_targeting">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-notify_templates"><span>Notification templates and scheduling</span><small id="owner40-status-notify_templates">Configuration not loaded</small></button>
          </div>
          <h3>Monetization & Payouts (6)</h3>
          <div class="v-owner-control-grid">
            <button type="button" class="v-owner-control" data-settings-action="owner40-money_admob"><span>AdMob and advertising configuration</span><small id="owner40-status-money_admob">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-money_campaigns"><span>Sponsored campaigns and promotions</span><small id="owner40-status-money_campaigns">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-money_gifts"><span>Virtual gifts catalogue and rewards</span><small id="owner40-status-money_gifts">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-money_earnings"><span>Creator earnings configuration</span><small id="owner40-status-money_earnings">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-money_payouts"><span>Payout review, holds and approvals</span><small id="owner40-status-money_payouts">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-money_fees"><span>Fees, commissions and transaction limits</span><small id="owner40-status-money_fees">Configuration not loaded</small></button>
          </div>
          <h3>Analytics & Health (6)</h3>
          <div class="v-owner-control-grid">
            <button type="button" class="v-owner-control" data-settings-action="owner40-analytics_dashboard"><span>Platform overview dashboard</span><small id="owner40-status-analytics_dashboard">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-analytics_users"><span>User growth and retention</span><small id="owner40-status-analytics_users">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-analytics_content"><span>Content and engagement analytics</span><small id="owner40-status-analytics_content">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-analytics_revenue"><span>Revenue analytics</span><small id="owner40-status-analytics_revenue">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-health_system"><span>System health and performance</span><small id="owner40-status-health_system">Configuration not loaded</small></button>
            <button type="button" class="v-owner-control" data-settings-action="owner40-legal_policy_edit"><span>Legal policy editing</span><small id="owner40-status-legal_policy_edit">Configuration not loaded</small></button>
          </div>
          <div class="v-owner-audit-tools"><button type="button" data-settings-action="owner40-audit">View owner audit log</button><button type="button" data-settings-action="owner40-refresh">Refresh control status</button></div>
          <p class="v-muted">Security: the browser never receives direct table write access. Saving configuration uses owner-checked database functions. This does not itself ban users, delete content, send notifications, approve payouts or edit published legal pages.</p>
        </div>
      </section>

      <section id="tab-profile-editor" class="v-section">
        <div class="v-settings-heading"><button class="v-back" type="button" data-tab="profile">‹ Profile</button><h2 class="v-title">Edit Profile</h2></div>
        <div class="v-settings-card">
          <label>Profile photo or video<input class="v-input" type="file" id="vEditAvatar" accept="image/*,video/*"></label>
          <div id="vEditAvatarPreview" class="v-edit-preview"></div>
          <label>Cover photo<input class="v-input" type="file" id="vEditCover" accept="image/*"></label>
          <div id="vEditCoverPreview" class="v-edit-cover-preview"></div>
          <label>Display name<input class="v-input" id="vEditDisplayName" maxlength="60" placeholder="Your name"></label>
          <label>Username<input class="v-input" id="vEditUsername" maxlength="30" placeholder="username"></label>
          <label>Description / Bio<textarea class="v-input" id="vEditBio" maxlength="300" rows="3" placeholder="Tell people about yourself"></textarea></label>
          <button type="button" class="v-gradient" data-settings-action="save-profile">Save profile details</button>
          <p class="v-muted">Photo and background uploads need a configured private/public storage bucket before they can be saved online.</p>
        </div>
      </section>

      <section id="tab-helpdesk" class="v-section">
        <div class="v-settings-heading"><button class="v-back" type="button" data-tab="settings">‹ Settings</button><h2 class="v-title">Vingup Help Desk</h2></div>
        <div class="v-settings-card"><h3 id="vHelpTitle">How can we help?</h3><p id="vHelpIntro" class="v-muted">Choose AI guidance or contact the human support team.</p><div class="v-help-modes"><button type="button" data-help-mode="ai">AI Help Desk</button><button type="button" data-help-mode="manual">Manual Help Desk</button></div><div id="vHelpConversation" class="v-help-conversation">Welcome to Vingup Support. Describe your issue below.</div><form id="vHelpForm"><textarea id="vHelpInput" class="v-input" rows="3" maxlength="1500" placeholder="Describe your issue..." required></textarea><button class="v-gradient" type="submit">Send request</button></form><p class="v-muted">AI replies require a configured secure AI service. Manual tickets require a support inbox or ticket backend. This screen does not send messages yet.</p></div>
      </section>

    <!-- VINGUP REEL COMMENTS PANEL -->
    <div id="vReelCommentsPanel" class="v-comments-panel" aria-hidden="true">

      <div class="v-comments-backdrop" data-comments-close></div>

      <div class="v-comments-sheet">

        <div class="v-comments-handle"></div>

        <div class="v-comments-header">
          <h3>Comments <span id="vCommentsCount">0</span></h3>
          <button type="button" data-comments-close>✕</button>
        </div>

        <div class="v-comments-tools">
          <button type="button" class="active" data-comment-sort="top">Top</button>
          <button type="button" data-comment-sort="latest">Latest</button>
        </div>

        <div id="vCommentsList" class="v-comments-list">
          <p class="v-muted">Loading comments...</p>
        </div>

        <form id="vCommentsForm" class="v-comments-form">
          <input id="vCommentsInput" class="v-input"
            type="text" maxlength="2000"
            placeholder="Add a comment..." required>
          <button type="submit" class="v-gradient">Send</button>
        </form>

      </div>
    </div>

    <nav class="v-nav" aria-label="Main navigation">

      <button class="active" type="button" data-tab="home" aria-label="Home"><span>⌂</span>Home</button>
      <button type="button" data-tab="explore" aria-label="Explore"><span>⌕</span>Explore</button>
      <button class="v-nav-create" type="button" data-tab="create" aria-label="Create a post, story, instant, reel or live"><span>V</span></button>
      <button type="button" data-tab="messages" aria-label="Messages"><span>▣</span>Messages</button>
      <button type="button" data-tab="profile" aria-label="Profile"><span>♙</span>Profile</button>

    </nav>

  `;

  renderFeed();
  renderExplore();

  setupDashboardEvents();
  setupVingupGestures();
  loadPermanentPosts();
  loadProfileOverview();
  verifyVingupOwnerAccess();

}

// Settings screens: owner access fails closed unless the protected RPC confirms it.
async function verifyVingupOwnerAccess() {
  const panel = $('#vOwnerSettings');
  if (!panel) return false;
  // Fail closed: hide the complete owner area before every verification.
  panel.hidden = true;
  panel.setAttribute('aria-hidden', 'true');
  if (!currentUser || !db) return false;
  try {
    const { data, error } = await db.rpc('vingupchat_is_owner');
    const isOwner = !error && data === true;
    panel.hidden = !isOwner;
    panel.setAttribute('aria-hidden', String(!isOwner));
    if (isOwner) {
      // Load status after the initial verification; avoid a verification recursion.
      const status = $('#vOwnerBackendStatus');
      if (status) status.textContent = 'Owner verified · use Refresh control status to load saved records';
    }
    return isOwner;
  } catch (_) {
    panel.hidden = true;
    panel.setAttribute('aria-hidden', 'true');
    return false;
  }
}

const VINGUP_OWNER_CONTROL_GROUPS = [["User Management", [["user_search", "Search and inspect users"], ["user_account_details", "View account and profile details"], ["user_suspend", "Suspend a user account"], ["user_ban", "Ban a user account"], ["user_restore", "Restore or reactivate an account"], ["user_verification", "Review user and creator verification"], ["user_roles", "Manage user roles and permissions"], ["user_badges", "Manage official and creator badges"], ["user_appeals", "Review user account appeals"]]], ["Content Moderation", [["mod_reports", "Reports and moderation queue"], ["mod_posts_review", "Review reported posts"], ["mod_posts_action", "Remove or restore posts"], ["mod_reels_review", "Review reported reels and videos"], ["mod_reels_action", "Remove or restore reels and videos"], ["mod_comments", "Moderate comments"], ["mod_appeals", "Review content moderation appeals"], ["mod_safety_filters", "Safety filters and blocked terms"]]], ["App Controls & Settings", [["app_features", "Feature switches and rollout"], ["app_maintenance", "Maintenance mode and service status"], ["app_registration", "Registration and access controls"], ["app_themes", "Official theme presets"], ["app_branding", "Branding and app icon"], ["app_upload_limits", "Media upload limits"], ["app_privacy_defaults", "Default privacy and safety settings"]]], ["Notifications & Announcements", [["notify_announcement", "Global in-app announcements"], ["notify_push", "Push notification settings"], ["notify_targeting", "Targeted audience notices"], ["notify_templates", "Notification templates and scheduling"]]], ["Monetization & Payouts", [["money_admob", "AdMob and advertising configuration"], ["money_campaigns", "Sponsored campaigns and promotions"], ["money_gifts", "Virtual gifts catalogue and rewards"], ["money_earnings", "Creator earnings configuration"], ["money_payouts", "Payout review, holds and approvals"], ["money_fees", "Fees, commissions and transaction limits"]]], ["Analytics & Health", [["analytics_dashboard", "Platform overview dashboard"], ["analytics_users", "User growth and retention"], ["analytics_content", "Content and engagement analytics"], ["analytics_revenue", "Revenue analytics"], ["health_system", "System health and performance"], ["legal_policy_edit", "Legal policy editing"]]]];
const VINGUP_OWNER_CONTROL_MAP = Object.fromEntries(VINGUP_OWNER_CONTROL_GROUPS.flatMap(([group, items]) => items.map(([key, label]) => [key, {group, label}])));

async function refreshVingupOwnerControlStatus() {
  const status = $('#vOwnerBackendStatus');
  if (status) status.textContent = 'Loading saved settings…';
  if (!db || !(await verifyVingupOwnerAccess())) return;
  const { data, error } = await db.rpc('vingupchat_owner_controls_list');
  if (error) {
    if (status) status.textContent = 'Secure settings service not installed. Run the included SQL migration after verifying owner access.';
    return;
  }
  const saved = Array.isArray(data) ? data : [];
  const byKey = new Map(saved.map(row => [row.control_key, row]));
  Object.keys(VINGUP_OWNER_CONTROL_MAP).forEach(key => {
    const node = document.getElementById('owner40-status-' + key);
    const row = byKey.get(key);
    if (node) node.textContent = row ? 'Saved configuration · ' + new Date(row.updated_at).toLocaleString() : 'Not configured';
  });
  if (status) status.textContent = 'Secure configuration service connected · ' + saved.length + '/40 configured';
}

async function openVingupOwnerControlEditor(key) {
  if (!(await verifyVingupOwnerAccess())) { message('Owner access is not verified.'); return; }
  const item = VINGUP_OWNER_CONTROL_MAP[key];
  if (!item) return;
  const current = await db.rpc('vingupchat_owner_controls_list');
  if (current.error) { message('Owner settings backend is not installed. Apply the included SQL migration after verifying the owner function.'); return; }
  const saved = (Array.isArray(current.data) ? current.data : []).find(row => row.control_key === key);
  const eligibleFeatureDefaults = {
    home_feed: true, explore: true, posts: true, comments: true, likes: true, saves: true,
    follows: true, profiles: true, search: true, reels: true, stories: true, instants: true,
    camera: true, gallery_upload: true, photo_filters: true, crop_and_text: true,
    video_trim_ui: true, original_audio: true, messages: true, group_chats: true,
    notifications_in_app: true, channels: true, guest_public_video_view: false,
    external_share_links: false, chrome_web_view: false, app_deep_links: false
  };
  const defaultConfig = key === 'app_features'
    ? { enabled: true, features: eligibleFeatureDefaults, music: { creator_owned_uploads: true, royalty_free_library: false, royalty_free_library_owner_can_enable: true, provider: 'not_configured', provider_status: 'not_connected', owner_can_choose_provider: true, owner_can_enable_after_provider_connection: true, track_rights_verification_required: true, api_credentials_storage: 'server-side secret only; never store API keys in this JSON', commercial_catalogue: false, commercial_catalogue_requires_licence: true }, guest_sharing: { public_video_view: false, external_share_links: false, chrome_web_view: false, app_deep_links: false, enable_only_after_public_share_route_and_visibility_checks_are_tested: true }, notes: 'Owner can choose and configure a royalty-free music provider later, then enable the library after connection and track-rights checks. This is a saved owner setting only; it does not connect a provider or activate music playback/export. Guest sharing remains off until a secure public share route and visibility enforcement are implemented and tested. Commercial copyrighted music remains disabled until licensing approval.' }
    : { enabled: false, notes: 'Configuration only; operational service must be integrated and tested separately.' };
  const example = saved?.config ? JSON.stringify(saved.config, null, 2) : JSON.stringify(defaultConfig, null, 2);
  const help = key === 'app_features'
    ? 'Owner feature availability settings. Choose a royalty-free provider later; enable the library only after server connection and track-rights verification. Guest public viewing and external sharing default OFF until secure share routing and visibility checks are implemented and tested. Keep API credentials in server-side secrets, never in this JSON. Saving this configuration does not install or activate services or bypass permissions/licensing.'
    : 'Enter configuration JSON. This saves a protected settings record only; it does not execute user, content, payment or notification actions.';
  const raw = prompt(item.label + '\n\n' + help, example);
  if (raw === null) return;
  let config;
  try { config = JSON.parse(raw); } catch (_) { message('Invalid JSON. No changes were saved.'); return; }
  if (!config || Array.isArray(config) || typeof config !== 'object') { message('Configuration must be a JSON object.'); return; }
  const { error } = await db.rpc('vingupchat_owner_control_save', { p_control_key: key, p_config: config });
  if (error) { message('Could not save owner configuration: ' + (error.message || 'secure service error')); return; }
  message(item.label + ' configuration saved and audit logged. Live functionality still depends on the connected service and its tests.');
  await refreshVingupOwnerControlStatus();
}

async function loadVingupOwnerAuditLog() {
  if (!(await verifyVingupOwnerAccess())) { message('Owner access is not verified.'); return; }
  const { data, error } = await db.rpc('vingupchat_owner_audit_list');
  if (error) { message('Owner audit service is not installed. Apply the included SQL migration after verifying owner access.'); return; }
  const rows = Array.isArray(data) ? data : [];
  const lines = rows.slice(0, 15).map(row => `${row.created_at} · ${row.control_key} · ${row.action}`).join('\\n');
  alert('Recent owner configuration audit entries\\n\\n' + (lines || 'No owner configuration changes recorded.'));
}

function openHelpDesk(mode='ai') {
  switchTab('helpdesk');
  const title = $('#vHelpTitle');
  const intro = $('#vHelpIntro');
  if (title) title.textContent = mode === 'manual' ? 'Contact human support' : 'AI Help Desk';
  if (intro) intro.textContent = mode === 'manual' ? 'Describe your issue for the support team.' : 'Ask a question about using Vingup Chat.';
}

// PUBLIC PROFILE VIEW + SHARED FOLLOW/SUBSCRIBE STATE
async function openVingupPublicProfile(userId, channelHint=false) {
  if (!userId || !db) return;
  if (userId === currentUser?.id) { switchTab('profile'); return; }
  let modal = $('#vPublicProfileModal');
  if (!modal) {
    modal = document.createElement('div'); modal.id='vPublicProfileModal'; modal.className='v-public-profile-modal'; modal.innerHTML='<div class="v-public-profile-card" role="dialog" aria-modal="true" aria-label="User profile"><button type="button" class="v-public-profile-close" data-close-public-profile aria-label="Close">×</button><div id="vPublicProfileContent">Loading profile…</div></div>';
    $('#vingupApp')?.appendChild(modal);
  }
  modal.hidden=false; modal.dataset.userId=userId; $('#vPublicProfileContent').textContent='Loading profile…';
  try {
    const [pr, postsCount, reelsCount, followers, following, relation] = await Promise.all([
      db.from('profiles').select('id,username,display_name,bio,avatar_path,is_private').eq('id',userId).maybeSingle(),
      db.from('posts').select('id',{count:'exact',head:true}).eq('author_id',userId).eq('visibility','public'),
      db.from('reels').select('id',{count:'exact',head:true}).eq('user_id',userId).eq('visibility','public'),
      db.from('follows').select('follower_id',{count:'exact',head:true}).eq('followed_id',userId),
      db.from('follows').select('followed_id',{count:'exact',head:true}).eq('follower_id',userId),
      db.from('follows').select('followed_id').eq('follower_id',currentUser.id).eq('followed_id',userId).maybeSingle()
    ]);
    if(pr.error) throw pr.error;
    const profile=pr.data||{}; const name=profile.display_name||profile.username||'Vingup User';
    const isChannel=channelHint || /(^|[\s_])(channel|music|news|official)([\s_]|$)/i.test(`${name} ${profile.username||''}`);
    const avatar=profile.avatar_path ? (/^https?:\/\//i.test(profile.avatar_path)?profile.avatar_path:db.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl) : '';
    const followingMe=!!relation.data;
    $('#vPublicProfileContent').innerHTML=`<div class="v-public-profile-top">${avatar?`<img src="${escapeHTML(avatar)}" alt="">`:`<span>${escapeHTML(name.slice(0,1).toUpperCase())}</span>`}<div><h2>${escapeHTML(name)}</h2><p>@${escapeHTML(profile.username||'user')}</p></div></div><p class="v-public-profile-bio">${escapeHTML(profile.bio||'')}</p><div class="v-public-profile-stats"><span><b>${postsCount.count||0}</b> Posts</span><span><b>${reelsCount.count||0}</b> Reels</span><span><b>${followers.count||0}</b> Followers</span><span><b>${following.count||0}</b> Following</span></div><button type="button" class="v-gradient v-public-profile-follow" data-profile-follow="${escapeHTML(userId)}" data-profile-channel="${isChannel?'1':'0'}">${isChannel?(followingMe?'Unsubscribe':'Subscribe'):(followingMe?'Unfollow':'Follow')}</button><p class="v-muted v-public-profile-note">${isChannel?'Channel subscription':'Creator follow'} is managed through your Vingup follow relationship.</p>`;
  } catch(err) { console.error('Public profile load failed',err); $('#vPublicProfileContent').textContent='Could not load this profile. Please try again.'; }
}
function syncVingupFollowUI(userId, followed, isChannel=false) {
  posts.forEach(p=>{if(p.author_id===userId)p.is_followed=followed;});
  reels.forEach(r=>{if(r.user_id===userId)r.is_followed=followed;});
  document.querySelectorAll(`[data-feed-follow]`).forEach(btn=>{const p=posts[Number(btn.dataset.feedFollow)];if(p?.author_id===userId){btn.textContent=isChannel?(followed?'Unsubscribe':'Subscribe'):(followed?'Unfollow':'Follow');btn.classList.toggle('is-following',followed);}});
  document.querySelectorAll('[data-reel-follow]').forEach(btn=>{const r=reels[Number(btn.dataset.reelFollow)];if(r?.user_id===userId){btn.textContent=isChannel?(followed?'Unsubscribe':'Subscribe'):(followed?'Unfollow':'Follow');btn.classList.toggle('is-following',followed);}});
}

// ==========================================
// PROFILE OVERVIEW — EXISTING PROFILE/FOLLOW DATA
// ==========================================
async function loadProfileOverview() {
  if (!currentUser) return;
  try {
    const [profileResult, postCountResult, followerResult, followingResult] = await Promise.all([
      db.from('profiles').select('username, display_name, avatar_path, bio').eq('id', currentUser.id).maybeSingle(),
      db.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', currentUser.id),
      db.from('follows').select('follower_id', { count: 'exact', head: true }).eq('followed_id', currentUser.id),
      db.from('follows').select('followed_id', { count: 'exact', head: true }).eq('follower_id', currentUser.id)
    ]);
    if (profileResult.error) throw profileResult.error;
    const profile = profileResult.data || {};
    const displayName = profile.display_name || profile.username || currentUser.email?.split('@')[0] || 'Vingup User';
    const handle = profile.username || currentUser.email?.split('@')[0] || 'user';
    const center = $('#vProfileOverview .v-profile-center');
    if (center) {
      const avatar = profile.avatar_path
        ? db.storage.from('avatars').getPublicUrl(profile.avatar_path).data?.publicUrl
        : '';
      center.querySelector('.v-profile-handle').textContent = '@' + handle;
      center.querySelector('.v-profile-display-name').textContent = displayName;
      const bio = center.querySelector('.v-profile-bio');
      if (bio && profile.bio) bio.textContent = profile.bio;
      const avatarNode = center.querySelector('.v-profile-avatar');
      if (avatarNode && avatar) {
        const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(profile.avatar_path || avatar);
        avatarNode.innerHTML = isVideo ? `<video src="${escapeHTML(avatar)}" autoplay muted loop playsinline></video>` : `<img src="${escapeHTML(avatar)}" alt="Profile photo">`;
      } else if (avatarNode) avatarNode.textContent = displayName.charAt(0).toUpperCase();
      const coverHost = $('#vProfileCover');
      const coverUrl = localStorage.getItem('vingupchat_profile_cover_' + currentUser.id) || '';
      if (coverHost && coverUrl) coverHost.style.backgroundImage = `linear-gradient(90deg,rgba(10,6,24,.25),rgba(10,6,24,.45)),url("${coverUrl.replace(/["\\]/g,'')}")`;
    }
    const editName = $('#vEditDisplayName');
    const editUsername = $('#vEditUsername');
    if (editName && !editName.value) editName.value = profile.display_name || '';
    if (editUsername && !editUsername.value) editUsername.value = profile.username || '';
    const editBio = $('#vEditBio'); if (editBio && !editBio.value) editBio.value = profile.bio || '';
    const counts = [postCountResult, followerResult, followingResult];
    const statValues = counts.map(result => result.error ? '—' : String(result.count ?? 0));
    const statNodes = $('#vProfileOverview')?.querySelectorAll('.v-profile-stats strong');
    statNodes?.forEach((node, index) => { node.textContent = statValues[index] ?? '—'; });
  } catch (error) {
    console.warn('Profile overview could not be refreshed:', error);
  }
}

// ==========================================
// FEED
// ==========================================
// ==========================================
// VINGUP CHAT — LOAD PERMANENT POSTS
// ==========================================

async function loadPermanentPosts() {
  try {
    const { data: postData, error: postError } = await db
      .from('posts')
      .select('id, author_id, body, media_path, media_type, visibility, created_at')
      .order('created_at', { ascending: false })
      .limit(6);

    if (postError) throw postError;

    const postIds = (postData || []).map(post => post.id);

    let likesData = [];
    let commentsData = [];
    let sharesData = [];

    if (postIds.length > 0) {
      const results = await Promise.all([
        db.from('post_likes')
          .select('post_id, user_id')
          .in('post_id', postIds),

        db.from('comments')
          .select('id, post_id, author_id, body, created_at')
          .in('post_id', postIds)
          .order('created_at', { ascending: true }),

        db.from('post_shares')
          .select('post_id, user_id')
          .in('post_id', postIds)
      ]);

      if (results[0].error) throw results[0].error;
      if (results[1].error) throw results[1].error;
      if (results[2].error) throw results[2].error;

      likesData = results[0].data || [];
      commentsData = results[1].data || [];
      sharesData = results[2].data || [];
    }

    const authorIds = [...new Set([
      ...(postData || []).map(post => post.author_id),
      ...commentsData.map(comment => comment.author_id)
    ])];

    let profileMap = {};

    if (authorIds.length > 0) {
      const { data: profiles, error: profileError } = await db
        .from('profiles')
        .select('id, username, display_name, avatar_path')
        .in('id', authorIds);

      if (profileError) throw profileError;

      (profiles || []).forEach(profile => {
        profileMap[profile.id] = profile;
      });
    }

    const feedAuthorIds = [...new Set((postData || []).map(post => post.author_id).filter(Boolean))];
    let followedAuthorIds = new Set();
    if (currentUser?.id && feedAuthorIds.length) {
      const { data: followRows, error: followLoadError } = await db.from('follows')
        .select('followed_id').eq('follower_id', currentUser.id).in('followed_id', feedAuthorIds);
      if (followLoadError) throw followLoadError;
      followedAuthorIds = new Set((followRows || []).map(row => row.followed_id));
    }

    posts = (postData || []).map(post => {
      const profile = profileMap[post.author_id] || {};
      let avatarUrl = null;
      if (profile.avatar_path) {
        avatarUrl = /^https?:\/\//i.test(profile.avatar_path)
          ? profile.avatar_path
          : db.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl;
      }
      const identity = `${profile.display_name || ''} ${profile.username || ''}`;
      const isChannel = /(^|[\s_])(channel|music|news|official)([\s_]|$)/i.test(identity);

      const postLikes = likesData.filter(
        item => item.post_id === post.id
      );

      const postComments = commentsData
        .filter(item => item.post_id === post.id)
        .map(comment => {
          const commentProfile = profileMap[comment.author_id] || {};

          return {
            ...comment,
            name: commentProfile.display_name ||
                  commentProfile.username ||
                  'Vingup User'
          };
        });

      const postShares = sharesData.filter(
        item => item.post_id === post.id
      );

      let mediaUrl = null;

      if (post.media_path) {
        mediaUrl = db.storage
          .from('post-media')
          .getPublicUrl(post.media_path).data.publicUrl;
      }

      return {
        id: post.id,
        author_id: post.author_id,
        name: profile.display_name ||
              profile.username ||
              'Vingup User',
        username: '@' + (profile.username || 'user'),
        avatar_url: avatarUrl,
        is_channel: isChannel,
        is_followed: followedAuthorIds.has(post.author_id),
        text: post.body || '',
        time: new Date(post.created_at).toLocaleString(),
        likes: postLikes.length,
        likedByMe: postLikes.some(
          item => item.user_id === currentUser?.id
        ),
        comments: postComments,
        shares: postShares.length,
        media_path: post.media_path,
        media_type: post.media_type,
        media_url: mediaUrl,
        visibility: post.visibility
      };
    });

    renderFeed();
    renderExplore($('#vSearch')?.value || '');
    const profilePostCount = $('#vProfilePostCount');
    if (profilePostCount) profilePostCount.textContent = String(posts.filter(post => post.author_id === currentUser?.id).length);
    renderProfileGrid('posts');

  } catch (error) {
    console.error('Post loading error:', error);
    message('Unable to load posts: ' + (error?.message || 'Please try again.'));
  }
        }
function getVingupSavedPostIds() {
  try { return new Set(JSON.parse(localStorage.getItem('vingupchat_saved_posts') || '[]')); }
  catch (_) { return new Set(); }
}
function setVingupPostSaved(postId, saved) {
  const ids = getVingupSavedPostIds();
  if (saved) ids.add(String(postId)); else ids.delete(String(postId));
  localStorage.setItem('vingupchat_saved_posts', JSON.stringify([...ids]));
  return ids;
}

function renderFeed() {
  const feed = $('#vFeed');
  if (!feed) return;

  if (!posts || posts.length === 0) {
    feed.innerHTML = `
      <div class="v-post">
        <h3>Welcome to Vingup Chat! ✨</h3>
        <p class="v-muted">
          No posts yet. Be the first to share something!
        </p>
      </div>
    `;
    return;
  }

  feed.innerHTML = `
    <style>
      .v-media-stage {
        position: relative;
        width: 100%;
        height: min(76vh, 760px);
        min-height: 320px;
        margin-top: 12px;
        background: #000;
        border-radius: 16px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        touch-action: manipulation;
      }

      .v-media-stage img,
      .v-media-stage video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        background: #000;
      }

      .v-double-heart {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) scale(0);
        font-size: 100px;
        opacity: 0;
        pointer-events: none;
        z-index: 5;
      }

      .v-double-heart.animate {
        animation: vHeartPop .8s ease-out;
      }

      @keyframes vHeartPop {
        0% { transform: translate(-50%, -50%) scale(.2); opacity: 0; }
        30% { transform: translate(-50%, -50%) scale(1.3); opacity: 1; }
        65% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
      }

      .v-post-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 14px;
      }

      .v-post-actions button {
        cursor: pointer;
        border-radius: 20px;
      }
    </style>

    ${posts.map((post, index) => {
      let mediaHTML = '';

      if (post.media_url && post.media_type === 'image') {
        mediaHTML = `
          <div class="v-media-stage" data-post-media="${index}">
            <img
              src="${escapeHTML(post.media_url)}"
              alt="Vingup photo"
              loading="lazy"
            >
            <div class="v-double-heart">❤️</div>
          </div>
        `;
      }

      if (post.media_url && post.media_type === 'video') {
        mediaHTML = `
          <div class="v-media-stage" data-post-media="${index}">
            <video
              src="${escapeHTML(post.media_url)}"
              controls
              playsinline
              preload="metadata"
            ></video>
            <div class="v-double-heart">❤️</div>
          </div>
        `;
      }

      const commentsHTML = (post.comments || []).map(comment => `
        <div class="v-comment"
             style="padding:8px 0;border-top:1px solid #333;">
          <strong>${escapeHTML(comment.name)}</strong>
          <p>${escapeHTML(comment.body)}</p>
        </div>
      `).join('');

      const deleteButton = post.author_id === currentUser?.id
        ? `<button type="button" data-delete="${index}">Delete post</button>`
        : '';

      return `
        <article class="v-post" data-post-index="${index}">

          <div class="v-post-heading v-feed-author-row">
            <div class="v-feed-author-identity">
              <span class="v-feed-avatar">${post.avatar_url ? `<img src="${escapeHTML(post.avatar_url)}" alt="" loading="lazy">` : escapeHTML((post.name || 'V').slice(0,1).toUpperCase())}</span>
              <button type="button" class="v-feed-author-copy v-user-profile-link" data-open-user-profile="${escapeHTML(post.author_id)}" data-profile-channel="${post.is_channel ? '1' : '0'}"><strong>${escapeHTML(post.name)}</strong><small>${escapeHTML(post.username)} · ${escapeHTML(post.time)} · ${escapeHTML(post.visibility || 'public')}</small></button>
            </div>
            <div class="v-feed-author-actions">
              ${post.author_id !== currentUser?.id ? `<button type="button" class="v-feed-follow ${post.is_followed ? 'is-following' : ''}" data-feed-follow="${index}">${post.is_channel ? (post.is_followed ? 'Unsubscribe' : 'Subscribe') : (post.is_followed ? 'Unfollow' : 'Follow')}</button>` : ''}
              <button type="button" class="v-icon v-post-more" data-post-more="${index}" aria-label="More post options" aria-expanded="false">•••</button>
            </div>
          </div>
          <div class="v-post-menu" data-post-menu="${index}" hidden style="display:flex;flex-direction:column;gap:6px;padding:10px;margin:6px 0;background:#171326;border:1px solid #49346f;border-radius:12px">
            <button type="button" data-post-menu-action="save" data-post-index="${index}">Save post</button>
            <button type="button" data-post-menu-action="copy" data-post-index="${index}">Copy post link</button>
            <button type="button" data-post-menu-action="not-interested" data-post-index="${index}">Hide this post</button>
            ${post.author_id === currentUser?.id ? deleteButton : `<button type="button" data-post-menu-action="report" data-post-index="${index}">Report post</button>`}
          </div>
          <p class="v-muted">
            ${escapeHTML(post.username)} ·
            ${escapeHTML(post.time)}
          </p>

          <div class="v-post-text">
            ${escapeHTML(post.text)}
          </div>

          ${mediaHTML}

          <div class="v-post-actions">

            <button data-like="${index}" aria-label="Like post" class="v-action-button ${post.likedByMe ? 'is-liked' : ''}">
              <svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/></svg><span>${post.likes || 0}</span>
            </button>
            <button data-comment="${index}" aria-label="Comment" class="v-action-button">
              <svg viewBox="0 0 24 24"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.5-4.3A8.5 8.5 0 1 1 20.5 11.5Z"/></svg><span>${(post.comments || []).length}</span>
            </button>
            <button data-share="${index}" aria-label="Share" class="v-action-button">
              <svg viewBox="0 0 24 24"><path d="m3 11 18-8-7 18-3.5-7L3 11Z M10.5 14 21 3"/></svg><span>${post.shares || 0}</span>
            </button>
            <button data-save="${index}" aria-label="Save post" aria-pressed="${getVingupSavedPostIds().has(String(post.id))}" class="v-action-button ${getVingupSavedPostIds().has(String(post.id)) ? 'is-saved' : ''}">
              <svg viewBox="0 0 24 24"><path d="M5 3.5h14v18l-7-5-7 5v-18Z"/></svg>
            </button>

          </div>

          <div class="v-comments">
            ${commentsHTML}
          </div>

        </article>
      `;
    }).join('')}
  `;
}

// Double-tap like animation
window.handlePostDoubleTap = function(index) {
  const post = posts[index];
  if (!post) return;

  const card = document.querySelectorAll('.v-post')[index];
  if (!card) return;

  const heart = card.querySelector('.v-double-heart');
  if (heart) {
    heart.classList.remove('animate');
    void heart.offsetWidth;
    heart.classList.add('animate');
  }

  // Only like if not already liked
  if (!post.likedByMe) {
    const likeButton = card.querySelector('[data-like]');
    if (likeButton) likeButton.click();
  }
};
  
  

function renderProfileGrid(view = 'posts') {
  const grid = $('#vProfileGrid');
  if (!grid) return;
  const ownPosts = (posts || []).filter(post => post.author_id === currentUser?.id);
  if (view !== 'posts') {
    grid.innerHTML = `<div class="v-explore-empty"><p class="v-muted">${view === 'reels' ? 'Your Reels will appear here.' : 'Your saved posts will appear here.'}</p></div>`;
    return;
  }
  if (!ownPosts.length) {
    grid.innerHTML = '<div class="v-explore-empty"><p class="v-muted">You have not shared a post yet.</p></div>';
    return;
  }
  grid.innerHTML = ownPosts.map(post => post.media_url
    ? (post.media_type === 'video'
      ? '<div class="v-profile-tile v-profile-video">▶</div>'
      : `<div class="v-profile-tile"><img src="${escapeHTML(post.media_url)}" alt="Your post" loading="lazy"></div>`)
    : `<div class="v-profile-tile v-profile-text">${escapeHTML((post.text || '').slice(0,65))}</div>`
  ).join('');
}

async function renderExplore(query = '') {
  const results = $('#vExploreResults');
  if (!results) return;
  const term = String(query || '').trim().toLowerCase();
  const category = window.vingupExploreCategory || 'trending';
  const categoryTerms = {
    music: ['music','song','sing','dance','guitar','piano','audio'],
    travel: ['travel','trip','holiday','beach','mountain','tour','visit'],
    food: ['food','recipe','cook','coffee','restaurant','meal','cake'],
    fashion: ['fashion','style','dress','outfit','beauty','wear'],
    gaming: ['game','gaming','play','gamer','esports']
  };
  const matches = (posts || []).filter(post => {
    const haystack = `${post.name || ''} ${post.username || ''} ${post.text || ''}`.toLowerCase();
    const searchMatch = !term || haystack.includes(term) || (post.username || '').toLowerCase().includes(term.replace(/^@/,''));
    const words = categoryTerms[category];
    return searchMatch && (!words || words.some(word => haystack.includes(word)));
  });
  results.innerHTML = matches.length ? `<div class="v-explore-grid">${matches.map(post => {
    const index = posts.indexOf(post);
    const media = post.media_url ? (post.media_type === 'video'
      ? `<div class="v-explore-tile v-explore-video"><span>▶</span></div>`
      : `<div class="v-explore-tile"><img src="${escapeHTML(post.media_url)}" alt="Post by ${escapeHTML(post.name || 'Vingup user')}" loading="lazy"></div>`)
      : `<div class="v-explore-tile v-explore-text">${escapeHTML((post.text || 'Vingup Chat').slice(0,90))}</div>`;
    return `<button class="v-explore-result" type="button" data-explore-open="${index}" aria-label="Open post by ${escapeHTML(post.name || 'Vingup user')}">${media}<span>${escapeHTML(post.name || 'Vingup User')}</span></button>`;
  }).join('')}</div>` : `<div class="v-explore-empty"><strong>${term ? 'Searching people and posts…' : category === 'trending' ? 'Discover is ready' : `No ${escapeHTML(category)} posts yet`}</strong><p class="v-muted">${term ? 'Matching users and public posts will appear here.' : 'Public posts matching this category will appear here as they are published.'}</p></div>`;
  if (term && db) {
    try {
      const clean = term.replace(/[,%()]/g,' ').trim();
      if (!clean) return;
      const [byName, byUsername] = await Promise.all([
        db.from('profiles').select('id,username,display_name,avatar_path').ilike('display_name', `%${clean}%`).limit(8),
        db.from('profiles').select('id,username,display_name,avatar_path').ilike('username', `%${clean.replace(/^@/,'')}%`).limit(8)
      ]);
      const users = [...(byName.data || []), ...(byUsername.data || [])].filter((u,i,a)=>a.findIndex(x=>x.id===u.id)===i);
      if (users.length && $('#vSearch')?.value.trim().toLowerCase() === term) {
        const block = document.createElement('section');
        block.className='v-explore-people';
        block.innerHTML=`<h3>People</h3><div>${users.map(u=>`<button type="button" data-open-user-profile="${escapeHTML(u.id)}"><span class="v-explore-avatar">${escapeHTML((u.display_name||u.username||'V').slice(0,1).toUpperCase())}</span><span><b>${escapeHTML(u.display_name||u.username||'Vingup user')}</b><small>@${escapeHTML(u.username||'user')}</small></span></button>`).join('')}</div>`;
        results.prepend(block);
      }
    } catch(err) { console.warn('Explore people search unavailable:',err); }
  }
}

// ==========================================
// VINGUP CHAT — REELS FEED
// ==========================================
let reels = [];

async function loadReels(mode = window.vingupReelFeedMode || 'for_you') {
  const feed = $('#vReelsFeed');
  if (!feed || !currentUser) return;

  window.vingupReelFeedMode = mode;

  // Keep the current screen mounted during refreshes to avoid a blank/loading flash.
  if (!feed.querySelector('.v-reels-stream, .v-reels-empty')) {
    feed.innerHTML = `<div class="v-reels-loading"><span class="v-reels-spinner"></span><span>Preparing Reels…</span></div>`;
  } else {
    feed.classList.add('is-refreshing');
  }

  try {
    let followedIds = [];

    if (mode === 'following') {
      const { data: followsData, error: followsError } = await db
        .from('follows')
        .select('followed_id')
        .eq('follower_id', currentUser.id);

      if (followsError) throw followsError;

      followedIds = (followsData || []).map(row => row.followed_id);
    }

    if (mode === 'following' && followedIds.length === 0) {
      reels = [];
      feed.classList.remove('is-refreshing');
      renderReels();
      return;
    }

    let query = db
      .from('reels')
      .select('id,user_id,video_path,caption,created_at')
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })
      .limit(6);

    if (mode === 'following') {
      query = query.in('user_id', followedIds);
    }

    const { data, error } = await query;

    if (error) throw error;

    const reelList = data || [];
    const reelUserIds = [
  ...new Set(reelList.map(reel => reel.user_id))
];

let reelProfileMap = {};

if (reelUserIds.length > 0) {
  const { data: reelProfiles, error: reelProfileError } = await db
    .from('profiles')
    .select('id, username, display_name, avatar_path')
    .in('id', reelUserIds);

  if (reelProfileError) throw reelProfileError;

  (reelProfiles || []).forEach(profile => {
    reelProfileMap[profile.id] = profile;
  });
}

    const creatorIds = [...new Set(reelList.map(item => item.user_id).filter(Boolean))];
    let followedCreatorIds = new Set();
    if (creatorIds.length) {
      const { data: myFollows, error: myFollowsError } = await db.from('follows')
        .select('followed_id').eq('follower_id', currentUser.id).in('followed_id', creatorIds);
      if (myFollowsError) throw myFollowsError;
      followedCreatorIds = new Set((myFollows || []).map(row => row.followed_id));
    }

    reels = await Promise.all(reelList.map(async reel => {
      const [
        signedResult,
        likesResult,
        commentsResult,
        myLikeResult,
        mySaveResult
      ] = await Promise.all([
        db.storage.from('reel-media')
          .createSignedUrl(reel.video_path, 3600),

        db.from('reel_likes')
          .select('id', { count: 'exact', head: true })
          .eq('reel_id', reel.id),

        db.from('reel_comments')
          .select('id', { count: 'exact', head: true })
          .eq('reel_id', reel.id),

        db.from('reel_likes')
          .select('id')
          .eq('reel_id', reel.id)
          .eq('user_id', currentUser.id)
          .maybeSingle(),

        db.from('reel_saves')
          .select('id')
          .eq('reel_id', reel.id)
          .eq('user_id', currentUser.id)
          .maybeSingle()
      ]);

      if (signedResult.error) {
        console.warn('Reel video unavailable:', signedResult.error);
      }

      if (likesResult.error) throw likesResult.error;
      if (commentsResult.error) throw commentsResult.error;
      if (myLikeResult.error) throw myLikeResult.error;
      if (mySaveResult.error) throw mySaveResult.error;

      return {
        ...reel,
        profile: reelProfileMap[reel.user_id] || {},
        is_followed: followedCreatorIds.has(reel.user_id),
        is_channel: /(^|[\s_])(channel|music|news|official)([\s_]|$)/i.test(`${(reelProfileMap[reel.user_id] || {}).display_name || ''} ${(reelProfileMap[reel.user_id] || {}).username || ''}`),
        video_url: signedResult.data?.signedUrl || '',
        like_count: likesResult.count || 0,
        comment_count: commentsResult.count || 0,
        is_liked: !!myLikeResult.data,
        is_saved: !!mySaveResult.data
      };
    }));

  feed.classList.remove('is-refreshing');
  renderReels();

const sharedReelId = new URLSearchParams(window.location.search)
  .get('reel');

if (sharedReelId) {
  requestAnimationFrame(() => {
    const sharedReel = feed.querySelector(
      `[data-reel-id="${CSS.escape(sharedReelId)}"]`
    );

    if (sharedReel) {
      sharedReel.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    } else {
      message('This shared Reel is not available.');
    }
  });
}
    
  } catch (error) {
    console.error('Reel loading error:', error);
    feed.classList.remove('is-refreshing');
    feed.innerHTML = `<div class="v-reels-load-error"><p>Reels couldn't load.</p><button type="button" class="v-gradient" data-reels-retry>Try again</button></div>`;
    message('Unable to load Reels: ' + (error?.message || 'Please try again.'));
  }
}

  function openReelUploadForm() {
    const feed = $('#vReelsFeed');
    if (!feed) return;
    window.vingupReelUploadOpen = true;
    feed.innerHTML = `
      <div class="v-card v-reel-upload-card">
        <h3>Upload a Vingup Reel 🎬</h3>
        <input type="file" id="vReelVideo" accept="video/mp4,video/webm,video/quicktime,video/x-m4v" class="v-input">
        <textarea id="vReelCaption" class="v-input" rows="3" maxlength="1000" placeholder="Write a caption for your Reel..."></textarea>
        <select id="vReelVisibility" class="v-input">
          <option value="public">🌍 Public</option>
          <option value="followers">👥 Followers</option>
          <option value="private">🔒 Only me</option>
        </select>
        <button type="button" class="v-gradient" id="vReelPublish">Publish Reel</button>
        <button type="button" class="v-input" data-reel-cancel>Cancel</button>
      </div>`;
  }

  function renderReels() {
  if (window.vingupReelUploadOpen) return;
  const feed = $('#vReelsFeed');
  if (!feed) return;
    const activeMode = window.vingupReelFeedMode || 'for_you';
  const header = `
  <div class="v-reels-header">
    <div class="v-reels-tabs" role="tablist" aria-label="Reels feed">
      <button type="button" role="tab" aria-selected="${activeMode === 'for_you'}" class="${activeMode === 'for_you' ? 'active' : ''}" data-reel-feed="for_you">For You</button>
      <button type="button" role="tab" aria-selected="${activeMode === 'following'}" class="${activeMode === 'following' ? 'active' : ''}" data-reel-feed="following">Following</button>
    </div>
    <button class="v-reels-camera" type="button" data-open-camera data-camera-default="story" aria-label="Open story camera">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="4"/></svg>
    </button>
  </div>
`;

  if (!reels.length) {
    feed.innerHTML = header + `
      <div class="v-reels-empty">
        <div class="v-reels-empty-icon">🎬</div>
        <h3>${activeMode === 'following'
          ? 'No Reels from followed creators yet'
          : 'Welcome to Vingup Reels'}</h3>
        <p>${activeMode === 'following'
          ? 'Follow creators to see their Reels here.'
          : 'Be the first to share a video with your community.'}</p>
        <button class="v-gradient" type="button" data-reel-upload>
          ＋ Create Reel
        </button>
      </div>
    `;
    return;
  }

  feed.innerHTML = header + `
    <div class="v-reels-stream">
      ${reels.map((reel, index) => `
      <article class="v-reel-item"
  data-reel-index="${index}"
  data-reel-id="${escapeHTML(reel.id)}">

          <div class="v-reel-stage">

            ${reel.video_url ? `
              <video
                class="v-reel-video"
                src="${escapeHTML(reel.video_url)}"
                playsinline
                loop
                muted
                preload="${index < 2 ? 'auto' : 'metadata'}"
                data-reel-doubletap="${index}">
              </video>
            ` : `
              <div class="v-reel-video-unavailable">
                Video unavailable
              </div>
            `}

            <button class="v-reel-sound"
              type="button"
              aria-label="Toggle sound"
              onclick="
                const video = this.closest('.v-reel-stage').querySelector('video');
                if (video) {
                  video.muted = !video.muted;
                  this.textContent = video.muted ? '🔇' : '🔊';
                }
              ">🔇</button>

            <div class="v-reel-top-label">
              <span>VINGUP</span>
              <span>${activeMode === 'following' ? 'Following' : 'For You'}</span>
            </div>

        <div class="v-reel-bottom-info">
  <div class="v-reel-creator">
    <span class="v-reel-avatar">${reel.profile.avatar_path && /^https?:\/\//i.test(reel.profile.avatar_path) ? `<img src="${escapeHTML(reel.profile.avatar_path)}" alt="${escapeHTML(reel.profile.display_name || reel.profile.username || 'Creator')}" loading="lazy">` : escapeHTML((reel.profile.display_name || reel.profile.username || 'V').slice(0,1).toUpperCase())}</span>
    <button type="button" class="v-reel-creator-name v-user-profile-link" data-open-user-profile="${escapeHTML(reel.user_id)}" data-profile-channel="${reel.is_channel ? '1' : '0'}"><strong>${escapeHTML(reel.profile.display_name || reel.profile.username || 'Vingup User')}</strong><small>@${escapeHTML(reel.profile.username || 'vingupuser')}</small></button>
    <button type="button" class="v-reel-follow ${reel.is_followed ? 'is-following' : ''}" data-reel-follow="${index}">${reel.is_channel ? (reel.is_followed ? 'Unsubscribe' : 'Subscribe') : (reel.is_followed ? 'Unfollow' : 'Follow')}</button>
  </div>

              <div class="v-reel-caption">
                ${escapeHTML(reel.caption || '')}
              </div>

              <div class="v-reel-music">
                ♪ Original audio
              </div>
            </div>

            <div class="v-reel-actions">

              <button type="button" data-reel-like="${index}">
                <span class="v-icon-drawing ${reel.is_liked ? 'is-liked' : ''}"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/></svg></span>
                <small>${reel.like_count || 0}</small>
              </button>

              <button type="button" data-reel-comment="${index}">
                <span class="v-icon-drawing"><svg viewBox="0 0 24 24"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.5-4.3A8.5 8.5 0 1 1 20.5 11.5Z"/></svg></span>
                <small>${reel.comment_count || 0}</small>
              </button>

              <button type="button" data-reel-share="${index}">
                <span class="v-icon-drawing"><svg viewBox="0 0 24 24"><path d="m3 11 18-8-7 18-3.5-7L3 11Z M10.5 14 21 3"/></svg></span>
                <small>Share</small>
              </button>

              <button type="button" data-reel-save="${index}">
                <span class="v-icon-drawing"><svg viewBox="0 0 24 24"><path d="M5 3.5h14v18l-7-5-7 5v-18Z"/></svg></span>
                <small>${reel.is_saved ? 'Saved' : 'Save'}</small>
              </button>

              <button type="button" data-reel-more="${index}">
                <span>⋯</span>
                <small>More</small>
              </button>

            </div>
            <div class="v-reel-more-menu" data-reel-menu="${index}" hidden>
              <button type="button" data-reel-menu-action="copy" data-reel-index="${index}">Copy Reel link</button>
              <button type="button" data-reel-menu-action="not-interested" data-reel-index="${index}">Not interested</button>
              <button type="button" data-reel-menu-action="report" data-reel-index="${index}">Report Reel</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
    const stream = feed.querySelector('.v-reels-stream');

  if (!stream) return;

  if (window.vingupReelObserver) {
    window.vingupReelObserver.disconnect();
  }

  window.vingupReelObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const video = entry.target.querySelector('video');
      if (!video) return;

      if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
        stream.querySelectorAll('video').forEach(otherVideo => {
          if (otherVideo !== video) otherVideo.pause();
        });

        video.play().catch(() => {
          console.log('Tap the video to play.');
        });
      } else {
        video.pause();
      }
    });
  }, {
    root: stream,
    threshold: [0, 0.65, 1]
  });

  stream.querySelectorAll('.v-reel-item').forEach(item => {
    window.vingupReelObserver.observe(item);
  });
}
  
function switchTab(tab) {

  document.querySelectorAll('.v-section').forEach(section => {
    section.classList.remove('active');
  });

  const section = $('#tab-' + tab);

  if (section) section.classList.add('active');
  if (tab === 'settings') verifyVingupOwnerAccess();

  document.querySelectorAll('.v-nav button').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.tab === tab
    );
  });

  const header = document.querySelector('.v-header');

  if (header) {
    header.style.display = tab === 'reels' ? 'none' : '';
  }

  const content = document.querySelector('.v-content');

  if (content) {
    content.classList.toggle('v-reels-mode', tab === 'reels');
  }

  if (tab === 'reels') {
    loadReels();
  }

}
// ==========================================
// VINGUP REEL COMMENTS
// ==========================================

let activeCommentReel = null;

async function openReelComments(reel) {
  activeCommentReel = reel;

  const panel = $('#vReelCommentsPanel');
  const list = $('#vCommentsList');

  if (!panel || !list) return;

  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  $('#vCommentsCount').textContent = reel.comment_count || 0;
  list.innerHTML = '<p class="v-muted">Loading comments...</p>';

  await loadReelComments();
}

function closeReelComments() {
  const panel = $('#vReelCommentsPanel');
  if (!panel) return;

  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  activeCommentReel = null;
}

async function loadReelComments() {
  const list = $('#vCommentsList');

  if (!list || !activeCommentReel) return;

  try {
    const { data, error } = await db
      .from('reel_comments')
      .select('id,reel_id,user_id,body,created_at')
      .eq('reel_id', activeCommentReel.id)
      .order('created_at', { ascending: false })
      .limit(6);

    if (error) throw error;

    const comments = data || [];

    $('#vCommentsCount').textContent = comments.length;

    if (!comments.length) {
      list.innerHTML = '<p class="v-muted">No comments yet. Start the conversation!</p>';
      return;
    }

    list.innerHTML = comments.map(comment => `
      <div class="v-comment-item">
        <div class="v-comment-avatar">
          ${escapeHTML(comment.user_id.slice(0, 1).toUpperCase())}
        </div>
        <div class="v-comment-content">
          <strong>${escapeHTML(comment.user_id.slice(0, 8))}</strong>
          <p>${escapeHTML(comment.body)}</p>
          <small>${new Date(comment.created_at).toLocaleString()}</small>
        </div>
      </div>
    `).join('');

  } catch (error) {
    console.error('Reel comments loading error:', error);
    list.innerHTML = '<p class="v-muted">Could not load comments. Please try again.</p>';
  }
}
  
// Messages / Groups / Channels
let vingupChannelProfiles = [];
let vingupChannelCategory = 'all';
let vingupChannelSearch = '';
let vingupSelectedChannel = null;
let vingupChannelContentTab = 'posts';

function isVingupChannelProfile(profile) {
  const identity = `${profile.display_name || ''} ${profile.username || ''} ${profile.bio || ''}`.toLowerCase();
  return /(^|[\s_.-])(channel|music|news|official|education|gaming|games|sports|entertainment|media)([\s_.-]|$)/i.test(identity);
}
function channelCategoryMatch(profile, category) {
  if (category === 'all') return true;
  const identity = `${profile.display_name || ''} ${profile.username || ''} ${profile.bio || ''}`.toLowerCase();
  const terms = {music:['music','song','singer','artist','audio'],news:['news','media','press','daily','update'],education:['education','edu','learn','study','school','college','academy'],gaming:['gaming','gamer','game','esports','play']};
  return (terms[category] || []).some(term => identity.includes(term));
}
function renderVingupChannelCards() {
  const list = $('#vChannelList'); if (!list) return;
  const query = vingupChannelSearch.trim().toLowerCase();
  const matches = vingupChannelProfiles.filter(profile =>
    channelCategoryMatch(profile, vingupChannelCategory) &&
    (!query || `${profile.display_name || ''} ${profile.username || ''} ${profile.bio || ''}`.toLowerCase().includes(query))
  );
  if (!matches.length) {
    list.innerHTML = `<div class="v-channel-empty"><div class="v-channel-empty-avatar">V</div><strong>${query ? 'No matching channels' : 'No channels found yet'}</strong><p class="v-muted">Channels appear here when an account identifies itself as a channel, music, news, education or gaming creator.</p></div>`;
    return;
  }
  if (!vingupSelectedChannel || !matches.some(profile => profile.id === vingupSelectedChannel)) vingupSelectedChannel = matches[0].id;
  list.innerHTML = matches.map(profile => {
    const avatar = profile.avatar_path ? (/^https?:\/\//i.test(profile.avatar_path) ? profile.avatar_path : db.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl) : '';
    const title = profile.display_name || profile.username || 'Vingup Channel';
    const initials = escapeHTML(title.slice(0,1).toUpperCase());
    return `<article class="v-channel-card ${profile.id===vingupSelectedChannel?'is-selected':''}"><button type="button" class="v-channel-identity" data-channel-select="${escapeHTML(profile.id)}"><span class="v-channel-avatar">${avatar ? `<img src="${escapeHTML(avatar)}" alt="">` : initials}</span><span class="v-channel-name"><strong>${escapeHTML(title)} <span class="v-channel-verified">✓</span></strong><small>@${escapeHTML(profile.username || 'channel')}</small><small data-channel-count="${escapeHTML(profile.id)}">Vingup channel</small></span></button><button type="button" class="v-channel-subscribe" data-channel-subscribe="${escapeHTML(profile.id)}">Subscribe</button></article>`;
  }).join('');
  syncVingupChannelSubscriptions(matches);
  renderVingupFeaturedChannel();
}
function renderVingupFeaturedChannel() {
  const host=$('#vChannelFeatured'); if(!host) return;
  const profile=vingupChannelProfiles.find(p=>p.id===vingupSelectedChannel);
  if(!profile){host.innerHTML='';return;}
  const avatar=profile.avatar_path ? (/^https?:\/\//i.test(profile.avatar_path)?profile.avatar_path:db.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl) : '';
  const title=profile.display_name||profile.username||'Vingup Channel';
  host.innerHTML=`<section class="v-channel-feature-card"><div class="v-channel-banner"><span class="v-channel-banner-mark">V</span></div><div class="v-channel-feature-avatar">${avatar?`<img src="${escapeHTML(avatar)}" alt="">`:'V'}</div><div class="v-channel-feature-info"><h3>${escapeHTML(title)} <span class="v-channel-verified">✓</span></h3><p class="v-channel-subscriber-count" id="vChannelSubscriberCount">Vingup channel</p><p class="v-channel-description">${escapeHTML(profile.bio||'Discover updates, stories and videos from this channel.')}</p><button type="button" class="v-channel-feature-subscribe" data-channel-subscribe="${escapeHTML(profile.id)}">Subscribe</button></div></section><div class="v-channel-detail-content" id="vChannelDetailContent"></div>`;
  syncVingupChannelSubscriptions([profile]);
  db.from('follows').select('follower_id',{count:'exact',head:true}).eq('followed_id',profile.id).then(({count,error})=>{const el=$('#vChannelSubscriberCount');if(el&&!error)el.textContent=`${Number(count||0).toLocaleString()} subscribers`;});
  renderVingupChannelContent(vingupChannelContentTab);
}
async function renderVingupChannelContent(tab='posts') {
  const host=$('#vChannelDetailContent'); if(!host)return; const profile=vingupChannelProfiles.find(p=>p.id===vingupSelectedChannel); if(!profile)return;
  if(tab==='about'){host.innerHTML=`<div class="v-channel-about"><h3>About this channel</h3><p>${escapeHTML(profile.bio||'This channel shares updates and content with its subscribers.')}</p><p>@${escapeHTML(profile.username||'channel')}</p></div>`;return;}
  if(tab==='live'){host.innerHTML='<div class="v-channel-tab-empty"><strong>No live broadcast right now</strong><p>Live channel streaming will appear here when the live broadcast service is enabled.</p></div>';return;}
  host.innerHTML='<div class="v-channel-tab-empty">Loading channel content…</div>';
  try {
    const isVideos=tab==='videos';
    const result=isVideos?await db.from('reels').select('id,video_path,caption,created_at').eq('user_id',profile.id).order('created_at',{ascending:false}).limit(30):await db.from('posts').select('id,body,media_path,media_type,created_at').eq('author_id',profile.id).order('created_at',{ascending:false}).limit(30);
    if(result.error)throw result.error; const rows=result.data||[];
    if(!rows.length){host.innerHTML=`<div class="v-channel-tab-empty"><strong>No ${isVideos?'videos':'posts'} yet</strong><p>New channel ${isVideos?'videos':'posts'} will appear here.</p></div>`;return;}
    host.innerHTML=`<div class="v-channel-post-grid">${rows.map(item=>{const path=isVideos?item.video_path:item.media_path;const url=path?( /^https?:\/\//i.test(path)?path:db.storage.from(isVideos?'reel-media':'post-media').getPublicUrl(path).data.publicUrl):'';const caption=item.caption||item.body||'';return `<article class="v-channel-post-item">${url?`<${isVideos?'video':'img'} ${isVideos?`src="${escapeHTML(url)}" controls playsinline`:`src="${escapeHTML(url)}" alt=""`}></${isVideos?'video':'img'}>`:''}<p>${escapeHTML(caption)}</p></article>`;}).join('')}</div>`;
  } catch(error){console.warn('Channel content load failed:',error);host.innerHTML='<div class="v-channel-tab-empty">Could not load this content. Check the channel content permissions and try again.</div>'; }
}
async function syncVingupChannelSubscriptions(profiles) {
  if (!currentUser?.id || !profiles.length) return;
  const ids = profiles.map(p => p.id).filter(id => id !== currentUser.id);
  if (!ids.length) return;
  const {data, error} = await db.from('follows').select('followed_id').eq('follower_id', currentUser.id).in('followed_id', ids);
  if (error) { console.warn('Channel subscription status unavailable:', error); return; }
  const subscribed = new Set((data || []).map(row => row.followed_id));
  document.querySelectorAll('[data-channel-subscribe]').forEach(button => {
    const active = subscribed.has(button.dataset.channelSubscribe);
    button.textContent = active ? 'Subscribed' : 'Subscribe';
    button.classList.toggle('is-subscribed', active);
  });
  db.from('follows').select('followed_id').in('followed_id',ids).then(({data:rows,error:countError})=>{if(countError)return;const counts={};(rows||[]).forEach(row=>counts[row.followed_id]=(counts[row.followed_id]||0)+1);ids.forEach(id=>document.querySelectorAll(`[data-channel-count=\"${id}\"]`).forEach(el=>el.textContent=`${(counts[id]||0).toLocaleString()} subscribers`));});
}
async function loadVingupChannels() {
  const list = $('#vChannelList'); if (!list) return;
  list.innerHTML = '<div class="v-channel-empty"><div class="v-channel-empty-avatar">V</div><strong>Loading channels…</strong></div>';
  try {
    const {data, error} = await db.from('profiles').select('id,username,display_name,bio,avatar_path').limit(200);
    if (error) throw error;
    vingupChannelProfiles = (data || []).filter(profile => profile.id !== currentUser?.id && isVingupChannelProfile(profile));
    renderVingupChannelCards();
  } catch (error) {
    console.error('Channels loading error:', error);
    list.innerHTML = '<div class="v-channel-empty"><strong>Could not load channels</strong><p class="v-muted">Check your connection and profile read permissions, then refresh.</p><button type="button" class="v-message-cta" data-channel-retry>Try again</button></div>';
  }
}
function renderMessageView(view = 'chats') {
  const content = $('#vMessageContent');
  if (!content) return;
  const states = {
    chats: {icon:'▣',title:'Your chats',body:'Your private conversations will appear here when messaging is connected.',action:'Find people',actionKey:'people'},
    groups: {icon:'♧',title:'Your groups',body:'Create spaces for friends, family, college or work. Group messaging setup is still pending.',action:'Group setup',actionKey:'groups'},
    channels: {icon:'◉',title:'Discover Channels',body:'Follow creators, news, communities and updates in one place.',action:'Explore people',actionKey:'people'}
  };
  const state = states[view] || states.chats;
  content.dataset.messageContent = view;
  if (view === 'channels') {
    content.innerHTML = `<section class="v-channel-screen">
      <header class="v-channel-topbar"><h2>Channels</h2><button type="button" class="v-channel-search-toggle" aria-label="Search channels" data-channel-focus-search>⌕</button></header>
      <div class="v-channel-search-wrap"><input id="vChannelSearch" class="v-input" type="search" placeholder="Search channels" autocomplete="off" aria-label="Search channels"></div>
      <nav class="v-channel-categories" aria-label="Channel categories">${[['all','All'],['music','Music'],['news','News'],['education','Education'],['gaming','Gaming']].map(([key,label])=>`<button type="button" data-channel-category="${key}" class="${key==='all'?'active':''}">${label}</button>`).join('')}</nav>
      <div class="v-channel-feature-title"><span>Discover channels</span><small>Creators and communities</small></div>
      <div class="v-channel-list" id="vChannelList" aria-live="polite"></div>
      <div id="vChannelFeatured"></div>
      <div class="v-channel-content-tabs" aria-label="Channel content"><button class="active" type="button" data-channel-content="posts">Posts</button><button type="button" data-channel-content="videos">Videos</button><button type="button" data-channel-content="live">Live</button><button type="button" data-channel-content="about">About</button></div>
      <p class="v-channel-footer-note">Select a channel to view its profile and subscribe.</p>
    </section>`;
    loadVingupChannels();
    return;
  }
  content.innerHTML = `<div class="v-message-empty"><div class="v-message-empty-icon" aria-hidden="true">${state.icon}</div><h3>${state.title}</h3><p class="v-muted">${state.body}</p><button type="button" class="v-message-cta" data-message-action="${state.actionKey}">${state.action}</button></div>`;
}

// Full-screen story camera: live preview, tap photo, press-and-hold video.
let vingupCameraStream = null, vingupCameraRecorder = null, vingupCameraChunks = [], vingupCameraFacing = 'environment', vingupCameraRecordTimer = null, vingupCameraPointerDown = 0;
let vingupCameraPreviousTab = 'reels';
async function startVingupStoryCamera() {
  const shell = $('#vStoryCamera');
  const video = $('#vStoryCameraVideo');
  if (!shell || !video) return;
  shell.hidden = false;
  $('#vCreateLegacy').hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) { message('Camera access is unavailable in this browser. Use Gallery to select media.'); return; }
  try {
    stopVingupStoryCamera();
    vingupCameraStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:vingupCameraFacing}},audio:true});
    video.srcObject = vingupCameraStream;
    await video.play().catch(()=>{});
  } catch (err) {
    console.warn('Camera permission/device issue:', err);
    message('Allow camera access in your browser settings, or use Gallery to choose a photo or video.');
  }
}
function stopVingupStoryCamera() {
  if (vingupCameraRecorder && vingupCameraRecorder.state !== 'inactive') { try { vingupCameraRecorder.stop(); } catch (_) {} }
  if (vingupCameraStream) vingupCameraStream.getTracks().forEach(track=>track.stop());
  vingupCameraStream = null;
  const video=$('#vStoryCameraVideo'); if(video) video.srcObject=null;
  if(vingupCameraRecordTimer) clearTimeout(vingupCameraRecordTimer);
  vingupCameraRecordTimer=null;
}
function setVingupCapturedFile(blob, name) {
  const input=$('#vCameraMedia'); if(!input) return;
  const type=blob.type || 'video/webm';
  const file=new File([blob],name,{type,lastModified:Date.now()});
  try { const transfer=new DataTransfer(); transfer.items.add(file); input.files=transfer.files; input.dispatchEvent(new Event('change',{bubbles:true})); }
  catch (_) { message('Capture completed. Please use Gallery to select the saved media if your browser blocks direct transfer.'); }
}
function takeVingupCameraPhoto() {
  const video=$('#vStoryCameraVideo');
  if(!video || !video.videoWidth) { message('Camera is not ready yet. Please allow camera access.'); return; }
  const canvas=document.createElement('canvas'); canvas.width=video.videoWidth; canvas.height=video.videoHeight;
  canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
  canvas.toBlob(blob=>{if(blob) setVingupCapturedFile(blob,'vingup-photo-'+Date.now()+'.jpg');},'image/jpeg',.92);
}
function beginVingupVideoRecord() {
  if(!vingupCameraStream) { message('Camera is not ready. Allow camera access first.'); return; }
  if(!window.MediaRecorder) { message('Video recording is not supported by this browser. Use Gallery instead.'); return; }
  try {
    vingupCameraChunks=[];
    const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    vingupCameraRecorder=new MediaRecorder(vingupCameraStream,mime?{mimeType:mime}:undefined);
    vingupCameraRecorder.ondataavailable=e=>{if(e.data?.size)vingupCameraChunks.push(e.data);};
    vingupCameraRecorder.onstop=()=>{const blob=new Blob(vingupCameraChunks,{type:vingupCameraRecorder.mimeType||'video/webm'});if(blob.size)setVingupCapturedFile(blob,'vingup-video-'+Date.now()+'.webm');const indicator=$('#vStoryRecording');if(indicator)indicator.hidden=true;};
    vingupCameraRecorder.start();
    const indicator=$('#vStoryRecording');if(indicator)indicator.hidden=false;
    vingupCameraRecordTimer=setTimeout(()=>endVingupVideoRecord(),60000);
  } catch(err) { console.warn(err); message('Could not start video recording on this device.'); }
}
function endVingupVideoRecord() {
  if(vingupCameraRecordTimer)clearTimeout(vingupCameraRecordTimer);vingupCameraRecordTimer=null;
  if(vingupCameraRecorder && vingupCameraRecorder.state!=='inactive')vingupCameraRecorder.stop();
}
// Keep the shared creation camera controls in sync whenever a mode opens or changes.
function updateVingupCameraMode(mode) {
  const app = $('#vingupApp');
  if (!app) return;
  const labels = {
    post: ['Create a Post', 'Share a photo, video or update with your community.', 'Continue'],
    story: ['Create a Story', 'Choose a photo or video for a 24-hour story. You can preview it before publishing.', 'Choose media'],
    instants: ['Share an Instant', 'Choose a photo or video for a quick moment.', 'Choose media'],
    reels: ['Create a Reel', 'Choose a vertical video to create a Reel.', 'Create Reel'],
    live: ['Go Live', 'Live streaming needs a streaming provider and secure server setup before broadcasting.', 'Live setup']
  };
  const config = labels[mode] || labels.story;
  const title = $('#vCameraModeTitle');
  const description = $('#vCameraModeDescription');
  const continueButton = app.querySelector('[data-open-post-editor]');
  const cameraInput = $('#vCameraMedia');
  const preview = $('#vCameraPreview');
  const status = $('#vCameraStatus');
  if (title) title.textContent = config[0];
  app.querySelectorAll('[data-camera-mode]').forEach(button=>button.classList.toggle('active',button.dataset.cameraMode===mode));
  if (description) description.textContent = config[1];
  if (continueButton) continueButton.textContent = config[2];
  if (cameraInput) {
    cameraInput.accept = mode === 'reels' ? 'video/*' : 'image/*,video/*';
    if (mode === 'live') {
      cameraInput.disabled = true;
      cameraInput.removeAttribute('capture');
    } else {
      cameraInput.disabled = false;
      cameraInput.setAttribute('capture', 'environment');
    }
    cameraInput.value = '';
  }
  if (preview) {
    const oldUrl = preview.dataset.objectUrl;
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    delete preview.dataset.objectUrl;
    preview.replaceChildren();
    preview.hidden = true;
  }
  if (status) status.textContent = '';
}

// Camera tool state and working controls (device/browser capabilities permitting).
let vingupCameraUndo = [];
let vingupCameraZoom = 1;
let vingupCameraTimer = 0;
let vingupCameraGrid = false;
let vingupCameraHandsFree = false;
let vingupCameraLayout = 'single';
const VINGUP_CAMERA_FILTERS = [
  ['Original','none'],['Warm','saturate(1.25) sepia(.16)'],['Cool','saturate(1.08) hue-rotate(12deg)'],
  ['Mono','grayscale(1)'],['Vivid','saturate(1.65) contrast(1.08)'],['Soft','brightness(1.08) contrast(.88)']
];
function cameraVideo(){return $('#vStoryCameraVideo');}
function cameraPanel(){return $('#vCameraToolPanel');}
function saveCameraUndo(){const v=cameraVideo();vingupCameraUndo.push({filter:v?.style.filter||'',transform:v?.style.transform||'',grid:vingupCameraGrid,zoom:vingupCameraZoom,layout:vingupCameraLayout});if(vingupCameraUndo.length>20)vingupCameraUndo.shift();}
function setCameraFilter(filter){const v=cameraVideo();if(!v)return;saveCameraUndo();v.style.filter=filter;}
function closeCameraPanel(){const panel=cameraPanel();if(panel)panel.hidden=true;}
function showCameraPanel(title,body){const panel=cameraPanel();if(!panel)return;panel.innerHTML=`<div class="v-camera-panel-head"><strong>${title}</strong><button type="button" data-camera-panel-action="close" aria-label="Close">×</button></div><div class="v-camera-panel-body">${body}</div>`;panel.hidden=false;}
function openVingupCameraTool(tool){
  const buttons={
    music:`<p>Choose an audio file from your device to preview.</p><button type="button" data-camera-panel-action="music">Choose music</button><p class="v-camera-panel-note">Music preview works here. Mixing licensed music into recorded video requires a licensed audio and media-export service.</p>`,
    effects:`<p>Apply a live preview effect.</p><div class="v-camera-choice-grid">${[['None','none'],['Glow','brightness(1.12) saturate(1.25)'],['Dream','blur(.35px) brightness(1.08)'],['Drama','contrast(1.25) saturate(.85)'],['Vintage','sepia(.35) contrast(1.08)'],['Night','brightness(.78) contrast(1.2)']].map(([n,v])=>`<button type="button" data-camera-panel-action="filter" data-value="${v}">${n}</button>`).join('')}</div>`,
    filters:`<p>Select a camera colour filter.</p><div class="v-camera-choice-grid">${VINGUP_CAMERA_FILTERS.map(([n,v])=>`<button type="button" data-camera-panel-action="filter" data-value="${v}">${n}</button>`).join('')}</div>`,
    undo:`<p>Restore the previous camera look, zoom and layout.</p><button type="button" data-camera-panel-action="undo">Undo last change</button><button type="button" data-camera-panel-action="reset">Reset all camera effects</button>`,
    timer:`<p>Choose a countdown before photo capture.</p><div class="v-camera-choice-grid">${[0,3,5,10].map(n=>`<button type="button" data-camera-panel-action="timer" data-value="${n}">${n? n+' seconds':'Off'}</button>`).join('')}</div>`,
    zoom:`<p>Adjust camera zoom.</p><input class="v-camera-zoom-range" aria-label="Camera zoom" type="range" min="1" max="3" step="0.1" value="${vingupCameraZoom}"><p class="v-camera-panel-note">Uses the device camera zoom when supported, otherwise enlarges the live preview.</p>`,
    layout:`<p>Choose a capture layout.</p><div class="v-camera-choice-grid">${[['Single','single'],['Grid','grid'],['Split','split']].map(([n,v])=>`<button type="button" data-camera-panel-action="layout" data-value="${v}">${n}</button>`).join('')}</div>`,
    more:`<p>Additional camera controls.</p><div class="v-camera-choice-grid"><button type="button" data-camera-panel-action="grid">${vingupCameraGrid?'Hide':'Show'} framing grid</button><button type="button" data-camera-panel-action="handsfree">${vingupCameraHandsFree?'Disable':'Enable'} hands-free recording</button><button type="button" data-camera-panel-action="timer-open">Photo timer</button><button type="button" data-camera-panel-action="settings">Camera settings</button></div><p class="v-camera-panel-note">Hands-free recording starts/stops with the shutter tap after you enable it. Recording is limited to 60 seconds per clip.</p>`,
    settings:`<p>Camera permission, microphone permission and front/rear camera are controlled by your browser and device.</p><div class="v-camera-choice-grid"><button type="button" data-camera-panel-action="flip">Switch camera</button><button type="button" data-camera-panel-action="quality">Check camera support</button></div><p class="v-camera-panel-note">Use HTTPS and allow camera/microphone access when prompted.</p>`
  };
  showCameraPanel(({music:'Music',effects:'Effects',filters:'Filters',undo:'Undo',timer:'Timer',zoom:'Zoom',layout:'Layout',more:'More',settings:'Camera settings'})[tool]||'Camera tools',buttons[tool]||buttons.more);
}
async function handleVingupCameraPanelAction(action,value){
  if(action==='close'){closeCameraPanel();return;}
  if(action==='music'){closeCameraPanel();$('#vCameraMusicFile')?.click();return;}
  if(action==='filter'){setCameraFilter(value==='none'?'':value);message('Camera preview effect applied.');return;}
  if(action==='undo'){const previous=vingupCameraUndo.pop();if(!previous){message('No camera changes to undo.');return;}const v=cameraVideo();if(v){v.style.filter=previous.filter;v.style.transform=previous.transform;}vingupCameraGrid=previous.grid;vingupCameraZoom=previous.zoom;vingupCameraLayout=previous.layout;applyCameraGrid();message('Last camera change undone.');return;}
  if(action==='reset'){saveCameraUndo();const v=cameraVideo();if(v){v.style.filter='';v.style.transform='';}vingupCameraZoom=1;vingupCameraLayout='single';vingupCameraGrid=false;applyCameraGrid();closeCameraPanel();message('Camera preview reset.');return;}
  if(action==='timer'){vingupCameraTimer=Number(value)||0;closeCameraPanel();message(vingupCameraTimer?`Photo countdown set to ${vingupCameraTimer} seconds.`:'Photo timer turned off.');return;}
  if(action==='timer-open'){openVingupCameraTool('timer');return;}
  if(action==='layout'){saveCameraUndo();vingupCameraLayout=value;const v=cameraVideo();if(v){v.style.objectFit=value==='split'?'contain':'cover';}closeCameraPanel();message(`${value[0].toUpperCase()+value.slice(1)} layout selected for preview.`);return;}
  if(action==='grid'){saveCameraUndo();vingupCameraGrid=!vingupCameraGrid;applyCameraGrid();openVingupCameraTool('more');return;}
  if(action==='handsfree'){vingupCameraHandsFree=!vingupCameraHandsFree;openVingupCameraTool('more');message(vingupCameraHandsFree?'Hands-free recording enabled. Tap the shutter to start or stop.':'Hands-free recording disabled.');return;}
  if(action==='flip'){closeCameraPanel();vingupCameraFacing=vingupCameraFacing==='environment'?'user':'environment';await startVingupStoryCamera();return;}
  if(action==='quality'){const track=vingupCameraStream?.getVideoTracks?.()[0];message(track?`Camera active: ${track.getSettings().width||'Auto'} × ${track.getSettings().height||'Auto'}.`:'Camera is not active.');return;}
  if(action==='settings'){openVingupCameraTool('settings');return;}
}
function applyCameraGrid(){let grid=$('#vCameraFramingGrid');const shell=$('#vStoryCamera');if(!shell)return;if(vingupCameraGrid){if(!grid){grid=document.createElement('div');grid.id='vCameraFramingGrid';grid.className='v-camera-framing-grid';shell.appendChild(grid);}}else grid?.remove();}
async function applyCameraZoom(value){vingupCameraZoom=Math.max(1,Math.min(3,Number(value)||1));const track=vingupCameraStream?.getVideoTracks?.()[0];const caps=track?.getCapabilities?.();if(track&&caps?.zoom){try{await track.applyConstraints({advanced:[{zoom:Math.min(vingupCameraZoom,caps.zoom.max)}]});}catch(_){}}else{const v=cameraVideo();if(v)v.style.transform=`scale(${vingupCameraZoom})`;}}
function captureCameraPhotoWithTimer(){const delay=vingupCameraTimer;if(!delay){takeVingupCameraPhoto();return;}const status=$('#vCameraStatus');let remaining=delay;if(status)status.textContent=`Photo in ${remaining}…`;const tick=()=>{remaining--;if(remaining<=0){if(status)status.textContent='';takeVingupCameraPhoto();return;}if(status)status.textContent=`Photo in ${remaining}…`;setTimeout(tick,1000);};setTimeout(tick,1000);}

// ==========================================
// DASHBOARD EVENTS
// ==========================================

const VINGUP_THEMES = {
  purple:{name:'Royal Purple',accent:'#9b63ff',accent2:'#c18aff',bg:'#050611',panel:'#111020',card:'#171329',text:'#ffffff',muted:'#b9b2ca',border:'rgba(155,99,255,.25)',light:false},
  blue:{name:'Midnight Blue',accent:'#27b9ff',accent2:'#77d7ff',bg:'#050b18',panel:'#0b1930',card:'#10233e',text:'#f4f9ff',muted:'#a9c2d9',border:'rgba(39,185,255,.25)',light:false},
  emerald:{name:'Emerald',accent:'#28d69a',accent2:'#8cf0c8',bg:'#04110e',panel:'#09231b',card:'#103126',text:'#f2fff9',muted:'#a9cdbd',border:'rgba(40,214,154,.25)',light:false},
  gold:{name:'Royal Gold',accent:'#e8bd62',accent2:'#ffe0a0',bg:'#100d08',panel:'#21190d',card:'#2b2112',text:'#fffaf0',muted:'#d0c1a4',border:'rgba(232,189,98,.28)',light:false},
  pearl:{name:'Pearl White',accent:'#7960c7',accent2:'#a18be8',bg:'#f4f2fa',panel:'#ffffff',card:'#ffffff',text:'#211b30',muted:'#6d667b',border:'rgba(121,96,199,.24)',light:true},
  sunset:{name:'Sunset',accent:'#ff795e',accent2:'#ff9e8c',bg:'#160914',panel:'#291022',card:'#35152b',text:'#fff5f7',muted:'#d6b4c3',border:'rgba(255,121,94,.26)',light:false},
  pink:{name:'Neon Pink',accent:'#ff55b8',accent2:'#ff9bd7',bg:'#100610',panel:'#210d22',card:'#2e1230',text:'#fff5fc',muted:'#d4b3cf',border:'rgba(255,85,184,.26)',light:false},
  ocean:{name:'Ocean',accent:'#36d4cf',accent2:'#8af0e9',bg:'#041316',panel:'#09252a',card:'#103238',text:'#f0ffff',muted:'#a8ccce',border:'rgba(54,212,207,.25)',light:false}
};
function applyVingupTheme(themeId, save=true){
  const theme=VINGUP_THEMES[themeId]||VINGUP_THEMES.purple;
  const root=document.getElementById('vingupApp'); if(!root)return;
  root.dataset.theme=themeId in VINGUP_THEMES?themeId:'purple';
  let style=document.getElementById('vingupUserThemeStyles');
  if(!style){style=document.createElement('style');style.id='vingupUserThemeStyles';document.head.appendChild(style);}
  style.textContent=`#vingupApp{--v-theme-accent:${theme.accent};--v-theme-accent2:${theme.accent2};--v-theme-bg:${theme.bg};--v-theme-panel:${theme.panel};--v-theme-card:${theme.card};--v-theme-text:${theme.text};--v-theme-muted:${theme.muted};--v-theme-border:${theme.border};background:var(--v-theme-bg)!important;color:var(--v-theme-text)!important}
  #vingupApp .v-header,#vingupApp .v-nav,#vingupApp .v-settings-card,#vingupApp .v-card,#vingupApp .v-post,#vingupApp .v-modal-card{background:var(--v-theme-panel)!important;color:var(--v-theme-text)!important;border-color:var(--v-theme-border)!important}
  #vingupApp .v-section,#vingupApp .v-content{background:var(--v-theme-bg)!important;color:var(--v-theme-text)!important}
  #vingupApp .v-muted,#vingupApp .v-settings-card small{color:var(--v-theme-muted)!important}
  #vingupApp .v-gradient,#vingupApp .v-theme-choice[aria-pressed="true"]{background:linear-gradient(110deg,var(--v-theme-accent),var(--v-theme-accent2))!important;color:${theme.light?'#ffffff':'#090611'}!important;border-color:var(--v-theme-accent)!important}
  #vingupApp .v-outline,#vingupApp .v-input,#vingupApp input,#vingupApp textarea,#vingupApp select{border-color:var(--v-theme-border)!important}
  #vingupApp .v-title,#vingupApp a{color:var(--v-theme-accent2)}
  ${theme.light?'#vingupApp .v-input,#vingupApp input,#vingupApp textarea,#vingupApp select{background:#fff!important;color:#211b30!important}#vingupApp .v-outline{color:#4d3a83!important;background:#fff!important}':''}`;
  try{const key='vingupchat_theme_'+(currentUser?.id||'guest');if(save)localStorage.setItem(key,root.dataset.theme);}catch(_){}
  document.querySelectorAll('[data-v-theme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vTheme===root.dataset.theme?'true':'false'));
  const label=document.getElementById('vThemeCurrent');if(label)label.textContent='Current theme: '+theme.name;
}

function setupDashboardEvents() {
  const app = $('#vingupApp');
  if (!app) return;

  app.addEventListener('input', event => {
    if (event.target.matches('#vChannelSearch')) {
      vingupChannelSearch = event.target.value || '';
      renderVingupChannelCards();
    }
  });
  
// ==========================================
  // DASHBOARD CLICK EVENTS
  // ==========================================

  try {
    const savedTheme = localStorage.getItem('vingupchat_theme_' + (currentUser?.id || 'guest')) || 'purple';
    applyVingupTheme(savedTheme, false);
  } catch (_) { applyVingupTheme('purple', false); }

  try {
    const savedPrivacy = JSON.parse(localStorage.getItem('vingupchat_privacy_preferences') || '{}');
    Object.entries(savedPrivacy).forEach(([id, value]) => { const control = document.getElementById(id); if (control && typeof value === 'boolean') control.checked = value; });
  } catch (_) {}

  app.oninput = event => {
    if (event.target.matches('.v-camera-zoom-range')) applyCameraZoom(event.target.value);
    if (event.target.matches('#vSearch')) renderExplore(event.target.value);
    if (event.target.matches('#vMessageSearch')) {
      const query = event.target.value.trim().toLowerCase();
      app.querySelectorAll('[data-message-searchable]').forEach(item => {
        item.hidden = query && !item.textContent.toLowerCase().includes(query);
      });
    }
  };

  app.onchange = event => {
    if (event.target.matches('#vPostMedia')) { const file=event.target.files?.[0]; if(file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) openVingupMediaEditor(file); return; }
    if (event.target.matches('#vCameraMusicFile')) { const file=event.target.files?.[0]; if(file){ const audio=$('#vCameraMusicPreview'); if(audio){ if(audio.dataset.url)URL.revokeObjectURL(audio.dataset.url); audio.dataset.url=URL.createObjectURL(file); audio.src=audio.dataset.url; audio.hidden=false; audio.play().catch(()=>{}); } message('Music preview loaded. Licensed music mixing into recorded video is not connected yet.'); } return; }
    const privacyIds = ['vPrivateAccount','vMessageRequests','vAllowTags','vActivityStatus','vAllowReshare','vAllowDownloads','vCommentFilter','vHideMessagePreviews','vReadReceipts','vDataSaver'];
    if (privacyIds.includes(event.target.id)) {
      const preferences = {};
      privacyIds.forEach(id => { const control = document.getElementById(id); if (control) preferences[id] = !!control.checked; });
      try { localStorage.setItem('vingupchat_privacy_preferences', JSON.stringify(preferences)); } catch (_) {}
      message('Preference saved on this device. Account-wide enforcement still requires secure server policies.');
      return;
    }
    const previewTargets = { vEditAvatar: '#vEditAvatarPreview', vEditCover: '#vEditCoverPreview' };
    if (previewTargets[event.target.id]) {
      const file = event.target.files?.[0]; const host = $(previewTargets[event.target.id]);
      if (file && host && (file.type.startsWith('image/') || (event.target.id === 'vEditAvatar' && file.type.startsWith('video/')))) { const url = URL.createObjectURL(file); if(host.dataset.objectUrl) URL.revokeObjectURL(host.dataset.objectUrl); host.replaceChildren(); const media = file.type.startsWith('video/') ? document.createElement('video') : document.createElement('img'); media.src = url; media.alt = 'Selected profile media preview'; if(media.tagName === 'VIDEO'){media.autoplay=true;media.muted=true;media.loop=true;media.playsInline=true;} host.appendChild(media); host.dataset.objectUrl = url; }
      return;
    }
    if (event.target.matches('#vCameraGallery')) { const picked=event.target.files?.[0]; if(picked){setVingupCapturedFile(picked,picked.name);event.target.value='';} return; }
    if (!event.target.matches('#vCameraMedia')) return;
    const file = event.target.files && event.target.files[0];
    const preview = $('#vCameraPreview');
    const status = $('#vCameraStatus');
    if (!file || !preview) return;
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      if (status) status.textContent = 'Please choose an image or video file.';
      event.target.value = '';
      return;
    }
    const oldUrl = preview.dataset.objectUrl;
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    const url = URL.createObjectURL(file);
    preview.dataset.objectUrl = url;
    preview.replaceChildren();
    let media;
    if (file.type.startsWith('video/')) {
      media = document.createElement('video');
      media.controls = true;
      media.playsInline = true;
      media.muted = true;
    } else {
      media = document.createElement('img');
      media.alt = 'Selected media preview';
    }
    media.src = url;
    preview.appendChild(media);
    preview.hidden = false;
    const selectedMode = app.querySelector('[data-camera-mode].active')?.dataset.cameraMode || 'story';
    const previewLabels = {story:'Story', instants:'Instant', reels:'Reel', post:'Post'};
    if (status) status.textContent = `${file.name} selected for ${previewLabels[selectedMode] || 'creation'}. Preview ready.`;
    const continueButton = app.querySelector('[data-open-post-editor]');
    if (continueButton) continueButton.textContent = selectedMode === 'story' ? 'Continue with Story' : selectedMode === 'instants' ? 'Continue with Instant' : selectedMode === 'reels' ? 'Continue with Reel' : 'Continue with Post';
  };

  app.addEventListener('pointerdown',event=>{const target=event.target.closest('[data-camera-shutter]');if(!target)return;vingupCameraPointerDown=Date.now();target.setPointerCapture?.(event.pointerId);window.vingupCameraHoldTimer=setTimeout(()=>{window.vingupCameraHolding=true;beginVingupVideoRecord();},450);});
  const finishCameraPress=()=>{if(window.vingupCameraHoldTimer)clearTimeout(window.vingupCameraHoldTimer);if(window.vingupCameraHolding){endVingupVideoRecord();window.vingupCameraHolding=false;vingupCameraPointerDown=0;}};
  app.addEventListener('pointerup',finishCameraPress);app.addEventListener('pointercancel',finishCameraPress);app.addEventListener('pointerleave',finishCameraPress);

  // VINGUP FULL-SCREEN CREATE & EDIT STUDIO
  let vingupEditorObjectUrl = null;
  function openVingupMediaEditor(file) {
    if (!file) return;
    if (vingupEditorObjectUrl) URL.revokeObjectURL(vingupEditorObjectUrl);
    vingupEditorObjectUrl = URL.createObjectURL(file);
    document.getElementById('vingupMediaEditor')?.remove();
    const isVideo = file.type.startsWith('video/');
    const draft = (() => { try { return JSON.parse(localStorage.getItem('vingup_create_draft') || '{}'); } catch (_) { return {}; } })();
    const overlay = document.createElement('section');
    overlay.id = 'vingupMediaEditor';
    overlay.className = 'v-editor-fullscreen';
    overlay.innerHTML = `
      <header class="v-editor-top">
        <button type="button" class="v-editor-back" data-editor-action="back" aria-label="Back">←</button>
        <strong>Create &amp; Edit</strong>
        <button type="button" class="v-editor-save" data-editor-action="save">Save</button>
      </header>
      <div class="v-editor-preview-wrap">
        <div class="v-editor-preview-stage" id="vEditorStage">
          ${isVideo ? `<video id="vEditorMedia" src="${vingupEditorObjectUrl}" playsinline preload="metadata"></video>` : `<img id="vEditorMedia" src="${vingupEditorObjectUrl}" alt="Media preview">`}
          <div class="v-editor-text-overlay" id="vEditorTextOverlay"></div>
          <div class="v-editor-sticker-overlay" id="vEditorStickerOverlay"></div>
          <canvas id="vEditorDrawCanvas"></canvas>
        </div>
      </div>
      <div class="v-editor-timeline">
        <button type="button" class="v-editor-play" data-editor-action="play" ${isVideo?'':'disabled'} aria-label="Play or pause">▶</button>
        <div class="v-editor-track"><input id="vEditorSeek" type="range" min="0" max="100" value="0" aria-label="Video position"><small id="vEditorTime">00:00 / 00:00</small></div>
      </div>
      <div class="v-editor-tool-grid">
        <button data-editor-action="trim"><span>✂</span>Trim</button>
        <button data-editor-action="crop"><span>▣</span>Crop</button>
        <button data-editor-action="filters"><span>◉</span>Filters</button>
        <button data-editor-action="text"><span>T</span>Text</button>
        <button data-editor-action="stickers"><span>☻</span>Stickers</button>
        <button data-editor-action="music"><span>♫</span>Music</button>
        <button data-editor-action="effects"><span>✧</span>Effects</button>
        <button data-editor-action="captions"><span>▧</span>Captions</button>
        <button data-editor-action="draw"><span>／</span>Draw</button>
        <button data-editor-action="more"><span>•••</span>More</button>
      </div>
      <div class="v-editor-audio-strip"><span>♫</span><div><b>Audio track</b><small id="vEditorAudioName">Add music or keep original sound</small></div><button type="button" data-editor-action="music">＋</button></div>
      <div class="v-editor-bottom">
        <button type="button" class="v-editor-draft" data-editor-action="draft">Save Draft</button>
        <button type="button" class="v-editor-publish" data-editor-action="publish">Publish</button>
      </div>
      <input type="file" id="vEditorMusicFile" accept="audio/*" hidden>
      <audio id="vEditorMusicPreview" hidden></audio>
    `;
    document.body.appendChild(overlay);
    const media = overlay.querySelector('#vEditorMedia');
    const stage = overlay.querySelector('#vEditorStage');
    const seek = overlay.querySelector('#vEditorSeek');
    const time = overlay.querySelector('#vEditorTime');
    const formatTime = n => { n = Number.isFinite(n) ? n : 0; return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`; };
    if (isVideo) {
      media.addEventListener('loadedmetadata', () => { seek.max = Math.max(1, media.duration || 1); time.textContent = `00:00 / ${formatTime(media.duration)}`; });
      media.addEventListener('timeupdate', () => { seek.value = media.currentTime; time.textContent = `${formatTime(media.currentTime)} / ${formatTime(media.duration)}`; });
      seek.addEventListener('input', () => { media.currentTime = Number(seek.value); });
      media.addEventListener('play', () => { const b=overlay.querySelector('[data-editor-action="play"]'); if(b)b.textContent='Ⅱ'; });
      media.addEventListener('pause', () => { const b=overlay.querySelector('[data-editor-action="play"]'); if(b)b.textContent='▶'; });
    } else { time.textContent = 'PHOTO · READY'; seek.closest('.v-editor-timeline').classList.add('photo-timeline'); }
    const applyFilter = value => {
      const filters = {original:'none', vivid:'saturate(1.45) contrast(1.08)', warm:'sepia(.22) saturate(1.25)', cool:'hue-rotate(12deg) saturate(1.1)', mono:'grayscale(1)', fade:'brightness(1.12) contrast(.82) saturate(.75)'};
      media.style.filter = filters[value] || 'none';
    };
    const action = async name => {
      if (name === 'back') { if (confirm('Close editor? Unsaved edits will be lost.')) overlay.remove(); return; }
      if (name === 'save' || name === 'draft') {
        const draftData = {caption: document.querySelector('#vPostInput')?.value || '', fileName:file.name, savedAt:new Date().toISOString(), filter:media.dataset.filter || 'original'};
        try { localStorage.setItem('vingup_create_draft', JSON.stringify(draftData)); message('Draft details saved on this device. Keep the original media to reopen it.'); } catch (_) { message('Could not save draft on this device.'); }
        return;
      }
      if (name === 'play') { if (!isVideo) return; if (media.paused) await media.play().catch(()=>message('Playback could not start.')); else media.pause(); return; }
      if (name === 'trim') {
        if (!isVideo) { message('Trim is available for videos.'); return; }
        const start = prompt('Trim start time in seconds', '0'); if (start === null) return;
        const end = prompt(`Trim end time in seconds (video length ${formatTime(media.duration)})`, String(media.duration || 0)); if (end === null) return;
        const a=Number(start), b=Number(end);
        if (!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=a||b>(media.duration||Infinity)) { message('Enter a valid trim range.'); return; }
        media.dataset.trimStart=String(a); media.dataset.trimEnd=String(b);
        media.currentTime=a; message(`Trim range marked: ${formatTime(a)}–${formatTime(b)}. Export trimming is not yet connected.`); return;
      }
      if (name === 'crop') {
        const v=prompt('Choose crop: original, square, portrait or story','original'); if(!v)return;
        const ratio={original:'auto',square:'1 / 1',portrait:'4 / 5',story:'9 / 16'}[v.toLowerCase()];
        if(!ratio){message('Choose original, square, portrait or story.');return;}
        stage.style.aspectRatio=ratio; stage.classList.toggle('v-editor-crop-fill',v.toLowerCase()!=='original'); return;
      }
      if (name === 'filters') {
        const v=prompt('Filter: original, vivid, warm, cool, mono or fade','vivid'); if(!v)return;
        if(!['original','vivid','warm','cool','mono','fade'].includes(v.toLowerCase())){message('Unknown filter.');return;}
        media.dataset.filter=v.toLowerCase(); applyFilter(v.toLowerCase()); return;
      }
      if (name === 'text') {
        const value=prompt('Text to place over your media',''); if(value!==null) overlay.querySelector('#vEditorTextOverlay').textContent=value; return;
      }
      if (name === 'stickers') {
        const v=prompt('Enter a sticker or emoji','✨'); if(v) overlay.querySelector('#vEditorStickerOverlay').textContent=v; return;
      }
      if (name === 'music') { overlay.querySelector('#vEditorMusicFile').click(); return; }
      if (name === 'effects') {
        const v=prompt('Effect: none, glow, soft or dramatic','glow'); if(!v)return;
        stage.classList.remove('effect-glow','effect-soft','effect-dramatic');
        if(['glow','soft','dramatic'].includes(v)) stage.classList.add('effect-'+v);
        else if(v!=='none') message('Choose glow, soft, dramatic or none.'); return;
      }
      if (name === 'captions') {
        const v=prompt('Add caption text',''); if(v!==null){ const input=document.querySelector('#vPostInput'); if(input)input.value=v; message('Caption added to your post.'); } return;
      }
      if (name === 'draw') {
        const canvas=overlay.querySelector('#vEditorDrawCanvas'), ctx=canvas.getContext('2d');
        const rect=stage.getBoundingClientRect(); canvas.width=rect.width*devicePixelRatio; canvas.height=rect.height*devicePixelRatio;
        canvas.style.width=rect.width+'px'; canvas.style.height=rect.height+'px'; ctx.scale(devicePixelRatio,devicePixelRatio); ctx.strokeStyle='#b45cff';ctx.lineWidth=4;ctx.lineCap='round';
        let drawing=false;
        canvas.style.pointerEvents='auto';
        canvas.onpointerdown=e=>{drawing=true;const r=canvas.getBoundingClientRect();ctx.beginPath();ctx.moveTo(e.clientX-r.left,e.clientY-r.top);canvas.setPointerCapture(e.pointerId);};
        canvas.onpointermove=e=>{if(!drawing)return;const r=canvas.getBoundingClientRect();ctx.lineTo(e.clientX-r.left,e.clientY-r.top);ctx.stroke();};
        canvas.onpointerup=()=>drawing=false;
        message('Draw on the preview with your finger.'); return;
      }
      if (name === 'more') {
        const v=prompt('More tools:\\n1 - Mirror preview\\n2 - Reset adjustments\\n3 - Clear overlay text/sticker\\n4 - Toggle original video sound','1');
        if(v==='1')media.style.transform=media.style.transform?'':'scaleX(-1)';
        if(v==='2'){media.style.filter='none';media.style.transform='';stage.style.aspectRatio='';stage.className='v-editor-preview-stage';media.dataset.filter='original';}
        if(v==='3'){overlay.querySelector('#vEditorTextOverlay').textContent='';overlay.querySelector('#vEditorStickerOverlay').textContent='';}
        if(v==='4'&&isVideo)media.muted=!media.muted;
        return;
      }
      if (name === 'publish') {
        const postInput=document.querySelector('#vPostInput');
        const mediaInput=document.querySelector('#vPostMedia');
        const publish=document.querySelector('#vPublish');
        if(!mediaInput||!publish){message('Post publishing form is unavailable.');return;}
        try { const dt=new DataTransfer();dt.items.add(file);mediaInput.files=dt.files; } catch(_){ message('Please select this media again in the post form.');return; }
        if(postInput && !postInput.value.trim() && draft.caption) postInput.value=draft.caption;
        overlay.remove();
        document.querySelector('#vCreateChooser')?.setAttribute('hidden','');
        document.querySelector('#vCreateEditor')?.removeAttribute('hidden');
        publish.click();
        return;
      }
    };
    overlay.addEventListener('click', e => { const btn=e.target.closest('[data-editor-action]'); if(btn) action(btn.dataset.editorAction); });
    overlay.querySelector('#vEditorMusicFile').addEventListener('change', e => {
      const audio=e.target.files?.[0]; if(!audio)return;
      const audioEl=overlay.querySelector('#vEditorMusicPreview'); audioEl.src=URL.createObjectURL(audio);
      overlay.querySelector('#vEditorAudioName').textContent=audio.name;
      audioEl.play().catch(()=>{}); message('Music preview loaded. Audio mixing into the exported video is not connected yet.');
    });
    if (draft.caption && !document.querySelector('#vPostInput')?.value) {
      const input=document.querySelector('#vPostInput'); if(input)input.value=draft.caption;
    }
  }

  app.onclick = async event => {
    const profileStat = event.target.closest('[data-profile-stat]');
    if (profileStat) {
      const kind = profileStat.dataset.profileStat;
      if (kind === 'posts') { renderProfileGrid('posts'); $('#vProfileGrid')?.scrollIntoView({behavior:'smooth',block:'start'}); return; }
      const field = kind === 'followers' ? 'follower_id' : 'followed_id';
      const matchField = kind === 'followers' ? 'followed_id' : 'follower_id';
      const {data: rows,error} = await db.from('follows').select(field).eq(matchField,currentUser.id).limit(100);
      if (error) { message('Could not load ' + kind + ': ' + error.message); return; }
      const ids = (rows||[]).map(row=>row[field]).filter(Boolean);
      if (!ids.length) { message('No ' + kind + ' yet.'); return; }
      const {data: people, error: peopleError} = await db.from('profiles').select('username,display_name').in('id',ids);
      if (peopleError) { message('Could not load account names: ' + peopleError.message); return; }
      const names=(people||[]).map(person=>(person.display_name||person.username||'Vingup user')+' (@'+(person.username||'user')+')');
      window.alert((kind==='followers'?'Followers':'Following')+'\n\n'+names.join('\n')); return;
    }
    const profileAction = event.target.closest('[data-profile-action]');
    if (profileAction) {
      if (profileAction.dataset.profileAction === 'invite') {
        const inviteUrl = location.href.split('#')[0];
        const inviteText = 'Join me on Vingup Chat — connect, create and share: ' + inviteUrl;
        if (navigator.share) { try { await navigator.share({title:'Join Vingup Chat', text:inviteText, url:inviteUrl}); } catch (_) {} }
        else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(inviteText); message('Invite link copied. Share it with your friends.'); }
        else { window.prompt('Copy your Vingup Chat invite link:', inviteText); }
      } else if (profileAction.dataset.profileAction === 'share') {
        const url = location.href.split('#')[0] + '#profile';
        if (navigator.share) { try { await navigator.share({title:'Vingup Chat profile', text:'Connect with me on Vingup Chat', url}); } catch (_) {} }
        else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); message('Profile link copied.'); }
        else message('Profile link: ' + url);
      } else if (profileAction.dataset.profileAction === 'more') {
        const choice = prompt('Profile options\\n1. Edit profile\\n2. Settings & Privacy\\n3. Copy profile link\\n4. Log out', '1');
        if (choice === '1') app.querySelector('[data-settings-action="edit-profile"]')?.click();
        if (choice === '2') switchTab('settings');
        if (choice === '3') { const url=location.href.split('#')[0]+'#profile'; if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);message('Profile link copied.');} }
        if (choice === '4') $('#vLogout')?.click();
      }
      return;
    }
    const exploreCategory = event.target.closest('[data-explore-category]');
    if (exploreCategory) {
      window.vingupExploreCategory = exploreCategory.dataset.exploreCategory || 'trending';
      app.querySelectorAll('[data-explore-category]').forEach(b => b.classList.toggle('active', b === exploreCategory));
      renderExplore($('#vSearch')?.value || '');
      return;
    }
    if (event.target.closest('[data-explore-see-all]')) {
      window.vingupExploreCategory = 'trending';
      app.querySelectorAll('[data-explore-category]').forEach(b => b.classList.toggle('active', b.dataset.exploreCategory === 'trending'));
      const search = $('#vSearch'); if (search) search.value = '';
      renderExplore('');
      return;
    }
    if (event.target.closest('[data-close-public-profile]')) { const m=$('#vPublicProfileModal'); if(m)m.hidden=true; return; }
    const profileLink=event.target.closest('[data-open-user-profile]');
    if(profileLink){ openVingupPublicProfile(profileLink.dataset.openUserProfile,profileLink.dataset.profileChannel==='1'); return; }
    const profileFollow=event.target.closest('[data-profile-follow]');
    if(profileFollow){
      const targetId=profileFollow.dataset.profileFollow; const isChannel=profileFollow.dataset.profileChannel==='1';
      if(!currentUser?.id || targetId===currentUser.id)return;
      profileFollow.disabled=true;
      try{
        const {data:existing,error:lookupError}=await db.from('follows').select('followed_id').eq('follower_id',currentUser.id).eq('followed_id',targetId).maybeSingle();
        if(lookupError)throw lookupError;
        if(existing){const {error}=await db.from('follows').delete().eq('follower_id',currentUser.id).eq('followed_id',targetId);if(error)throw error;syncVingupFollowUI(targetId,false,isChannel);profileFollow.textContent=isChannel?'Subscribe':'Follow';}
        else{const {error}=await db.from('follows').insert({follower_id:currentUser.id,followed_id:targetId});if(error && !/duplicate|already exists/i.test(error.message||''))throw error;syncVingupFollowUI(targetId,true,isChannel);profileFollow.textContent=isChannel?'Unsubscribe':'Unfollow';}
      }catch(err){console.error('Profile follow update failed',err);message('Could not update follow status. Check your connection and permissions.');}
      finally{profileFollow.disabled=false;} return;
    }
    if (event.target.closest('[data-reels-retry]')) { loadReels(window.vingupReelFeedMode || 'for_you'); return; }
    if (event.target.closest('[data-camera-close]')) { stopVingupStoryCamera(); $('#vStoryCamera').hidden=true; $('#vCreateChooser').hidden=true; switchTab(vingupCameraPreviousTab || 'reels'); return; }
    if (event.target.closest('[data-camera-gallery]')) { $('#vCameraGallery')?.click(); return; }
    if (event.target.closest('[data-camera-flip]')) { vingupCameraFacing=vingupCameraFacing==='environment'?'user':'environment'; startVingupStoryCamera(); return; }
    const cameraTool=event.target.closest('[data-camera-tool]');
    if(cameraTool){ openVingupCameraTool(cameraTool.dataset.cameraTool); return; }
    const cameraPanelAction=event.target.closest('[data-camera-panel-action]');
    if(cameraPanelAction){ handleVingupCameraPanelAction(cameraPanelAction.dataset.cameraPanelAction, cameraPanelAction.dataset.value || ''); return; }
    if(event.target.matches('#vCameraMusicFile')){ const file=event.target.files?.[0]; if(file){ const audio=$('#vCameraMusicPreview'); if(audio){ if(audio.dataset.url)URL.revokeObjectURL(audio.dataset.url); audio.dataset.url=URL.createObjectURL(file); audio.src=audio.dataset.url; audio.hidden=false; audio.play().catch(()=>{}); } message('Music preview loaded. Licensed music mixing into recorded video is not connected yet.'); } return; }
    const shutter=event.target.closest('[data-camera-shutter]');
    if(shutter && event.type==='click'){if(vingupCameraHandsFree){if(vingupCameraRecorder&&vingupCameraRecorder.state!=='inactive')endVingupVideoRecord();else beginVingupVideoRecord();}else if(Date.now()-vingupCameraPointerDown<450)captureCameraPhotoWithTimer();return;}
    const cameraMode=event.target.closest('[data-camera-mode]');
    if(cameraMode){app.querySelectorAll('[data-camera-mode]').forEach(b=>b.classList.toggle('active',b.dataset.cameraMode===cameraMode.dataset.cameraMode));updateVingupCameraMode(cameraMode.dataset.cameraMode);if(cameraMode.dataset.cameraMode==='story')startVingupStoryCamera();else{stopVingupStoryCamera();$('#vStoryCamera').hidden=true;$('#vCreateLegacy').hidden=false;}return;}
    const feedFollowButton = event.target.closest('[data-feed-follow]');
    if (feedFollowButton) {
      const feedPost = posts[Number(feedFollowButton.dataset.feedFollow)];
      if (!feedPost || !currentUser?.id || feedPost.author_id === currentUser.id) return;
      feedFollowButton.disabled = true;
      try {
        if (feedPost.is_followed) {
          const { error } = await db.from('follows').delete().eq('follower_id', currentUser.id).eq('followed_id', feedPost.author_id);
          if (error) throw error;
          feedPost.is_followed = false;
        } else {
          const { error } = await db.from('follows').insert({ follower_id: currentUser.id, followed_id: feedPost.author_id });
          if (error && !/duplicate|already exists/i.test(error.message || '')) throw error;
          feedPost.is_followed = true;
        }
        feedFollowButton.textContent = feedPost.is_channel
          ? (feedPost.is_followed ? 'Unsubscribe' : 'Subscribe')
          : (feedPost.is_followed ? 'Unfollow' : 'Follow');
        feedFollowButton.classList.toggle('is-following', feedPost.is_followed);
        syncVingupFollowUI(feedPost.author_id, feedPost.is_followed, feedPost.is_channel);
      } catch (error) {
        console.error('Feed follow/subscribe error:', error);
        message('Could not update this creator. Please try again.');
      } finally { feedFollowButton.disabled = false; }
      return;
    }
    const postMore = event.target.closest('[data-post-more]');
    if (postMore) {
      const index = Number(postMore.dataset.postMore);
      const post = posts[index];
      const menu = app.querySelector(`[data-post-menu="${index}"]`);
      if (menu) menu.hidden = !menu.hidden;
      return;
    }
    const postMenuAction = event.target.closest('[data-post-menu-action]');
    if (postMenuAction) {
      const index = Number(postMenuAction.dataset.postIndex);
      const action = postMenuAction.dataset.postMenuAction;
      const post = posts[index];
      const menu = app.querySelector(`[data-post-menu="${index}"]`);
      if (menu) menu.hidden = true;
      if (!post) return;
      if (action === 'delete' && post.author_id === currentUser?.id) {
        const deleteButton = app.querySelector(`[data-delete="${index}"]`);
        if (deleteButton) deleteButton.click();
      } else if (action === 'save') {
        const saveButton = app.querySelector(`[data-save="${index}"]`);
        if (saveButton) saveButton.click();
      } else if (action === 'copy') {
        try { await navigator.clipboard.writeText(location.href.split('#')[0] + '#post-' + post.id); message('Post link copied.'); } catch (_) { message('Copy is unavailable in this browser.'); }
      } else if (action === 'report') { message('Report service is not connected yet. No report was sent.'); }
      else if (action === 'not-interested') { const card = app.querySelector(`[data-post-index="${index}"]`); if (card) card.hidden = true; message('Post hidden in this session.'); }
      return;
    }
    const themeChoice = event.target.closest('[data-v-theme]');
    if (themeChoice) { applyVingupTheme(themeChoice.dataset.vTheme, true); message((VINGUP_THEMES[themeChoice.dataset.vTheme]?.name || 'Theme') + ' theme applied.'); return; }
    const settingsAction = event.target.closest('[data-settings-action]');
    if (settingsAction) {
      const action = settingsAction.dataset.settingsAction;
      if (action === 'edit-profile') { switchTab('profile-editor'); return; }
      const settingsInfo = {
        'help':'Help & Support: browse FAQs, report a problem or contact the Vingup support team.',
        'privacy-centre':'Privacy Centre: manage private account, activity status, message requests, comments, mentions and story audience. Preferences are currently saved on this device.',
        'account-status':'Account Status: no account restrictions are currently displayed by this web build. A live status review requires a connected moderation service.',
        'pulse':'Vingup Chat Pulse: community conversations are not enabled in this build yet.',
        'create':'Vingup Chat Create: open the Create tab to start a post or reel.',
        'more-services':'More Vingup Chat services: creator tools and additional services will appear here as they are released.',
        'creator-earnings':'Creator Earnings: earnings and withdrawals are not enabled. No balance or payout is being represented.',
        'add-profile':'Add profile: additional profiles require a separate account/profile backend and are not enabled in this build.',
        'login-activity':'Login activity: this device is using the current signed-in browser session. A complete device history requires server-side session logging.',
        'security-checkup':'Security checkup: use a unique password, keep your email secure and sign out on shared devices. Multi-factor authentication availability depends on the connected auth provider.',
        'your-information':'Your information: account export and deletion requests require a secure backend workflow. No export has been created.',
        'story-audience':'Story audience: audience choices are not yet enforced by a story publishing backend.',
        'discoverability':'Profile discoverability: this preference will be saved locally; search indexing and visibility enforcement require backend support.',
        'content-preferences':'Content preferences: recommendation topics and ranking controls are not yet connected to the feed recommendation service.',
        'language':'Language and translations: English is the current interface language. Additional translations are not installed in this build.',
        'notification-preferences':'Notification preferences: choose browser permission below. Per-event push preferences require a push notification service.',
        'storage':'Storage and downloads: browser-managed storage is used. Clear site data only from your browser settings; this may sign you out.',
        'community-guidelines':'Community Guidelines: be respectful, do not harass, impersonate, threaten or share illegal or non-consensual content. Report content that may put people at risk.',
        'privacy-terms':'Privacy Policy & Terms: the final public legal documents must be published and linked before launch. This screen is not a substitute for those documents.'
      };
      if (settingsInfo[action]) { message(settingsInfo[action]); return; }
      if (action === 'account-switch') { if (confirm('Sign out of this account so you can sign in to another Vingup Chat account?')) { const {error}=await db.auth.signOut(); if(error) message('Sign out failed: '+error.message); else message('Signed out. You can now sign in with another account.'); } return; }
      if (action === 'logout') { if (confirm('Log out of Vingup Chat on this device?')) { const {error}=await db.auth.signOut(); if(error) message('Log out failed: '+error.message); } return; }
      if (action === 'device-permissions') { const parts=[]; try { if(navigator.permissions?.query) { for(const name of ['camera','microphone','geolocation','notifications']) { try { const status=await navigator.permissions.query({name}); parts.push(name+': '+status.state); } catch(_){} } } } catch(_){} message(parts.length ? 'Device permission status — '+parts.join(' · ') : 'Camera, microphone and photo access are managed by your browser/device. Open the browser site settings to review permissions.'); return; }
      if (action === 'notifications') {
        if (!('Notification' in window)) { message('This browser does not support web notifications.'); return; }
        if (Notification.permission === 'granted') { message('Browser notifications are already allowed. App push delivery still needs server configuration.'); return; }
        const permission = await Notification.requestPermission();
        message(permission === 'granted' ? 'Browser notification permission granted. Push delivery still needs server configuration.' : 'Notification permission was not granted. You can change it in browser settings.'); return;
      }

      if (action === 'ai-help') { openHelpDesk('ai'); return; }
      if (action === 'manual-help') { openHelpDesk('manual'); return; }
      if (action === 'email') { const nextEmail = prompt('Enter the new email address:'); if (nextEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) { const { error } = await db.auth.updateUser({ email: nextEmail }); message(error ? 'Email update failed: ' + error.message : 'Check your new inbox to confirm the email change.'); } return; }
      if (action === 'password') { const nextPassword = prompt('Enter a new password (at least 8 characters):'); if (nextPassword && nextPassword.length >= 8) { const { error } = await db.auth.updateUser({ password: nextPassword }); message(error ? 'Password update failed: ' + error.message : 'Password updated.'); } return; }
      if (action === 'save-profile') {
        const username = ($('#vEditUsername')?.value || '').trim().replace(/^@/, '');
        const display_name = ($('#vEditDisplayName')?.value || '').trim();
        const bio = ($('#vEditBio')?.value || '').trim();
        if (!username || !/^[a-zA-Z0-9_.]{3,30}$/.test(username)) { message('Username must be 3–30 letters, numbers, dots or underscores.'); return; }
        const avatarFile = $('#vEditAvatar')?.files?.[0]; const coverFile = $('#vEditCover')?.files?.[0];
        const updates = {id:currentUser.id,username,display_name,bio};
        try {
          if (avatarFile) {
            if (!avatarFile.type.startsWith('image/') && !avatarFile.type.startsWith('video/')) throw new Error('Choose an image or video for your profile media.');
            const ext = (avatarFile.name.split('.').pop() || (avatarFile.type.startsWith('video/')?'mp4':'jpg')).toLowerCase().replace(/[^a-z0-9]/g,'');
            const path = `${currentUser.id}/profile-${Date.now()}.${ext}`;
            const {error:uploadError}=await db.storage.from('avatars').upload(path,avatarFile,{upsert:true,contentType:avatarFile.type});
            if(uploadError) throw uploadError; updates.avatar_path=path;
          }
          if (coverFile) {
            if (!coverFile.type.startsWith('image/')) throw new Error('Cover photo must be an image.');
            const ext=(coverFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
            const path=`${currentUser.id}/cover-${Date.now()}.${ext}`;
            const {error:uploadError}=await db.storage.from('avatars').upload(path,coverFile,{upsert:true,contentType:coverFile.type});
            if(uploadError) throw uploadError;
            const url=db.storage.from('avatars').getPublicUrl(path).data?.publicUrl;
            if(url) localStorage.setItem('vingupchat_profile_cover_'+currentUser.id,url);
          }
          const {error}=await db.from('profiles').upsert(updates,{onConflict:'id'});
          if(error) throw error;
          message('Profile saved successfully.'); await loadProfileOverview(); switchTab('profile');
        } catch(error) { message('Profile save failed: '+(error?.message||'Please try again.')); }
        return;
      }
      if (action === 'delete-account') {
        const first = confirm('Delete your Vingup Chat account? This is permanent and may remove your profile, posts and account access.');
        if (!first) return;
        const second = prompt('For your safety, account deletion must be completed through the verified account-deletion process. Type DELETE to view the next step.');
        if (second === 'DELETE') message('Your account has NOT been deleted. Secure permanent deletion needs a server-side Supabase Edge Function with identity verification and data-cleanup rules; it cannot safely be performed from this browser. Contact Vingup Chat Support to request deletion.');
        return;
      }
      if (action === 'blocked') { message('Blocked-account management needs a secure moderation table and policies.'); return; }
      if (action === 'report') { message('Safety reports need a protected report-submission service.'); return; }
      if (action === 'faq') {
        openHelpDesk('manual');
        const title = $('#vHelpTitle'); const intro = $('#vHelpIntro'); const conversation = $('#vHelpConversation');
        if (title) title.textContent = 'Help articles & FAQs';
        if (intro) intro.textContent = 'Quick answers for common Vingup Chat questions.';
        if (conversation) conversation.innerHTML = '<strong>Account & sign-in</strong><p>Use your verified email and password. Use Forgot password on the sign-in screen to request a reset link.</p><strong>Privacy</strong><p>Privacy switches currently save on this device. Server-side enforcement is still being connected.</p><strong>Posts & Reels</strong><p>Posts and Reels use the connected account services. Stories, Instants, Live and some creator tools are not yet enabled for publishing.</p><strong>Messages & Channels</strong><p>Chat, groups and channel subscriptions will appear when their protected services are connected.</p>';
        return;
      }
      if (action === 'appearance') {
        const current = localStorage.getItem('vingupchat_appearance') || 'dark';
        const next = current === 'dark' ? 'dim' : 'dark';
        localStorage.setItem('vingupchat_appearance', next);
        const root = $('#vingupApp');
        if (root) root.dataset.appearance = next;
        message(next === 'dim' ? 'Dim appearance selected on this device.' : 'Dark appearance selected on this device.');
        return;
      }
      if (action === 'data') {
        const mediaCount = (posts || []).filter(post => !!post.media_url).length;
        message(`This session has loaded ${(posts || []).length} posts, including ${mediaCount} media posts. Data saver and download controls will be added with media delivery settings.`);
        return;
      }
      if (action === 'about') { message('Vingup Chat · Create · Connect · Inspire. Developed in India. You are using the current web build.'); return; }
      if (action.startsWith('owner40-')) {
        const key = action.slice('owner40-'.length);
        if (key === 'refresh') { await refreshVingupOwnerControlStatus(); return; }
        if (key === 'audit') { await loadVingupOwnerAuditLog(); return; }
        await openVingupOwnerControlEditor(key);
        return;
      }
      if (action.startsWith('owner-')) {
        // Do not trust the hidden UI state: re-check the protected owner RPC for each action.
        const ownerVerified = await verifyVingupOwnerAccess();
        if (!ownerVerified) { message('Owner access is not verified.'); return; }
        const planned = ['owner-b2b-music','owner-promotions','owner-gifts','owner-monetisation','owner-partners','owner-analytics'];
        const labels = {
          'owner-reports':'Moderation queue, reports and appeals', 'owner-verification':'Creator and business verification review',
          'owner-restrictions':'Global user restriction policies', 'owner-maintenance':'Maintenance mode and service status',
          'owner-notices':'In-app announcements and push notices', 'owner-features':'Feature rollout and beta access',
          'owner-data':'Data requests, exports and retention', 'owner-legal':'Policies, safety rules and compliance',
          'owner-branding':'Branding, app icon and owner notice badge'
        };
        if (action === 'owner-add-option') {
          const name = (prompt('Name this new owner-only option:') || '').trim();
          if (!name) return;
          const host = $('#vOwnerCustomOptions');
          if (!host) return;
          const item = document.createElement('button');
          item.type = 'button'; item.className = 'v-owner-custom-option'; item.textContent = name + ' · Planned';
          item.addEventListener('click', () => message('“' + name + '” is a local owner-menu preview. Backend setup and audit logging are required before activation.'));
          host.appendChild(item);
          message('Owner-only option added to this session preview. It is not yet saved to the server.');
          return;
        }
        if (action === 'owner-admob') { message('Google AdMob is reserved for the verified owner. Integration is coming later and requires official ad SDK setup, app/ad unit IDs, consent management, test ads and policy checks. No ads are active.'); return; }
        if (planned.includes(action)) { message('Coming soon: this business feature is planned and not active. It requires licensed providers, secure backend controls and compliance checks.'); return; }
        message((labels[action] || 'Owner control') + ' is a protected control area. Before activation it needs server-side authorization, fresh owner re-authentication, audit logging and role-tested policies. No live setting was changed.'); return;
      }
      message('This setting will be connected when its secure service is configured.'); return;
    }
    const helpMode = event.target.closest('[data-help-mode]');
    if (helpMode) { openHelpDesk(helpMode.dataset.helpMode); return; }
    if (event.target.closest('[data-open-camera]')) {
      const trigger = event.target.closest('[data-open-camera]');
      const chooser = $('#vCreateChooser');
      const editor = $('#vCreateEditor');
      if (chooser) chooser.hidden = false;
      if (editor) editor.hidden = true;
      const preferredMode = trigger.dataset.cameraDefault || 'story';
      vingupCameraPreviousTab = app.querySelector('.v-section.active')?.id?.replace('tab-', '') || 'reels';
      app.querySelectorAll('[data-camera-mode]').forEach(button => button.classList.toggle('active', button.dataset.cameraMode === preferredMode));
      updateVingupCameraMode(preferredMode);
      switchTab('create');
      if (preferredMode === 'story') startVingupStoryCamera();
      else { $('#vStoryCamera').hidden=true; $('#vCreateLegacy').hidden=false; stopVingupStoryCamera(); }
      return;
    }
    if (event.target.closest('[data-open-post-editor]')) {
      const chooser = $('#vCreateChooser');
      const editor = $('#vCreateEditor');
      const selectedMode = app.querySelector('[data-camera-mode].active')?.dataset.cameraMode || 'post';
      const cameraInput = $('#vCameraMedia');
      const selectedFile = cameraInput?.files?.[0] || null;
      if (selectedMode === 'reels') {
        if (chooser) chooser.hidden = true;
        switchTab('reels');
        openReelUploadForm();
        if (selectedFile) {
          const reelInput = $('#vReelVideo');
          if (reelInput) {
            try {
              const transfer = new DataTransfer();
              transfer.items.add(selectedFile);
              reelInput.files = transfer.files;
            } catch (_) {
              message('Your video is previewed in the camera. Please select it once more in the Reel upload form.');
            }
          }
        }
        return;
      }
      if (selectedMode === 'story' || selectedMode === 'instants') {
        if (!selectedFile) {
          if (cameraInput) cameraInput.click();
          return;
        }
        message(`${selectedMode === 'story' ? 'Story' : 'Instant'} preview is ready. Publishing is not connected yet because the secure stories/instants upload tables and storage policies are not configured. Your selected media has not been uploaded.`);
        return;
      }
      if (selectedMode === 'live') {
        message('Live streaming is not enabled yet. A streaming service and secure backend setup are required.');
        return;
      }
      if (selectedMode !== 'post') {
        message('Choose Post, Story, Instants, Reels or Live to continue.');
        return;
      }
      if (chooser) chooser.hidden = true;
      if (editor) editor.hidden = false;
      if (selectedFile) {
        openVingupMediaEditor(selectedFile);
        const postInput = $('#vPostMedia');
        if (postInput) {
          try {
            const transfer = new DataTransfer();
            transfer.items.add(selectedFile);
            postInput.files = transfer.files;
          } catch (_) {
            message('Your media is previewed in the camera. Please choose it again in the Post editor.');
          }
        }
      }
      return;
    }
    const channelCategory = event.target.closest('[data-channel-category]');
    if (channelCategory) {
      vingupChannelCategory = channelCategory.dataset.channelCategory || 'all';
      app.querySelectorAll('[data-channel-category]').forEach(button => button.classList.toggle('active', button === channelCategory));
      renderVingupChannelCards(); return;
    }
    if (event.target.closest('[data-channel-focus-search]')) { const wrap=$('.v-channel-search-wrap'); wrap?.classList.toggle('is-open'); if(wrap?.classList.contains('is-open')) $('#vChannelSearch')?.focus(); return; }
    const channelSelect=event.target.closest('[data-channel-select]');
    if(channelSelect){vingupSelectedChannel=channelSelect.dataset.channelSelect;renderVingupChannelCards();return;}
    if (event.target.closest('[data-channel-retry]')) { loadVingupChannels(); return; }
    const channelOpen = event.target.closest('[data-channel-open]');
    if (channelOpen) { openVingupPublicProfile(channelOpen.dataset.channelOpen, true); return; }
    const channelSubscribe = event.target.closest('[data-channel-subscribe]');
    if (channelSubscribe) {
      const targetId = channelSubscribe.dataset.channelSubscribe;
      if (!currentUser?.id || targetId === currentUser.id) { message('Sign in with another account to subscribe to this channel.'); return; }
      channelSubscribe.disabled = true;
      try {
        const {data:existing,error:lookupError} = await db.from('follows').select('followed_id').eq('follower_id',currentUser.id).eq('followed_id',targetId).maybeSingle();
        if (lookupError) throw lookupError;
        if (existing) {
          const {error} = await db.from('follows').delete().eq('follower_id',currentUser.id).eq('followed_id',targetId); if(error) throw error;
          document.querySelectorAll(`[data-channel-subscribe=\"${targetId}\"]`).forEach(button=>{button.textContent='Subscribe';button.classList.remove('is-subscribed');}); message('Channel subscription removed.');
        } else {
          const {error} = await db.from('follows').insert({follower_id:currentUser.id,followed_id:targetId}); if(error && !/duplicate|already exists/i.test(error.message||'')) throw error;
          document.querySelectorAll(`[data-channel-subscribe=\"${targetId}\"]`).forEach(button=>{button.textContent='Subscribed';button.classList.add('is-subscribed');}); message('Subscribed to channel.');
        }
      } catch(error) { console.error('Channel subscribe error:',error); message('Could not update subscription. Check follow permissions.'); }
      finally { channelSubscribe.disabled = false; }
      return;
    }
    const channelContent = event.target.closest('[data-channel-content]');
    if (channelContent) {
      app.querySelectorAll('[data-channel-content]').forEach(button => button.classList.toggle('active',button===channelContent));
      const tab = channelContent.dataset.channelContent; vingupChannelContentTab=tab; renderVingupChannelContent(tab); return;
    }
    const messageView = event.target.closest('[data-message-view]');
    if (messageView) {
      const view = messageView.dataset.messageView;
      app.querySelectorAll('[data-message-view]').forEach(button => { const active = button === messageView; button.classList.toggle('active', active); button.setAttribute('aria-selected', String(active)); });
      const content = $('#vMessageContent');
      if (content) renderMessageView(view);
      return;
    }
    const messageAction = event.target.closest('[data-message-action]');
    if (messageAction) {
      const action = messageAction.dataset.messageAction;
      if (action === 'search') {
        const wrap = $('#vMessageSearchWrap');
        if (wrap) { wrap.classList.remove('v-message-search-collapsed'); $('#vMessageSearch')?.focus(); }
      } else if (action === 'search-close') {
        const wrap = $('#vMessageSearchWrap');
        if (wrap) { wrap.classList.add('v-message-search-collapsed'); const input=$('#vMessageSearch'); if(input) input.value=''; }
      } else if (action === 'people' || action === 'channels' || action === 'compose') {
        switchTab('explore');
        if (action === 'compose') message('Choose a person in Explore to start a conversation. Secure direct messaging is not connected yet.');
      } else {
        message('Group creation needs the secure group and membership tables. Existing account data has not been changed.');
      }
      return;
    }
        // REELS FEED TABS
    const feedTab = event.target.closest('[data-reel-feed]');

    if (feedTab) {
      const mode = feedTab.dataset.reelFeed;
      loadReels(mode);
      return;
    }

    // CLOSE REEL COMMENTS
    if (event.target.closest('[data-comments-close]')) {
      closeReelComments();
      return;
    }

    // COMMENT FORM SUBMIT IS HANDLED SEPARATELY
    if (event.target.closest('#vCommentsForm')) {
      return;
    }

    const exploreOpen = event.target.closest('[data-explore-open]');
    if (exploreOpen) { const index = Number(exploreOpen.dataset.exploreOpen); switchTab('home'); requestAnimationFrame(() => document.querySelector(`.v-post[data-post-index="${index}"]`)?.scrollIntoView({behavior:'smooth',block:'center'})); return; }

    const profileHighlight = event.target.closest('[data-profile-highlight]');
    if (profileHighlight) { message('Create a ' + profileHighlight.dataset.profileHighlight + ' story highlight after publishing a story.'); return; }

    const profileView = event.target.closest('[data-profile-view]');
    if (profileView) {
      app.querySelectorAll('[data-profile-view]').forEach(button => { const active = button === profileView; button.classList.toggle('active', active); button.setAttribute('aria-selected', String(active)); });
      renderProfileGrid(profileView.dataset.profileView);
      return;
    }

    // NAVIGATION
    const tab = event.target.closest('[data-tab]');

    if (tab) {
      switchTab(tab.dataset.tab);
      return;
    }

    const goto = event.target.closest('[data-goto]');

    if (goto) {
      switchTab(goto.dataset.goto);
      return;
    }

    // FOLLOW / UNFOLLOW THE CREATOR OF A REEL USING THE EXISTING follows TABLE
    const reelFollowButton = event.target.closest('[data-reel-follow]');
    if (reelFollowButton) {
      const reel = reels[Number(reelFollowButton.dataset.reelFollow)];
      if (!reel || !currentUser) return;
      if (reel.user_id === currentUser.id) {
        message('You cannot follow your own account.');
        return;
      }
      reelFollowButton.disabled = true;
      try {
        if (reel.is_followed) {
          const { error } = await db.from('follows').delete()
            .eq('follower_id', currentUser.id).eq('followed_id', reel.user_id);
          if (error) throw error;
          reel.is_followed = false;
        } else {
          const { error } = await db.from('follows').insert({
            follower_id: currentUser.id, followed_id: reel.user_id
          });
          if (error) throw error;
          reel.is_followed = true;
        }
        reelFollowButton.textContent = reel.is_channel ? (reel.is_followed ? 'Unsubscribe' : 'Subscribe') : (reel.is_followed ? 'Unfollow' : 'Follow');
        syncVingupFollowUI(reel.user_id, reel.is_followed, reel.is_channel);
        reelFollowButton.classList.toggle('is-following', reel.is_followed);
      } catch (error) {
        console.error('Reel follow error:', error);
        message('Could not update Follow. Please check your connection or account permissions.');
      } finally {
        reelFollowButton.disabled = false;
      }
      return;
    }

    // REEL LIKE / UNLIKE
    const reelLikeButton = event.target.closest('[data-reel-like]');

    if (reelLikeButton) {

      const reel = reels[Number(reelLikeButton.dataset.reelLike)];

      if (!reel || !currentUser) return;

      reelLikeButton.disabled = true;

      try {

        if (reel.is_liked) {

          const { error } = await db
            .from('reel_likes')
            .delete()
            .eq('reel_id', reel.id)
            .eq('user_id', currentUser.id);

          if (error) throw error;

          reel.is_liked = false;
          reel.like_count = Math.max(0, (reel.like_count || 0) - 1);

          message('Like removed.');

        } else {

          const { error } = await db
            .from('reel_likes')
            .insert({
              reel_id: reel.id,
              user_id: currentUser.id
            });

          if (error) throw error;

          reel.is_liked = true;
          reel.like_count = (reel.like_count || 0) + 1;

          message('Reel liked! ❤️');
        }

        reelLikeButton.innerHTML = `
          ${reel.is_liked ? '❤️' : '♡'}
          <small>${reel.like_count} Likes</small>
        `;

      } catch (error) {

        console.error('Reel like error:', error);
        message('Like failed: ' + error.message);

      } finally {
        reelLikeButton.disabled = false;
      }

      return;
    }

    // REEL COMMENTS
    const reelCommentButton = event.target.closest('[data-reel-comment]');

    if (reelCommentButton) {

      const reel = reels[Number(reelCommentButton.dataset.reelComment)];

      if (!reel || !currentUser) return;

      openReelComments(reel);
      return;
    }
    // SAVE / UNSAVE REEL
    const reelSaveButton = event.target.closest('[data-reel-save]');

    if (reelSaveButton) {

      const reel = reels[Number(reelSaveButton.dataset.reelSave)];

      if (!reel || !currentUser) return;

      reelSaveButton.disabled = true;

      try {

        if (reel.is_saved) {

          const { error } = await db
            .from('reel_saves')
            .delete()
            .eq('reel_id', reel.id)
            .eq('user_id', currentUser.id);

          if (error) throw error;

          reel.is_saved = false;

          reelSaveButton.innerHTML = '♧<small>Save</small>';

          message('Reel removed from saved items.');

        } else {

          const { error } = await db
            .from('reel_saves')
            .upsert(
              {
                reel_id: reel.id,
                user_id: currentUser.id
              },
              {
                onConflict: 'reel_id,user_id',
                ignoreDuplicates: true
              }
            );

          if (error) throw error;

          reel.is_saved = true;

          reelSaveButton.innerHTML = '🔖<small>Saved</small>';

          message('Reel saved successfully! 🔖');
        }

      } catch (error) {

        console.error('Reel save error:', error);
        message('Save failed: ' + error.message);

      } finally {

        reelSaveButton.disabled = false;

      }

      return;
    }
    
   // REEL SHARE
    const reelShareButton = event.target.closest('[data-reel-share]');

    if (reelShareButton) {

      const reel = reels[Number(reelShareButton.dataset.reelShare)];

      if (!reel) return;

     const shareData = {
  title: 'Vingup Chat Reel',
  text: reel.caption || 'Watch this Reel on Vingup Chat!',
  url: window.location.origin +
    window.location.pathname +
    '?reel=' + encodeURIComponent(reel.id)
};

      try {

        if (navigator.share) {

          await navigator.share(shareData);

        } else if (navigator.clipboard) {

          await navigator.clipboard.writeText(
            shareData.text + ' ' + shareData.url
          );

          message('Share link copied!');

        } else {

          message('Sharing is not supported on this device.');
        }

      } catch (error) {

        if (error.name !== 'AbortError') {
          message('Share failed: ' + error.message);
        }
      }

      return;
    }

    // REEL MORE MENU: local hide, shareable link, and honest report-service notice.
    const reelMoreButton = event.target.closest('[data-reel-more]');
    if (reelMoreButton) {
      const index = Number(reelMoreButton.dataset.reelMore);
      const menu = app.querySelector(`[data-reel-menu="${index}"]`);
      if (menu) menu.hidden = !menu.hidden;
      return;
    }
    const reelMenuAction = event.target.closest('[data-reel-menu-action]');
    if (reelMenuAction) {
      const index = Number(reelMenuAction.dataset.reelIndex);
      const reel = reels[index];
      const menu = app.querySelector(`[data-reel-menu="${index}"]`);
      if (menu) menu.hidden = true;
      if (!reel) return;
      const action = reelMenuAction.dataset.reelMenuAction;
      if (action === 'copy') {
        const url = `${location.origin}${location.pathname}?reel=${encodeURIComponent(reel.id)}`;
        try {
          if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); message('Reel link copied.'); }
          else { window.prompt('Copy this Reel link:', url); }
        } catch (_) { window.prompt('Copy this Reel link:', url); }
      } else if (action === 'not-interested') {
        const card = app.querySelector(`[data-reel-id="${CSS.escape(String(reel.id))}"]`);
        if (card) card.remove();
        message('Reel hidden for this session.');
      } else if (action === 'report') {
        message('Reporting is not connected to a protected moderation service yet. No report was submitted.');
      }
      return;
    }

    // OPEN REEL UPLOAD
    if (event.target.closest('[data-reel-upload]')) {
      openReelUploadForm();
      return;
    }

    // CANCEL REEL UPLOAD
    if (event.target.closest('[data-reel-cancel]')) {
      window.vingupReelUploadOpen = false;
      loadReels();
      return;
    }

    // PROFILE
    if (event.target.closest('#vProfileButton')) {
      switchTab('profile');
      return;
    }

    // LOGOUT
    if (event.target.closest('#vLogout')) {

      const { error } = await db.auth.signOut();

      if (error) {
        message(error.message);
        return;
      }

      currentUser = null;

      app.remove();

      openModal('login');

      message('You have logged out.');

      return;
    }

    // POST LIKE / UNLIKE
    const like = event.target.closest('[data-like]');

    if (like) {

      const post = posts[Number(like.dataset.like)];

      if (!post || !currentUser) return;

      try {

        if (post.likedByMe) {

          const { error } = await db
            .from('post_likes')
            .delete()
            .eq('post_id', post.id)
            .eq('user_id', currentUser.id);

          if (error) throw error;

        } else {

          const { error } = await db
            .from('post_likes')
            .insert({
              post_id: post.id,
              user_id: currentUser.id
            });

          if (error) throw error;
        }

        await loadPermanentPosts();

      } catch (error) {

        console.error('Like error:', error);
        message('Like failed: ' + error.message);

      }

      return;
    }

    // POST SAVE / UNSAVE (stored on this device until a saved-post backend is configured)
    const postSaveButton = event.target.closest('[data-save]');
    if (postSaveButton) {
      const post = posts[Number(postSaveButton.dataset.save)];
      if (!post) return;
      const saved = getVingupSavedPostIds().has(String(post.id));
      const nextSaved = !saved;
      try {
        setVingupPostSaved(post.id, nextSaved);
        postSaveButton.classList.toggle('is-saved', nextSaved);
        postSaveButton.setAttribute('aria-pressed', String(nextSaved));
        message(nextSaved ? 'Post saved on this device.' : 'Post removed from saved items.');
      } catch (error) {
        message('Could not save this post on this device.');
      }
      return;
    }

    // POST COMMENT
    const comment = event.target.closest('[data-comment]');

    if (comment) {

      const post = posts[Number(comment.dataset.comment)];

      if (!post || !currentUser) return;

      const text = prompt('Write your comment:');

      if (!text || !text.trim()) return;

      try {

        const { error } = await db
          .from('comments')
          .insert({
            post_id: post.id,
            author_id: currentUser.id,
            body: text.trim()
          });

        if (error) throw error;

        await loadPermanentPosts();

        message('Comment added successfully!');

      } catch (error) {

        console.error('Comment error:', error);
        message('Comment failed: ' + error.message);

      }

      return;
    }
    // POST SHARE
    const share = event.target.closest('[data-share]');

    if (share) {

      const post = posts[Number(share.dataset.share)];

      if (!post || !currentUser) return;

      try {

        const { error } = await db
          .from('post_shares')
          .upsert(
            {
              post_id: post.id,
              user_id: currentUser.id
            },
            {
              onConflict: 'user_id,post_id',
              ignoreDuplicates: true
            }
          );

        if (error) throw error;

        await loadPermanentPosts();

        const shareData = {
          title: 'Vingup Chat',
          text: post.text || 'Check out this post on Vingup Chat!',
          url: window.location.href
        };

        if (navigator.share) {

          try {
            await navigator.share(shareData);
          } catch (shareError) {

            if (shareError.name !== 'AbortError') {
              message('Share count saved, but sharing was cancelled.');
            }
          }

        } else if (navigator.clipboard) {

          await navigator.clipboard.writeText(
            shareData.text + ' ' + shareData.url
          );

          message('Post link copied!');

        } else {

          message('Share count saved.');
        }

      } catch (error) {

        console.error('Share error:', error);
        message('Share failed: ' + error.message);

      }

      return;
    }

    // DELETE OWN POST
    const deleteButton = event.target.closest('[data-delete]');

    if (deleteButton) {

      const post = posts[Number(deleteButton.dataset.delete)];

      if (!post || post.author_id !== currentUser?.id) {
        message('You can only delete your own posts.');
        return;
      }

      if (!confirm('Are you sure you want to delete this post?')) {
        return;
      }

      try {

        const { error } = await db
          .from('posts')
          .delete()
          .eq('id', post.id)
          .eq('author_id', currentUser.id);

        if (error) throw error;

        if (post.media_path) {

          const { error: mediaError } = await db.storage
            .from('post-media')
            .remove([post.media_path]);

          if (mediaError) {
            console.warn('Post deleted, but media cleanup failed:', mediaError);
          }
        }

        await loadPermanentPosts();

        message('Your post has been deleted.');

      } catch (error) {

        console.error('Delete post error:', error);
        message('Delete failed: ' + error.message);

      }

      return;
    }

    // PUBLISH REEL
    if (event.target.closest('#vReelPublish')) {

      const videoInput = $('#vReelVideo');
      const captionInput = $('#vReelCaption');
      const visibilityInput = $('#vReelVisibility');

      const file = videoInput?.files?.[0];
      const caption = captionInput?.value.trim() || '';
      const visibility = visibilityInput?.value || 'public';

      if (!file) {
        message('Please select a video first.');
        return;
      }

      if (!file.type.startsWith('video/')) {
        message('Please select a valid video.');
        return;
      }

      if (file.size > 100 * 1024 * 1024) {
        message('Video must be smaller than 100 MB.');
        return;
      }

      let videoPath = null;

      try {

        message('Uploading your Reel...');

        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        );

        videoPath = currentUser.id + '/' +
          Date.now() + '-' + safeName;

        const { error: uploadError } = await db.storage
          .from('reel-media')
          .upload(videoPath, file, {
            contentType: file.type,
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { error: reelError } = await db
          .from('reels')
          .insert({
            user_id: currentUser.id,
            video_path: videoPath,
            caption: caption,
            visibility: visibility,
            shared_to_home: false
          });

        if (reelError) throw reelError;

        message('Your Reel was published successfully! 🎬');

        window.vingupReelUploadOpen = false;
        await loadReels();

      } catch (error) {

        console.error('Reel upload error:', error);

        if (videoPath) {
          await db.storage
            .from('reel-media')
            .remove([videoPath]);
        }

        message('Reel upload failed: ' + error.message);

      }

      return;
      }
    // PUBLISH NORMAL POST
    if (event.target.closest('#vPublish')) {

      const input = $('#vPostInput');
      const mediaInput = $('#vPostMedia');
      const visibilityInput = $('#vPostVisibility');

      if (!input || !mediaInput || !visibilityInput || !currentUser) {
        message('Post form is unavailable.');
        return;
      }

      const text = input.value.trim();
      const file = mediaInput.files[0];
      const visibility = visibilityInput.value;

      if (!text && !file) {
        message('Write something or select a photo/video.');
        return;
      }

      if (text.length > 5000) {
        message('Your post is too long.');
        return;
      }

      if (
        file &&
        !file.type.startsWith('image/') &&
        !file.type.startsWith('video/')
      ) {
        message('Please select an image or video.');
        return;
      }

      let mediaPath = null;
      let mediaType = null;

      try {

        message('Publishing your post...');

        if (file) {

          mediaType = file.type.startsWith('video/')
            ? 'video'
            : 'image';

          const safeName = file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            '_'
          );

          mediaPath = currentUser.id + '/' +
            Date.now() + '-' + safeName;

          const { error: uploadError } = await db.storage
            .from('post-media')
            .upload(mediaPath, file, {
              contentType: file.type,
              upsert: false
            });

          if (uploadError) throw uploadError;
        }

        const { error: postError } = await db
          .from('posts')
          .insert({
            author_id: currentUser.id,
            body: text,
            media_path: mediaPath,
            media_type: mediaType,
            visibility: visibility
          });

        if (postError) throw postError;

        input.value = '';
        mediaInput.value = '';

        await loadPermanentPosts();

        switchTab('home');

        message('Your post was published successfully! ❤️');

      } catch (error) {

        console.error('Publish error:', error);

        if (mediaPath) {
          await db.storage
            .from('post-media')
            .remove([mediaPath]);
        }

        message('Post failed: ' + error.message);

      }

      return;
    }

  };

  // ==========================================
  // REEL COMMENTS FORM
  // ==========================================

  app.onsubmit = async event => {

  if (event.target.id === 'vHelpForm') {
    event.preventDefault();
    const input = $('#vHelpInput'); const conversation = $('#vHelpConversation');
    if (!input?.value.trim()) return;
    const line = document.createElement('p'); line.textContent = 'You: ' + input.value.trim();
    conversation?.appendChild(line); input.value = '';
    message('Help Desk is a preview. Connect the support/AI service to send this request.');
    return;
  }

  if (event.target.id !== 'vCommentsForm') return;

  event.preventDefault();

  const input = $('#vCommentsInput');
  if (!input) return;

  const body = input.value.trim();

  if (!activeCommentReel || !body || !currentUser) return;

  const sendButton = event.target.querySelector('button[type="submit"]');

  if (sendButton.disabled) return;
  sendButton.disabled = true;

  try {
    const { error } = await db
      .from('reel_comments')
      .insert({
        reel_id: activeCommentReel.id,
        user_id: currentUser.id,
        body
      });

    if (error) throw error;

    input.value = '';
    await loadReelComments();

    message('Comment posted! 💬');

  } catch (error) {
    console.error('Comment submit error:', error);
    message('Comment failed: ' + error.message);

  } finally {
    sendButton.disabled = false;
  }
};
      }
        
// ==========================================
// AUTH SESSION MANAGEMENT
// ==========================================
              

db.auth.onAuthStateChange((event, session) => {

if (event === 'PASSWORD_RECOVERY') {
recoveryMode = true;

setTimeout(() => {
  showRecoveryScreen();
}, 100);

return;

}

if (event === 'SIGNED_IN' ||
event === 'INITIAL_SESSION' ||
event === 'TOKEN_REFRESHED' ||
event === 'USER_UPDATED') {

if (session && !recoveryMode) {
  showAccount(session);
}

}

if (event === 'SIGNED_OUT') {
currentUser = null;

const app = $('#vingupApp');
if (app) app.remove();

}

});

// ==========================================
// RESTORE EXISTING SESSION
// ==========================================

async function restoreSession() {

try {
const { data, error } = await db.auth.getSession();

if (error) throw error;

if (data.session && !recoveryMode) {
  showAccount(data.session);
}

} catch (error) {
console.error('Session restore error:', error);
}

}

// ==========================================
 // START APP
 // ==========================================

async function startVingup() {
  const hash = window.location.hash || '';

  if (hash.includes('type=recovery')) {
    recoveryMode = true;
  }

  await restoreSession();

  // Create dashboard history entry after session restoration
  if (!recoveryMode) {
    const { data, error } = await db.auth.getSession();

    if (!error && data.session) {
      history.pushState(
        { vingupDashboard: true },
        '',
        window.location.href
      );
    }
  }
}

// KEEP DASHBOARD OPEN ON ANDROID BACK BUTTON
window.addEventListener('popstate', async () => {
  const { data, error } = await db.auth.getSession();

  if (!error && data.session) {
    // Preserve the currently open screen.
    // Do not rebuild the dashboard.
    history.pushState(
      { vingupDashboard: true },
      '',
      window.location.href
    );
  }
});

startVingup();

// ==========================================
// END VINGUP CHAT
// ==========================================


// VINGUP CHAT — SCREEN SWIPES, DOUBLE-TAP LIKES AND MEDIA CONTROLS
function setupVingupGestures() {
  const app = document.getElementById('vingupApp'); if (!app || app.dataset.gesturesReady) return; app.dataset.gesturesReady='1';
  const tabs=['home','explore','reels','messages','profile']; let sx=0,sy=0,st=0;
  let pullStartY = 0, pullStartX = 0, pullArmed = false, refreshing = false;
  const refreshCurrentScreen = async () => {
    if (refreshing) return;
    refreshing = true;
    try {
      const active = app.querySelector('.v-section.active')?.id || 'tab-home';
      if (active === 'tab-reels') await loadReels(window.vingupReelFeedMode || 'for_you');
      else if (active === 'tab-home') await loadPermanentPosts();
      else if (active === 'tab-profile') await loadProfileOverview();
      else if (active === 'tab-explore') await renderExplore($('#vSearch')?.value || '');
      else if (active === 'tab-settings') await verifyVingupOwnerAccess();
      else { await loadPermanentPosts(); await loadProfileOverview(); }
      message(' refreshed');
    } catch (error) { message('Refresh failed: ' + (error?.message || 'Please try again.')); }
    finally { refreshing = false; }
  };
  app.addEventListener('touchstart', e => {
    const t=e.changedTouches[0]; sx=t.clientX; sy=t.clientY; st=Date.now();
    const active = app.querySelector('.v-section.active');
    const scrollArea = e.target.closest('.v-reels-stream,.v-content');
    const atTop = !scrollArea || scrollArea.scrollTop <= 0;
    pullArmed = atTop && !!active && ['tab-home','tab-reels','tab-explore','tab-profile','tab-settings'].includes(active.id);
    pullStartY=t.clientY; pullStartX=t.clientX;
  },{passive:true});
  app.addEventListener('touchend', e => {
    const t=e.changedTouches[0];
    if (pullArmed && t.clientY-pullStartY>95 && Math.abs(t.clientX-pullStartX)<65 && Date.now()-st<1200) { pullArmed=false; refreshCurrentScreen(); return; }
    pullArmed=false;
  },{passive:true});
  app.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy; if(Math.abs(dx)<85||Math.abs(dx)<Math.abs(dy)*1.35||Date.now()-st>800)return;
    if(e.target.closest('input,textarea,select,video,.v-comments-sheet,.v-reels-stream,.v-stories')) return;
    const active=app.querySelector('.v-nav button.active')?.dataset.tab||'home'; const i=tabs.indexOf(active); if(i<0)return; const next=dx<0?Math.min(tabs.length-1,i+1):Math.max(0,i-1); if(next!==i)switchTab(tabs[next]);
  },{passive:true});
  // Single tap toggles playback only after the double-tap window closes.
  // Double tap cancels playback toggling and likes without undoing an existing like.
  let lastMediaTap = { time: 0, x: 0, y: 0, target: null };
  let pendingMediaTap = null;
  const likeMedia = target => {
    const postStage = target.closest('[data-post-media]');
    if (postStage) {
      const index = Number(postStage.dataset.postMedia);
      if (Number.isInteger(index)) window.handlePostDoubleTap(index);
      return;
    }
    const reelVideo = target.closest('[data-reel-doubletap]');
    if (reelVideo) {
      const like = reelVideo.closest('.v-reel-stage')?.querySelector('[data-reel-like]');
      if (like && !like.disabled) {
        const index = Number(like.dataset.reelLike);
        if (!reels[index]?.is_liked) like.click();
      }
    }
  };
  app.addEventListener('pointerdown', event => {
    if (event.target.closest('button,a,input,textarea,select,.v-comments-sheet')) return;
    const media = event.target.closest('[data-post-media],[data-reel-doubletap]');
    if (!media) return;
    const now = Date.now();
    const closeEnough = Math.hypot(event.clientX-lastMediaTap.x,event.clientY-lastMediaTap.y) < 48;
    if (lastMediaTap.target === media && now-lastMediaTap.time < 330 && closeEnough) {
      if (pendingMediaTap) clearTimeout(pendingMediaTap);
      pendingMediaTap = null;
      likeMedia(media);
      lastMediaTap = {time:0,x:0,y:0,target:null};
    } else {
      if (pendingMediaTap) clearTimeout(pendingMediaTap);
      lastMediaTap = {time:now,x:event.clientX,y:event.clientY,target:media};
      pendingMediaTap = setTimeout(() => {
        const video = media.matches('[data-reel-doubletap]') ? media : media.querySelector('video');
        if (video) { if (video.paused) video.play().catch(() => {}); else video.pause(); }
        pendingMediaTap = null;
      }, 340);
    }
  }, {passive:true});
}
