function openModal(type) {
  authMode = type === 'login' ? 'login' : 'signup';

  if (!modal) {
    alert('Login window not found. Please check index.html.');
    return;
  }

  modal.style.display = 'flex';
  modal.style.visibility = 'visible';
  modal.style.opacity = '1';
  modal.style.pointerEvents = 'auto';

  modal.classList.add('open', 'active', 'show');
  modal.setAttribute('aria-hidden', 'false');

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

  modal.classList.remove('open', 'active', 'show');
  modal.setAttribute('aria-hidden', 'true');

  modal.style.display = 'none';
  modal.style.pointerEvents = 'none';
}
