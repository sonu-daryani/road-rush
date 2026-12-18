// ---- levels ----
// unlock = score needed on the previous level. root is a MIDI note for the bass.
const LEVELS = [
  { name: 'Green Valley', tag: 'Easy', tagColor: '#46d37a', unlock: 0, speed: 1, traffic: 1,
    road: '#32353d', grass: '#2f7a43', gDark: 'rgb(20,70,35)', gLight: 'rgb(120,200,110)',
    tree: ['#17472a', '#237a3f', '#33a352', 'rgba(120,220,130,.5)'],
    bpm: 112, root: 36, chord: [0, 4, 7, 12], prog: [0, -3, -7, -5], leadEvery: 2 },
  { name: 'Desert Highway', tag: 'Medium', tagColor: '#ffd166', unlock: 600, speed: 1.12, traffic: 1.15,
    road: '#3d3b3d', grass: '#c9a25b', gDark: 'rgb(150,110,50)', gLight: 'rgb(235,205,140)',
    tree: ['#5c4a22', '#85703a', '#b39b52', 'rgba(230,210,130,.5)'],
    bpm: 124, root: 45, chord: [0, 3, 7, 12], prog: [0, -2, -4, -2], leadEvery: 2 },
  { name: 'Snow Pass', tag: 'Hard', tagColor: '#ff9f43', unlock: 1000, speed: 1.25, traffic: 1.3, snow: true,
    road: '#3a3f49', grass: '#dbe6ee', gDark: 'rgb(150,175,195)', gLight: 'rgb(255,255,255)',
    tree: ['#143a2c', '#1f5a40', '#eef6fb', 'rgba(255,255,255,.7)'],
    bpm: 132, root: 50, chord: [0, 4, 7, 12], prog: [0, 5, 7, 5], leadEvery: 2 },
  { name: 'Night City', tag: 'Expert', tagColor: '#ff5a4d', unlock: 1500, speed: 1.4, traffic: 1.45, night: true,
    road: '#25282f', grass: '#17302a', gDark: 'rgb(8,25,20)', gLight: 'rgb(40,90,70)',
    tree: ['#0f3320', '#1a5a33', '#277a45', 'rgba(90,200,120,.4)'],
    bpm: 140, root: 40, chord: [0, 3, 7, 12], prog: [0, 0, -4, -2], leadEvery: 1 },
];
const bests = [0, 0, 0, 0];
function saveBests() { store.set('roadrush-bests', JSON.stringify(bests)); }
const unlocked = i => i === 0 || bests[i - 1] >= LEVELS[i].unlock;

let sel = 0;            // selected level
let theme = LEVELS[0];
let best = bests[0];    // best score on the selected level
