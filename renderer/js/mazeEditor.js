let currentSize = 'medium';

document.querySelectorAll('.size-card').forEach(card => {
  card.addEventListener('click', (e) => {
    document.querySelectorAll('.size-card').forEach(c => c.classList.remove('active'));
    e.currentTarget.classList.add('active');
    currentSize = e.currentTarget.dataset.size;
  });
});

document.getElementById('gen-difficulty').addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('diff-display').textContent = val;
  
  let label = "Intermédiaire";
  if (val <= 3) label = "Facile";
  if (val >= 8) label = "Difficile";
  document.getElementById('diff-label').textContent = label;
});

document.getElementById('btn-generate').addEventListener('click', async () => {
  const name = document.getElementById('gen-name').value || 'Labyrinthe Anonyme';
  const difficulty = parseInt(document.getElementById('gen-difficulty').value);

  const res = await window.api.generateMaze(AppState.token, { name, size: currentSize, difficulty });
  
  if (res.success) {
    window.showToast('Labyrinthe généré !', 'success');
    document.getElementById('gen-name').value = ''; // Reset
    window.openMaze(res.maze.id);
  } else {
    window.showToast(res.error, 'error');
  }
});

window.openMaze = async (id) => {
  const res = await window.api.getMaze(AppState.token, id);
  if (res.success) {
    AppState.currentMazeId = id;
    AppState.currentMazeData = res.maze.data;
    
    document.getElementById('viewer-title').textContent = res.maze.name;
    document.getElementById('meta-size').textContent = `Taille : ${res.maze.width}x${res.maze.height}`;
    document.getElementById('meta-diff').textContent = `Difficulté : ${res.maze.difficulty}`;
    document.getElementById('meta-date').textContent = new Date(res.maze.created_at).toLocaleDateString();
    
    const solMeta = document.getElementById('meta-solution');
    solMeta.classList.add('hidden');
    solMeta.style.display = 'none';

    window.switchPage('viewer');
    
    setTimeout(() => window.drawMaze('maze-canvas', res.maze.data), 100);
  } else {
    window.showToast(res.error, 'error');
  }
};

document.getElementById('btn-back-viewer').addEventListener('click', () => {
  window.switchPage('dashboard');
  if(window.loadDashboard) window.loadDashboard();
});

document.getElementById('btn-solve').addEventListener('click', async () => {
  const res = await window.api.solveMaze(AppState.token, AppState.currentMazeId);
  if (res.success) {
    window.drawMaze('maze-canvas', AppState.currentMazeData, res.path);
    const solMeta = document.getElementById('meta-solution');
    solMeta.textContent = `Résolu en ${res.path.length} étapes`;
    solMeta.classList.remove('hidden');
    solMeta.style.display = 'inline-block';
  } else {
    window.showToast(res.error, 'error');
  }
});

document.getElementById('btn-clear-solution').addEventListener('click', () => {
  window.drawMaze('maze-canvas', AppState.currentMazeData);
  const solMeta = document.getElementById('meta-solution');
  solMeta.classList.add('hidden');
  solMeta.style.display = 'none';
});

document.getElementById('btn-delete-maze').addEventListener('click', async () => {
  if (confirm('Voulez-vous vraiment supprimer ce labyrinthe ?')) {
    const res = await window.api.deleteMaze(AppState.token, AppState.currentMazeId);
    if (res.success) {
      window.showToast('Labyrinthe supprimé', 'success');
      window.switchPage('dashboard');
      if(window.loadDashboard) window.loadDashboard();
    } else {
      window.showToast(res.error, 'error');
    }
  }
});