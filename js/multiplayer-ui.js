function placeCodeInput() {
  if (!(state === 'lobby' && lobby.mode === 'join' && !net.connected)) { codeInput.style.display = 'none'; return; }
  const r = canvas.getBoundingClientRect(), s = r.width / W;
  Object.assign(codeInput.style, { display: 'block', left: r.left + (W / 2 - 100) * s + 'px', top: r.top + 240 * s + 'px',
    width: 200 * s + 'px', height: 60 * s + 'px', fontSize: 34 * s + 'px' });
}

function drawGhost() {
  const o = mp.opp;
  if (!o.alive) return;
  o.sx = o.sx === undefined ? o.x : o.sx + (o.x - o.sx) * 0.25;
  const gx = ROAD_X + o.sx * ROAD_W, gy = player.y - (o.d - dist) * 10;
  if (gy < -60 || gy > H + 60) return;
  ctx.save();
  ctx.globalAlpha = 0.55;
  const c = CARS[o.car] || CARS[0];
  drawCar(gx, gy, c.color, 0, c, false);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 10px system-ui, sans-serif';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0,0,0,.7)';
  ctx.strokeText(fname(), gx, gy - CAR_H / 2 - 10);
  ctx.fillStyle = '#fff';
  ctx.fillText(fname(), gx, gy - CAR_H / 2 - 10);
  ctx.restore();
}
function drawMpHud() {
  const o = mp.opp, mine = Math.floor(dist / 10) + bonus;
  let text, col;
  if (!o.alive) { text = `${fname()} ${mp.left ? 'LEFT' : 'CRASHED'} · ${o.final ?? o.sc}`; col = '#ff9a8a'; }
  else {
    const diff = o.sc - mine;
    text = `${fname()} ${o.sc}   ${diff > 0 ? '▲ +' + diff : diff < 0 ? '▼ ' + diff : '='}`;
    col = diff > 0 ? '#ff9a8a' : '#7be3a0';
  }
  glass(W / 2 - 96, 90, 192, 22, 11);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText(text, W / 2, 101.5);
  if (!o.alive && mine > (o.final ?? 0)) centerText("You're ahead!", 130, 13, '#ffd166', 800);
  if (o.alive) {
    const gy = player.y - (o.d - dist) * 10, gx = ROAD_X + (o.sx ?? o.x) * ROAD_W;
    const up = gy < -60, down = gy > H + 60;
    if (up || down) {
      const y = up ? 132 : H - 96, d = up ? -1 : 1;
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.moveTo(gx, y + d * 8); ctx.lineTo(gx - 9, y - d * 6); ctx.lineTo(gx + 9, y - d * 6); ctx.closePath(); ctx.fill();
      centerText(fname(), y + (up ? 18 : -18), 10, '#fff', 800);
    }
  }
}
function drawChatToast() {
  if (chatDisabled) return;
  const t = chat.toast;
  if (t && clock < t.until) {
    glass(40, 138, W - 80, 26, 13);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = t.me ? '#9fb0c8' : '#ffd166';
    ctx.fillText(`${t.me ? 'You' : fname()}: ${t.text}`, W / 2, 151, W - 100);
  }
  if (!isMobile && net.connected && mp && clock - mp.startClock < 12) {
    centerText('Quick chat:  1 GG   2 Nice one   3 So close   4 Rematch?', H - 12, 11, 'rgba(255,255,255,.6)', 600);
  }
}
function drawQuickChat(y) {
  if (chatDisabled || !net.connected) return;
  const w = 92, gap = 8, x0 = (W - (4 * w + 3 * gap)) / 2;
  QUICK.forEach((q, i) => {
    const x = x0 + i * (w + gap);
    hits.push({ id: 'q' + i, x, y: y - 15, w, h: 30 });
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.lineWidth = 1;
    rr(x, y - 15, w, 30, 15); ctx.stroke();
    ctx.fillStyle = '#dfe6f2';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(q, x + w / 2, y + 1);
  });
}
function drawLastChat(y) {
  const t = chat.toast;
  if (chatDisabled || !t || clock > t.until + 20) return;
  centerText(`${t.me ? 'You' : fname()}: ${t.text}`, y, 13, t.me ? '#9fb0c8' : '#ffd166', 600);
}
function drawChatLog(y0, lines) {
  glass(40, y0 - 14, W - 80, lines * 20 + 8, 12);
  const mid = y0 + (lines * 20) / 2 - 10;
  if (chatDisabled) { centerText('Chat is turned off', mid, 13, '#9fb0c8', 500); return; }
  const rows = chat.log.slice(-lines);
  if (!rows.length) { centerText('Say hi to your friend', mid, 13, '#7d8aa3', 500); return; }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '500 13px system-ui, sans-serif';
  rows.forEach((r, i) => {
    ctx.fillStyle = r.me ? '#9fb0c8' : '#ffd166';
    ctx.fillText(`${r.me ? 'You' : fname()}: ${r.text}`, 54, y0 + i * 20, W - 108);
  });
}
function placeChatInput() {
  if (!(state === 'lobby' && net.connected && !chatDisabled)) { chatInput.style.display = 'none'; return; }
  const r = canvas.getBoundingClientRect(), s = r.width / W;
  const y = net.role === 'host' ? 610 : 500;
  Object.assign(chatInput.style, { display: 'block', left: r.left + 40 * s + 'px', top: r.top + y * s + 'px',
    width: (W - 80) * s + 'px', height: 34 * s + 'px', fontSize: 14 * s + 'px' });
}

