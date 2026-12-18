function netReset() {
  if (net.role) cgLeftRoom();
  clearInterval(net.hb);
  clearTimeout(net.timeout);
  for (const k of ['dc', 'pc', 'ws']) { try { net[k] && net[k].close(); } catch (e) {} }
  Object.assign(net, { ws: null, pc: null, dc: null, role: null, code: '', cid: '', pendingIce: [],
    connected: false, status: '', err: '', peerCar: 0, peerName: '' });
  mp = null;
  chat.log = [];
  chat.toast = null;
}
function netFail(msg) {
  clearInterval(net.hb);
  clearTimeout(net.timeout);
  for (const k of ['dc', 'pc', 'ws']) { try { net[k] && net[k].close(); } catch (e) {} }
  Object.assign(net, { ws: null, pc: null, dc: null, connected: false, status: '', err: msg, pendingIce: [] });
}
function openLobby() { netReset(); lobby.mode = 'choose'; lobby.msg = ''; state = 'lobby'; }

function openSignal(id, onOpen, tries = 0) {
  clearInterval(net.hb);
  const ws = new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${id}&token=${Math.random().toString(36).slice(2)}`);
  let opened = false;
  net.ws = ws;
  ws.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m.type === 'OPEN') opened = true;
    onSignal(m, onOpen);
  };
  ws.onerror = () => {
    if (net.ws !== ws) return; // a socket we already replaced or closed
    if (!opened && tries < 2) setTimeout(() => { if (net.ws === ws) openSignal(id, onOpen, tries + 1); }, 600);
    else netFail("Couldn't reach the matchmaking server");
  };
  net.hb = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'HEARTBEAT' })); }, 5000);
}
function onSignal(m, onOpen) {
  const p = m.payload;
  if (m.type === 'OPEN') onOpen();
  else if (m.type === 'ID-TAKEN') netFail('That room code is taken. Try again.');
  else if (m.type === 'ERROR') netFail((p && p.msg) || 'Matchmaking error');
  else if (m.type === 'EXPIRE') netFail('Room not found. Check the code.');
  else if (m.type === 'OFFER') handleOffer(m);
  else if (m.type === 'ANSWER' && net.pc) { net.pc.setRemoteDescription(p.sdp).then(flushIce).catch(() => netFail('Connection failed')); }
  else if (m.type === 'CANDIDATE' && p && p.candidate) {
    if (net.pc && net.pc.remoteDescription) net.pc.addIceCandidate(p.candidate).catch(() => {});
    else net.pendingIce.push(p.candidate);
  }
}
function flushIce() {
  for (const c of net.pendingIce.splice(0)) net.pc.addIceCandidate(c).catch(() => {});
}
function newPeer(dst) {
  const pc = new RTCPeerConnection(ICE);
  net.pc = pc;
  pc.onicecandidate = e => {
    if (e.candidate && net.ws && net.ws.readyState === 1) {
      net.ws.send(JSON.stringify({ type: 'CANDIDATE', dst, payload: { candidate: e.candidate, type: 'data', connectionId: net.cid } }));
    }
  };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && !net.connected) netFail('Connection failed. Your networks may block peer-to-peer play.'); };
  return pc;
}
function wireChannel(dc) {
  net.dc = dc;
  dc.onopen = () => {
    net.connected = true;
    net.status = 'Connected';
    clearTimeout(net.timeout);
    clearInterval(net.hb);
    try { net.ws.close(); } catch (e) {}
    send({ t: 'hello', car, lvl: sel, name: myName });
    cgRoom(net.role === 'host' ? { isJoinable: false } : { roomId: net.code, isJoinable: false }); // 1v1: the room is full
  };
  dc.onmessage = e => { try { onNet(JSON.parse(e.data)); } catch (x) {} };
  dc.onclose = () => { if (net.connected) onPeerLeft(); };
}

function hostRoom() {
  netReset();
  net.role = 'host';
  lobby.mode = 'host';
  net.code = Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
  net.status = 'Opening room…';
  openSignal('roadrush-' + net.code, () => {
    net.status = 'Waiting for a friend…';
    cgRoom({ roomId: net.code, isJoinable: true, inviteParams: { room: net.code } });
  });
}
function joinRoom(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 5) { net.err = 'Enter the 5-character code'; return; }
  netReset();
  net.role = 'guest';
  lobby.mode = 'join';
  net.code = code;
  net.status = 'Connecting…';
  net.timeout = setTimeout(() => { if (!net.connected) netFail("Couldn't connect. Check the code and try again."); }, 15000);
  const host = 'roadrush-' + code;
  openSignal('rrg-' + Math.random().toString(36).slice(2, 10), async () => {
    try {
      net.cid = 'rr_' + Date.now();
      const pc = newPeer(host);
      wireChannel(pc.createDataChannel('rr'));
      await pc.setLocalDescription(await pc.createOffer());
      net.ws.send(JSON.stringify({ type: 'OFFER', dst: host, payload: { sdp: pc.localDescription, type: 'data', connectionId: net.cid, label: 'rr', reliable: true, serialization: 'json' } }));
    } catch (e) { netFail('Connection failed'); }
  });
}
async function handleOffer(m) {
  if (net.pc) return; // one friend per room
  try {
    net.cid = m.payload.connectionId;
    const pc = newPeer(m.src);
    pc.ondatachannel = e => wireChannel(e.channel);
    await pc.setRemoteDescription(m.payload.sdp);
    flushIce();
    await pc.setLocalDescription(await pc.createAnswer());
    net.ws.send(JSON.stringify({ type: 'ANSWER', dst: m.src, payload: { sdp: pc.localDescription, type: 'data', connectionId: net.cid } }));
    net.status = 'Friend is connecting…';
  } catch (e) { netFail('Connection failed'); }
}
function autoJoin(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if (code.length !== 5) return;
  state = 'lobby';
  lobby.mode = 'join';
  codeInput.value = code;
  joinRoom(code);
}
function copyLink() {
  let link = location.origin + location.pathname + '?room=' + net.code;
  try { if (CG.sdk && CG.sdk.game.inviteLink) link = CG.sdk.game.inviteLink({ room: net.code }) || link; } catch (e) {}
  const done = ok => { lobby.msg = ok ? 'Invite link copied' : 'Share the room code with your friend'; };
  try { navigator.clipboard.writeText(link).then(() => done(true), () => done(false)); } catch (e) { done(false); }
}

function onNet(m) {
  if (m.t === 'hello') {
    net.peerCar = m.car | 0;
    net.peerName = String(m.name || '').slice(0, 14);
    if (net.role === 'guest') net.hostLevel = m.lvl | 0;
  }
  else if (m.t === 'lvl') net.hostLevel = m.i | 0;
  else if (m.t === 'start' && net.role === 'guest') startMp(m.seed, m.lvl);
  else if (m.t === 'again' && net.role === 'host') hostStart();
  else if (m.t === 's' && mp) Object.assign(mp.opp, { d: m.d, sc: m.sc, x: m.x, alive: !!m.a });
  else if (m.t === 'dead' && mp) { mp.opp.alive = false; mp.opp.final = m.sc; mp.opp.sc = m.sc; }
  else if (m.t === 'chat') receiveChat(m.m);
}
function onPeerLeft() {
  net.connected = false;
  if (mp) { mp.opp.alive = false; mp.opp.final = mp.opp.sc; mp.left = true; }
  else { netFail('Your friend left the room.'); lobby.mode = 'choose'; }
}
function hostStart() {
  if (net.role !== 'host' || !net.connected) return;
  const seed = (Math.random() * 2 ** 31) | 0;
  send({ t: 'start', seed, lvl: sel });
  startMp(seed, sel);
}
function rematch() {
  if (!mp || mp.left) return;
  if (net.role === 'host') hostStart();
  else { send({ t: 'again' }); mp.asked = true; }
}
function startMp(seed, lvl) {
  sel = lvl;
  applyTheme(lvl);
  best = bests[lvl];
  musicSet(lvl);
  reset(seed);
  tutorial = null;
  mp = { opp: { d: 0, sc: 0, x: 0.5, alive: true, final: null, car: net.peerCar }, count: 3.2, goT: 0, sendT: 0, meDone: false, left: false, asked: false, startClock: clock };
  state = 'play';
}
function mpResult() {
  if (!mp || !mp.meDone || mp.opp.alive) return null;
  const mine = Math.floor(dist / 10) + bonus, theirs = mp.opp.final ?? mp.opp.sc;
  return mine > theirs ? 'win' : mine < theirs ? 'lose' : 'draw';
}
