// ---- chat between the two players ----
// Messages go over the same peer connection and pass a profanity filter on the way out and in.
const QUICK = ['GG!', 'Nice one!', 'So close!', 'Rematch?'];
const chat = { log: [], toast: null };
const chatInput = document.getElementById('chat');
const BAD_WORDS = ['fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'dick', 'pussy', 'cock', 'slut', 'whore',
  'nigger', 'nigga', 'faggot', 'fag', 'retard', 'rape', 'nazi', 'porn', 'sex', 'kys', 'killyourself'];
const LEET = { a: '[a@4]', e: '[e3]', i: '[i1!|]', o: '[o0]', s: '[s5$]', t: '[t7]' };
const BAD_RE = BAD_WORDS.map(w => new RegExp([...w].map(c => LEET[c] || c).join('[\\W_]*'), 'gi'));
function censor(s) {
  let out = String(s);
  for (const re of BAD_RE) out = out.replace(re, m => '*'.repeat(m.length));
  return out;
}
let lastChatAt = -10;
function addChat(me, text) {
  chat.log.push({ me, text });
  if (chat.log.length > 30) chat.log.shift();
  chat.toast = { me, text, until: clock + 4 };
}
function sendChat(text) {
  if (chatDisabled || !net.connected) return false;
  const t = censor(String(text || '').trim().slice(0, 80));
  if (!t || clock - lastChatAt < 0.6) return false;
  lastChatAt = clock;
  send({ t: 'chat', m: t });
  addChat(true, t);
  return true;
}
function receiveChat(text) {
  if (chatDisabled) return;
  const t = censor(String(text || '').trim().slice(0, 80)); // filter again in case the other side skipped it
  if (t) addChat(false, t);
}
