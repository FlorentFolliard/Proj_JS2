const { getDb } = require('../database/db');
const { verifyToken } = require('../auth/authManager');
const { generateMaze, SIZES } = require('../maze/generator');
const { solveMaze } = require('../maze/solver');
 
function requireAuth(token) {
  const decoded = verifyToken(token);
  if (!decoded) throw new Error('Non authentifié');
  return decoded;
}
 
function registerMazeHandlers(ipcMain) {
  ipcMain.handle('maze:getAll', async (event, token) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const mazes = db.prepare(
        'SELECT id, name, width, height, difficulty, created_at, updated_at FROM mazes WHERE user_id = ? ORDER BY created_at DESC'
      ).all(user.id);
      return { success: true, mazes };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('maze:getOne', async (event, token, id) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const maze = db.prepare('SELECT * FROM mazes WHERE id = ? AND user_id = ?').get(id, user.id);
      if (!maze) return { success: false, error: 'Labyrinthe introuvable.' };
      maze.data = JSON.parse(maze.data);
      return { success: true, maze };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('maze:create', async (event, token, { name, width, height, difficulty, data }) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const result = db.prepare(
        'INSERT INTO mazes (user_id, name, width, height, difficulty, data) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(user.id, name, width, height, difficulty, JSON.stringify(data));
      return { success: true, id: result.lastInsertRowid };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('maze:update', async (event, token, id, { name, data }) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const maze = db.prepare('SELECT id FROM mazes WHERE id = ? AND user_id = ?').get(id, user.id);
      if (!maze) return { success: false, error: 'Labyrinthe introuvable.' };
 
      if (data !== undefined) {
        db.prepare(
          'UPDATE mazes SET name = ?, data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
        ).run(name, JSON.stringify(data), id);
      } else {
        db.prepare(
          'UPDATE mazes SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
        ).run(name, id);
      }
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('maze:delete', async (event, token, id) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const maze = db.prepare('SELECT id FROM mazes WHERE id = ? AND user_id = ?').get(id, user.id);
      if (!maze) return { success: false, error: 'Labyrinthe introuvable.' };
      db.prepare('DELETE FROM mazes WHERE id = ?').run(id);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('maze:generate', async (event, token, { name, size, difficulty }) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const { width, height } = SIZES[size] || SIZES.medium;
      const mazeData = generateMaze(width, height, difficulty);
 
      const result = db.prepare(
        'INSERT INTO mazes (user_id, name, width, height, difficulty, data) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(user.id, name, width, height, difficulty, JSON.stringify(mazeData));
 
      const savedMaze = db.prepare('SELECT created_at FROM mazes WHERE id = ?').get(result.lastInsertRowid);
 
      return {
        success: true,
        maze: {
          id: result.lastInsertRowid,
          name,
          width,
          height,
          difficulty,
          created_at: savedMaze.created_at,
          data: mazeData
        }
      };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('maze:solve', async (event, token, id) => {
    try {
      const db = getDb();
      const user = requireAuth(token);
      const maze = db.prepare('SELECT * FROM mazes WHERE id = ? AND user_id = ?').get(id, user.id);
      if (!maze) return { success: false, error: 'Labyrinthe introuvable.' };
      const mazeData = JSON.parse(maze.data);
      const path = solveMaze(mazeData);
      return { success: true, path };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
}
 
module.exports = { registerMazeHandlers };