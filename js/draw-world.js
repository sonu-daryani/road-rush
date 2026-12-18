function drawRoad() {
  for (let y = scroll - TILE; y < H; y += TILE) {
    ctx.drawImage(grassTile, 0, y);
    ctx.drawImage(grassTile, ROAD_X + ROAD_W, y);
    ctx.drawImage(roadTile, ROAD_X, y);
  }
  // shade on the grass beside the curbs and on the road edges
  for (const [x, dir] of [[ROAD_X - 8, -1], [ROAD_X + ROAD_W + 8, 1]]) {
    const gr = ctx.createLinearGradient(x, 0, x + dir * 14, 0);
    gr.addColorStop(0, 'rgba(0,0,0,.3)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(dir < 0 ? x - 14 : x, 0, 14, H);
  }
  for (const [x, dir] of [[ROAD_X, 1], [ROAD_X + ROAD_W, -1]]) {
    const gr = ctx.createLinearGradient(x, 0, x + dir * 16, 0);
    gr.addColorStop(0, 'rgba(0,0,0,.28)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(dir > 0 ? x : x - 16, 0, 16, H);
  }
  for (let k = 0; k < H / 40 + 5; k++) {
    const y = scroll - TILE + 40 * k;
    ctx.fillStyle = k % 2 ? '#ececec' : '#c93a42';
    ctx.fillRect(ROAD_X - 8, y, 8, 40);
    ctx.fillRect(ROAD_X + ROAD_W, y, 8, 40);
  }
  ctx.fillStyle = 'rgba(245,245,245,.82)';
  for (let l = 1; l < LANES; l++) {
    for (let y = scroll - 80; y < H; y += 80) ctx.fillRect(ROAD_X + l * LANE_W - 2, y, 4, 38);
  }
}

function drawTrees() {
  const [c0, c1, c2, dot] = theme.tree;
  for (const t of trees) {
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.ellipse(t.x + 6, t.y + 7, t.r * 1.05, t.r * 0.95, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c0;
    ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, 7); ctx.fill();
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.arc(t.x - t.r * 0.12, t.y - t.r * 0.12, t.r * 0.82, 0, 7); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.arc(t.x - t.r * 0.28, t.y - t.r * 0.28, t.r * 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = dot;
    for (const d of t.dots) { ctx.beginPath(); ctx.arc(t.x + d.dx, t.y + d.dy, d.s, 0, 7); ctx.fill(); }
  }
}

function drawBarrier(h) {
  const w = h.w, hh = h.h;
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  rr(-w / 2 + 3, -hh / 2 + 5, w, hh, 5); ctx.fill();
  ctx.fillStyle = '#ececec';
  rr(-w / 2, -hh / 2, w, hh, 5); ctx.fill();
  ctx.save();
  rr(-w / 2, -hh / 2, w, hh, 5); ctx.clip();
  ctx.fillStyle = '#ff7a1a';
  for (let i = -w; i < w; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, -hh / 2); ctx.lineTo(i + 9, -hh / 2);
    ctx.lineTo(i - 3, hh / 2); ctx.lineTo(i - 12, hh / 2);
    ctx.closePath(); ctx.fill();
  }
  const sh = ctx.createLinearGradient(0, -hh / 2, 0, hh / 2);
  sh.addColorStop(0, 'rgba(255,255,255,.35)');
  sh.addColorStop(0.5, 'rgba(255,255,255,0)');
  sh.addColorStop(1, 'rgba(0,0,0,.3)');
  ctx.fillStyle = sh;
  ctx.fillRect(-w / 2, -hh / 2, w, hh);
  ctx.restore();
  const on = Math.floor(clock * 4) % 2 === 0;
  for (const sx of [-1, 1]) {
    ctx.fillStyle = on ? '#ffd23f' : '#7a5d10';
    if (on) { ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 12; }
    ctx.beginPath(); ctx.arc(sx * (w / 2 - 8), -hh / 2 + 4, 3.5, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawSpikes(h) {
  const w = h.w, hh = h.h;
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  rr(-w / 2 + 2, -hh / 2 + 4, w, hh, 3); ctx.fill();
  const g = ctx.createLinearGradient(0, -hh / 2, 0, hh / 2);
  g.addColorStop(0, '#6a7385');
  g.addColorStop(1, '#2c313c');
  ctx.fillStyle = g;
  rr(-w / 2, -hh / 2, w, hh, 3); ctx.fill();
  ctx.fillStyle = '#e4e9f2';
  for (let x = -w / 2 + 8; x < w / 2 - 6; x += 11) {
    ctx.beginPath();
    ctx.moveTo(x - 4, hh / 2 - 3); ctx.lineTo(x, -hh / 2 + 1); ctx.lineTo(x + 4, hh / 2 - 3);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ff3b30';
  ctx.fillRect(-w / 2, -hh / 2, 5, hh);
  ctx.fillRect(w / 2 - 5, -hh / 2, 5, hh);
  ctx.restore();
}

function drawOil(h) {
  ctx.save();
  ctx.translate(h.x, h.y);
  const g = ctx.createRadialGradient(-6, -4, 2, 0, 0, h.w / 2);
  g.addColorStop(0, '#222a3d');
  g.addColorStop(0.7, '#0a0c12');
  g.addColorStop(1, 'rgba(10,12,18,.85)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, h.w / 2, h.h / 2, 0.2, 0, 7); ctx.fill();
  ctx.lineWidth = 2;
  [['rgba(120,200,255,.35)', 0.8], ['rgba(190,130,255,.3)', 0.55], ['rgba(255,200,120,.25)', 0.3]].forEach(([c, k]) => {
    ctx.strokeStyle = c;
    ctx.beginPath(); ctx.ellipse(-4, -3, h.w / 2 * k, h.h / 2 * k, 0.2, 3.6, 5.2); ctx.stroke();
  });
  ctx.restore();
}

function drawBanner() {
  if (!banner || banner.t <= 0 || (state !== 'play' && state !== 'pause')) return;
  ctx.save();
  ctx.globalAlpha = clamp(Math.min(banner.t * 2, (3.2 - banner.t) * 4), 0, 1);
  glass(40, 104, W - 80, 66, 14);
  ctx.fillStyle = '#ffb703';
  rr(40, 104, 6, 66, 3); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(78, 120); ctx.lineTo(97, 152); ctx.lineTo(59, 152);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#15181f';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 78, 144);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb703';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(banner.text, 112, 128);
  ctx.fillStyle = '#dfe6f2';
  ctx.font = '500 12.5px system-ui, sans-serif';
  ctx.fillText(banner.sub, 112, 152);
  ctx.restore();
}

function drawTutorial() {
  if (!tutorial || state !== 'play') return;
  const tu = tutorial;
  const steps = [
    ['Steer left and right', isMobile ? 'Drag your finger across the road' : 'Use ← → or A D'],
    ['Collect the coins', 'Coins give points and fill your nitro'],
    [isMobile ? 'Hold the NITRO button' : 'Hold SPACE for nitro', 'Nitro makes you much faster'],
    ['Dodge the traffic', 'Pass close for bonus nitro. ↑ faster, ↓ brake'],
  ];
  const [head, sub] = tu.done ? ["You're ready!", 'Good luck out there'] : steps[tu.step];
  glass(40, 96, W - 80, 72, 14);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = tu.done ? '#46d37a' : '#ffd166';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(head, 60, 122);
  ctx.fillStyle = '#dfe6f2';
  ctx.font = '500 13px system-ui, sans-serif';
  ctx.fillText(sub, 60, 148);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = tu.done || i < tu.step ? '#46d37a' : i === tu.step ? '#ffd166' : 'rgba(255,255,255,.2)';
    ctx.beginPath(); ctx.arc(W - 100 + i * 14, 122, 4, 0, 7); ctx.fill();
  }
  if (tu.done) return;
  outlineBtn('Skip tutorial', 202, 'skiptut', 150);

  const pulse = 0.5 + 0.5 * Math.sin(clock * 6);
  if (tu.step === 0) {
    ctx.fillStyle = `rgba(255,209,102,${0.35 + pulse * 0.6})`;
    for (const dir of [-1, 1]) {
      const x = player.x + dir * 56, y = player.y;
      ctx.beginPath();
      ctx.moveTo(x - dir * 8, y - 11); ctx.lineTo(x + dir * 8, y); ctx.lineTo(x - dir * 8, y + 11);
      ctx.closePath(); ctx.fill();
    }
  } else if (tu.step === 2) {
    ctx.strokeStyle = `rgba(255,209,102,${0.4 + pulse * 0.6})`;
    ctx.lineWidth = 3;
    rr(W - 180, H - 54, 170, 30, 15); ctx.stroke();
  }
}

function drawWarns() {
  if (player.flatT > 0 && state === 'play') {
    ctx.globalAlpha = 0.6 + Math.sin(clock * 10) * 0.4;
    centerText('FLAT TYRE', 102, 13, '#ff8a7a', 800);
    ctx.globalAlpha = 1;
  }
  if (Math.floor(clock * 8) % 2) return;
  for (const w of warns) {
    const x = laneX(w.lane), y = H - 36;
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath();
    ctx.moveTo(x, y - 16); ctx.lineTo(x + 16, y + 12); ctx.lineTo(x - 16, y + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x, y + 3);
  }
}

function drawCoin(c) {
  const sx = Math.max(0.15, Math.abs(Math.cos(clock * 4 + c.y * 0.03)));
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(2, 3, 9 * sx, 9, 0, 0, 7); ctx.fill();
  ctx.scale(sx, 1);
  const gr = ctx.createRadialGradient(-3, -3, 1, 0, 0, 10);
  gr.addColorStop(0, '#fff3b0');
  gr.addColorStop(0.5, '#ffd166');
  gr.addColorStop(1, '#c78d12');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9a6a0c'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(154,106,12,.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.stroke();
  ctx.restore();
}

function drawBeam() {
  const p = player;
  const k = theme.night ? 1.7 : 1;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const sx of [-1, 1]) {
    const gr = ctx.createLinearGradient(0, p.y - CAR_H / 2, 0, p.y - CAR_H / 2 - 220);
    gr.addColorStop(0, `rgba(255,245,190,${0.2 * k})`);
    gr.addColorStop(1, 'rgba(255,245,190,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(p.x + sx * 12 - 4, p.y - CAR_H / 2);
    ctx.lineTo(p.x + sx * 12 + 4, p.y - CAR_H / 2);
    ctx.lineTo(p.x + sx * 12 + 26, p.y - CAR_H / 2 - 220);
    ctx.lineTo(p.x + sx * 12 - 26, p.y - CAR_H / 2 - 220);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

const FLAKES = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: rand(0.7, 2.1), v: rand(30, 70) }));
function drawSnow() {
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const f of FLAKES) {
    const x = (f.x * W + Math.sin(clock * 1.5 + f.y * 20) * 12 + W) % W;
    const y = (f.y * H + clock * f.v) % H;
    ctx.beginPath(); ctx.arc(x, y, f.s, 0, 7); ctx.fill();
  }
}
function drawNight(cx, cy) {
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 360);
  g.addColorStop(0, 'rgba(4,8,24,.15)');
  g.addColorStop(1, 'rgba(4,8,24,.84)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
function drawWeather(cx, cy) {
  if (theme.snow) drawSnow();
  if (theme.night) drawNight(cx, cy);
}

function drawVignette() {
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.4)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
