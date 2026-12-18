// ---- drawing ----
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? 0 : 255, p = Math.abs(amt);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round((target - v) * p + v));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function bodyPath(hw, hh) {
  ctx.beginPath();
  ctx.moveTo(-hw + 8, -hh);
  ctx.lineTo(hw - 8, -hh);
  ctx.quadraticCurveTo(hw, -hh, hw, -hh + 16);
  ctx.lineTo(hw, hh - 14);
  ctx.quadraticCurveTo(hw, hh, hw - 6, hh);
  ctx.lineTo(-hw + 6, hh);
  ctx.quadraticCurveTo(-hw, hh, -hw, hh - 14);
  ctx.lineTo(-hw, -hh + 16);
  ctx.quadraticCurveTo(-hw, -hh, -hw + 8, -hh);
  ctx.closePath();
}

// style is a CARS entry for the player's car, null for traffic
function drawCar(x, y, color, tilt = 0, style = null, braking = false) {
  const hw = CAR_W / 2, hh = CAR_H / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  if (style && style.glow) {
    ctx.save();
    ctx.shadowColor = style.glow;
    ctx.shadowBlur = 24;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = style.glow;
    bodyPath(hw, hh); ctx.fill();
    ctx.restore();
  }

  // tyres
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const wx = sx < 0 ? -hw - 2 : hw - 5;
    ctx.fillStyle = '#0b0b0d';
    rr(wx, sy * 17 - 8, 7, 16, 3); ctx.fill();
    ctx.fillStyle = '#2a2a2e';
    rr(wx + (sx < 0 ? 0.8 : 3.2), sy * 17 - 6, 3, 12, 1.5); ctx.fill();
  }

  // body
  const g = ctx.createLinearGradient(-hw, 0, hw, 0);
  g.addColorStop(0, shade(color, -0.45));
  g.addColorStop(0.3, shade(color, 0.2));
  g.addColorStop(0.55, color);
  g.addColorStop(1, shade(color, -0.5));
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = g;
  bodyPath(hw, hh); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = ctx.shadowOffsetX = ctx.shadowOffsetY = 0;

  // paint sheen, stripes and panel creases, clipped to the body
  ctx.save();
  bodyPath(hw, hh); ctx.clip();
  const sheen = ctx.createLinearGradient(0, -hh, 0, hh);
  sheen.addColorStop(0, 'rgba(255,255,255,.3)');
  sheen.addColorStop(0.25, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.7, 'rgba(0,0,0,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,.28)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-hw, -hh, CAR_W, CAR_H);
  if (style) {
    ctx.fillStyle = style.stripe;
    ctx.globalAlpha = 0.85;
    if (style.wide) ctx.fillRect(-4, -hh, 8, CAR_H);
    else { ctx.fillRect(-5, -hh, 3, CAR_H); ctx.fillRect(2, -hh, 3, CAR_H); }
    ctx.globalAlpha = 1;
    if (style.scoop) {
      ctx.fillStyle = '#0d0f14';
      rr(-7, -hh + 6, 14, 10, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.15)';
      rr(-5, -hh + 7, 10, 2, 1); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,.28)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-hw, -hh + 19); ctx.lineTo(hw, -hh + 19);
  ctx.moveTo(-hw, hh - 12); ctx.lineTo(hw, hh - 12);
  ctx.stroke();
  ctx.restore();

  // glass and roof
  const glass = ctx.createLinearGradient(0, -hh + 21, 0, -hh + 32);
  glass.addColorStop(0, '#0c1620');
  glass.addColorStop(1, '#31506d');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-hw + 7, -hh + 21); ctx.lineTo(hw - 7, -hh + 21);
  ctx.lineTo(hw - 5, -hh + 32); ctx.lineTo(-hw + 5, -hh + 32);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = g;
  rr(-hw + 5, -hh + 32, CAR_W - 10, hh * 2 - 56, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.12)';
  rr(-hw + 7, -hh + 33, CAR_W - 14, 4, 2); ctx.fill();
  ctx.fillStyle = '#0c1620';
  ctx.beginPath();
  ctx.moveTo(-hw + 5, hh - 23); ctx.lineTo(hw - 5, hh - 23);
  ctx.lineTo(hw - 8, hh - 13); ctx.lineTo(-hw + 8, hh - 13);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.beginPath();
  ctx.moveTo(-hw + 9, -hh + 22); ctx.lineTo(-hw + 17, -hh + 22);
  ctx.lineTo(-hw + 12, -hh + 31); ctx.lineTo(-hw + 7, -hh + 31);
  ctx.closePath(); ctx.fill();

  if (style && style.taxi) {
    ctx.fillStyle = '#fff6b0';
    rr(-7, -hh + 33, 14, 7, 2); ctx.fill();
    ctx.strokeStyle = '#15181f';
    ctx.lineWidth = 1;
    rr(-7, -hh + 33, 14, 7, 2); ctx.stroke();
  }
  if (style && style.spoiler) {
    ctx.fillStyle = '#0d0f14';
    rr(-hw + 1, hh - 11, CAR_W - 2, 5, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.fillRect(-hw + 4, hh - 10.5, CAR_W - 8, 1);
  }

  // mirrors
  ctx.fillStyle = shade(color, -0.3);
  rr(-hw - 3.5, -hh + 24, 5, 4, 1.5); ctx.fill();
  rr(hw - 1.5, -hh + 24, 5, 4, 1.5); ctx.fill();

  // lights
  ctx.fillStyle = '#fffbe0';
  rr(-hw + 3, -hh + 1.5, 9, 4.5, 2); ctx.fill();
  rr(hw - 12, -hh + 1.5, 9, 4.5, 2); ctx.fill();
  ctx.fillStyle = braking ? '#ff3b30' : '#9c1414';
  if (braking) { ctx.shadowColor = '#ff3b30'; ctx.shadowBlur = 10; }
  rr(-hw + 3, hh - 5.5, 10, 3.5, 1.5); ctx.fill();
  rr(hw - 13, hh - 5.5, 10, 3.5, 1.5); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  // edge light
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.lineWidth = 1;
  bodyPath(hw, hh); ctx.stroke();
  ctx.restore();
}
