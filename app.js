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
        <button class="v-icon" type="button" data-tab="notifications" aria-label="Notifications">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>
        </button>
      </div>
    </header>

    <main class="v-content">

      <section id="tab-home" class="v-section active">

        <div class="v-home-heading"><h2 class="v-title">Home</h2></div>
        <div class="v-stories" aria-label="Stories">
          <button class="v-story-item" type="button" data-open-camera><span class="v-story-ring v-story-add">＋</span><small>Your Story</small></button>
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

    <button class="v-reels-camera" type="button" data-open-camera data-camera-default="reels" aria-label="Open creation camera">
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

      <section id="tab-explore" class="v-section">

        <h2 class="v-title">Explore 🌎</h2>

        <div class="v-card">

          <input
            id="vSearch"
            class="v-input"
            placeholder="Search Vingup Chat">

          <p class="v-muted">
            Discover posts and communities.
          </p>

        </div>

        <div id="vExploreResults"></div>

      </section>

      <section id="tab-create" class="v-section">

        <div class="v-create-chooser" id="vCreateChooser" hidden>
          <h2 class="v-title">Create something ✨</h2>
          <p class="v-muted">Choose what you want to share.</p>
          <div class="v-camera-modes" role="group" aria-label="Create type">
            <button type="button" data-camera-mode="post" class="active">Post</button>
            <button type="button" data-camera-mode="story">Story</button>
            <button type="button" data-camera-mode="instants">Instants</button>
            <button type="button" data-camera-mode="reels">Reels</button>
            <button type="button" data-camera-mode="live">Live</button>
          </div>
          <div class="v-card v-create-mode-info">
            <h3 id="vCameraModeTitle">Create a Post</h3>
            <p id="vCameraModeDescription" class="v-muted">Share a photo, video or update with your community.</p>
            <input id="vCameraMedia" class="v-input" type="file" accept="image/*,video/*" capture="environment" hidden>
            <div id="vCameraPreview" class="v-camera-preview" hidden></div>
            <p id="vCameraStatus" class="v-muted v-camera-status" aria-live="polite"></p>
            <button class="v-gradient" type="button" data-open-post-editor>Continue</button>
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

        <div class="v-messages-heading">
          <h2 class="v-title">Messages</h2>
          <button class="v-icon" type="button" aria-label="Find people to message" data-message-action="people">✎</button>
        </div>

        <div class="v-message-tabs" role="tablist" aria-label="Message types">
          <button type="button" class="active" data-message-view="chats">Chats</button>
          <button type="button" data-message-view="groups">Groups</button>
          <button type="button" data-message-view="channels">Channels</button>
        </div>

        <div class="v-message-search">
          <span>⌕</span>
          <input id="vMessageSearch" type="search" placeholder="Search messages">
        </div>

        <div class="v-message-empty" id="vMessageContent" data-message-content="chats" aria-live="polite">
          <div class="v-message-empty-icon">▣</div>
          <h3>Your chats</h3>
          <p class="v-muted">Your conversations will appear here when messaging is connected.</p>
          <button type="button" class="v-message-cta" data-message-action="people">Find people</button>
        </div>

      </section>

      <section id="tab-profile" class="v-section">

        <div class="v-profile-heading"><h2 class="v-title">Profile</h2><button class="v-icon" type="button" aria-label="Settings and privacy" data-tab="settings">⚙</button></div>
        <div id="vProfileOverview" class="v-profile-overview">
          <div class="v-profile-top">
            <div class="v-avatar v-profile-avatar">${escapeHTML(username.charAt(0).toUpperCase())}</div>
            <div class="v-profile-identity"><h2>${escapeHTML(username)}</h2><p class="v-muted">${escapeHTML(email)}</p></div>
          </div>
          <div class="v-profile-stats"><div><strong id="vProfilePostCount">0</strong><span>Posts</span></div><div><strong>—</strong><span>Followers</span></div><div><strong>—</strong><span>Following</span></div></div>
          <p class="v-muted v-profile-bio">Create · Connect · Inspire</p>
          <div class="v-profile-tools"><button type="button" class="v-gradient" data-settings-action="edit-profile">Edit profile</button><button type="button" class="v-outline" data-tab="settings">Settings &amp; Privacy</button></div>
          <div class="v-profile-tabs"><button type="button" class="active" data-profile-view="posts">Posts</button><button type="button" data-profile-view="reels">Reels</button><button type="button" data-profile-view="saved">Saved</button></div>
          <div id="vProfileGrid" class="v-profile-grid"><p class="v-muted">Your posts will appear here.</p></div>
        </div>
        <button class="v-gradient" id="vLogout">Log out</button>

      </section>

    </main>

      <section id="tab-settings" class="v-section">
        <div class="v-settings-heading"><button class="v-back" type="button" data-tab="profile">‹ Profile</button><h2 class="v-title">Settings &amp; Privacy</h2></div>
        <div class="v-settings-card">
          <h3>Profile &amp; Account</h3>
          <button type="button" data-settings-action="edit-profile">Edit profile · Photo · Background · Bio</button>
          <button type="button" data-settings-action="email">Gmail &amp; email address</button>
          <button type="button" data-settings-action="password">Password &amp; security</button>
        </div>
        <div class="v-settings-card">
          <h3>Privacy &amp; Restrictions</h3>
          <label class="v-setting-toggle"><span>Private account</span><input type="checkbox" id="vPrivateAccount"></label>
          <label class="v-setting-toggle"><span>Allow message requests</span><input type="checkbox" id="vMessageRequests" checked></label>
          <label class="v-setting-toggle"><span>Allow tags and mentions</span><input type="checkbox" id="vAllowTags" checked></label>
          <label class="v-setting-toggle"><span>Show activity status</span><input type="checkbox" id="vActivityStatus" checked></label>
          <label class="v-setting-toggle"><span>Allow others to share my posts</span><input type="checkbox" id="vAllowReshare" checked></label>
          <label class="v-setting-toggle"><span>Allow downloads of my videos</span><input type="checkbox" id="vAllowDownloads"></label>
          <label class="v-setting-toggle"><span>Filter offensive comments</span><input type="checkbox" id="vCommentFilter" checked></label>
          <label class="v-setting-toggle"><span>Hide message previews in notifications</span><input type="checkbox" id="vHideMessagePreviews"></label>
          <button type="button" data-settings-action="blocked">Blocked &amp; restricted accounts</button>
          <button type="button" data-settings-action="report">Report a problem / safety centre</button>
          <p class="v-muted">These controls are currently interface preferences. Enforcement across all devices requires secure database policies and server-side moderation rules.</p>
        </div>
        <div class="v-settings-card">
          <h3>Help Desk</h3>
          <button type="button" data-settings-action="ai-help">✦ AI Help Desk</button>
          <button type="button" data-settings-action="manual-help">Contact human support</button>
          <button type="button" data-settings-action="faq">Help articles &amp; FAQs</button>
        </div>
        <div class="v-settings-card">
          <h3>App Preferences</h3>
          <button type="button" data-settings-action="notifications">Notifications</button>
          <button type="button" data-settings-action="appearance">Appearance &amp; language</button>
          <button type="button" data-settings-action="data">Data usage &amp; downloads</button>
          <button type="button" data-settings-action="about">About Vingup Chat · Version · Legal</button>
        </div>
        <div class="v-settings-card v-owner-card" id="vOwnerSettings" hidden>
          <h3>♛ Owner Control Centre</h3>
          <p class="v-muted">Visible only when the secure owner verification succeeds.</p>
          <button type="button" data-settings-action="owner-users">User restrictions &amp; moderation</button>
          <button type="button" data-settings-action="owner-badges">Official / owner badge settings</button>
          <button type="button" data-settings-action="owner-app">App controls &amp; feature switches</button>
          <button type="button" data-settings-action="owner-audit">Security &amp; audit log</button>
          <h3>Platform Safety &amp; Operations</h3>
          <button type="button" data-settings-action="owner-reports">Reports, appeals &amp; moderation queue</button>
          <button type="button" data-settings-action="owner-verification">Creator / business verification review</button>
          <button type="button" data-settings-action="owner-restrictions">Global user restriction policies</button>
          <button type="button" data-settings-action="owner-maintenance">Maintenance mode &amp; service status</button>
          <button type="button" data-settings-action="owner-notices">In-app announcements &amp; push notices</button>
          <h3>Product &amp; Governance</h3>
          <button type="button" data-settings-action="owner-features">Feature rollout &amp; beta access</button>
          <button type="button" data-settings-action="owner-data">Data requests, exports &amp; retention</button>
          <button type="button" data-settings-action="owner-legal">Policies, safety rules &amp; compliance</button>
          <button type="button" data-settings-action="owner-branding">Branding, app icon &amp; owner notice badge</button>
          <h3>Business &amp; Creator Partnerships</h3>
          <button type="button" data-settings-action="owner-b2b-music">♫ B2B Music Library · Licensing partnerships · Coming soon</button>
          <p class="v-muted">Plan music-provider and label partnerships, commercial-use licences, territory rules, royalty reporting, takedown handling and approved song catalogue management. No copyrighted music will be enabled without the required licences.</p>
          <h3>Advertising &amp; Revenue (Owner only)</h3>
          <button type="button" data-settings-action="owner-admob">Google AdMob · Ad units, placements &amp; revenue · Coming soon</button>
          <p class="v-muted">Owner-only planning controls for banner, interstitial, rewarded and native ad placements; test mode; app IDs; ad-unit IDs; consent and age-appropriate ad settings; revenue reports. No ads are served until the Android/iOS SDKs, consent flow and platform policies are configured.</p>
          <h3>Promotions, Gifts &amp; Monetisation</h3>
          <button type="button" data-settings-action="owner-promotions">Promotions &amp; sponsored campaigns · Coming soon</button>
          <button type="button" data-settings-action="owner-gifts">Virtual gifts &amp; creator rewards · Coming soon</button>
          <button type="button"
          data-settings-action="owner-monetisation">Creator earnings, fees &amp; payout controls · Coming soon</button>
          <button type="button" data-settings-action="owner-partners">Business accounts &amp; brand partnerships · Coming soon</button>
          <button type="button" data-settings-action="owner-analytics">Platform analytics &amp; campaign reports · Coming soon</button>
          <h3>Extend Owner Centre</h3>
          <button type="button" data-settings-action="owner-add-option">＋ Add a new owner option</button>
          <div id="vOwnerCustomOptions" class="v-owner-custom-options" aria-live="polite"></div>
          <p class="v-muted">Custom options added here are a local preview only. Before they become shared platform controls, they must be saved through a protected owner-only backend with audit logging and server-side authorization.</p>
          <p class="v-muted">Future owner tools will require protected server-side permissions, owner re-authentication, audit logs, fraud checks, clear user disclosures and applicable payment/tax compliance. These are planning controls only; they do not activate billing, gifts, music licences or payouts.</p>
        </div>
      </section>

      <section id="tab-profile-editor" class="v-section">
        <div class="v-settings-heading"><button class="v-back" type="button" data-tab="profile">‹ Profile</button><h2 class="v-title">Edit Profile</h2></div>
        <div class="v-settings-card">
          <label>Profile photo<input class="v-input" type="file" id="vEditAvatar" accept="image/*"></label>
          <div id="vEditAvatarPreview" class="v-edit-preview"></div>
          <label>Profile background photo<input class="v-input" type="file" id="vEditCover" accept="image/*"></label>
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

      <button class="active" type="button" data-tab="home" aria-label="Home">
        <span>⌂</span>Home
      </button>

      <button type="button" data-tab="explore" aria-label="Explore">
        <span>⌕</span>Explore
      </button>

      <button class="v-nav-create" type="button" data-tab="reels" aria-label="Reels">
        <span>V</span>
      </button>

      <button type="button" data-tab="messages" aria-label="Messages">
        <span>▣</span>Messages
      </button>

      <button type="button" data-tab="profile" aria-label="Profile">
        <span>♙</span>Profile
      </button>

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
    return isOwner;
  } catch (_) {
    panel.hidden = true;
    panel.setAttribute('aria-hidden', 'true');
    return false;
  }
}
function openHelpDesk(mode='ai') {
  switchTab('helpdesk');
  const title = $('#vHelpTitle');
  const intro = $('#vHelpIntro');
  if (title) title.textContent = mode === 'manual' ? 'Contact human support' : 'AI Help Desk';
  if (intro) intro.textContent = mode === 'manual' ? 'Describe your issue for the support team.' : 'Ask a question about using Vingup Chat.';
}

