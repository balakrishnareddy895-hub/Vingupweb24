// ==========================================
// VINGUP CHAT — COMPLETE AUTHENTICATION
// Supabase Email + Password
// ==========================================

const SUPABASE_URL =
'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY =
'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL =
'https://balakrishnareddy895-hub.github.io/Vingupweb24/';

if (!window.supabase) {
  alert('Authentication service could not load. Refresh the page.');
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
let recoveryMode = false;
let authBusy = false;
let currentUser = null;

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
// NOTIFICATION
// ==========================================

function message(text) {
  const toast = $('#toast');

  if (toast) {
    toast.textContent = text;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  } else {
    alert(text);
  }
}

// ==========================================
// MODAL
// ==========================================

function openModal(type = 'signup') {

  const modal = $('#modal');
  const form = $('#authForm');

  if (!modal || !form) {
    message('Login window could not be found. Please refresh.');
    return;
  }

  recoveryMode = false;
  authMode = type === 'login' ? 'login' : 'signup';

  $('#modalTitle').textContent =
    authMode === 'login'
      ? 'Log in to Vingup Chat'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Welcome back! Sign in to continue.'
      : 'Create your Vingup Chat account.';

  $('#authPass').value = '';

  const submit = form.querySelector('[type="submit"]');

  submit.textContent =
    authMode === 'login' ? 'Log in' : 'Create account';

  submit.disabled = false;
  form.style.display = 'block';

  // Forgot password button
  let forgot = $('#forgotPasswordBtn');

  if (!forgot) {
    forgot = document.createElement('button');
    forgot.id = 'forgotPasswordBtn';
    forgot.type = 'button';
    forgot.textContent = 'Forgot password?';

    forgot.style.cssText =
      'display:block;margin:12px auto;background:none;border:0;color:#75dfff;cursor:pointer;';

    form.appendChild(forgot);
    forgot.addEventListener('click', sendPasswordReset);
  }

  forgot.hidden = authMode !== 'login';

  // Switch login/signup
  let switchBtn = $('#authSwitchBtn');

  if (!switchBtn) {
    switchBtn = document.createElement('button');
    switchBtn.id = 'authSwitchBtn';
    switchBtn.type = 'button';

    switchBtn.style.cssText =
      'display:block;margin:15px auto;background:none;border:0;color:#75dfff;cursor:pointer;';

    form.appendChild(switchBtn);

    switchBtn.addEventListener('click', () => {
      openModal(authMode === 'signup' ? 'login' : 'signup');
    });
  }

  switchBtn.textContent =
    authMode === 'signup'
      ? 'Already have an account? Sign in'
      : 'New to Vingup Chat? Create account';

  // Force modal visible
  modal.hidden = false;
  modal.removeAttribute('hidden');

  modal.style.cssText += `
    display:flex !important;
    visibility:visible !important;
    opacity:1 !important;
    pointer-events:auto !important;
    position:fixed !important;
    inset:0 !important;
    z-index:99999 !important;
    align-items:center !important;
    justify-content:center !important;
    background:rgba(0,0,0,.85) !important;
    padding:18px !important;
  `;

  modal.classList.add('open', 'active', 'show');
  modal.setAttribute('aria-hidden', 'false');
}

// ==========================================
// CLOSE MODAL
// ==========================================

function closeModal() {

  const modal = $('#modal');

  if (!modal) return;

  modal.classList.remove('open', 'active', 'show');

  modal.style.setProperty('display', 'none', 'important');
  modal.style.setProperty('pointer-events', 'none', 'important');

  modal.setAttribute('aria-hidden', 'true');
}

// ==========================================
// BUTTON CLICK HANDLING
// ==========================================

document.addEventListener('click', event => {

  const button = event.target.closest('[data-modal]');

  if (button) {
    event.preventDefault();
    openModal(button.dataset.modal);
    return;
  }

  if (
    event.target.closest('#closeModal') ||
    event.target === $('#modal')
  ) {
    closeModal();
  }

});

// ==========================================
// PASSWORD VALIDATION
// ==========================================

function validPassword(password) {
  return password.length >= 8;
}

// ==========================================
// SIGNUP AND LOGIN
// ==========================================

const authForm = $('#authForm');

if (authForm) {

  authForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (authBusy) return;

    const email = $('#authUser').value.trim().toLowerCase();
    const password = $('#authPass').value;

    if (!email || !password) {
      message('Enter your email and password.');
      return;
    }

    if (!validPassword(password)) {
      message('Password must contain at least 8 characters.');
      return;
    }

    const submit = authForm.querySelector('[type="submit"]');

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
          message('Account created successfully.');
          showAccount(data.session);
        } else {
          message('Registration successful. Check your Gmail to confirm your account.');
        }

      } else {

        const { data, error } =
          await db.auth.signInWithPassword({
            email,
            password
          });

        if (error) throw error;

        message('Login successful.');

        showAccount(data.session);

      }

    } catch (error) {

      message(error.message);

    } finally {

      authBusy = false;
      submit.disabled = false;

      submit.textContent =
        authMode === 'login' ? 'Log in' : 'Create account';

    }

  });

}