function drawCountdown() {
  if (mp.count > 0) {
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(0, 0, W, H);
    centerText(Math.ceil(Math.max(mp.count - 0.2, 0.01)), H / 2 - 40, 120, '#ffd166', 900);
    centerText('Get ready', H / 2 + 40, 16, '#dfe6f2', 600);
  } else if (mp.goT > 0) {
    ctx.globalAlpha = clamp(mp.goT * 2, 0, 1);
    centerText('GO!', H / 2 - 40, 100, '#46d37a', 900);
    ctx.globalAlpha = 1;
  }
}
function drawMpOver() {
  const mine = Math.floor(dist / 10) + bonus, o = mp.opp, res = mpResult();
  panel(400);
  if (!res) {
    centerText('CRASHED', H / 2 - 140, 30, '#ff6b6b', 800);
    centerText('YOUR SCORE', H / 2 - 100, 11, '#9fb0c8', 700);
    centerText(mine, H / 2 - 60, 56, '#fff', 800);
    centerText('Waiting for your friend…', H / 2 + 6, 16, '#ffd166', 700);
    centerText(`Friend is at ${o.sc}`, H / 2 + 36, 14, '#dfe6f2', 600);
    drawLastChat(H / 2 + 62);
    drawQuickChat(H / 2 + 98);
    outlineBtn('Leave', H / 2 + 150, 'mpleave', 160);
    return;
  }
  const head = { win: ['YOU WIN!', '#46d37a'], lose: [fname() + ' WINS', '#ff8a7a'], draw: ['DRAW', '#ffd166'] }[res];
  centerText(head[0], H / 2 - 140, 32, head[1], 900);
  const theirs = o.final ?? o.sc;
  [['YOU', mine, W / 2 - 80, res === 'win'], [fname(), theirs, W / 2 + 80, res === 'lose']].forEach(([label, v, x, w]) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9fb0c8';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(label, x, H / 2 - 92);
    ctx.fillStyle = w ? '#ffd166' : '#fff';
    ctx.font = '800 42px system-ui, sans-serif';
    ctx.fillText(v, x, H / 2 - 52);
  });
  if (mp.left) centerText('Your friend left the race', H / 2 + 14, 14, '#ff9a8a', 600);
  else if (mp.asked) centerText('Waiting for the host to start…', H / 2 + 14, 14, '#ffd166', 600);
  drawLastChat(H / 2 - 12);
  if (!mp.left) drawQuickChat(H / 2 + 48);
  if (!mp.left) pill(net.role === 'host' ? 'Rematch' : 'Ask for a rematch', H / 2 + 92, 'mprematch', 260);
  outlineBtn('Leave', H / 2 + 150, 'mpleave', 160);
}

