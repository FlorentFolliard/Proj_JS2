const DIR_MAP = {
  n: { dx:  0, dy: -1 },
  e: { dx:  1, dy:  0 },
  s: { dx:  0, dy:  1 },
  w: { dx: -1, dy:  0 }
};
 
function solveMaze(mazeData) {
  const { width, height, cells, start, end } = mazeData;
 
  const visited = Array.from({ length: height }, () => new Array(width).fill(false));
  const queue = [{ x: start.x, y: start.y, path: [{ x: start.x, y: start.y }] }];
  visited[start.y][start.x] = true;
 
  while (queue.length > 0) {
    const { x, y, path } = queue.shift();
 
    if (x === end.x && y === end.y) {
      return path;
    }
 
    const cell = cells[y][x];
 
    for (const [dir, { dx, dy }] of Object.entries(DIR_MAP)) {
      if (!cell[dir]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !visited[ny][nx]) {
          visited[ny][nx] = true;
          queue.push({ x: nx, y: ny, path: [...path, { x: nx, y: ny }] });
        }
      }
    }
  }
 
  return null;
}
 
module.exports = { solveMaze };