// ==========================================
// FORGOT PASSWORD
// ==========================================

async function sendPasswordReset() {

  const email = $('#authUser').value.trim().toLowerCase();

  if (!email) {
    message('Enter your Gmail address first.');
    return;
  }

  if (authBusy) return;

  authBusy = true;

  try {

    const { error } = await db.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: REDIRECT_URL
      }
    );

    if (error) throw error;

    message('Recovery email requested. Check your Gmail.');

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

      <p>Enter your new password.</p>

      <form id="newPasswordForm">

        <input id="newPassword"
          type="password"
          minlength="8"
          placeholder="New password"
          required
          style="width:100%;padding:15px;margin:10px 0">

        <input id="confirmPassword"
          type="password"
          minlength="8"
          placeholder="Confirm password"
          required
          style="width:100%;padding:15px;margin:10px 0">

        <button type="submit"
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

    const { data } = await db.auth.getSession();

    if (!data.session) {
      throw new Error('Recovery session expired. Request a new email.');
    }

    const { error } = await db.auth.updateUser({
      password
    });

    if (error) throw error;

    $('#recoveryScreen').remove();

    recoveryMode = false;

    await db.auth.signOut();

    openModal('login');

    message('Password updated successfully.');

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
    z-index:9998;
    background:#080a12;
    color:#fff;
    font-family:Arial,sans-serif;
    overflow:auto;
  }

  #vingupApp * {
    box-sizing:border-box;
  }

  .v-header {
    position:sticky;
    top:0;
    z-index:20;
    background:#080a12;
    border-bottom:1px solid #202638;
    padding:14px 18px;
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
    max-width:720px;
    margin:auto;
    padding:18px 15px 100px;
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
    background:#101522;
    border-top:1px solid #283247;
    display:flex;
    justify-content:space-around;
    padding:9px 3px calc(9px + env(safe-area-inset-bottom));
  }

  .v-nav button {
    border:0;
    background:none;
    color:#9daac0;
    font-size:11px;
    cursor:pointer;
    padding:5px;
  }

  .v-nav button span {
    display:block;
    font-size:21px;
    margin-bottom:3px;
  }

  .v-nav button.active {
    color:#75dfff;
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

  @media(min-width:700px) {
    .v-content {
      padding-top:28px;
    }
  }

  `;

  document.head.appendChild(style);

}

// ==========================================
// SAFE HTML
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
// DASHBOARD
// ==========================================

function showAccount(session) {

  if (recoveryMode) return;

  if (session && session.user) {
    currentUser = session.user;
  }

  if (!currentUser) return;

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

      <div>
        <div class="v-logo">V</div>
        <small>VINGUP CHAT</small>
      </div>

      <button class="v-icon" id="vProfileButton">
        👤 Profile
      </button>

    </header>

    <main class="v-content">

      <section id="tab-home" class="v-section active">

        <h2 class="v-title">Your Home ✨</h2>

        <div class="v-card">
          <h3>Welcome to Vingup Chat</h3>
          <p class="v-muted">Create, connect and inspire.</p>
          <button class="v-gradient" data-goto="create">
            + Create a post
          </button>
        </div>

        <h3>Community Feed</h3>
        <div id="vFeed"></div>

      </section>

      <section id="tab-explore" class="v-section">

        <h2 class="v-title">Explore 🌎</h2>

        <div class="v-card">
          <input id="vSearch" class="v-input"
            placeholder="Search Vingup Chat">
          <p class="v-muted">Discover posts and communities.</p>
        </div>

        <div id="vExploreResults"></div>

      </section>

      <section id="tab-create" class="v-section">

        <h2 class="v-title">Create Post ✨</h2>

        <div class="v-card">

          <textarea id="vPostInput"
            class="v-input"
            rows="5"
            maxlength="1000"
            placeholder="What's happening?"></textarea>

          <button class="v-gradient" id="vPublish">
            Publish post
          </button>

          <p class="v-muted">
            Posts are currently local previews.
          </p>

        </div>

      </section>

      <section id="tab-notifications" class="v-section">

        <h2 class="v-title">Notifications 🔔</h2>

        <div class="v-card">
          <h3>Welcome to Vingup Chat!</h3>
          <p class="v-muted">Your account is ready.</p>
        </div>

      </section>

      <section id="tab-profile" class="v-section">

        <h2 class="v-title">Your Profile</h2>

        <div class="v-card" style="text-align:center">

          <div class="v-avatar"
            style="width:75px;height:75px;font-size:28px;margin:auto">
            ${escapeHTML(username.charAt(0).toUpperCase())}
          </div>

          <h2>${escapeHTML(username)}</h2>
          <p class="v-muted">${escapeHTML(email)}</p>

        </div>

        <button class="v-gradient" id="vLogout">
          Log out
        </button>

      </section>

    </main>

    <nav class="v-nav">

      <button class="active" data-tab="home">
        <span>⌂</span>Home
      </button>

      <button data-tab="explore">
        <span>⌕</span>Explore
      </button>

      <button data-tab="create">
        <span>＋</span>Create
      </button>

      <button data-tab="notifications">
        <span>♡</span>Alerts
      </button>

      <button data-tab="profile">
        <span>◉</span>Profile
      </button>

    </nav>
  `;

  renderFeed();
  renderExplore();
  setupDashboardEvents();

}

