// ---- update ----
function update(dt) {
  if (mp && mp.count > 0) { // online race countdown: nothing moves yet
    mp.count -= dt;
    if (mp.count <= 0) mp.goT = 0.7;
    return;
  }
  if (mp && mp.goT > 0) mp.goT -= dt;
  const p = player;
  const crashed = crashT > 0;

  if (!crashed) {
    const steer = (keys['arrowright'] || keys['d'] ? 1 : 0) - (keys['arrowleft'] || keys['a'] ? 1 : 0);
    let input = steer;
    if (touchX !== null) input = clamp((touchX - p.x) / 30, -1, 1);
    if (p.oilT > 0) { p.oilT -= dt; input = p.oilDir * 0.9; }
    if (p.flatT > 0) p.flatT -= dt;
    const hm = CARS[car].hm * (p.flatT > 0 ? 0.6 : 1);
    p.vx += (input * 280 * hm - p.vx) * Math.min(1, dt * 9 * hm);
    p.x = clamp(p.x + p.vx * dt, ROAD_X + CAR_W / 2 + 4, ROAD_X + ROAD_W - CAR_W / 2 - 4);
    p.tilt = p.vx / 280 * 0.12 + (p.oilT > 0 ? Math.sin(clock * 25) * 0.22 : 0);

    const up = keys['arrowup'] || keys['w'];
    const down = keys['arrowdown'] || keys['s'];
    const boosting = (keys[' '] || keys['shift'] || touchNitro) && nitro > 0 && !(p.flatT > 0);
    let target = cruise();
    if (up) target += 90;
    if (down) target = 110;
    if (boosting) { target = cruise() + 260; nitro = Math.max(0, nitro - dt * 0.3 / CARS[car].nm); }
    if (p.flatT > 0) target = Math.min(target, cruise() * 0.65);
    p.boosting = boosting;
    p.braking = !!down;
    p.speed += (target - p.speed) * Math.min(1, dt * (boosting ? 3 : 1.5));
  } else {
    p.speed *= Math.pow(0.02, dt);
    p.vx *= Math.pow(0.05, dt);
    p.x += p.vx * dt;
    p.braking = true;
    crashT -= dt;
    if (crashT <= 0) {
      state = 'over';
      touchX = null;
      const total = Math.floor(dist / 10) + bonus;
      if (mp) { mp.meDone = true; send({ t: 'dead', sc: total, d: dist }); }
      const hadNext = sel + 1 < LEVELS.length && unlocked(sel + 1);
      const prevMax = Math.max(...bests);
      if (total > best) {
        if (best > 0) { try { if (CG.sdk) CG.sdk.game.happytime(); } catch (e) {} } // beat an earlier personal best
        best = total;
        bests[sel] = total;
        saveBests();
      }
      const hasNext = sel + 1 < LEVELS.length && unlocked(sel + 1);
      const newCars = CARS.filter(c => c.unlock > prevMax && c.unlock <= Math.max(...bests)).map(c => c.name);
      unlockMsg = [
        !hadNext && hasNext ? 'Unlocked: ' + LEVELS[sel + 1].name : '',
        newCars.length ? 'New car: ' + newCars.join(', ') : '',
      ].filter(Boolean).join('  ·  ');
    }
  }

  const move = p.speed * dt;
  scroll = (scroll + move) % TILE;
  dist += move * 0.1;

  for (const t of trees) {
    t.y += move;
    if (t.y > H + 30) Object.assign(t, newTree(-30));
  }

  if (!crashed) {
    const step = move / 250; // spawns are paced by distance, not time, so online players see the same traffic
    if (!tutorial || tutorial.step >= 3) spawnT -= step;
    if (spawnT <= 0) {
      spawnEnemy();
      spawnT = ((0.85 - Math.min(level(), 8) * 0.05) + gr('enemy', 0, 0.2)) / theme.traffic;
    }
    if (!tutorial) coinT -= step;
    if (coinT <= 0) { spawnCoin(); coinT = gr('coin', 4, 8); }

    const sc = Math.floor(dist / 10) + bonus;
    while (tierShown < HAZARD_TIERS.length && sc >= HAZARD_TIERS[tierShown].score) {
      const t = HAZARD_TIERS[tierShown++];
      banner = { text: t.name, sub: t.sub, t: 3.2 };
      beep(520, 0.25, 'triangle', 0.07);
    }
    // gaps between hazards shrink as the score climbs, down to half
    const f = 1 - Math.min(0.5, Math.max(0, sc - 500) / 3000);
    if (sc >= 500 && (hazardT.barrier -= step) <= 0) {
      spawnBarrier(sc >= 1000 && R('barrier') < 0.4 ? 2 : 1);
      hazardT.barrier = gr('barrier', 2.6, 4.6) * f / theme.traffic;
    }
    if (sc >= 1000 && (hazardT.oil -= step) <= 0) {
      spawnOil(R('oil') < 0.35 ? 2 : 1);
      hazardT.oil = gr('oil', 3, 5.5) * f;
    }
    if (sc >= 1500 && (hazardT.speeder -= step) <= 0) {
      spawnSpeederWarning(sc >= 2500 && R('speeder') < 0.5 ? 2 : 1);
      hazardT.speeder = gr('speeder', 6, 9) * f;
    }
    if (sc >= 2000 && (hazardT.spikes -= step) <= 0) {
      spawnSpikes();
      hazardT.spikes = gr('spikes', 7, 11) * f;
    }
  }

  for (const e of enemies) {
    if (e.up) e.speed = p.speed + 230; // speeders keep a fixed gap in speed over the player
    e.y += (p.speed - e.speed) * dt;
    const dx = Math.abs(e.x - p.x), dy = Math.abs(e.y - p.y);
    if (crashT <= 0 && dx < CAR_W - 6 && dy < CAR_H - 8) {
      crash(e.x);
      continue;
    }
    if (!crashed && dy < CAR_H && dx < CAR_W + 16) e.close = true;
    const passed = e.up ? e.y - p.y < -CAR_H : e.y - p.y > CAR_H;
    if (e.close && !e.awarded && passed) {
      e.awarded = true;
      bonus += 50;
      nitro = Math.min(1, nitro + 0.1);
      popup('CLOSE CALL +50', p.x, p.y - 50, '#ffb703');
      beep(880, 0.12, 'triangle');
    }
  }
  enemies = enemies.filter(e => !e.dead && e.y < H + 120 && e.y > -500);

  for (const h of hazards) {
    h.y += move;
    if (h.type !== 'oil') {
      // traffic that runs into a blocker is wrecked
      for (const e of enemies) {
        if (!e.dead && h.lanes.includes(e.lane) && Math.abs(e.y - h.y) < (CAR_H + h.h) / 2) {
          e.dead = true;
          burst(e.x, e.y, '#ff9f1c', 14, 160);
        }
      }
    }
    if (crashT > 0) continue;
    const dx = Math.abs(h.x - p.x), dy = Math.abs(h.y - p.y);
    const touching = dx < CAR_W / 2 + h.w / 2 - 6 && dy < CAR_H / 2 + h.h / 2 - 6;
    if (!touching) continue;
    if (h.type === 'barrier') crash(h.x);
    else if (h.type === 'oil' && !h.hit) {
      h.hit = true;
      p.oilT = 1.4;
      p.oilDir = Math.random() < 0.5 ? -1 : 1;
      popup('OIL!', p.x, p.y - 50, '#9ad1ff');
      beep(140, 0.3, 'sawtooth', 0.05);
    } else if (h.type === 'spikes' && !h.hit) {
      h.hit = true;
      p.flatT = 3;
      p.speed *= 0.5;
      shake = 8;
      popup('FLAT TYRE!', p.x, p.y - 50, '#ff8a7a');
      beep(100, 0.35, 'sawtooth', 0.06);
    }
  }
  hazards = hazards.filter(h => h.y < H + 60);
  for (const w of warns) {
    w.t -= dt;
    if (w.t <= 0) {
      w.done = true;
      enemies.push({ lane: w.lane, x: laneX(w.lane), y: H + 90, speed: p.speed + 230, color: '#f1f1f1', siren: true, up: true, close: false, awarded: false });
    }
  }
  warns = warns.filter(w => !w.done);
  if (banner) banner.t -= dt;
  if (mp && (mp.sendT -= dt) <= 0) {
    mp.sendT = 0.1;
    send({ t: 's', d: dist, sc: Math.floor(dist / 10) + bonus, x: (p.x - ROAD_X) / ROAD_W, a: crashT > 0 ? 0 : 1 });
  }
  if (tutorial && crashT <= 0) updateTutorial(dt);

  for (const c of coins) {
    c.y += move;
    if (!crashed && Math.abs(c.x - p.x) < 24 && Math.abs(c.y - p.y) < CAR_H / 2 + 10) {
      c.got = true;
      bonus += 10;
      nitro = Math.min(1, nitro + 0.03);
      beep(1200, 0.08, 'square', 0.04);
    }
  }
  coins = coins.filter(c => !c.got && c.y < H + 20);

  if (p.boosting && !crashed && Math.random() < 0.8) {
    particles.push({ x: p.x + rand(-8, 8), y: p.y + CAR_H / 2, vx: rand(-20, 20), vy: rand(80, 160), life: 0.3, max: 0.3, color: '#ff9f1c' });
  }
  for (const q of particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; }
  particles = particles.filter(q => q.life > 0);
  for (const q of popups) { q.y -= 40 * dt; q.life -= dt; }
  popups = popups.filter(q => q.life > 0);
  shake = Math.max(0, shake - dt * 30);

  if (engGain && ac) {
    eng.frequency.value = 40 + p.speed * 0.28;
    engGain.gain.value = muted || crashed ? 0 : 0.025;
  }
}
