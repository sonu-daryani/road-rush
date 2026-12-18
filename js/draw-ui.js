function glass(x, y, w, h, r = 12) {
  ctx.fillStyle = 'rgba(8,11,18,.66)';
  rr(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.14)';
  ctx.lineWidth = 1;
  rr(x + 0.5, y + 0.5, w - 1, h - 1, r); ctx.stroke();
}

function drawHud() {
  const score = Math.floor(dist / 10) + bonus;
  ctx.textBaseline = 'middle';
  glass(10, 10, 124, 56);
  glass(W - 134, 10, 124, 56);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb0c8';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillText('SCORE', 22, 25);
  ctx.fillStyle = '#fff';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(score, 22, 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fb0c8';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillText('BEST', W - 22, 25);
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(Math.max(best, score), W - 22, 46);

  glass(W / 2 - 88, 66, 176, 20, 10);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText(`${theme.name.toUpperCase()}  ·  LV ${level()}`, W / 2, 76.5);

  // speed gauge
  const gx = 62, gy = H - 62, gr = 42;
  ctx.fillStyle = 'rgba(8,11,18,.66)';
  ctx.beginPath(); ctx.arc(gx, gy, gr + 8, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255,255,255,.12)';
  ctx.beginPath(); ctx.arc(gx, gy, gr - 2, a0, a1); ctx.stroke();
  const frac = clamp(player.speed / 800, 0.01, 1);
  const col = frac < 0.5 ? '#46d37a' : frac < 0.75 ? '#ffd166' : '#ff5a4d';
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(gx, gy, gr - 2, a0, a0 + (a1 - a0) * frac); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(Math.round(player.speed * 0.6), gx, gy - 2);
  ctx.fillStyle = '#9fb0c8';
  ctx.font = '700 9px system-ui, sans-serif';
  ctx.fillText('KM/H', gx, gy + 17);

  // nitro bar
  const bx = W - 176, by = H - 50, bw = 162, bh = 22;
  glass(bx, by, bw, bh, 11);
  if (nitro > 0.01) {
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#ff6b1a');
    g.addColorStop(1, '#ffd166');
    ctx.fillStyle = g;
    if (player.boosting || nitro > 0.99) { ctx.shadowColor = '#ffa51a'; ctx.shadowBlur = 12; }
    rr(bx + 3, by + 3, (bw - 6) * nitro, bh - 6, 8); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb0c8';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillText(nitro > 0.99 ? 'NITRO READY' : 'NITRO', bx + 4, by - 10);
}

function drawRoundBtn(b) {
  ctx.fillStyle = 'rgba(8,11,18,.66)';
  ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
function drawSoundBtn() {
  const b = btnSound();
  const { x, y } = b;
  drawRoundBtn(b);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 3); ctx.lineTo(x - 4, y - 3); ctx.lineTo(x + 2, y - 8);
  ctx.lineTo(x + 2, y + 8); ctx.lineTo(x - 4, y + 3); ctx.lineTo(x - 9, y + 3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = muted ? '#ff6b6b' : '#fff';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (muted) {
    ctx.moveTo(x + 6, y - 5); ctx.lineTo(x + 13, y + 5);
    ctx.moveTo(x + 13, y - 5); ctx.lineTo(x + 6, y + 5);
  } else {
    ctx.arc(x + 2, y, 6, -0.9, 0.9);
    ctx.moveTo(x + 14.5, y - 0.5);
    ctx.arc(x + 2, y, 11, -0.9, 0.9);
  }
  ctx.stroke();
}
function drawPauseBtn() {
  const b = btnPause();
  drawRoundBtn(b);
  ctx.fillStyle = '#fff';
  if (state === 'pause') {
    ctx.beginPath();
    ctx.moveTo(b.x - 5, b.y - 8); ctx.lineTo(b.x + 8, b.y); ctx.lineTo(b.x - 5, b.y + 8);
    ctx.closePath(); ctx.fill();
  } else {
    rr(b.x - 7, b.y - 8, 5, 16, 1.5); ctx.fill();
    rr(b.x + 2, b.y - 8, 5, 16, 1.5); ctx.fill();
  }
}

function centerText(text, y, size, color = '#fff', weight = 700) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillText(text, W / 2, y);
}
function panel(h) {
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.fillRect(0, 0, W, H);
  const x = 36, y = H / 2 - h / 2, w = W - 72;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(28,35,54,.96)');
  g.addColorStop(1, 'rgba(10,13,22,.96)');
  ctx.fillStyle = g;
  rr(x, y, w, h, 20); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.12)';
  ctx.lineWidth = 1;
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 20); ctx.stroke();
  ctx.save();
  rr(x, y, w, h, 20); ctx.clip();
  const a = ctx.createLinearGradient(x, 0, x + w, 0);
  a.addColorStop(0, '#ff4d4d');
  a.addColorStop(1, '#ffb703');
  ctx.fillStyle = a;
  ctx.fillRect(x, y, w, 4);
  ctx.restore();
}
function pill(text, y, id, w = 250) {
  hits.push({ id, x: W / 2 - w / 2, y: y - 22, w, h: 44 });
  const pulse = 1 + Math.sin(clock * 4) * 0.025;
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(pulse, pulse);
  const g = ctx.createLinearGradient(0, -22, 0, 22);
  g.addColorStop(0, '#ffd166');
  g.addColorStop(1, '#f4a21c');
  ctx.shadowColor = 'rgba(255,183,3,.45)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = g;
  rr(-w / 2, -22, w, 44, 22); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1b1405';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}
function outlineBtn(text, y, id, w = 200, cx = W / 2) {
  hits.push({ id, x: cx - w / 2, y: y - 20, w, h: 40 });
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 1.5;
  rr(cx - w / 2, y - 20, w, 40, 20); ctx.stroke();
  ctx.fillStyle = '#dfe6f2';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 1);
}
function title(text, y, size) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic 900 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = '#7a2a0a';
  ctx.fillText(text, W / 2 + 3, y + 4);
  const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  g.addColorStop(0, '#fff1b8');
  g.addColorStop(0.5, '#ffc93c');
  g.addColorStop(1, '#f0801a');
  ctx.fillStyle = g;
  ctx.fillText(text, W / 2, y);
  ctx.restore();
}
function keyRow(keysList, label, y) {
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  let x = 68;
  for (const k of keysList) {
    const w = Math.max(26, ctx.measureText(k).width + 16);
    ctx.fillStyle = '#080a10';
    rr(x, y - 11, w, 26, 6); ctx.fill();
    const g = ctx.createLinearGradient(0, y - 13, 0, y + 12);
    g.addColorStop(0, '#3d4863');
    g.addColorStop(1, '#283048');
    ctx.fillStyle = g;
    rr(x, y - 13, w, 25, 6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(k, x + w / 2, y);
    x += w + 6;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c7d0e0';
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText(label, 214, y);
}
function checkerStrip(y) {
  const n = 22, s = 7, x0 = W / 2 - n * s / 2;
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
    ctx.fillStyle = (i + r) % 2 ? '#f2f2f2' : '#15181f';
    ctx.fillRect(x0 + i * s, y + r * s, s, s);
  }
}
