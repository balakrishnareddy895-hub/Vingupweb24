// VINGUP CHAT — SUPABASE AUTHENTICATION
// Updated: Gmail verification and callback handling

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

// Toast notifications
function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(window.__toast);

  window.__toast = setTimeout(() => {
    toast.classList.remove('show');
  }, 5000);
}

// Open login or signup
function openModal(type) {
  authMode = type;

  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');

  $('#modalTitle').textContent =
    type === 'login'
      ? 'Welcome back'
      : 'Join Vingup Chat';

  $('#modalText').textContent =
    type === 'login'
      ? 'Log in to your Vingup Chat account.'
      : 'Create your Vingup Chat account.';

  $('#authPass').autocomplete =
    type === 'login'
      ? 'current-password'
      : 'new-password';

  setTimeout(() => $('#authUser').focus(), 50);
}

// Close modal
function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

// Modal controls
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

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
  }
});

// Handle registration and login
$('#authForm').addEventListener('submit', async event => {
  event.preventDefault();

  const email = $('#authUser').value.trim();
  const password = $('#authPass').value;

  const button =
    $('#authForm button[type="submit"]');

  if (!email || !password) {
    showToast('Enter your email and password.');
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

      if (result.error) {
        throw result.error;
      }

      if (result.data.session) {
        showToast('Your Vingup Chat account is ready!');
        closeModal();
      } else {
        showToast(
          'Registration successful! Please verify your email using the latest Gmail confirmation link.'
        );
      }

    } else {

      result = await db.auth.signInWithPassword({
        email,
        password
      });

      if (result.error) {
        throw result.error;
      }

      showToast('Welcome back to Vingup Chat!');
      closeModal();
    }

  } catch (error) {
    console.error('Authentication error:', error);

    showToast(
      error.message || 'Authentication failed. Please try again.'
    );

  } finally {
    button.disabled = false;
    button.textContent = 'Continue';
  }
});

// Detect Gmail verification and authentication callbacks
async function handleAuthCallback() {

  try {

    const params = new URLSearchParams(
      window.location.search
    );

    const errorDescription =
      params.get('error_description');

    const errorCode =
      params.get('error');

    if (errorDescription || errorCode) {
      showToast(
        errorDescription ||
        'Email verification failed. Please request a new confirmation email.'
      );
      return;
    }

    // Supabase JS automatically processes supported
    // PKCE and email verification callbacks.

    const { data, error } = await db.auth.getSession();

    if (error) {
      throw error;
    }

    if (data.session) {

      showToast(
        'Email verified successfully! Welcome to Vingup Chat.'
      );

      closeModal();

      // Remove authentication parameters from address bar.
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );

    }

  } catch (error) {

    console.error('Verification callback:', error);

    showToast(
      'Unable to complete verification. Please try again.'
    );

  }
}

// Listen for authentication changes
db.auth.onAuthStateChange((event, session) => {

  if (event === 'SIGNED_IN' && session) {
    showToast('You are signed in to Vingup Chat.');
  }

  if (event === 'SIGNED_OUT') {
    showToast('You have signed out.');
  }

});

// Check verification callback when page loads
window.addEventListener('load', () => {
  handleAuthCallback();
});

// Mobile navigation
$('#menuBtn').addEventListener('click', () => {

  const nav = $('#nav');

  const isOpen = nav.classList.toggle('open');

  $('#menuBtn').setAttribute(
    'aria-expanded',
    isOpen
  );

});

document.querySelectorAll('.nav a').forEach(link => {

  link.addEventListener('click', () => {
    $('#nav').classList.remove('open');
    $('#menuBtn').setAttribute('aria-expanded', 'false');
  });

});

// Explore refresh
$('#refreshBtn').addEventListener('click', () => {

  const grid = $('#exploreGrid');

  grid.classList.add('refreshing');

  setTimeout(() => {
    grid.classList.remove('refreshing');
  }, 500);

  showToast('Explore refreshed');

});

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

loadReleaseLinks();
