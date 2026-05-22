const { getDb } = require('../database/db');
const { verifyToken, hashPassword } = require('../auth/authManager');
 
function requireAdmin(token) {
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'admin') throw new Error('Accès administrateur requis.');
  return decoded;
}
 
function registerAdminHandlers(ipcMain) {
  ipcMain.handle('admin:getUsers', async (event, token) => {
    try {
      const db = getDb();
      requireAdmin(token);
      const users = db.prepare(
        'SELECT id, username, role, created_at FROM users ORDER BY created_at DESC'
      ).all();
      return { success: true, users };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('admin:createUser', async (event, token, { username, password, role }) => {
    try {
      const db = getDb();
      requireAdmin(token);
      if (!username || !password) return { success: false, error: 'Champs requis.' };
      const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (existing) return { success: false, error: 'Ce nom d\'utilisateur existe déjà.' };
      const hash = hashPassword(password);
      const result = db.prepare(
        'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'
      ).run(username, hash, role || 'user');
      return { success: true, id: result.lastInsertRowid };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('admin:updateUser', async (event, token, id, { username, password, role }) => {
    try {
      const db = getDb();
      requireAdmin(token);
      if (password && password.trim() !== '') {
        const hash = hashPassword(password);
        db.prepare(
          'UPDATE users SET username = ?, password_hash = ?, role = ? WHERE id = ?'
        ).run(username, hash, role, id);
      } else {
        db.prepare('UPDATE users SET username = ?, role = ? WHERE id = ?').run(username, role, id);
      }
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('admin:deleteUser', async (event, token, id) => {
    try {
      const db = getDb();
      requireAdmin(token);
      db.prepare('DELETE FROM users WHERE id = ?').run(id);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('admin:getAllMazes', async (event, token) => {
    try {
      const db = getDb();
      requireAdmin(token);
      const mazes = db.prepare(`
        SELECT m.id, m.name, m.width, m.height, m.difficulty, m.created_at, u.username
        FROM mazes m
        JOIN users u ON m.user_id = u.id
        ORDER BY m.created_at DESC
      `).all();
      return { success: true, mazes };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('admin:deleteMaze', async (event, token, id) => {
    try {
      const db = getDb();
      requireAdmin(token);
      db.prepare('DELETE FROM mazes WHERE id = ?').run(id);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
 
  ipcMain.handle('admin:getStats', async (event, token) => {
    try {
      const db = getDb();
      requireAdmin(token);
 
      const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
      const totalMazes = db.prepare('SELECT COUNT(*) as count FROM mazes').get().count;
 
      const mazesByUser = db.prepare(`
        SELECT u.username, COUNT(m.id) as count
        FROM users u
        LEFT JOIN mazes m ON u.id = m.user_id
        GROUP BY u.id
        ORDER BY count DESC
      `).all();
 
      const difficultyStats = db.prepare(`
        SELECT difficulty, COUNT(*) as count
        FROM mazes
        GROUP BY difficulty
        ORDER BY difficulty
      `).all();
 
      const recentMazes = db.prepare(`
        SELECT m.name, u.username, m.created_at
        FROM mazes m
        JOIN users u ON m.user_id = u.id
        ORDER BY m.created_at DESC
        LIMIT 5
      `).all();
 
      return { success: true, stats: { totalUsers, totalMazes, mazesByUser, difficultyStats, recentMazes } };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
}
 
module.exports = { registerAdminHandlers };