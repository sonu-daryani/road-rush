// ---- loop ----
readSaves();
reset();
try { const roomParam = new URLSearchParams(location.search).get('room'); if (roomParam) autoJoin(roomParam); } catch (e) {}
let loadingDone = false;
function frame(time) {
  const dt = Math.min(0.05, (time - last) / 1000 || 0);
  last = time;
  clock = time / 1000;
  hits.length = 0;
  cgGameplay(state === 'play');
  document.body.classList.toggle('racing', state === 'play');
  nitroBtn.classList.toggle('pulse', !!tutorial && tutorial.step === 2 && !tutorial.done);
  if (!loadingDone && CG.sdk) {
    loadingDone = true;
    try { CG.sdk.game.loadingStop(); } catch (e) {}
  }
  if (music.master && ac) music.master.gain.setTargetAtTime(musicLevel(), ac.currentTime, 0.08);

  if (state === 'play') update(dt);
  else if (state === 'over') {
    // keep the scenery and sparks moving under the crash screen
    scroll = (scroll + player.speed * dt) % TILE;
    for (const q of particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; }
    particles = particles.filter(q => q.life > 0);
    if (engGain) engGain.gain.value = 0;
  }
  placeCodeInput();
  placeChatInput();
  if (state === 'menu' || state === 'select' || state === 'garage' || state === 'lobby') {
    scroll = (scroll + 220 * dt) % TILE;
    for (const t of trees) { t.y += 220 * dt; if (t.y > H + 30) Object.assign(t, newTree(-30)); }
    if (engGain) engGain.gain.value = 0;
    if (state === 'menu') drawMenu();
    else if (state === 'select') drawSelect();
    else if (state === 'garage') drawGarage();
    else drawLobby();
  } else {
    if (state === 'pause' && engGain) engGain.gain.value = 0;
    draw();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
