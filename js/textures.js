// ---- textures, rebuilt when the level theme changes ----
let roadTile, grassTile;
function makeRoadTile(t) {
  const c = document.createElement('canvas');
  c.width = ROAD_W; c.height = TILE;
  const g = c.getContext('2d');
  g.fillStyle = t.road;
  g.fillRect(0, 0, ROAD_W, TILE);
  for (let l = 0; l < LANES; l++) {
    const cx = LANE_W * (l + 0.5);
    for (const o of [-13, 13]) {
      const gr = g.createLinearGradient(cx + o - 9, 0, cx + o + 9, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(0.5, 'rgba(0,0,0,.14)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(cx + o - 9, 0, 18, TILE);
    }
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${rand(0.03, 0.1)})` : `rgba(0,0,0,${rand(0.05, 0.16)})`;
    g.fillRect(rand(0, ROAD_W), rand(0, TILE), rand(1, 2.4), rand(1, 2.4));
  }
  for (let i = 0; i < 4; i++) {
    g.fillStyle = 'rgba(0,0,0,.07)';
    g.beginPath();
    g.ellipse(rand(0, ROAD_W), rand(10, 150), rand(10, 26), rand(8, 20), rand(0, 3), 0, 7);
    g.fill();
  }
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    let cx = rand(10, 310), cy = rand(10, 100);
    g.beginPath(); g.moveTo(cx, cy);
    for (let k = 0; k < 4; k++) { cx += rand(-8, 8); cy += rand(4, 12); g.lineTo(cx, cy); }
    g.stroke();
  }
  return c;
}
function makeGrassTile(t) {
  const c = document.createElement('canvas');
  c.width = ROAD_X; c.height = TILE;
  const g = c.getContext('2d');
  g.fillStyle = t.grass;
  g.fillRect(0, 0, ROAD_X, TILE);
  g.globalAlpha = 0.18;
  for (let i = 0; i < 10; i++) {
    g.fillStyle = Math.random() < 0.5 ? t.gDark : t.gLight;
    g.beginPath();
    g.ellipse(rand(0, ROAD_X), rand(0, TILE), rand(10, 26), rand(10, 30), 0, 0, 7);
    g.fill();
  }
  g.globalAlpha = 0.4;
  g.lineWidth = 1;
  for (let i = 0; i < 600; i++) {
    g.strokeStyle = Math.random() < 0.5 ? t.gDark : t.gLight;
    const x = rand(0, ROAD_X), y = rand(0, TILE);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-1, 1), y - rand(2, 5)); g.stroke();
  }
  return c;
}
function applyTheme(i) {
  theme = LEVELS[i];
  roadTile = makeRoadTile(theme);
  grassTile = makeGrassTile(theme);
}
function selectStage(i) {
  sel = i;
  best = bests[i];
  applyTheme(i);
  musicSet(i);
}
applyTheme(0);
