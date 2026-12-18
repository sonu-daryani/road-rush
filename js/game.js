// ---- state ----
let state = 'menu'; // menu, select, play, pause, over
let player, enemies, coins, trees, particles, popups, unlockMsg;
let hazards, warns, banner, tierShown, hazardT;
let tutorial = null, tutorialDone = false;
function saveTutorial() { store.set('roadrush-tutorial', tutorialDone ? '1' : '0'); }
function finishTutorial() {
  tutorialDone = true;
  tutorial = null;
  saveTutorial();
}
let scroll = 0, dist, bonus, nitro, shake, crashT, spawnT, coinT, last = 0, clock = 0;

function laneX(l) { return ROAD_X + LANE_W * (l + 0.5); }
const level = () => Math.floor(dist / 1500) + 1;
const cruise = () => (200 + Math.min(level(), 10) * 12) * theme.speed * CARS[car].sm;

function reset(seed = (Math.random() * 2 ** 31) | 0) {
  rngs = seedStreams(seed);
  player = { x: laneX(1), y: H - 130, vx: 0, speed: 180, tilt: 0, braking: false, oilT: 0, oilDir: 1, flatT: 0 };
  enemies = []; coins = []; particles = []; popups = [];
  hazards = []; warns = []; banner = null; tierShown = 0;
  hazardT = { barrier: 3, oil: 3, speeder: 4, spikes: 5 };
  trees = [];
  for (let i = 0; i < 14; i++) trees.push(newTree(rand(0, H)));
  scroll = 0; dist = 0; bonus = 0; nitro = 0.4; shake = 0; crashT = 0;
  spawnT = 0.5; coinT = 2; unlockMsg = '';
}
function newTree(y) {
  const left = Math.random() < 0.5;
  const r = rand(9, 16);
  const dots = [];
  for (let i = 0; i < 6; i++) dots.push({ dx: rand(-0.6, 0.6) * r, dy: rand(-0.6, 0.6) * r, s: rand(1, 2.2) });
  return { x: left ? rand(10, ROAD_X - 24) : rand(ROAD_X + ROAD_W + 24, W - 10), y, r, dots };
}
function startRun() {
  applyTheme(sel);
  best = bests[sel];
  musicSet(sel);
  reset();
  tutorial = tutorialDone ? null : { step: 0, t: 0, minX: player.x, maxX: player.x, boostT: 0, bonus0: 0, cT: 0, done: false, doneT: 0 };
  state = 'play';
}
function startSelected() {
  if (!unlocked(sel)) { beep(180, 0.15, 'sawtooth'); return; }
  startRun();
}
function startIfIdle() {
  if (CG.adBusy) return;
  if (state === 'menu') state = 'select';
  else if (state === 'select') startSelected();
  else if (state === 'garage') state = garageFrom;
  else if (state === 'over') { if (!mp) cgMidgameAd(startRun); }
  else if (state === 'pause') state = 'play';
}
function togglePause() {
  if (mp) return; // no pausing in an online race
  if (state === 'play') state = 'pause';
  else if (state === 'pause') state = 'play';
}

function spawnEnemy() {
  // draw every random number up front so the stream stays in step even when we skip a spawn
  const r = [R('enemy'), R('enemy'), R('enemy')];
  const busy = new Set(enemies.filter(e => e.y < 120 && e.y > -400).map(e => e.lane));
  for (const h of hazards) if (h.type !== 'oil' && h.y < 120 && h.y > -400) h.lanes.forEach(l => busy.add(l));
  if (busy.size >= 3) return;
  let lane = Math.floor(r[0] * LANES);
  for (let i = 0; i < LANES && busy.has(lane); i++) lane = (lane + 1) % LANES;
  if (busy.has(lane)) return;
  enemies.push({
    lane, x: laneX(lane), y: -CAR_H - 20,
    speed: (70 + r[1] * 70 + level() * 4) * theme.speed,
    color: COLORS[Math.floor(r[2] * COLORS.length)],
    close: false, awarded: false,
  });
}
function spawnCoin() {
  const lane = Math.floor(R('coin') * LANES);
  const n = 3 + Math.floor(R('coin') * 3);
  for (let i = 0; i < n; i++) coins.push({ x: laneX(lane), y: -20 - i * 46 });
}
// First-run tutorial: each step finishes when the player does the thing, or after a timeout.
function tutorialNext() {
  const tu = tutorial;
  tu.step++;
  tu.t = 0;
  tu.bonus0 = bonus;
  if (tu.step === 1) { spawnCoin(); tu.cT = 3.5; }
  else if (tu.step === 2) { nitro = 1; tu.boostT = 0; }
  else if (tu.step === 3) { enemies = []; spawnT = 0.8; }
  else { tu.done = true; tu.doneT = 2.2; tutorialDone = true; saveTutorial(); }
}
function updateTutorial(dt) {
  const tu = tutorial, p = player;
  tu.t += dt;
  if (tu.done) {
    if ((tu.doneT -= dt) <= 0) tutorial = null;
    return;
  }
  if (tu.step === 0) {
    tu.minX = Math.min(tu.minX, p.x);
    tu.maxX = Math.max(tu.maxX, p.x);
    if (tu.minX < ROAD_X + 70 && tu.maxX > ROAD_X + ROAD_W - 70) tutorialNext();
  } else if (tu.step === 1) {
    if ((tu.cT -= dt) <= 0) { spawnCoin(); tu.cT = 3.5; }
    if (bonus - tu.bonus0 >= 30 || tu.t > 15) tutorialNext();
  } else if (tu.step === 2) {
    if (p.boosting) tu.boostT += dt;
    if (tu.boostT >= 1.2 || tu.t > 18) tutorialNext();
  } else if (tu.step === 3) {
    if (bonus - tu.bonus0 >= 50 || tu.t > 16) tutorialNext();
  }
}

