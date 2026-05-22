const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
 
const JWT_SECRET = 'laby_secret_8f3k2m9x_electron_2024_xP9q';
const JWT_EXPIRY = '7d';
 
function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}
 
function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}
 
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}
 
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}
 
module.exports = { hashPassword, verifyPassword, generateToken, verifyToken };