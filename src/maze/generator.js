const SIZES = {
  small:  { width: 10, height: 10 },
  medium: { width: 20, height: 20 },
  large:  { width: 35, height: 35 }
};
 
const DIRECTIONS = [
  { dx:  0, dy: -1, wall: 'n', opposite: 's' },
  { dx:  1, dy:  0, wall: 'e', opposite: 'w' },
  { dx:  0, dy:  1, wall: 's', opposite: 'n' },
  { dx: -1, dy:  0, wall: 'w', opposite: 'e' }
];
 
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
 
function generateMaze(width, height, difficulty) {
  const cells = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ({ n: true, e: true, s: true, w: true, visited: false }))
  );
 
  const stack = [{ x: 0, y: 0 }];
  cells[0][0].visited = true;
  let visitedCount = 1;
  const total = width * height;
 
  while (visitedCount < total) {
    const current = stack[stack.length - 1];
    const { x, y } = current;
 
    const neighbors = shuffle(DIRECTIONS).filter(({ dx, dy }) => {
      const nx = x + dx;
      const ny = y + dy;
      return nx >= 0 && nx < width && ny >= 0 && ny < height && !cells[ny][nx].visited;
    });
 
    if (neighbors.length > 0) {
      const { dx, dy, wall, opposite } = neighbors[0];
      const nx = x + dx;
      const ny = y + dy;
      cells[y][x][wall] = false;
      cells[ny][nx][opposite] = false;
      cells[ny][nx].visited = true;
      stack.push({ x: nx, y: ny });
      visitedCount++;
    } else {
      stack.pop();
    }
  }
 
  const extraOpenings = Math.floor((10 - difficulty) * width * height * 0.035);
  for (let i = 0; i < extraOpenings; i++) {
    if (Math.random() < 0.5) {
      const x = Math.floor(Math.random() * (width - 1));
      const y = Math.floor(Math.random() * height);
      cells[y][x].e = false;
      cells[y][x + 1].w = false;
    } else {
      const x = Math.floor(Math.random() * width);
      const y = Math.floor(Math.random() * (height - 1));
      cells[y][x].s = false;
      cells[y + 1][x].n = false;
    }
  }
 
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      delete cells[y][x].visited;
    }
  }
 
  return {
    width,
    height,
    difficulty,
    cells,
    start: { x: 0, y: 0 },
    end: { x: width - 1, y: height - 1 }
  };
}
 
module.exports = { generateMaze, SIZES };