function drawLobby() {
  drawRoad();
  drawTrees();
  drawWeather(W / 2, H - 220);
  ctx.fillStyle = 'rgba(0,0,0,.62)';
  ctx.fillRect(0, 0, W, H);
  title('PLAY WITH FRIENDS', 92, 30);
  const status = (y, text, color) => centerText(text, y, 14, color, 600);
  if (lobby.mode === 'choose') {
    centerText('Race a friend on the same road.', 160, 15, '#dfe6f2', 600);
    centerText('You both get the same traffic. Highest score wins.', 186, 13, '#9fb0c8', 500);
    pill('Create a room', 290, 'mkroom', 260);
    outlineBtn('Join with a code', 362, 'joinroom', 260);
    if (net.err) centerText(net.err, 430, 14, '#ff9a8a', 600);
    centerText('Needs an internet connection. No account needed.', 470, 12, '#9fb0c8', 500);
    outlineBtn('Back', 640, 'lobbyback', 160);
  } else if (lobby.mode === 'host') {
    centerText('Share this code with your friend', 160, 14, '#9fb0c8', 500);
    glass(50, 185, W - 100, 110, 16);
    centerText('ROOM CODE', 208, 11, '#9fb0c8', 700);
    ctx.font = '800 54px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 5; i++) ctx.fillText(net.code[i] || '', W / 2 + (i - 2) * 56, 255);
    if (net.err) status(334, net.err, '#ff9a8a');
    else if (net.connected) status(334, 'Friend connected!', '#46d37a');
    else status(334, net.status, '#ffd166');
    if (net.connected) {
      centerText('LEVEL', 372, 11, '#9fb0c8', 700);
      hits.push({ id: 'lvlprev', x: 50, y: 384, w: 70, h: 50 });
      hits.push({ id: 'lvlnext', x: W - 120, y: 384, w: 70, h: 50 });
      ctx.fillStyle = '#fff';
      for (const [x, d] of [[78, -1], [W - 78, 1]]) {
        ctx.beginPath(); ctx.moveTo(x - d * 8, 397); ctx.lineTo(x + d * 8, 409); ctx.lineTo(x - d * 8, 421); ctx.closePath(); ctx.fill();
      }
      centerText(LEVELS[sel].name, 409, 20, '#fff', 800);
      centerText(`${net.peerName || 'Friend'} drives: ${(CARS[net.peerCar] || CARS[0]).name}`, 450, 13, '#9fb0c8', 500);
      pill('Start race', 510, 'mpstart', 260);
      drawChatLog(556, 3);
    } else {
      outlineBtn('Copy invite link', 385, 'copylink', 240);
      if (lobby.msg) centerText(lobby.msg, 430, 13, '#9fb0c8', 500);
    }
    outlineBtn('Leave', net.connected ? 684 : 640, 'lobbyleave', 160);
  } else {
    if (net.connected) {
      centerText('Connected!', 200, 28, '#46d37a', 800);
      centerText(`Room ${net.code}`, 240, 14, '#9fb0c8', 600);
      centerText(`Level: ${LEVELS[net.hostLevel] ? LEVELS[net.hostLevel].name : ''}`, 290, 18, '#fff', 700);
      centerText('Waiting for the host to start…', 340, 15, '#ffd166', 700);
      drawChatLog(384, 6);
    } else {
      centerText('Enter the room code', 200, 18, '#fff', 700);
      pill('Join', 360, 'dojoin', 200);
      if (net.err) status(418, net.err, '#ff9a8a');
      else if (net.status) status(418, net.status, '#ffd166');
    }
    outlineBtn('Leave', net.connected ? 684 : 640, 'lobbyleave', 160);
  }
  drawSoundBtn();
}
