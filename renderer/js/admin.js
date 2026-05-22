document.querySelectorAll('.admin-tab').forEach(tab => {
  tab.addEventListener('click', (e) => {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-panel').forEach(p => {
      p.classList.remove('active');
      p.style.display = 'none';
    });
    
    e.target.classList.add('active');
    const panel = document.getElementById(`panel-${e.target.dataset.panel}`);
    panel.classList.add('active');
    panel.style.display = 'block';
  });
});

document.getElementById('panel-users').style.display = 'none';
document.getElementById('panel-mazes').style.display = 'none';

window.loadAdminPanel = async () => {
  const statsRes = await window.api.adminGetStats(AppState.token);
  if (statsRes.success) {
    const s = statsRes.stats;
    document.getElementById('stats-cards').innerHTML = `
      <div style="padding: 20px; background: #1e1e2d; margin-bottom: 10px;"><h3>Utilisateurs Inscrits</h3><h2>${s.totalUsers}</h2></div>
      <div style="padding: 20px; background: #1e1e2d;"><h3>Labyrinthes Créés</h3><h2>${s.totalMazes}</h2></div>
    `;
  }

  const usersRes = await window.api.adminGetUsers(AppState.token);
  if (usersRes.success) {
    document.getElementById('users-tbody').innerHTML = usersRes.users.map(u => `
      <tr>
        <td>${u.id}</td>
        <td>${u.username}</td>
        <td>${u.role}</td>
        <td>${new Date(u.created_at).toLocaleDateString()}</td>
        <td>
          ${u.role !== 'admin' ? `<button onclick="deleteUser(${u.id})" style="background: red; color: white;">Supprimer</button>` : '-'}
        </td>
      </tr>
    `).join('');
  }

  const mazesRes = await window.api.adminGetAllMazes(AppState.token);
  if (mazesRes.success) {
    document.getElementById('admin-mazes-tbody').innerHTML = mazesRes.mazes.map(m => `
      <tr>
        <td>${m.id}</td>
        <td>${m.name}</td>
        <td>${m.username}</td>
        <td>${m.width}x${m.height}</td>
        <td>${m.difficulty}</td>
        <td>${new Date(m.created_at).toLocaleDateString()}</td>
        <td><button onclick="deleteAdminMaze(${m.id})" style="background: red; color: white;">Supprimer</button></td>
      </tr>
    `).join('');
  }
};

window.deleteUser = async (id) => {
  if (confirm('Supprimer définitivement cet utilisateur et tous ses labyrinthes ?')) {
    const res = await window.api.adminDeleteUser(AppState.token, id);
    if (res.success) {
      window.showToast('Utilisateur supprimé', 'success');
      window.loadAdminPanel();
    } else {
      window.showToast(res.error, 'error');
    }
  }
};

window.deleteAdminMaze = async (id) => {
  if (confirm('Supprimer ce labyrinthe du serveur ?')) {
    const res = await window.api.adminDeleteMaze(AppState.token, id);
    if (res.success) {
      window.showToast('Labyrinthe supprimé', 'success');
      window.loadAdminPanel();
    } else {
      window.showToast(res.error, 'error');
    }
  }
};