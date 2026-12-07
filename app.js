// VINGUP CHAT — SUPABASE AUTHENTICATION
// Separate Login and Create Account options

const SUPABASE_URL =
  'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY =
  'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const REDIRECT_URL =
  new URL('./', window.location.href).href;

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

// Notifications
function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(window.__toast);

  window.__toast = setTimeout(() => {
    toast.classList.remove('show');
  }, 5000);
}

// Update form labels
function updateAuthLabels() {
  const title = $('#modalTitle');
  const description = $('#modalText');
  const password = $('#authPass');
  const submit = $('#authForm button[type="submit"]');

  if (title) {
    title.textContent =
      authMode === 'login'
        ? 'Welcome Back'
        : 'Join Vingup Chat';
  }

  if (description) {
    description.textContent =
      authMode === 'login'
        ? 'Log in to your existing account.'
        : 'Create your new Vingup Chat account.';
  }

  if (password) {
    password.autocomplete =
      authMode === 'login'
        ? 'current-password'
        : 'new-password';
  }

  if (submit) {
    submit.textContent =
      authMode === 'login'
        ? 'Login'
        : 'Create Account';
  }

  const switchButton = $('#authModeSwitch');

  if (switchButton) {
    switchButton.textContent =
      authMode === 'login'
        ? 'New here? Create Account'
        : 'Already have an account? Login';
  }
}

// Open authentication modal
function openModal(type) {
  if (!modal) return;

  authMode = type;
  updateAuthLabels();

  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');

  setTimeout(() => {
    $('#authUser')?.focus();
  }, 100);
}

// Close modal
function closeModal() {
  if (!modal) return;

  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

// Add separate Login option beside existing signup buttons
function addLoginButtons() {
  document.querySelectorAll('[data-modal="signup"]').forEach(button => {

    if (button.dataset.loginAdded === 'true') return;

    button.dataset.loginAdded = 'true';

    const loginButton = document.createElement('button');

    loginButton.type = 'button';
    loginButton.textContent = 'Login';
    loginButton.className = button.className;
    loginButton.removeAttribute('data-modal');

    loginButton.style.marginLeft = '10px';

    loginButton.addEventListener('click', () => {
      openModal('login');
    });

    button.parentNode.insertBefore(
      loginButton,
      button.nextSibling
    );
  });
}

// Add login/signup switching inside modal
function addAuthSwitch() {
  const form = $('#authForm');

  if (!form || $('#authModeSwitch')) return;

  const switchButton = document.createElement('button');

  switchButton.type = 'button';
  switchButton.id = 'authModeSwitch';
  switchButton.textContent = 'Already have an account? Login';

  switchButton.style.display = 'block';
  switchButton.style.width = '100%';
  switchButton.style.marginTop = '15px';
  switchButton.style.padding = '12px';
  switchButton.style.background = 'transparent';
  switchButton.style.border = '1px solid #8b5cf6';
  switchButton.style.borderRadius = '12px';
  switchButton.style.color = 'white';
  switchButton.style.cursor = 'pointer';

  switchButton.addEventListener('click', () => {
    authMode =
      authMode === 'login'
        ? 'signup'
        : 'login';

    updateAuthLabels();
  });

  form.appendChild(switchButton);
}

// Modal buttons
document.addEventListener('click', event => {

  const button = event.target.closest('[data-modal]');

  if (button) {
    openModal(button.dataset.modal);
  }

  if (
    event.target === modal ||
    event.target.closest('#closeModal')
  ) {
    closeModal();
  }

});

// Escape key
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
  }
});

// Authentication form
const authForm = $('#authForm');

if (authForm) {

  authForm.addEventListener('submit', async event => {

    event.preventDefault();

    const email = $('#authUser')?.value.trim();
    const password = $('#authPass')?.value;

    const button =
      $('#authForm button[type="submit"]');

    if (!email || !password) {
      showToast('Enter your email and password.');
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = 'Please wait...';
    }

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

        if (result.data.session) {

          showToast('Your account is ready!');
          closeModal();

        } else {

          showToast(
            'Account registration received. Please verify your email.'
          );

        }

      } else {

        result = await db.auth.signInWithPassword({
          email,
          password
        });

        if (result.error) throw result.error;

        showToast('Login successful! Welcome to Vingup Chat.');

        closeModal();

      }

    } catch (error) {

      console.error('Authentication error:', error);

      showToast(
        error.message || 'Authentication failed. Please try again.'
      );

    } finally {

      if (button) {
        button.disabled = false;
        updateAuthLabels();
      }

    }

  });

}

// Handle verification callback
async function handleAuthCallback() {

  try {

    const params = new URLSearchParams(
      window.location.search
    );

    const hashParams = new URLSearchParams(
      window.location.hash.replace(/^#/, '')
    );

    const errorDescription =
      params.get('error_description') ||
      hashParams.get('error_description');

    const errorCode =
      params.get('error') ||
      hashParams.get('error');

    if (errorDescription || errorCode) {

      showToast(
        errorDescription ||
        'Email verification failed. Please request a new email.'
      );

      return;
    }

    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    if (data.session) {

      showToast('Welcome to Vingup Chat!');

      closeModal();

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );

    }

  } catch (error) {

    console.error('Authentication callback:', error);

    showToast(
      'Unable to complete authentication. Please try again.'
    );

  }

}

// Authentication state changes
db.auth.onAuthStateChange((event, session) => {

  if (event === 'SIGNED_IN' && session) {
    console.log('Vingup Chat user signed in.');
  }

  if (event === 'SIGNED_OUT') {
    showToast('You have signed out.');
  }

});

// Mobile navigation
const menuButton = $('#menuBtn');
const navigation = $('#nav');

if (menuButton && navigation) {

  menuButton.addEventListener('click', () => {

    const isOpen = navigation.classList.toggle('open');

    menuButton.setAttribute(
      'aria-expanded',
      String(isOpen)
    );

  });

}

document.querySelectorAll('.nav a').forEach(link => {

  link.addEventListener('click', () => {

    navigation?.classList.remove('open');

    menuButton?.setAttribute(
      'aria-expanded',
      'false'
    );

  });

});

// Explore refresh
const refreshButton = $('#refreshBtn');

if (refreshButton) {

  refreshButton.addEventListener('click', () => {

    const grid = $('#exploreGrid');

    grid?.classList.add('refreshing');

    setTimeout(() => {
      grid?.classList.remove('refreshing');
    }, 500);

    showToast('Explore refreshed');

  });

}

// Service worker
if ('serviceWorker' in navigator) {

  window.addEventListener('load', () => {

    navigator.serviceWorker
      .register('sw.js')
      .catch(error => {
        console.error('Service worker:', error);
      });

  });

}

// APK and Play Store links
async function loadReleaseLinks() {

  try {

    const response = await fetch('update.json', {
      cache: 'no-store'
    });

    if (!response.ok) return;

    const manifest = await response.json();

    const play = $('#playStoreBtn');
    const apk = $('#downloadApkBtn');

    if (manifest.playStoreUrl && play) {
      play.href = manifest.playStoreUrl;
      play.style.display = 'inline-flex';
    }

    if (manifest.apkUrl && apk) {
      apk.href = manifest.apkUrl;
      apk.style.display = 'inline-flex';
    }

  } catch (error) {

    console.error('Release links:', error);

  }

}

// Initialize
window.addEventListener('load', async () => {

  addLoginButtons();
  addAuthSwitch();

  updateAuthLabels();

  await handleAuthCallback();

  loadReleaseLinks();

});
