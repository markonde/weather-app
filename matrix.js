// Matrix rain background effect (green code rain)
const canvas = document.getElementById('matrix-bg');
const ctx = canvas.getContext('2d');

function resizeMatrixCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeMatrixCanvas);
resizeMatrixCanvas();

const letters = 'abcdefghijklmnopqrstuvwxyz0123456789@#$%&*';
const fontSize = 18;
const columns = Math.floor(canvas.width / fontSize);
const drops = Array.from({length: columns}, () => 1);

function drawMatrix() {
  ctx.fillStyle = 'rgba(15,15,15,0.16)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = `${fontSize}px Share Tech Mono, monospace`;
  for(let i = 0; i < drops.length; i++) {
    const text = letters[Math.floor(Math.random() * letters.length)];
    ctx.fillStyle = '#00ff41';
    ctx.shadowColor = '#00ff41';
    ctx.shadowBlur = 8;
    ctx.fillText(text, i * fontSize, drops[i] * fontSize);

    if(drops[i] * fontSize > canvas.height && Math.random() > 0.98)
      drops[i] = 0;
    drops[i]++;
  }
  ctx.shadowBlur = 0;
  requestAnimationFrame(drawMatrix);
}
drawMatrix();