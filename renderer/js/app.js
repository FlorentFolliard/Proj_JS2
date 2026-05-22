const AppState = {
  token: null,
  user: null,
  currentMazeId: null,
  currentMazeData: null
};

window.showToast = (message, type = 'info') => {
  const toastsContainer = document.getElementById('toasts');
  if (!toastsContainer) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.padding = '10px 20px';
  toast.style.margin = '10px';
  toast.style.borderRadius = '5px';
  toast.style.background = type === 'error' ? '#ef4444' : (type === 'success' ? '#22c55e' : '#3b82f6');
  toast.style.color = 'white';
  
  toastsContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
};

window.switchView = (viewId) => {
  document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
  document.getElementById(viewId).style.display = 'flex';
};

window.switchPage = (pageId) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  
  const page = document.getElementById(`page-${pageId}`);
  if (page) {
    page.classList.add('active');
    page.style.display = 'flex';
  }

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (navItem) navItem.classList.add('active');
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const pageId = e.currentTarget.dataset.page;
    window.switchPage(pageId);
    
    if (pageId === 'dashboard' && window.loadDashboard) window.loadDashboard();
    if (pageId === 'admin' && window.loadAdminPanel) window.loadAdminPanel();
  });
});

document.getElementById('btn-logout').addEventListener('click', () => {
  AppState.token = null;
  AppState.user = null;
  window.switchView('view-auth');
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  window.switchView('view-auth');
});