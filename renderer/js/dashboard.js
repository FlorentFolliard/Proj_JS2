window.loadDashboard = async () => {
  const grid = document.getElementById('mazes-grid');
  grid.innerHTML = '<div class="state-loading"><p>Chargement de vos labyrinthes…</p></div>';

  const res = await window.api.getMazes(AppState.token);
  
  if (res.success) {
    const mazes = res.mazes;
    document.getElementById('dash-subtitle').textContent = `${mazes.length} labyrinthe(s) créé(s)`;
    
    if (mazes.length === 0) {
      grid.innerHTML = '<p style="text-align:center; padding: 20px;">Aucun labyrinthe. Créez-en un nouveau !</p>';
      return;
    }

    grid.innerHTML = '';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
    grid.style.gap = '20px';

    mazes.forEach(maze => {
      const card = document.createElement('div');
      card.className = 'maze-card';
      card.style.padding = '15px';
      card.style.background = '#1e1e2d';
      card.style.borderRadius = '8px';
      card.style.cursor = 'pointer';
      
      card.innerHTML = `
        <h3 style="margin: 0 0 10px 0; color: white;">${maze.name}</h3>
        <p style="margin: 5px 0; color: #a0a0b0; font-size: 14px;">Taille : ${maze.width}x${maze.height}</p>
        <p style="margin: 5px 0; color: #a0a0b0; font-size: 14px;">Difficulté : ${maze.difficulty}</p>
        <small style="color: #6c6c80;">${new Date(maze.created_at).toLocaleDateString()}</small>
      `;
      
      card.addEventListener('click', () => {
        if(window.openMaze) window.openMaze(maze.id);
      });
      grid.appendChild(card);
    });
  } else {
    grid.innerHTML = `<p style="color: red;">Erreur: ${res.error}</p>`;
  }
};

document.getElementById('btn-open-generate').addEventListener('click', () => {
  window.switchPage('generate');
});