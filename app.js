// VINGUP CHAT — SUPABASE AUTHENTICATION

const SUPABASE_URL = 'https://cazgotgxstywzcieksgi.supabase.co';

const SUPABASE_KEY = 'sb_publishable_vMFLo80gyjXcAwuTkNMIMw_dBNXJcqu';

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const $ = selector => document.querySelector(selector);

const modal = $('#modal');
const toast = $('#toast');

let authMode = 'signup';

// Toast notifications
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(window.__toast);

  window.__toast = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// Open login or signup
function openModal(type) {
  authMode = type;

  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');

  $('#modalTitle').textContent =
    type === 'login' ? 'Welcome back' : 'Join Vingup Chat';

  $('#modalText').textContent =
    type === 'login'
      ? 'Log in to your Vingup Chat account.'
      : 'Create your Vingup Chat account.';

  $('#authPass').autocomplete =
    type === 'login' ? 'current-password' : 'new-password';

  setTimeout(() => $('#authUser').focus(), 50);
}

// Close modal
function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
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

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
  }
});

// REAL SUPABASE REGISTRATION AND LOGIN
$('#authForm').addEventListener('submit', async event => {
  event.preventDefault();

  const email = $('#authUser').value.trim();
  const password = $('#authPass').value;

  const button = $('#authForm button[type="submit"]');

  if (!email || !password) {
    showToast('Please enter your email and password.');
    return;
  }

  button.disabled = true;
  button.textContent = 'Please wait...';

  try {
    let result;

    if (authMode === 'signup') {
      result = await db.auth.signUp({
        email: email,
        password: password
      });
    } else {
      result = await db.auth.signInWithPassword({
        email: email,
        password: password
      });
    }

    if (result.error) {
      throw result.error;
    }

    if (authMode === 'signup' && !result.data.session) {
      showToast('Registration received! Check your email for confirmation.');
    } else {
      showToast('Welcome to Vingup Chat!');
      closeModal();
    }

  } catch (error) {
    showToast(error.message || 'Authentication failed.');
  } finally {
    button.disabled = false;
    button.textContent = 'Continue';
  }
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
      .catch(error => console.error('Service worker:', error));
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
