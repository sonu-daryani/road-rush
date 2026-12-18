function draw() {
  ctx.save();
  if (shake > 0) ctx.translate(rand(-shake, shake) / 2, rand(-shake, shake) / 2);
  drawRoad();
  drawTrees();
  for (const c of coins) drawCoin(c);
  for (const h of hazards) {
    if (h.type === 'barrier') drawBarrier(h);
    else if (h.type === 'spikes') drawSpikes(h);
    else drawOil(h);
  }
  for (const e of enemies) {
    drawCar(e.x, e.y, e.color);
    if (e.siren) {
      const flip = Math.floor(clock * 8) % 2 === 0;
      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = flip ? '#ff2d2d' : '#2d6bff';
      ctx.fillStyle = flip ? '#ff2d2d' : '#2d6bff';
      rr(e.x - 9, e.y - 3, 8, 5, 2); ctx.fill();
      ctx.shadowColor = flip ? '#2d6bff' : '#ff2d2d';
      ctx.fillStyle = flip ? '#2d6bff' : '#ff2d2d';
      rr(e.x + 1, e.y - 3, 8, 5, 2); ctx.fill();
      ctx.restore();
    }
  }
  drawCar(player.x, player.y, CARS[car].color, player.tilt, CARS[car], player.braking);
  if (mp) drawGhost();
  for (const q of particles) {
    ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
    ctx.fillStyle = q.color;
    ctx.fillRect(q.x - 2, q.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawWeather(player.x, player.y - 90);
  if (crashT <= 0 && state !== 'over') drawBeam();
  drawVignette();

  for (const q of popups) {
    ctx.globalAlpha = clamp(q.life * 2, 0, 1);
    ctx.fillStyle = q.color;
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText(q.text, q.x, q.y);
    ctx.fillText(q.text, q.x, q.y);
  }
  ctx.globalAlpha = 1;

  if (player.boosting && state === 'play') {
    ctx.strokeStyle = '#ffffff33';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const x = rand(0, W), y = rand(0, H);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke();
    }
  }

  drawHud();
  drawWarns();
  drawBanner();
  drawTutorial();
  if (mp && state === 'play') { drawMpHud(); drawChatToast(); drawCountdown(); }
  drawSoundBtn();
  if (pauseVisible()) drawPauseBtn();

  if (state === 'pause') {
    panel(240);
    centerText('PAUSED', H / 2 - 72, 32, '#fff', 800);
    pill(isMobile ? 'Tap to resume' : 'Press P to resume', H / 2 - 10, 'resume');
    outlineBtn(isMobile ? 'Levels' : 'Levels (L)', H / 2 + 50, 'levels');
  }
  if (state === 'over' && mp) drawMpOver();
  if (state === 'over' && !mp) {
    const score = Math.floor(dist / 10) + bonus;
    const isBest = score >= best && score > 0;
    panel(390);
    centerText('CRASHED', H / 2 - 144, 30, '#ff6b6b', 800);
    centerText('SCORE', H / 2 - 106, 11, '#9fb0c8', 700);
    centerText(score, H / 2 - 68, 56, '#fff', 800);
    centerText(isBest ? 'New best score!' : 'Best ' + best, H / 2 - 16, 16, '#ffd166', 700);
    centerText(`${theme.name}  ·  level ${level()}  ·  ${(dist / 1000 * 0.9).toFixed(1)} km`, H / 2 + 10, 13, '#9fb0c8', 500);
    if (unlockMsg) centerText(unlockMsg, H / 2 + 40, 15, '#46d37a', 800);
    pill(isMobile ? 'Tap to retry' : 'Press Enter to retry', H / 2 + 90, 'retry');
    outlineBtn(isMobile ? 'Levels' : 'Levels (L)', H / 2 + 146, 'levels');
  }
}

function drawMenu() {
  drawRoad();
  drawTrees();
  drawCar(laneX(1), H - 130 + Math.sin(clock * 2.5) * 3, CARS[car].color, 0, CARS[car]);
  drawCar(laneX(2), 260, COLORS[4]);
  drawCar(laneX(0), 140, COLORS[1]);
  drawWeather(W / 2, H - 220);
  drawVignette();
  panel(430);
  checkerStrip(H / 2 - 176);
  title('ROAD RUSH', H / 2 - 122, 46);
  centerText('Dodge traffic. Grab coins. Survive.', H / 2 - 80, 14, '#9fb0c8', 500);
  const top = H / 2 - 40;
  if (isMobile) {
    ['Drag left or right to steer', 'Hold NITRO to boost', 'Coins and close calls fill the meter', 'Speaker mutes, pause is at the top']
      .forEach((l, i) => centerText(l, top + 8 + i * 30, 14, '#dfe6f2', 500));
  } else {
    keyRow(['←', '→', 'A', 'D'], 'Steer', top);
    keyRow(['↑', 'W'], 'Accelerate', top + 34);
    keyRow(['↓', 'S'], 'Brake', top + 68);
    keyRow(['Space'], 'Nitro boost', top + 102);
    keyRow(['P', 'M', 'T'], 'Pause / mute / tutorial', top + 136);
  }
  pill(isMobile ? 'Tap to play' : 'Press Enter to play', H / 2 + 134, 'play');
  outlineBtn(isMobile ? 'Garage' : 'Garage (G)', H / 2 + 188, 'garage', 160, W / 2 - 88);
  outlineBtn(isMobile ? 'Friends' : 'Friends (F)', H / 2 + 188, 'friends', 160, W / 2 + 88);
  drawSoundBtn();
}

function drawCard(L, i, y) {
  const x = 36, w = W - 72, h = 100;
  const open = unlocked(i), on = i === sel;
  hits.push({ id: 'card' + i, x, y, w, h });
  ctx.save();
  if (!open) ctx.globalAlpha = 0.62;
  ctx.shadowColor = on ? 'rgba(255,193,60,.5)' : 'rgba(0,0,0,.5)';
  ctx.shadowBlur = on ? 22 : 14;
  ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(30,38,58,.97)');
  g.addColorStop(1, 'rgba(14,18,30,.97)');
  ctx.fillStyle = g;
  rr(x, y, w, h, 16); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = on ? '#ffc93c' : 'rgba(255,255,255,.12)';
  ctx.lineWidth = on ? 2 : 1;
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 16); ctx.stroke();

  // thumbnail
  const tx = x + 12, ty = y + 10, tw = 92, th = 80;
  ctx.save();
  rr(tx, ty, tw, th, 10); ctx.clip();
  ctx.fillStyle = L.grass; ctx.fillRect(tx, ty, tw, th);
  ctx.fillStyle = L.road; ctx.fillRect(tx + 24, ty, 44, th);
  ctx.fillStyle = '#d94a50';
  ctx.fillRect(tx + 21, ty, 3, th);
  ctx.fillRect(tx + 68, ty, 3, th);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let k = 0; k < 4; k++) ctx.fillRect(tx + 45, ty + 4 + k * 20, 2, 10);
  ctx.fillStyle = L.tree[1];
  for (const [cx, cy, r] of [[10, 20, 6], [80, 55, 7], [12, 62, 5], [82, 14, 5]]) {
    ctx.beginPath(); ctx.arc(tx + cx, ty + cy, r, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#e5322d';
  rr(tx + 36, ty + 46, 10, 20, 3); ctx.fill();
  ctx.fillStyle = COLORS[4];
  rr(tx + 49, ty + 14, 10, 20, 3); ctx.fill();
  if (L.night) { ctx.fillStyle = 'rgba(4,8,24,.55)'; ctx.fillRect(tx, ty, tw, th); }
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(L.name, x + 122, y + 30);
  ctx.fillStyle = L.tagColor;
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText(L.tag.toUpperCase(), x + 122, y + 54);
  if (open) {
    ctx.fillStyle = '#9fb0c8';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText(bests[i] ? 'Best ' + bests[i] : 'Not played yet', x + 122, y + 76);
    if (on) {
      ctx.fillStyle = '#ffc93c';
      ctx.beginPath();
      ctx.moveTo(x + w - 34, y + h / 2 - 10); ctx.lineTo(x + w - 20, y + h / 2); ctx.lineTo(x + w - 34, y + h / 2 + 10);
      ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#ffb4a8';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(`Score ${L.unlock} on ${LEVELS[i - 1].name}`, x + 122, y + 76);
    const cx = x + w - 30, cy = y + h / 2;
    ctx.fillStyle = '#cfd6e4';
    rr(cx - 9, cy - 2, 18, 14, 3); ctx.fill();
    ctx.strokeStyle = '#cfd6e4';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy - 3, 6, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawSelect() {
  drawRoad();
  drawTrees();
  drawWeather(W / 2, H - 220);
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(0, 0, W, H);
  title('SELECT LEVEL', 80, 34);
  LEVELS.forEach((L, i) => drawCard(L, i, 124 + i * 112));
  pill(isMobile ? 'Race' : 'Press Enter to race', 612, 'race');
  outlineBtn(isMobile ? 'Back' : 'Back (Esc)', 674, 'back', 170, W / 2 - 92);
  outlineBtn(isMobile ? 'Garage' : 'Garage (G)', 674, 'garage', 170, W / 2 + 92);
  drawSoundBtn();
}

function drawGarage() {
  drawRoad();
  drawTrees();
  drawWeather(W / 2, 250);
  ctx.fillStyle = 'rgba(0,0,0,.62)';
  ctx.fillRect(0, 0, W, H);
  title('GARAGE', 72, 34);
  const c = CARS[garageIdx];
  const locked = !carUnlocked(garageIdx);

  const spot = ctx.createRadialGradient(W / 2, 262, 10, W / 2, 262, 180);
  spot.addColorStop(0, 'rgba(255,255,255,.22)');
  spot.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 90, W, 340);
  ctx.fillStyle = 'rgba(255,255,255,.1)';
  ctx.beginPath(); ctx.ellipse(W / 2, 338, 120, 24, 0, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(W / 2, 250);
  ctx.scale(2.4, 2.4);
  if (locked) ctx.globalAlpha = 0.4;
  drawCar(0, 0, c.color, Math.sin(clock * 1.2) * 0.1, c, false);
  ctx.restore();
  if (locked) {
    ctx.fillStyle = '#e6ebf5';
    rr(W / 2 - 15, 252, 30, 24, 5); ctx.fill();
    ctx.strokeStyle = '#e6ebf5';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, 252, 9, Math.PI, 0); ctx.stroke();
  }
  centerText(locked ? 'LOCKED' : garageIdx === car ? 'SELECTED' : '', 118, 11, locked ? '#ff8a7a' : '#ffc93c', 800);

  for (const [id, x, dir] of [['prev', 50, -1], ['next', W - 50, 1]]) {
    hits.push({ id, x: x - 36, y: 190, w: 72, h: 120 });
    drawRoundBtn({ x, y: 250, r: 26 });
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(x - dir * 7, 250 - 11); ctx.lineTo(x + dir * 7, 250); ctx.lineTo(x - dir * 7, 250 + 11);
    ctx.closePath(); ctx.fill();
  }

  centerText(c.name, 392, 26, '#fff', 800);
  centerText(locked ? `Reach a score of ${c.unlock} on any level` : c.desc, 424, 14, locked ? '#ffb4a8' : '#9fb0c8', 500);
  CARS.forEach((_, i) => {
    ctx.fillStyle = i === garageIdx ? '#ffc93c' : carUnlocked(i) ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.12)';
    ctx.beginPath(); ctx.arc(W / 2 + (i - (CARS.length - 1) / 2) * 18, 452, i === garageIdx ? 5 : 4, 0, 7); ctx.fill();
  });

  [['Speed', c.speed], ['Handling', c.handling], ['Nitro', c.nitro]].forEach(([label, v], i) => {
    const y = 494 + i * 32;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c7d0e0';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(label, 80, y);
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = k < v ? '#ffc93c' : 'rgba(255,255,255,.14)';
      rr(190 + k * 44, y - 6, 38, 12, 6); ctx.fill();
    }
  });

  pill('Done', 612, 'done', 200);
  centerText(isMobile ? 'Tap the arrows to change car' : 'Use ← → to change car', 664, 13, '#9fb0c8', 500);
  drawSoundBtn();
}