// ==========================================
// PROFILE OVERVIEW — EXISTING PROFILE/FOLLOW DATA
// ==========================================
async function loadProfileOverview() {
  if (!currentUser) return;
  try {
    const [profileResult, postCountResult, followerResult, followingResult] = await Promise.all([
      db.from('profiles').select('username, display_name, avatar_path').eq('id', currentUser.id).maybeSingle(),
      db.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', currentUser.id),
      db.from('follows').select('follower_id', { count: 'exact', head: true }).eq('followed_id', currentUser.id),
      db.from('follows').select('followed_id', { count: 'exact', head: true }).eq('follower_id', currentUser.id)
    ]);
    if (profileResult.error) throw profileResult.error;
    const profile = profileResult.data || {};
    const displayName = profile.display_name || profile.username || currentUser.email?.split('@')[0] || 'Vingup User';
    const username = profile.username ? '@' + profile.username : currentUser.email || '';
    const identity = $('#vProfileOverview .v-profile-identity');
    if (identity) identity.innerHTML = `<h2>${escapeHTML(displayName)}</h2><p class="v-muted">${escapeHTML(username)}</p>`;
    const editName = $('#vEditDisplayName');
    const editUsername = $('#vEditUsername');
    if (editName && !editName.value) editName.value = profile.display_name || '';
    if (editUsername && !editUsername.value) editUsername.value = profile.username || '';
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
      .order('created_at', { ascending: false });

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

    posts = (postData || []).map(post => {
      const profile = profileMap[post.author_id] || {};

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
        ? `<button data-delete="${index}">🗑 Delete</button>`
        : '';

      return `
        <article class="v-post" data-post-index="${index}">

          <strong>${escapeHTML(post.name)}</strong>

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
            <button data-save="${index}" aria-label="Save post" class="v-action-button">
              <svg viewBox="0 0 24 24"><path d="M5 3.5h14v18l-7-5-7 5v-18Z"/></svg>
            </button>

            ${deleteButton}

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

function renderExplore(query = '') {
  const results = $('#vExploreResults');
  if (!results) return;
  const term = String(query || '').trim().toLowerCase();
  const matches = (posts || []).filter(post => {
    const haystack = `${post.name || ''} ${post.username || ''} ${post.text || ''}`.toLowerCase();
    return !term || haystack.includes(term);
  });
  if (!matches.length) {
    results.innerHTML = `<div class="v-explore-empty"><strong>${term ? 'No matching posts' : 'Explore is ready'}</strong><p class="v-muted">${term ? 'Try another name or keyword.' : 'Posts from your community will appear here as they load.'}</p></div>`;
    return;
  }
  results.innerHTML = `<div class="v-explore-grid">${matches.map(post => {
    const index = posts.indexOf(post);
    const media = post.media_url ? (post.media_type === 'video'
      ? `<div class="v-explore-tile v-explore-video"><span>▶</span></div>`
      : `<div class="v-explore-tile"><img src="${escapeHTML(post.media_url)}" alt="Post by ${escapeHTML(post.name || 'Vingup user')}" loading="lazy"></div>`)
      : `<div class="v-explore-tile v-explore-text">${escapeHTML((post.text || 'Vingup Chat').slice(0,90))}</div>`;
    return `<button class="v-explore-result" type="button" data-explore-open="${index}" aria-label="Open post by ${escapeHTML(post.name || 'Vingup user')}">${media}<span>${escapeHTML(post.name || 'Vingup User')}</span></button>`;
  }).join('')}</div>`;
}

// ==========================================
// VINGUP CHAT — REELS FEED
// ==========================================
let reels = [];

async function loadReels(mode = window.vingupReelFeedMode || 'for_you') {
  const feed = $('#vReelsFeed');
  if (!feed || !currentUser) return;

  window.vingupReelFeedMode = mode;

  feed.innerHTML = `
    <div class="v-card">Loading Vingup Reels...</div>
  `;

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
      renderReels();
      return;
    }

    let query = db
      .from('reels')
      .select('id,user_id,video_path,caption,created_at')
      .eq('visibility', 'public')
      .order('created_at', { ascending: false });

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
        video_url: signedResult.data?.signedUrl || '',
        like_count: likesResult.count || 0,
        comment_count: commentsResult.count || 0,
        is_liked: !!myLikeResult.data,
        is_saved: !!mySaveResult.data
      };
    }));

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
    const header = `
  <div class="v-reels-header">
    <h2 class="v-title">Vingup Reels 🎬</h2>
    <button class="v-reels-camera" type="button" data-open-camera data-camera-default="reels" aria-label="Open creation camera">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="4"/></svg>
    </button>
  </div>
`;

  const activeMode = window.vingupReelFeedMode || 'for_you';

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
    <span class="v-reel-creator-name"><strong>${escapeHTML(reel.profile.display_name || reel.profile.username || 'Vingup User')}</strong><small>@${escapeHTML(reel.profile.username || 'vingupuser')}</small></span>
    <button type="button" class="v-reel-follow ${reel.is_followed ? 'is-following' : ''}" data-reel-follow="${index}">${reel.is_followed ? 'Following' : 'Follow'}</button>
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
      .order('created_at', { ascending: false });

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
  
// Messages / Groups / Channels are intentionally honest empty states until
// their secure Supabase conversation schema and policies are connected.
function renderMessageView(view = 'chats') {
  const content = $('#vMessageContent');
  if (!content) return;
  const states = {
    chats: {
      icon: '▣', title: 'Your chats',
      body: 'Your private conversations will appear here when messaging is connected.',
      action: 'Find people', actionKey: 'people'
    },
    groups: {
      icon: '♧', title: 'Your groups',
      body: 'Create spaces for friends, family, college or work. Group messaging setup is still pending.',
      action: 'Group setup', actionKey: 'groups'
    },
    channels: {
      icon: '◉', title: 'Discover Channels',
      body: 'Follow creators, news, communities and updates in one place.',
      action: 'Explore people', actionKey: 'people'
    }
  };
  const state = states[view] || states.chats;
  content.dataset.messageContent = view;
  if (view === 'channels') {
    content.innerHTML = `
      <div class="v-channel-discover">
        <div class="v-channel-intro">
          <div class="v-channel-intro-icon" aria-hidden="true">◉</div>
          <div><h3>Discover Channels</h3><p class="v-muted">Follow creators, news, communities and updates in one place.</p></div>
        </div>
        <label class="v-channel-search-label" for="vChannelSearch">Find a channel</label>
        <input id="vChannelSearch" class="v-input" type="search" placeholder="Search channel names" autocomplete="off">
        <div class="v-channel-list" id="vChannelList" aria-live="polite">
          <div class="v-channel-empty"><div class="v-channel-empty-avatar" aria-hidden="true">◉</div><strong>Channels are coming soon</strong><p class="v-muted">Channel profiles will show a photo, name, description and Subscribe button when channel services are connected.</p></div>
        </div>
      </div>`;
    return;
  }
  content.innerHTML = `<div class="v-message-empty-icon" aria-hidden="true">${state.icon}</div><h3>${state.title}</h3><p class="v-muted">${state.body}</p><button type="button" class="v-message-cta" data-message-action="${state.actionKey}">${state.action}</button>`;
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

// ==========================================
// DASHBOARD EVENTS
// ==========================================
function setupDashboardEvents() {

  const app = $('#vingupApp');
  if (!app) return;

  // ==========================================
  // DASHBOARD CLICK EVENTS
  // ==========================================

  try {
    const savedAppearance = localStorage.getItem('vingupchat_appearance');
    if (savedAppearance === 'dim') app.dataset.appearance = 'dim';
  } catch (_) {}

  try {
    const savedPrivacy = JSON.parse(localStorage.getItem('vingupchat_privacy_preferences') || '{}');
    Object.entries(savedPrivacy).forEach(([id, value]) => { const control = document.getElementById(id); if (control && typeof value === 'boolean') control.checked = value; });
  } catch (_) {}

  app.oninput = event => {
    if (event.target.matches('#vSearch')) renderExplore(event.target.value);
    if (event.target.matches('#vMessageSearch')) {
      const query = event.target.value.trim().toLowerCase();
      app.querySelectorAll('[data-message-searchable]').forEach(item => {
        item.hidden = query && !item.textContent.toLowerCase().includes(query);
      });
    }
  };

  app.onchange = event => {
    const privacyIds = ['vPrivateAccount','vMessageRequests','vAllowTags','vActivityStatus','vAllowReshare','vAllowDownloads','vCommentFilter','vHideMessagePreviews'];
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
      if (file && host && file.type.startsWith('image/')) { const url = URL.createObjectURL(file); host.replaceChildren(); const img = document.createElement('img'); img.src = url; img.alt = 'Selected profile image preview'; host.appendChild(img); host.dataset.objectUrl = url; }
      return;
    }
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

  app.onclick = async event => {
    const settingsAction = event.target.closest('[data-settings-action]');
    if (settingsAction) {
      const action = settingsAction.dataset.settingsAction;
      if (action === 'edit-profile') { switchTab('profile-editor'); return; }
      if (action === 'ai-help') { openHelpDesk('ai'); return; }
      if (action === 'manual-help') { openHelpDesk('manual'); return; }
      if (action === 'email') { const nextEmail = prompt('Enter the new email address:'); if (nextEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) { const { error } = await db.auth.updateUser({ email: nextEmail }); message(error ? 'Email update failed: ' + error.message : 'Check your new inbox to confirm the email change.'); } return; }
      if (action === 'password') { const nextPassword = prompt('Enter a new password (at least 8 characters):'); if (nextPassword && nextPassword.length >= 8) { const { error } = await db.auth.updateUser({ password: nextPassword }); message(error ? 'Password update failed: ' + error.message : 'Password updated.'); } return; }
      if (action === 'save-profile') { const username = ($('#vEditUsername')?.value || '').trim().replace(/^@/, ''); const display_name = ($('#vEditDisplayName')?.value || '').trim(); if (!username || !/^[a-zA-Z0-9_.]{3,30}$/.test(username)) { message('Username must be 3–30 letters, numbers, dots or underscores.'); return; } const { error } = await db.from('profiles').upsert({ id: currentUser.id, username, display_name }, { onConflict: 'id' }); if (error) message('Profile update failed: ' + error.message); else { message('Profile details saved.'); loadProfileOverview(); switchTab('profile'); } return; }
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
      if (action === 'notifications') {
        if (!('Notification' in window)) { message('This browser does not support web notifications.'); return; }
        if (Notification.permission === 'granted') { message('Browser notifications are already allowed. App notification delivery still needs a push service.'); return; }
        const permission = await Notification.requestPermission();
        message(permission === 'granted' ? 'Browser notification permission granted. Push delivery still needs server configuration.' : 'Notification permission was not granted. You can change it in browser settings.');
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
      app.querySelectorAll('[data-camera-mode]').forEach(button => {
        button.classList.toggle('active', button.dataset.cameraMode === preferredMode);
      });
      updateVingupCameraMode(preferredMode);
      switchTab('create'); return;
    }
    const cameraMode = event.target.closest('[data-camera-mode]');
    if (cameraMode) {
      app.querySelectorAll('[data-camera-mode]').forEach(b => b.classList.toggle('active', b === cameraMode));
      const mode = cameraMode.dataset.cameraMode;
      updateVingupCameraMode(mode);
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
      if (action === 'people' || action === 'channels') {
        switchTab('explore');
      } else {
        message('Group creation and direct messaging need their database tables and secure message policies connected first. Your existing account data has not been changed.');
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
        reelFollowButton.textContent = reel.is_followed ? 'Following' : 'Follow';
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

}
// KEEP DASHBOARD OPEN ON ANDROID BACK BUTTON

window.addEventListener('popstate', async () => {

  const { data, error } = await db.auth.getSession();

  if (!error && data.session) {

    showAccount(data.session);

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
  app.addEventListener('touchstart',e=>{const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;st=Date.now();},{passive:true});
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

