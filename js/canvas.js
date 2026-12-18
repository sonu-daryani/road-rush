const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const SCALE = 2;
canvas.width = W * SCALE;
canvas.height = H * SCALE;
ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = W * s + 'px';
  canvas.style.height = H * s + 'px';
}
addEventListener('resize', fit);
fit();

// Touch devices get the on-screen nitro and pause buttons and touch instructions.
let isMobile = false;
function setMobile(on) {
  isMobile = on;
  document.body.classList.toggle('mobile', on);
}
setMobile(matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
