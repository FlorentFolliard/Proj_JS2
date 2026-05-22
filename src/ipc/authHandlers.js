const { getDb } = require('../database/db');
const { hashPassword, verifyPassword, generateToken } = require('../auth/authManager');
 
function registerAuthHandlers(ipcMain) {
  ipcMain.handle('auth:register', async (event, { username, password }) => {
    const db = getDb();
 
    if (!username || !password) {
      return { success: false, error: 'Nom d\'utilisateur et mot de passe requis.' };
    }
    if (username.length < 3) {
      return { success: false, error: 'Le nom d\'utilisateur doit faire au moins 3 caractères.' };
    }
    if (password.length < 4) {
      return { success: false, error: 'Le mot de passe doit faire au moins 4 caractères.' };
    }
 
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      return { success: false, error: 'Ce nom d\'utilisateur est déjà pris.' };
    }
 
    const hash = hashPassword(password);
    const result = db.prepare(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'
    ).run(username, hash, 'user');
 
    const user = { id: result.lastInsertRowid, username, role: 'user' };
    const token = generateToken(user);
 
    return { success: true, token, user };
  });
 
  ipcMain.handle('auth:login', async (event, { username, password }) => {
    const db = getDb();
 
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) {
      return { success: false, error: 'Identifiants incorrects.' };
    }
 
    if (!verifyPassword(password, user.password_hash)) {
      return { success: false, error: 'Identifiants incorrects.' };
    }
 
    const payload = { id: user.id, username: user.username, role: user.role };
    const token = generateToken(payload);
 
    return { success: true, token, user: payload };
  });
}
 
module.exports = { registerAuthHandlers };