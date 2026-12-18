// ---- input ----
const keys = {};
let touchX = null, touchNitro = false;
const hits = []; // clickable rectangles registered by the draw functions each frame

addEventListener('keydown', e => {
  if (e.target && e.target.id === 'chat') { // typing a chat message: keep game shortcuts out of it
    if (e.key === 'Enter') { sendChat(chatInput.value); chatInput.value = ''; }
    if (e.key === 'Escape') chatInput.blur();
    return;
  }
  if (e.target && e.target.id === 'code') { // typing a room code: keep game shortcuts out of it
    if (e.key === 'Enter') joinRoom(codeInput.value);
    if (e.key === 'Escape') { netReset(); lobby.mode = 'choose'; }
    return;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  keys[k] = true;
  initAudio();
  if (state === 'select') {
    if (k === 'arrowup' || k === 'w') selectStage((sel + LEVELS.length - 1) % LEVELS.length);
    if (k === 'arrowdown' || k === 's') selectStage((sel + 1) % LEVELS.length);
  }
  if (state === 'garage') {
    if (k === 'arrowleft' || k === 'a') browseCar(-1);
    if (k === 'arrowright' || k === 'd') browseCar(1);
  }
  if (k === 'g' && (state === 'menu' || state === 'select')) openGarage();
  if (k === 't' && (state === 'menu' || state === 'select')) { tutorialDone = false; saveTutorial(); beep(900, 0.1, 'triangle'); }
  if (k === 'enter' || (k === ' ' && state !== 'play')) startIfIdle();
  if (k === 'escape') {
    if (state === 'garage') state = garageFrom;
    else if (state === 'lobby') { netReset(); state = 'menu'; }
    else if (state === 'select') state = 'menu';
    else if (state === 'over') { if (mp) { netReset(); state = 'menu'; } else state = 'select'; }
    else togglePause();
  }
  if (k === 'p') togglePause();
  if (k === 'l' && (state === 'over' || state === 'pause') && !mp) state = 'select';
  if (k === 'f' && state === 'menu') openLobby();
  if (mp && (state === 'play' || state === 'over') && k.length === 1 && '1234'.includes(k)) sendChat(QUICK[+k - 1]);
  if (k === 'm') toggleMute();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (state === 'play' && !mp) state = 'pause'; });
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  try { document.hidden ? ac.suspend() : ac.resume(); } catch (e) {}
});

const btnSound = () => ({ x: isMobile && racing() ? 212 : W / 2, y: 34, r: 20 });
const btnPause = () => ({ x: 268, y: 34, r: 20 });
const racing = () => state === 'play' || state === 'pause';
const pauseVisible = () => isMobile && racing();
const hitCircle = (b, px, py) => Math.hypot(px - b.x, py - b.y) <= b.r + 6;

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
}
canvas.addEventListener('pointerdown', e => {
  initAudio();
  const [px, py] = canvasPos(e);
  if (hitCircle(btnSound(), px, py)) { toggleMute(); return; }
  if (pauseVisible() && hitCircle(btnPause(), px, py)) { togglePause(); return; }
  const h = hits.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
  if (h) { onButton(h.id); return; }
  if (state === 'pause') { state = 'play'; return; }
  if (state === 'menu') { state = 'select'; return; }
  if (state === 'over') { startIfIdle(); return; }
  if (state !== 'play') return;
  touchX = px;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => { if (touchX !== null) touchX = canvasPos(e)[0]; });
canvas.addEventListener('pointerup', () => { touchX = null; });
canvas.addEventListener('pointercancel', () => { touchX = null; });
const nitroBtn = document.getElementById('nitro');
nitroBtn.addEventListener('pointerdown', e => { e.preventDefault(); touchNitro = true; });
nitroBtn.addEventListener('pointerup', () => { touchNitro = false; });
nitroBtn.addEventListener('pointerleave', () => { touchNitro = false; });

function onButton(id) {
  if (id === 'play') state = 'select';
  else if (id === 'back') state = 'menu';
  else if (id === 'race') startSelected();
  else if (id === 'retry') startIfIdle();
  else if (id === 'levels') state = 'select';
  else if (id === 'resume') state = 'play';
  else if (id === 'garage') openGarage();
  else if (id === 'prev') browseCar(-1);
  else if (id === 'next') browseCar(1);
  else if (id === 'done') state = garageFrom;
  else if (id === 'skiptut') finishTutorial();
  else if (id === 'friends') openLobby();
  else if (id === 'mkroom') hostRoom();
  else if (id === 'joinroom') { lobby.mode = 'join'; lobby.msg = ''; net.err = ''; codeInput.value = ''; setTimeout(() => codeInput.focus(), 50); }
  else if (id === 'dojoin') joinRoom(codeInput.value);
  else if (id === 'lobbyback') state = 'menu';
  else if (id === 'lobbyleave') { netReset(); lobby.mode = 'choose'; }
  else if (id === 'copylink') copyLink();
  else if (id === 'lvlprev') { selectStage((sel + LEVELS.length - 1) % LEVELS.length); send({ t: 'lvl', i: sel }); }
  else if (id === 'lvlnext') { selectStage((sel + 1) % LEVELS.length); send({ t: 'lvl', i: sel }); }
  else if (id === 'mpstart') hostStart();
  else if (id === 'mprematch') rematch();
  else if (id === 'mpleave') { netReset(); state = 'menu'; }
  else if (/^q\d$/.test(id)) sendChat(QUICK[+id[1]]);
  else if (id.startsWith('card')) {
    const i = +id.slice(4);
    if (i === sel) startSelected(); else selectStage(i);
  }
}
