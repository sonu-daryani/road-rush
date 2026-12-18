// ---- music: a small step sequencer, one track per level ----
const music = { master: null, noise: null, th: LEVELS[0], next: 0, step: 0 };
const LEAD = [0, 1, 2, 3, 2, 1, 2, 3];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function musicStart() {
  if (!ac || music.master) return;
  music.master = ac.createGain();
  music.master.gain.value = 0;
  music.master.connect(ac.destination);
  const len = Math.floor(ac.sampleRate * 0.3);
  music.noise = ac.createBuffer(1, len, ac.sampleRate);
  const d = music.noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  music.th = LEVELS[sel];
  music.next = ac.currentTime + 0.1;
  setInterval(scheduleMusic, 30);
}
function musicSet(i) { music.th = LEVELS[i]; music.step = 0; }

function tone(type, freq, t, dur, vol, cutoff) {
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = type;
  o.frequency.value = freq;
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(music.master);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function kick(t) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(0.55, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  o.connect(g).connect(music.master);
  o.start(t);
  o.stop(t + 0.22);
}
function noiseHit(t, type, freq, dur, vol) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = music.noise;
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(music.master);
  s.start(t);
  s.stop(t + dur + 0.02);
}
function playStep(th, step, t) {
  const s = step % 16;
  const off = th.prog[Math.floor(step / 16) % th.prog.length];
  if (s % 4 === 0) kick(t);
  if (s === 4 || s === 12) noiseHit(t, 'bandpass', 1800, 0.13, 0.22);
  if (s % 4 === 2 || (th.leadEvery === 1 && s % 2 === 1)) noiseHit(t, 'highpass', 7000, 0.04, 0.08);
  if (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14) tone('sawtooth', mtof(th.root + off), t, 0.2, 0.28, 500);
  if (s % th.leadEvery === 0) {
    const n = th.chord[LEAD[Math.floor(s / th.leadEvery) % 8]];
    tone('square', mtof(th.root + 24 + off + n), t, 0.14, 0.1, 3200);
  }
  if (s === 0) for (const n of th.chord.slice(0, 3)) tone('triangle', mtof(th.root + 12 + off + n), t, 60 / th.bpm * 4, 0.06, 1800);
}
function scheduleMusic() {
  if (!ac || ac.state !== 'running') return;
  const th = music.th, spb = 60 / th.bpm / 4;
  if (music.next < ac.currentTime - 0.3) music.next = ac.currentTime + 0.05;
  while (music.next < ac.currentTime + 0.2) {
    playStep(th, music.step, music.next);
    music.next += spb;
    music.step++;
  }
}
function musicLevel() {
  if (muted) return 0;
  if (state === 'pause') return 0.1;
  if (state === 'over') return 0.2;
  return 0.3;
}