// New hazards switch on as the score in a run passes each threshold.
const HAZARD_TIERS = [
  { score: 500, name: 'ROAD BLOCKERS', sub: 'Barriers close off lanes. Steer around them.' },
  { score: 1000, name: 'OIL SLICKS', sub: 'Drive through one and you lose steering.' },
  { score: 1500, name: 'SPEEDERS', sub: 'Fast cars overtake from behind. Watch the arrow.' },
  { score: 2000, name: 'SPIKE STRIPS', sub: 'Two lanes wide. A flat tyre slows you down.' },
];
function laneBusyNearSpawn(l) {
  return enemies.some(e => e.lane === l && !e.up && e.y > -190 && e.y < 110) ||
    hazards.some(h => h.type !== 'oil' && h.lanes.includes(l) && h.y > -400 && h.y < 110);
}
function pickLanes(n, pool = [0, 1, 2, 3], stream = 'oil') {
  const rs = [R(stream), R(stream)]; // always two draws, whatever the pool
  const left = pool.slice(), out = [];
  while (out.length < n && left.length) out.push(left.splice(Math.floor(rs[out.length] * left.length), 1)[0]);
  return out;
}
function spawnBarrier(count = 1) {
  const open = [0, 1, 2, 3].filter(l => !laneBusyNearSpawn(l));
  const picks = pickLanes(count, open, 'barrier');
  if (open.length < count + 1) return; // always leave at least one lane clear
  for (const lane of picks) {
    hazards.push({ type: 'barrier', lane, lanes: [lane], x: laneX(lane), y: -40, w: LANE_W - 14, h: 24 });
  }
}
function spawnOil(count = 1) {
  for (const lane of pickLanes(count)) {
    hazards.push({ type: 'oil', lane, lanes: [lane], x: laneX(lane), y: -40, w: 66, h: 44, hit: false });
  }
}
function spawnSpikes() {
  const pick = R('spikes');
  const starts = [0, 1, 2].filter(l => !laneBusyNearSpawn(l) && !laneBusyNearSpawn(l + 1));
  if (!starts.length) return;
  const l = starts[Math.floor(pick * starts.length)];
  hazards.push({ type: 'spikes', lane: l, lanes: [l, l + 1], x: ROAD_X + LANE_W * (l + 1), y: -40, w: LANE_W * 2 - 14, h: 18, hit: false });
}
function spawnSpeederWarning(count = 1) {
  for (const lane of pickLanes(count, undefined, 'speeder')) warns.push({ lane, t: 1.2 });
  beep(660, 0.15, 'square', 0.05);
}
function crash(fromX) {
  if (tutorial) finishTutorial();
  crashT = 0.9;
  shake = 14;
  burst(player.x, player.y - 20, '#ffb703', 30, 260);
  burst(player.x, player.y - 20, '#ddd', 16, 140);
  crashSound();
  player.vx = (player.x - fromX) * 4;
}

function burst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(0.3, 1) * speed;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.8), max: 0.8, color });
  }
}
function popup(text, x, y, color = '#fff') { popups.push({ text, x, y, life: 1, color }); }
