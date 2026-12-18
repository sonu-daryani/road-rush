// ---- audio ----
let ac = null, eng = null, engGain = null, muted = false;
function toggleMute() {
  if (sdkMuted) return;
  muted = !muted;
  store.set('roadrush-muted', muted ? '1' : '0');
}
function initAudio() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    eng = ac.createOscillator();
    eng.type = 'sawtooth';
    engGain = ac.createGain();
    engGain.gain.value = 0;
    eng.connect(engGain).connect(ac.destination);
    eng.start();
    musicStart();
  } catch (e) { ac = null; }
}
function beep(freq, dur, type = 'square', vol = 0.06) {
  if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ac.currentTime);
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + dur);
}
function crashSound() {
  if (!ac || muted) return;
  const len = ac.sampleRate * 0.6;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = buf;
  g.gain.value = 0.35;
  src.connect(g).connect(ac.destination);
  src.start();
}
