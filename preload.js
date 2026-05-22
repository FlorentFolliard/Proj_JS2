const { contextBridge, ipcRenderer } = require('electron');
 
contextBridge.exposeInMainWorld('api', {
  register: (data) => ipcRenderer.invoke('auth:register', data),
  login: (data) => ipcRenderer.invoke('auth:login', data),
 
  getMazes: (token) => ipcRenderer.invoke('maze:getAll', token),
  getMaze: (token, id) => ipcRenderer.invoke('maze:getOne', token, id),
  createMaze: (token, data) => ipcRenderer.invoke('maze:create', token, data),
  updateMaze: (token, id, data) => ipcRenderer.invoke('maze:update', token, id, data),
  deleteMaze: (token, id) => ipcRenderer.invoke('maze:delete', token, id),
  generateMaze: (token, options) => ipcRenderer.invoke('maze:generate', token, options),
  solveMaze: (token, id) => ipcRenderer.invoke('maze:solve', token, id),
 
  adminGetUsers: (token) => ipcRenderer.invoke('admin:getUsers', token),
  adminCreateUser: (token, data) => ipcRenderer.invoke('admin:createUser', token, data),
  adminUpdateUser: (token, id, data) => ipcRenderer.invoke('admin:updateUser', token, id, data),
  adminDeleteUser: (token, id) => ipcRenderer.invoke('admin:deleteUser', token, id),
  adminGetAllMazes: (token) => ipcRenderer.invoke('admin:getAllMazes', token),
  adminDeleteMaze: (token, id) => ipcRenderer.invoke('admin:deleteMaze', token, id),
  adminGetStats: (token) => ipcRenderer.invoke('admin:getStats', token)
});