// ==========================================
// FEED
// ==========================================

function renderFeed() {

  const feed = $('#vFeed');

  if (!feed) return;

  feed.innerHTML = posts.map((post, index) => `

    <article class="v-post">

      <strong>${escapeHTML(post.name)}</strong>

      <p class="v-muted">
        ${escapeHTML(post.username)} · ${escapeHTML(post.time)}
      </p>

      <div class="v-post-text">
        ${escapeHTML(post.text)}
      </div>

      <div class="v-post-actions">

        <button data-like="${index}">
          ♡ ${post.likes} Likes
        </button>

        <button data-comment="${index}">
          ◯ Comment
        </button>

        <button data-share="${index}">
          ↗ Share
        </button>

      </div>

    </article>

  `).join('');

}

// ==========================================
// EXPLORE
// ==========================================

function renderExplore() {

  const results = $('#vExploreResults');

  if (!results) return;

  results.innerHTML = `
    <div class="v-card">
      <h3>✨ Trending</h3>
      <p class="v-muted">Discover what's happening.</p>
    </div>

    <div class="v-card">
      <h3>🌍 Communities</h3>
      <p class="v-muted">Community discovery coming soon.</p>
    </div>
  `;

}

// ==========================================
// DASHBOARD NAVIGATION
// ==========================================

function switchTab(tab) {

  document.querySelectorAll('.v-section').forEach(section => {
    section.classList.remove('active');
  });

  const section = $('#tab-' + tab);

  if (section) {
    section.classList.add('active');
  }

  document.querySelectorAll('.v-nav button').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.tab === tab
    );
  });

}

// ==========================================
// DASHBOARD EVENTS
// ==========================================

function setupDashboardEvents() {

  const app = $('#vingupApp');

  if (!app) return;

  app.addEventListener('click', async event => {

    const tabButton = event.target.closest('[data-tab]');

    if (tabButton) {
      switchTab(tabButton.dataset.tab);
      return;
    }

    const goto = event.target.closest('[data-goto]');

    if (goto) {
      switchTab(goto.dataset.goto);
      return;
    }

    if (event.target.closest('#vProfileButton')) {
      switchTab('profile');
      return;
    }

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

    const like = event.target.closest('[data-like]');

    if (like) {
      const index = Number(like.dataset.like);
      posts[index].likes++;
      renderFeed();
      return;
    }

    if (event.target.closest('[data-comment]')) {
      message('Comments will be enabled after database setup.');
      return;
    }

    if (event.target.closest('[data-share]')) {
      message('Shari
