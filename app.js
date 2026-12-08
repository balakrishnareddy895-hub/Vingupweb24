// ==========================================
// VINGUP CHAT — AUTH + SOCIAL DASHBOARD
// Supabase Email and Password Authentication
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

const $ = s => document.querySelector(s);

const modal = $('#modal');
const authForm = $('#authForm');

let authMode = 'signup';
let recoveryMode = false;
let authBusy = false;
let currentUser = null;
let currentTab = 'home';

let posts = [
  {
    name: 'Vingup Community',
    username: '@vingup',
    text: 'Welcome to Vingup Chat! Create, connect and inspire. Your social journey starts here. ✨',
    time: 'Welcome',
    likes: 0
  }
];

// ==========================================
// NOTIFICATIONS
// ==========================================

function message(text) {
  const toast = $('#toast');

  if (toast) {
    toast.textContent = text;
    toast.classList.add('show');

    setTimeout(() => toast.classList.remove('show'), 3500);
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
// LOGIN / SIGNUP MODAL
// ==========================================

function openModal(type) {

  recoveryMode = false;
  authMode = type === 'login' ? 'login' : 'signup';

  if (!modal) return;

  $('#modalTitle').textContent =
    authMode === 'login'
      ? 'Log in to Vingup Chat'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    authMode === 'login'
      ? 'Welcome back!'
      : 'Create your Vingup Chat account.';

  $('#authPass').value = '';

  const submit = $('#authForm button[type="submit"]');

  submit.textContent =
    authMode === 'login' ? 'Log in' : 'Create account';

  submit.disabled = false;

  authForm.style.display = 'block';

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

  let switchBtn = $('#authSwitchBtn');

  if (!switchBtn) {
    switchBtn = document.createElement('button');
    switchBtn.id = 'authSwitchBtn';
    switchBtn.type = 'button';

    switchBtn.style.cssText =
      'display:block;margin:15px auto;background:none;border:0;color:#75dfff;cursor:pointer;';

    authForm.appendChild(switchBtn);

    switchBtn.addEventListener('click', () => {
      openModal(authMode === 'signup' ? 'login' : 'signup');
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
// PASSWORD RECOVERY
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
      { redirectTo: REDIRECT_URL }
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
// PASSWORD RESET SCREEN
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
        <input id="newPassword" type="password"
          minlength="8" autocomplete="new-password"
          placeholder="New password" required
          style="width:100%;box-sizing:border-box;padding:15px;margin:10px 0;border-radius:10px">

        <input id="confirmPassword" type="password"
          minlength="8" autocomplete="new-password"
          placeholder="Confirm new password" required
          style="width:100%;box-sizing:border-box;padding:15px;margin:10px 0;border-radius:10px">

        <button id="saveNewPassword" type="submit"
          class="gradient-btn" style="width:100%;padding:14px">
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

    const { error } = await db.auth.updateUser({ password });

    if (error) throw error;

    recoveryMode = false;

    $('#recoveryScreen').remove();

    await db.auth.signOut();

    openModal('login');

    message('Password updated. Please log in.');

  } catch (error) {

    $('#recoveryMessage').textContent = error.message;

    button.disabled = false;
    button.textContent = 'Save new password';
  }
}

// ==========================================
// DASHBOARD DESIGN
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
    background:rgba(8,10,18,.96);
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
    letter-spacing:1px;
  }

  .v-header small {
    color:#aab3c5;
    font-size:11px;
    display:block;
  }

  .v-icon {
    background:#171e30;
    border:1px solid #29344b;
    color:white;
    padding:10px 13px;
    border-radius:12px;
    cursor:pointer;
  }

  .v-content {
    max-width:720px;
    margin:auto;
    padding:18px 15px 100px;
  }

  .v-card {
    background:#111725;
    border:1px solid #222e42;
    border-radius:17px;
    padding:18px;
    margin-bottom:15px;
  }

  .v-title {
    font-size:23px;
    margin:5px 0 15px;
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
    padding:5px 4px;
  }

  .v-nav button span {
    display:block;
    font-size:21px;
    margin-bottom:3px;
  }

  .v-nav button.active {
    color:#75dfff;
  }

  .v-post {
    background:#111725;
    border:1px solid #222e42;
    border-radius:16px;
    padding:16px;
    margin-bottom:14px;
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
          <p class="v-muted">
            Create, connect and inspire.
          </p>
          <button class="v-gradient" data-goto="create">
            + Create a post
          </button>
        </div>

        <div class="v-card">
          <h3>Stories</h3>
          <p class="v-muted">
            Your stories feature is coming soon.
          </p>
        </div>

        <h3>Community Feed</h3>
        <div id="vFeed"></div>

      </section>

      <section id="tab-explore" class="v-section">
        <h2 class="v-title">Explore 🌎</h2>

        <div class="v-card">
          <input id="vSearch" class="v-input"
            placeholder="Search Vingup Chat">

          <p class="v-muted">
            Discover people, posts and communities.
          </p>
        </div>

        <div id="vExploreResults"></div>
      </section>

      <section id="tab-create" class="v-section">
        <h2 class="v-title">Create Post ✨</h2>

        <div class="v-card">
          <h3>Share your moment</h3>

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
            Online publishing will be connected after database setup.
          </p>
        </div>
      </section>

      <section id="tab-notifications" class="v-section">
        <h2 class="v-title">Notifications 🔔</h2>

        <div class="v-card">
          <h3>Welcome to Vingup Chat!</h3>
          <p class="v-muted">
            Your account is ready.
          </p>
        </div>

        <div class="v-card">
          <p>More notifications will appear here as social features are connected.</p>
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

          <p class="v-muted">Vingup Chat member</p>
        </div>

        <div class="v-card">
          <h3>Account</h3>
          <p class="v-muted">Email: ${escapeHTML(email)}</p>
          <p class="v-muted">Authentication: Supabase</p>
          <p class="v-muted">Account status: Signed in</p>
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

  app.style.display = 'block';

  currentTab = 'home';

  renderFeed();
  renderExplore();
  setupDashboardEvents();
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
// FEED
// ==========================================

function renderFeed() {

  const feed = $('#vFeed');

  if (!feed) return;

  feed.innerHTML = posts.map((post, index) => `

    <article class="v-post">

      <div>
        <span class="v-avatar">
          ${escapeHTML(post.name.charAt(0))}
        </span>

        <strong>${escapeHTML(post.name)}</strong>

        <p class="v-muted">
          ${escapeHTML(post.username)} · ${escapeHTML(post.time)}
        </p>
      </div>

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
// DASHBOARD EVENTS
// ==========================================

function setupDashboardEvents() {

  const app = $('#vingupApp');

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

    const comment = event.target.closest('[data-comment]');

    if (comment) {
      message('Comments will be enabled when messaging and database features are connected.');
      return;
    }

    const share = event.target.closest('[data-share]');

    if (share) {
      message('Sharing will be enabled soon.');
      return;
    }

    if (event.target.closest('#vPublish')) {

      const input = $('#vPostInput');
      const text = input.value.trim();

      if (!text) {
        message('Write something first.');
        return;
      }

      posts.unshift({
        name: currentUser.email.split('@')[0],
        username: '@' + currentUser.email.split('@')[0],
        text,
        time: 'Just now',
        likes: 0
      });

      input.value = '';

      renderFeed();
      switchTab('home');

      message('Post added to your local preview.');

    }

  });

  const search = $('#vSearch');

  if (search) {

    search.addEventListener('input', () => {

      const query = search.value.toLowerCase();

      const results = $('#vExploreResults');

      const found = posts.filter(post =>
        post.text.toLowerCase().includes(query) ||
        post.name.toLowerCase().includes(query)
      );

      results.innerHTML = found.length
        ? found.map(post => `
          <div class="v-card">
            <strong>${escapeHTML(post.name)}</strong>
            <p>${escapeHTML(post.text)}</p>
          </div>
        `).join('')
        : '<p class="v-muted">No matching posts.</p>';

    });

  }

}

// ==========================================
// NAVIGATION
// ==========================================

function switchTab(tab) {

  currentTab = tab;

  document.querySelectorAll('.v-section').forEach(section => {
    section.classList.remove('active');
  });

  const section = $('#tab-' + tab);

  if (section) section.classList.add('active');

  document.querySelectorAll('.v-nav button').forEach(button => {
 
