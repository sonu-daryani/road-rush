// CrazyGames SDK glue. Every call is guarded so the game also runs standalone.
const CG = { sdk: null, playing: false, adBusy: false };
(async () => {
  try {
    if (!window.CrazyGames) return;
    await window.CrazyGames.SDK.init();
    CG.sdk = window.CrazyGames.SDK;
    CG.sdk.game.loadingStart();
    loadSaves();
    const type = CG.sdk.user.systemInfo && CG.sdk.user.systemInfo.device && CG.sdk.user.systemInfo.device.type;
    if (type) setMobile(type === 'mobile' || type === 'tablet');
    try {
      applySdkSettings(CG.sdk.game.settings);
      CG.sdk.game.addSettingsChangeListener(applySdkSettings);
      CG.sdk.game.addJoinRoomListener(p => { if (p && p.room) autoJoin(p.room); });
      CG.sdk.user.getUser().then(u => { myName = (u && u.username) || ''; }).catch(() => {});
    } catch (e) {}
    const invited = CG.sdk.game.getInviteParam && CG.sdk.game.getInviteParam('room');
    if (invited) autoJoin(invited);
    else if (CG.sdk.game.isInstantMultiplayer) { openLobby(); hostRoom(); }
  } catch (e) { CG.sdk = null; }
})();
function cgGameplay(on) {
  if (!CG.sdk || CG.playing === on) return;
  CG.playing = on;
  try { on ? CG.sdk.game.gameplayStart() : CG.sdk.game.gameplayStop(); } catch (e) {}
}
function cgMidgameAd(done) {
  if (!CG.sdk || CG.adBusy) return done();
  CG.adBusy = true;
  const wasMuted = muted;
  const finish = () => { muted = wasMuted; CG.adBusy = false; done(); };
  try {
    CG.sdk.ad.requestAd('midgame', {
      adStarted: () => { muted = true; },
      adFinished: finish,
      adError: finish,
    });
  } catch (e) { finish(); }
}

// Saves go through the SDK Data module when it is there (synced across devices for logged-in
// players), and through localStorage everywhere else.
const store = {
  get(k) { try { return (CG.sdk ? CG.sdk.data : localStorage).getItem(k); } catch (e) { return null; } },
  set(k, v) { try { (CG.sdk ? CG.sdk.data : localStorage).setItem(k, v); } catch (e) {} },
};
const SAVE_KEYS = ['roadrush-bests', 'roadrush-car', 'roadrush-muted', 'roadrush-tutorial'];
function loadSaves() {
  try { // bring over anything this browser saved before the SDK took over
    for (const k of SAVE_KEYS) {
      const old = localStorage.getItem(k);
      if (old !== null && CG.sdk.data.getItem(k) === null) CG.sdk.data.setItem(k, old);
    }
  } catch (e) {}
  readSaves();
}
function readSaves() {
  try {
    const b = JSON.parse(store.get('roadrush-bests'));
    if (Array.isArray(b)) b.forEach((v, i) => { if (i < bests.length) bests[i] = +v || 0; });
  } catch (e) {}
  const c = +store.get('roadrush-car');
  if (c >= 0 && c < CARS.length) car = c;
  if (!sdkMuted) muted = store.get('roadrush-muted') === '1';
  tutorialDone = store.get('roadrush-tutorial') === '1';
  best = bests[sel];
}

// Multiplayer hooks for the CrazyGames "Play with Friends" features.
let myName = '';
function cgRoom(patch) { try { if (CG.sdk) CG.sdk.game.updateRoom(patch); } catch (e) {} }
function cgLeftRoom() { try { if (CG.sdk) CG.sdk.game.leftRoom(); } catch (e) {} }
// The platform's mute setting wins over the in-game toggle.
let sdkMuted = false, mutedBeforeSdk = false;
let chatDisabled = false; // CrazyGames' disableChat setting
function applySdkSettings(s) {
  const on = !!(s && s.muteAudio);
  if (on && !sdkMuted) { mutedBeforeSdk = muted; muted = true; }
  else if (!on && sdkMuted) muted = mutedBeforeSdk;
  sdkMuted = on;
  chatDisabled = !!(s && s.disableChat);
}
