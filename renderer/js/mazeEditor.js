// renderer/js/mazeEditor.js

let currentSize = 'medium';
let playerPos = null;   // Position actuelle du joueur {x, y}
let playerPath = [];    // Historique des cases parcourues
let isPlaying = false;  // Bloque les mouvements si la solution est affichée ou si le jeu est fini

// Sélection de la taille (Petite, Moyenne, Grande)
document.querySelectorAll('.size-card').forEach(card => {
  card.addEventListener('click', (e) => {
    document.querySelectorAll('.size-card').forEach(c => c.classList.remove('active'));
    e.currentTarget.classList.add('active');
    currentSize = e.currentTarget.dataset.size;
  });
});

// Slider de gestion de la difficulté
document.getElementById('gen-difficulty').addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('diff-display').textContent = val;
  
  let label = "Intermédiaire";
  if (val <= 3) label = "Facile";
  if (val >= 8) label = "Difficile";
  document.getElementById('diff-label').textContent = label;
});

// Bouton de génération d'un nouveau labyrinthe
document.getElementById('btn-generate').addEventListener('click', async () => {
  const name = document.getElementById('gen-name').value || 'Labyrinthe Anonyme';
  const difficulty = parseInt(document.getElementById('gen-difficulty').value);

  const res = await window.api.generateMaze(AppState.token, { name, size: currentSize, difficulty });
  
  if (res.success) {
    window.showToast('Labyrinthe généré !', 'success');
    document.getElementById('gen-name').value = ''; // Réinitialisation de l'input texte
    window.openMaze(res.maze.id);
  } else {
    window.showToast(res.error, 'error');
  }
});

// Ouvrir et charger un labyrinthe dans la page de visualisation (Viewer)
window.openMaze = async (id) => {
  const res = await window.api.getMaze(AppState.token, id);
  if (res.success) {
    AppState.currentMazeId = id;
    AppState.currentMazeData = res.maze.data;
    
    // Positionner le joueur au point de départ et initialiser la traînée
    playerPos = { x: 0, y: 0 };
    playerPath = [{ x: 0, y: 0 }];
    isPlaying = true;
    
    // Remplissage des informations de l'interface
    document.getElementById('viewer-title').textContent = res.maze.name;
    document.getElementById('meta-size').textContent = `Taille : ${res.maze.width}x${res.maze.height}`;
    document.getElementById('meta-diff').textContent = `Difficulté : ${res.maze.difficulty}`;
    document.getElementById('meta-date').textContent = new Date(res.maze.created_at).toLocaleDateString();
    
    const solMeta = document.getElementById('meta-solution');
    solMeta.classList.add('hidden');
    solMeta.style.display = 'none';

    window.switchPage('viewer');
    
    // Dessiner le labyrinthe initial avec le joueur et sa traînée
    setTimeout(() => window.drawMaze('maze-canvas', res.maze.data, null, playerPos, playerPath), 100);
  } else {
    window.showToast(res.error, 'error');
  }
};

// Viewer - Bouton Retour
document.getElementById('btn-back-viewer').addEventListener('click', () => {
  isPlaying = false; // Désactivation des contrôles clavier
  window.switchPage('dashboard');
  if(window.loadDashboard) window.loadDashboard();
});

// Viewer - Bouton Résoudre (Calcul de l'IA)
document.getElementById('btn-solve').addEventListener('click', async () => {
  const res = await window.api.solveMaze(AppState.token, AppState.currentMazeId);
  if (res.success) {
    isPlaying = false; // Bloquer les mouvements manuels pendant que la solution s'affiche
    window.drawMaze('maze-canvas', AppState.currentMazeData, res.path, playerPos, playerPath);
    
    const solMeta = document.getElementById('meta-solution');
    solMeta.textContent = `Résolu en ${res.path.length} étapes`;
    solMeta.classList.remove('hidden');
    solMeta.style.display = 'inline-block';
  } else {
    window.showToast(res.error, 'error');
  }
});

// Viewer - Bouton Effacer la Solution
document.getElementById('btn-clear-solution').addEventListener('click', () => {
  window.drawMaze('maze-canvas', AppState.currentMazeData, null, playerPos, playerPath);
  
  // Rendre le contrôle au joueur si le labyrinthe n'est pas déjà terminé
  const { width, height } = AppState.currentMazeData;
  if (playerPos.x !== width - 1 || playerPos.y !== height - 1) {
    isPlaying = true; 
  }
  
  const solMeta = document.getElementById('meta-solution');
  solMeta.classList.add('hidden');
  solMeta.style.display = 'none';
});

// Viewer - Bouton Supprimer le labyrinthe courant
document.getElementById('btn-delete-maze').addEventListener('click', async () => {
  if (confirm('Voulez-vous vraiment supprimer ce labyrinthe ?')) {
    const res = await window.api.deleteMaze(AppState.token, AppState.currentMazeId);
    if (res.success) {
      window.showToast('Labyrinthe supprimé', 'success');
      isPlaying = false;
      window.switchPage('dashboard');
      if(window.loadDashboard) window.loadDashboard();
    } else {
      window.showToast(res.error, 'error');
    }
  }
});

// ==========================================
// ÉCOUTEUR CLAVIER : DÉPLACEMENT DU JOUEUR
// ==========================================
document.addEventListener('keydown', (e) => {
  // Ignorer si le joueur ne contrôle pas la bille ou s'il n'y a pas de labyrinthe chargé
  if (!isPlaying || !playerPos || !AppState.currentMazeData) return;

  const validKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (!validKeys.includes(e.key)) return;

  // Empêche la fenêtre de scroller (comportement par défaut des flèches)
  e.preventDefault();

  const { width, height, cells } = AppState.currentMazeData;
  const currentCell = cells[playerPos.y][playerPos.x];
  let moved = false;

  // Logique des déplacements : on vérifie que le mur correspondant est ouvert (false)
  if (e.key === 'ArrowUp' && !currentCell.n) {
    playerPos.y--;
    moved = true;
  } else if (e.key === 'ArrowRight' && !currentCell.e) {
    playerPos.x++;
    moved = true;
  } else if (e.key === 'ArrowDown' && !currentCell.s) {
    playerPos.y++;
    moved = true;
  } else if (e.key === 'ArrowLeft' && !currentCell.w) {
    playerPos.x--;
    moved = true;
  }

  // Si le personnage a changé de case
  if (moved) {
    // Ajouter la nouvelle position à la traînée
    playerPath.push({ x: playerPos.x, y: playerPos.y });
    
    // Rafraîchir l'affichage
    window.drawMaze('maze-canvas', AppState.currentMazeData, null, playerPos, playerPath);

    // Condition de Victoire : Atteindre la case de destination finale (en bas à droite)
    if (playerPos.x === width - 1 && playerPos.y === height - 1) {
      isPlaying = false; // Désactiver la partie
      window.showToast('🎉 Félicitations ! Labyrinthe résolu !', 'success');
    }
  }
});