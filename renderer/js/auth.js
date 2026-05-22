document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', (e) => {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-panel').forEach(p => {
      p.classList.remove('active');
      p.style.display = 'none';
    });
    
    e.target.classList.add('active');
    const panel = document.getElementById(`tab-${e.target.dataset.tab}`);
    panel.classList.add('active');
    panel.style.display = 'block';
  });
});

document.getElementById('tab-register').style.display = 'none';

document.getElementById('btn-login').addEventListener('click', async () => {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;
  const errDiv = document.getElementById('login-error');

  const res = await window.api.login({ username, password });
  if (res.success) {
    errDiv.classList.add('hidden');
    errDiv.style.display = 'none';
    AppState.token = res.token;
    AppState.user = res.user;
    initApp();
  } else {
    errDiv.textContent = res.error;
    errDiv.classList.remove('hidden');
    errDiv.style.display = 'block';
    errDiv.style.color = 'red';
  }
});

document.getElementById('btn-register').addEventListener('click', async () => {
  const username = document.getElementById('reg-username').value;
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errDiv = document.getElementById('reg-error');

  if (password !== confirm) {
    errDiv.textContent = 'Les mots de passe ne correspondent pas.';
    errDiv.classList.remove('hidden');
    errDiv.style.display = 'block';
    errDiv.style.color = 'red';
    return;
  }

  const res = await window.api.register({ username, password });
  if (res.success) {
    errDiv.classList.add('hidden');
    AppState.token = res.token;
    AppState.user = res.user;
    initApp();
  } else {
    errDiv.textContent = res.error;
    errDiv.classList.remove('hidden');
    errDiv.style.display = 'block';
    errDiv.style.color = 'red';
  }
});

function initApp() {
  document.getElementById('user-avatar').textContent = AppState.user.username.charAt(0).toUpperCase();
  document.getElementById('user-name-display').textContent = AppState.user.username;
  
  const roleDisplay = AppState.user.role === 'admin' ? 'Administrateur' : 'Utilisateur';
  document.getElementById('user-role-display').textContent = roleDisplay;

  const adminNav = document.getElementById('nav-admin');
  if (AppState.user.role === 'admin') {
    adminNav.classList.remove('hidden');
    adminNav.style.display = 'block';
  } else {
    adminNav.classList.add('hidden');
    adminNav.style.display = 'none';
  }

  document.getElementById('login-password').value = '';
  document.getElementById('reg-password').value = '';
  document.getElementById('reg-confirm').value = '';

  window.switchView('view-app');
  window.switchPage('dashboard');
  if(window.loadDashboard) window.loadDashboard();
}