// ---- online play ----
// Two browsers talk over a WebRTC data channel. They find each other through the free public
// PeerJS broker (it only relays the handshake), so there is no server of our own.
const net = { ws: null, pc: null, dc: null, role: null, code: '', cid: '', hb: 0, timeout: 0, pendingIce: [],
  connected: false, status: '', err: '', peerCar: 0, hostLevel: 0 };
const lobby = { mode: 'choose', msg: '' };
let mp = null; // set while an online race is on or just finished
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const codeInput = document.getElementById('code');
const fname = () => (net.peerName || 'FRIEND').toUpperCase().slice(0, 12); // the other player's CrazyGames username
const send = o => { if (net.dc && net.dc.readyState === 'open') { try { net.dc.send(JSON.stringify(o)); } catch (e) {} } };
