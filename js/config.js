const W = 480, H = 720;
const ROAD_W = 320, ROAD_X = (W - ROAD_W) / 2;
const LANES = 4, LANE_W = ROAD_W / LANES;
const CAR_W = 40, CAR_H = 72;
const TILE = 160; // scroll period; dash (80) and curb (40) patterns divide it evenly
const COLORS = ['#c8262f', '#1f8a7e', '#e0912f', '#6b46b8', '#2f6fdb', '#d9d9de', '#2b2f36'];

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Gameplay randomness comes from seeded streams, one per kind of spawn. In an online race
// both players start from the same seed, so they get the same traffic.
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function seedStreams(seed) {
  const o = {};
  ['enemy', 'coin', 'barrier', 'oil', 'speeder', 'spikes'].forEach((k, i) => { o[k] = mulberry32(seed + i * 7919); });
  return o;
}
let rngs = seedStreams(1);
const R = k => rngs[k]();
const gr = (k, a, b) => a + R(k) * (b - a);
