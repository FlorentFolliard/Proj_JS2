window.drawMaze = (canvasId, mazeData, solutionPath = null) => {
  const canvas = document.getElementById(canvasId);
  const container = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  
  const { width, height, cells } = mazeData;
  
  const maxSize = Math.min(container.clientWidth || 800, window.innerHeight * 0.6);
  const cellSize = Math.floor(maxSize / Math.max(width, height));

  canvas.width = width * cellSize;
  canvas.height = height * cellSize;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = cells[y][x];
      const px = x * cellSize;
      const py = y * cellSize;

      if (cell.n) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cellSize, py); ctx.stroke(); }
      if (cell.e) { ctx.beginPath(); ctx.moveTo(px + cellSize, py); ctx.lineTo(px + cellSize, py + cellSize); ctx.stroke(); }
      if (cell.s) { ctx.beginPath(); ctx.moveTo(px, py + cellSize); ctx.lineTo(px + cellSize, py + cellSize); ctx.stroke(); }
      if (cell.w) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + cellSize); ctx.stroke(); }
    }
  }

  ctx.fillStyle = '#4ade80';
  ctx.fillRect(2, 2, cellSize - 4, cellSize - 4);
  
  ctx.fillStyle = '#f87171';
  ctx.fillRect((width - 1) * cellSize + 2, (height - 1) * cellSize + 2, cellSize - 4, cellSize - 4);

  if (solutionPath) {
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = Math.max(2, cellSize / 3);
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(solutionPath[0].x * cellSize + cellSize/2, solutionPath[0].y * cellSize + cellSize/2);
    for (let i = 1; i < solutionPath.length; i++) {
      ctx.lineTo(solutionPath[i].x * cellSize + cellSize/2, solutionPath[i].y * cellSize + cellSize/2);
    }
    ctx.stroke();
  }
};