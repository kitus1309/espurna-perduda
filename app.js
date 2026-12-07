import { FIGURES, fig, figl, TUTORIAL, ROUNDS, UNLOCK_INFO, ORDRES, PUTADES, WISH } from './story.js';
import { startRec, stopRec, recording, distort, play, photoDataUrl } from './audio.js';

const SB = 'https://qzzgtmmvtqctpqhirqqv.supabase.co';
const KEY = 'sb_publishable_MFy0QL_Mjsq6A1fbKMSPNQ_P_M0cz2S';
const VAPID = 'BAbTFFKo0MLRe711DJUZAiGZ6e0FTh2N1u4E40VK4R5cXd3XgRQjoGsAjF3d0Eail2Lm_7i5ufnVn94ZjXIv5d0';
const qs = new URLSearchParams(location.search);
const DEMO_I = qs.has('demo') ? +qs.get('demo') || 0 : null;
const SIM = DEMO_I != null ? window.parent?.SIM : null;
if (DEMO_I != null && !SIM) location.replace('demo.html');

const ERR = {
  NO_PLAYER: 'Aquest mòbil ja no està vinculat al joc.', NO_GAME: 'No hi ha cap joc amb aquest codi.', JA_COMENCAT: 'El joc ja ha començat.',
  BUIT: 'Falta respondre.', PLE: 'El pessebre és ple.', NOM_REPETIT: 'Ja hi ha algú amb aquest nom. Afegeix-hi una inicial.',
  ENCARA_NO: 'Encara no s’ha desbloquejat.', JA_RESPOST: 'Ja està respost.', NO_PERMIS: 'Això no es pot fer.', FIGURA_AGAFADA: 'Aquesta figura ja l’ha agafada algú.',
  LA_TEVA: 'Aquesta és la teva figura!', JA_TRIADA: 'Ja has triat.', BLOQUEJA_ALTRE: 'Si tries aquesta, algú es quedaria sense opció. Tria’n una altra!',
  BLOQUEJAT: 'Estàs bloquejat! Supera el repte de rescat.', NO_TRON: 'No ets al tron.', JA_USAT: 'Ja has fet la putada d’aquesta ronda.',
  JA_PREGUNTAT: 'Ja has preguntat aquesta ronda.', JA_EXISTEIX: 'Ja sou aliats (o ja li ho has proposat).', MASSA_GRAN: 'L’arxiu és massa gran.',
  POCS: 'Calen com a mínim 3 persones.', FALTEN_FIGURES: 'Encara hi ha qui no ha triat la seva figura.', FALTEN_TRIES: 'Encara hi ha qui no ha triat a cegues.',
  ULTIM: 'Ja és l’última ronda.', NO_ADMIN: 'No ets l’organitzador.',
  RONDA_PASSADA: 'Aquesta ronda ja ha passat.', CALEN_OPCIONS: 'Posa com a mínim dues opcions, una per línia.', JA_TE_RESPOSTES: 'Ja l’ha respost algú: no es pot canviar.',
  RONDA_BUIDA: 'Aquesta ronda no té cap pregunta. Afegeix-ne alguna abans d’obrir-la.',
};

// ---------- estat local ----------
const PFX = DEMO_I != null ? `demo${DEMO_I}-` : 'pes-';
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(PFX + k); } catch {} },
};
const FLAGS = ['onboarded', 'seenRound', 'confSeen', 'tab', 'seenFeed'];
if (SIM) { FLAGS.forEach(k => LS.del(k)); LS.set('token', SIM.token(DEMO_I)); LS.set('admin', DEMO_I === 0 ? 'demo-admin' : null); }
else if (qs.get('t')) { LS.set('token', qs.get('t')); if (qs.get('m')) LS.set('admin', qs.get('m')); history.replaceState(null, '', location.pathname); }
let token = LS.get('token'), admin = LS.get('admin');
let S = null, A = null, tab = LS.get('tab', 'pessebre'), view = null, step = 0, armed = null, sheet = null, putKind = null, recUrl = null, recQ = null, recSecs = 0, wishEdit = false, installEvt = null, qedit = null;

// ---------- utilitats ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200); }
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const R = () => S?.game.round || 0;
const playing = () => S?.game.status === 'playing';
const unlocked = k => playing() && R() >= UNLOCK_INFO[k].r;
const parseWish = w => { if (!w) return null; try { const j = JSON.parse(w); return j && typeof j === 'object' ? j : { want: w }; } catch { return { want: w }; } };
function daysLeft() { if (!S?.game.date) return null; const [y, m, d] = S.game.date.split('-').map(Number); const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((new Date(y, m - 1, d) - n) / 864e5); }
const img = (id, cls = '') => `<img src="fig/${id}.webp" alt="" class="${cls}" loading="lazy">`;

// ---------- servidor ----------
async function api(fn, args) {
  if (SIM) { try { return await SIM.api(fn, args); } catch (e) { const x = new Error(ERR[e.sim] || 'Alguna cosa ha fallat.'); x.code = e.sim; throw x; } }
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  const txt = await r.text(); const j = txt ? JSON.parse(txt) : null;
  if (!r.ok) { const code = (j?.message || '').trim(); const e = new Error(ERR[code] || 'Alguna cosa ha fallat. Torna-ho a provar.'); e.code = code; throw e; }
  return j;
}
function flush() { if (SIM) return; fetch(`${SB}/functions/v1/pes-push`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ token: admin || token }) }).catch(() => {}); }
async function load(force) {
  if (!token) return render();
  try {
    const s = await api('pes_state', { p_token: token });
    if (admin) { try { A = await api('pes_admin_state', { p_admin: admin }); } catch { A = null; } }
    const changed = JSON.stringify(s) !== JSON.stringify(S); S = s;
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) && document.activeElement.value;
    if (force || (changed && !typing && !recording())) render();
  } catch (e) {
    if (e.code === 'NO_PLAYER') { LS.del('token'); LS.del('admin'); token = admin = null; S = null; render(); }
    else if (!S) $('#app').innerHTML = `<p class="loading">No hi ha connexió. <button class="btn sm" data-act="retry">Torna-ho a provar</button></p>`;
  }
}

// ---------- figura amb accessoris ----------
const qdef = id => S.questions.find(q => q.id === id);
function stickers(f) {
  return f.answers.map(a => { const q = qdef(a.qdef); return q?.kind === 'opcions' ? q.opts.find(o => o.t === a.answer) : null; }).filter(Boolean);
}
const pendingQs = () => playing() ? S.questions.filter(q => q.round <= R() && !S.myAnswers.includes(q.id)) : [];
function figCard(f, o = {}) {
  const st = stickers(f), terra = st.some(s => s.pose === 'terra'), audios = f.answers.filter(a => a.answer === 'AUDIO').length;
  const tag = o.tag ? `<span class="ftag">${o.tag}</span>` : '';
  return `<${o.btn ? 'button' : 'div'} class="fcard ${o.cls || ''} ${f.blocked ? 'blk' : ''}" ${o.btn ? `data-act="${o.btn}" data-fig="${esc(f.figure)}"` : ''} ${o.disabled ? 'disabled' : ''}>
    ${tag}<div class="fstage">${img(f.figure, terra ? 'terra' : '')}
      ${st.map((s, i) => `<span class="stk s${i}" title="${esc(s.t)}">${s.e}</span>`).join('')}
      ${f.poop ? '<span class="poop">💩</span>' : ''}${f.blocked ? '<span class="lock">🔒</span>' : ''}${f.squirrel ? '<span class="sq">🐿️</span>' : ''}
      ${audios ? `<span class="mic">🎙️${audios > 1 ? audios : ''}</span>` : ''}</div>
    <span class="fname">${esc(fig(f.figure).name)}</span>
    ${f.rumor && !o.noRumor ? `<span class="rumor">«${esc(f.rumor)}»</span>` : ''}</${o.btn ? 'button' : 'div'}>`;
}
const caganer = (pose, html) => `<div class="cag">${img(pose)}<div class="bub">${html}</div></div>`;

// ---------- pestanyes ----------
function tabs() {
  if (!S || !['playing', 'confirmed', 'revealed'].includes(S.game.status)) return [];
  const t = [['pessebre', 'El Caganer', '📣']];
  if (S.me.targetFigure) t.push(['investiga', 'Investiga', '🔍']);
  t.push(['jo', 'La meva figura', '🙋']);
  if (unlocked('aliats') || S.alliances.length) t.push(['aliats', 'Aliats', '🤝']);
  if (admin && A) t.push(['admin', 'Organitza', '⚙️']);
  return t;
}
function renderTabs() {
  const nav = $('#tabs'), T = tabs();
  if (view || T.length < 2) { nav.hidden = true; return; }
  if (!T.some(([k]) => k === tab)) tab = 'pessebre';
  nav.hidden = false; nav.style.gridTemplateColumns = `repeat(${T.length},1fr)`;
  const dot = { pessebre: S.feed.some(f => f.vote && !f.vote.isMe && f.vote.mine == null), aliats: S.alliances.some(a => a.status === 'pending' && !a.mine) };
  nav.innerHTML = T.map(([k, l, e]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${dot[k] ? '<span class="pip"></span>' : ''}<span class="ti" aria-hidden="true">${e}</span>${l}</button>`).join('');
}

// ---------- render ----------
function render() {
  const app = $('#app');
  if (view === 'tutorial') app.innerHTML = tutorial();
  else if (!token) app.innerHTML = welcome();
  else if (!S) return;
  else if (!LS.get('onboarded')) { view = 'onboard'; app.innerHTML = onboard(); }
  else if (view === 'qeditView' && admin && A) app.innerHTML = `<button class="btn sm ghost" data-act="qedit-close">← Torna</button>${qEditor()}`;
  else if (S.game.status === 'lobby') { view = null; app.innerHTML = S.me.figure ? lobby() : pickOwn(); }
  else if (S.game.status === 'picking') { view = null; app.innerHTML = S.me.targetFigure ? pickWait() : pickTarget(); }
  else if (playing() && LS.get('seenRound', 0) < R()) { view = 'round'; app.innerHTML = roundScreen(); }
  else if (S.confirm && !LS.get('confSeen')) { view = 'confirm'; app.innerHTML = confirmScreen(); }
  else { view = null; app.innerHTML = ({ pessebre, investiga, jo, aliats, admin: adminTab }[tab] || pessebre)(); }
  renderTabs(); renderSheet();
}

function tutorial() {
  const t = TUTORIAL[step], last = step === TUTORIAL.length - 1;
  const pics = { caganer: img('caganer', 'big'), figures: `<div class="row3">${['pastor', 'bugadera', 'mula'].map(i => img(i)).join('')}</div>`, gift: `<div class="row3">${img('castanyera')}<span class="qm">?</span>${img('angel')}</div>`, pistes: img('caganer-radio', 'big'), tron: img('caganer-tron', 'big') };
  return `<section class="tut"><p class="small muted">Com es juga · ${step + 1} de ${TUTORIAL.length}</p>
    <div class="tpic">${pics[t.pic]}</div><h2>${t.title}</h2><p class="lead">${t.text}</p>
    <div class="dots">${TUTORIAL.map((_, i) => `<span class="${i === step ? 'on' : ''}"></span>`).join('')}</div>
    <div class="row center">${step ? '<button class="btn ghost" data-act="tut-back">Enrere</button>' : ''}<button class="btn" data-act="tut-next">${last ? 'Entesos!' : 'Següent'}</button></div></section>`;
}

function welcome() {
  const mode = view || 'start';
  return `<section class="hero">${img('caganer-riu', 'big')}<h1>El Pessebre dels Secrets</h1><p class="lead">L'amic invisible del Caganer: descobreix qui s'amaga darrere de cada figura.</p></section>
  ${mode === 'start' ? `<div class="stack"><button class="btn wide" data-act="tut-open">Com es juga?</button>
    <button class="btn ghost wide" data-view="join">Tinc un codi per entrar</button><button class="btn ghost wide" data-view="create">Sóc l'organitzador</button>
    <a class="btn ghost wide" href="demo.html">Veure la simulació</a></div>` : ''}
  ${mode === 'join' ? `<form class="card" data-form="join"><h2>Entra al pessebre</h2>
    <label for="j-code">Codi</label><input id="j-code" name="code" maxlength="5" autocapitalize="characters" autocomplete="off" required placeholder="Ex.: K7MQ2">
    <label for="j-name">El teu nom</label><input id="j-name" name="name" maxlength="40" required>
    <div class="row" style="margin-top:14px"><button class="btn">Entra</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}
  ${mode === 'create' ? `<form class="card" data-form="create"><h2>Crea el pessebre</h2>
    <label for="c-name">Nom del grup</label><input id="c-name" name="gname" maxlength="60" required>
    <label for="c-you">El teu nom</label><input id="c-you" name="you" maxlength="40" required>
    <p class="hint">Faràs de mestre de cerimònies, però també jugues: no sabràs qui és qui.</p>
    <div class="row"><button class="btn">Crea</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}`;
}

function onboard() {
  return `<section class="hero">${img('caganer-riu', 'big')}<h2>Benvingut al pessebre, ${esc(S.me.name)}!</h2></section>
  ${admin ? `<div class="card"><h3>Convida el grup</h3><div class="code">${esc(S.game.code)}</div><button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div>` : ''}
  ${!SIM && !S.push ? `<div class="card"><h3>Activa els avisos</h3><p class="small muted">Així sabràs quan el Caganer et necessita.</p>${isIOS && !standalone ? '<p class="hint">A l’iPhone: <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b> i obre-la des de la icona.</p>' : '<button class="btn sm" data-act="push">Activa els avisos</button>'}</div>` : ''}
  <button class="btn wide" data-act="onboarded">Tria la teva figura</button>`;
}

function pickOwn() {
  const taken = new Set(S.figures.map(f => f.figure));
  return `${caganer('caganer-riu', `<b>Tria la teva figura.</b> Seràs aquesta figura tot el joc i ningú no sabrà que ets tu. No ho diguis!`)}
  <div class="grid">${FIGURES.map(f => `<button class="fcard pick" data-act="own" data-fig="${f.id}" ${taken.has(f.id) ? 'disabled' : ''}>${taken.has(f.id) ? '<span class="ftag gray">Agafada</span>' : ''}<div class="fstage">${img(f.id)}</div><span class="fname">${esc(f.name)}</span></button>`).join('')}</div>`;
}
function lobby() {
  const g = S.game;
  return `${caganer('caganer', `Ets <b>${esc(figl(S.me.figure))}</b>. Ja sou ${g.withFigure} de ${g.players} amb figura. Quan hi sigueu tots, començarem a triar a cegues.`)}
  <div class="solo">${figCard({ figure: S.me.figure, answers: [] }, { tag: 'Tu' })}</div>
  ${adminCard()}${setupCard()}`;
}
function pickTarget() {
  const own = S.me.figure;
  return `${caganer('caganer-riu', `<b>Ara tria a cegues.</b> Toca una figura: la persona que s'hi amaga serà a qui faràs el regal. No saps qui és!`)}
  <div class="grid">${S.figures.filter(f => f.figure !== own).map(f => `<button class="fcard pick ${armed === 'pick' + f.figure ? 'armed' : ''}" data-act="target" data-fig="${esc(f.figure)}" ${f.chosen ? 'disabled' : ''}>${f.chosen ? '<span class="ftag gray">Ja triada</span>' : armed === 'pick' + f.figure ? '<span class="ftag">Toca de nou</span>' : ''}<div class="fstage">${img(f.figure)}</div><span class="fname">${esc(fig(f.figure).name)}</span></button>`).join('')}</div>`;
}
function pickWait() {
  return `${caganer('caganer', `Has triat <b>${esc(figl(S.me.targetFigure))}</b>. Qui deu ser? Esperem que triïn tots (${S.game.picked} de ${S.game.players}).`)}
  <div class="solo">${figCard(S.figures.find(f => f.figure === S.me.targetFigure), { tag: 'La teva' })}</div>${adminCard()}`;
}

function roundScreen() {
  const r = R(), RD = ROUNDS[r], news = RD.unlock.map(k => UNLOCK_INFO[k]);
  const radio = S.questions.some(q => q.round === r && q.kind === 'veu');
  return `<section class="tut"><p class="small muted">Ronda ${r} de 6</p><div class="tpic">${img(radio ? 'caganer-radio' : 'caganer-riu', 'big')}</div>
    <h2>${esc(RD.title)}</h2><p class="lead">${esc(RD.story)}</p>
    <div class="unlock-new">${news.map(u => `<div><span class="tag">Nou!</span><b>${esc(u.title)}</b><br><span class="small">${esc(u.text)}</span></div>`).join('')}</div>
    <button class="btn wide" data-act="round-seen" style="margin-top:16px">Som-hi</button></section>`;
}
function confirmScreen() {
  const c = S.confirm;
  return `<section class="hero">${img('caganer-riu', 'big')}<p class="lead" style="margin:0">${c.correct ? 'L’has encertat! ' : 'Uix, no era qui creies! '}Darrere ${esc(figl(S.me.targetFigure))} s'amaga…</p>
    <div class="drawname">${esc(c.name)}</div><p class="muted">Tens fins al sopar per comprar-li el regal.</p></section>
  <div class="wishcard"><div class="eyebrow">La carta de desitjos de ${esc(c.name)}</div>${wishView(parseWish(c.wish))}</div>
  <button class="btn wide" data-act="conf-seen" style="margin-top:16px">Entesos!</button>`;
}

// Què ha de fer ara el jugador?
function action() {
  const me = S.me, r = R();
  if (S.game.status === 'revealed') return null;
  if (S.game.status === 'confirmed') return { pose: 'caganer-riu', html: `Fas el regal a <b>${esc(S.confirm?.name)}</b>. ${daysLeft() > 0 ? `Queden ${daysLeft()} dies per al sopar.` : ''}${me.wish ? '' : '<br><button class="btn sm" data-tab="jo">Omple la teva carta</button>'}` };
  if (me.blocked) return { pose: 'caganer-tron', html: rescueUI() };
  const pq = pendingQs();
  if (pq.length) { const q = pq[0]; return { pose: q.kind === 'veu' ? 'caganer-radio' : 'caganer-riu', html: questionUI(q, pq.length) }; }
  if (me.throne && !me.throne.used) return { pose: 'caganer-tron', html: putadaUI() };
  const pend = S.toReply.find(q => !q.a);
  if (pend) return { pose: 'caganer-riu', html: `Algú que t'ha triat et pregunta: <b>«${esc(pend.q)}»</b><div class="chips">${['Sí', 'No', 'Potser'].map(a => `<button class="chip" data-act="reply" data-id="${pend.id}" data-a="${a}">${a}</button>`).join('')}</div>` };
  const vote = S.feed.find(f => f.vote && !f.vote.isMe && f.vote.mine == null);
  if (vote) return { pose: 'caganer-riu', html: voteUI(vote.vote) };
  if (me.order && me.order.done == null) return { pose: 'caganer', html: `<b>La teva ordre secreta</b> per a la propera quedada:<p class="order">${esc(me.order.text)}</p><span class="small">Després de la quedada, digues la veritat:</span><div class="chips"><button class="chip" data-act="order" data-done="1">L'he complerta</button><button class="chip" data-act="order" data-done="0">No l'he complerta 💩</button></div>` };
  if (unlocked('pregunta') && !S.investiga?.questions.some(q => q.round === r)) return { pose: 'caganer-riu', html: `Pots fer una pregunta de sí o no a <b>${esc(figl(me.targetFigure))}</b>.<br><button class="btn sm" data-tab="investiga">Pregunta-li</button>` };
  const inv = S.alliances.find(a => a.status === 'pending' && !a.mine);
  if (inv) return { pose: 'caganer-riu', html: `<b>${esc(fig(inv.other).name)}</b> vol ser el teu aliat.<br><button class="btn sm" data-tab="aliats">Mira-ho</button>` };
  if (unlocked('carta') && !me.wish) return { pose: 'caganer', html: `Omple la teva <b>carta de desitjos</b>. La veurà qui et regala quan sàpiga que ets tu.<br><button class="btn sm" data-tab="jo">Omple-la</button>` };
  if (unlocked('aposta') && !me.guess) return { pose: 'caganer-riu', html: `Últim pas: <b>qui s'amaga darrere ${esc(figl(me.targetFigure))}?</b><br><button class="btn sm" data-tab="investiga">Fes l'aposta</button>` };
  return { pose: 'caganer', html: `Ja ho tens tot fet. Mentrestant, repassa les <b>pistes de la teva figura</b> i estigues atent al que passa aquí sota.` };
}
function questionUI(Q, left) {
  const head = `<span class="small">${Q.kind === 'veu' ? 'Ràdio Caganer · la teva veu sortirà distorsionada' : Q.kind === 'opcions' ? 'Vesteix la teva figura' : 'Pregunta del Caganer'}${left > 1 ? ` · en queden ${left}` : ''}</span><p class="bigq">${esc(Q.q)}</p>`;
  if (Q.kind === 'opcions') return head + `<div class="chips">${Q.opts.map(o => `<button class="chip" data-act="ans" data-q="${Q.id}" data-a="${esc(o.t)}">${o.e || ''} ${esc(o.t)}</button>`).join('')}</div><span class="small">El que triïs sortirà dibuixat a la teva figura.</span>`;
  if (Q.kind === 'text') return head + `<form data-form="anstxt" data-q="${Q.id}" class="row"><input name="t" maxlength="200" required placeholder="Escriu la resposta" style="flex:1" aria-label="Resposta"><button class="btn sm">Envia</button></form>`;
  const rec = recording();
  return head + (recUrl && recQ === Q.id ? `<div class="row"><button class="btn sm ghost" data-act="rec-play">▶ Escolta com sona</button><button class="btn sm" data-act="rec-send">Envia</button><button class="btn sm ghost" data-act="rec-redo">Torna a gravar</button></div>`
    : `<button class="btn ${rec ? 'red' : ''}" data-act="rec" data-q="${Q.id}">${rec ? `⏹ Para (${recSecs}s)` : '🎙️ Grava (màx. 15 s)'}</button>
      <details class="small" style="margin-top:8px"><summary>No puc gravar ara</summary><form data-form="radiotxt" data-q="${Q.id}" class="row"><input name="t" maxlength="140" required placeholder="Escriu-ho i el Caganer ho llegirà" style="flex:1"><button class="btn sm">Envia</button></form></details>`);
}
function putadaUI() {
  if (!putKind) return `<b>Seus al Tron del Caganer!</b> Tria una putada:<div class="puts">${PUTADES.map(p => `<button class="put" data-act="put" data-k="${p.id}"><span>${p.e}</span><b>${esc(p.title)}</b><small>${esc(p.text)}</small></button>`).join('')}</div>`;
  const p = PUTADES.find(x => x.id === putKind);
  return `<b>${p.e} ${esc(p.title)}</b>: a quina figura?${putKind === 'rumor' ? '<input id="rumor" maxlength="140" placeholder="Diuen que…" style="margin:8px 0">' : ''}
    <div class="minigrid">${S.figures.filter(f => !f.mine).map(f => `<button class="mini-f" data-act="victim" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}</span></button>`).join('')}</div>
    <button class="btn sm ghost" data-act="put" data-k="">Enrere</button>`;
}
const votesNeeded = () => Math.floor((S.game.players - 1) / 2) + 1;
function voteUI(v) {
  return `<b>🗳️ Votació!</b> ${esc(fig(v.figure).name)} ha fet el repte per desbloquejar-se:<p class="order">${esc(v.rescat)}</p>
    <img class="vphoto" src="${esc(v.photo)}" alt="Foto del repte">
    <span class="small">La deixem lliure? Calen ${votesNeeded()} vots a favor. Ara: ${v.yes} sí · ${v.no} no</span>
    <div class="chips"><button class="chip" data-act="vote" data-id="${v.attack}" data-y="1">👍 Sí, lliure</button><button class="chip" data-act="vote" data-id="${v.attack}" data-y="0">👎 Que ho repeteixi</button></div>`;
}
function rescueUI() {
  const b = S.me.block, mine = S.feed.find(f => f.vote?.isMe)?.vote;
  return `<b>🔒 T'han bloquejat!</b> No pots jugar fins que el grup t'alliberi. Fes aquest repte i envia'n la foto:<p class="order">${esc(b?.rescat)}</p>
    ${b?.photo ? `<span class="small">Foto enviada! El grup està votant: ${mine ? `${mine.yes} sí · ${mine.no} no (calen ${votesNeeded()} sí)` : 'esperant vots…'}</span>`
      : `<div class="row"><label class="btn sm">📷 Fes la foto<input type="file" accept="image/*" capture="user" data-act="rescue" hidden></label>${SIM ? '<button class="btn sm ghost" data-act="demo-photo">Usa una foto de prova</button>' : ''}</div>`}`;
}

function feedHTML() {
  return S.feed.length ? `<div class="card"><h3>El Caganer informa</h3>${S.feed.slice(0, 20).map(f => `<div class="post">${esc(f.text)}${f.vote ? `<div class="vote"><img src="${esc(f.vote.photo)}" alt="Foto del repte"><span class="small">${esc(f.vote.rescat)}</span>
      ${f.vote.isMe ? `<span class="small">Vots: ${f.vote.yes} sí · ${f.vote.no} no</span>` : `<div class="chips"><button class="chip ${f.vote.mine === true ? 'on' : ''}" data-act="vote" data-id="${f.vote.attack}" data-y="1">👍 Lliure (${f.vote.yes})</button><button class="chip ${f.vote.mine === false ? 'on' : ''}" data-act="vote" data-id="${f.vote.attack}" data-y="0">👎 Que repeteixi (${f.vote.no})</button></div>`}</div>` : ''}</div>`).join('')}</div>` : '';
}

function pessebre() {
  const g = S.game;
  if (g.status === 'revealed') return revealHTML();
  const a = action(), d = daysLeft();
  return `<div class="top"><span>${g.status === 'playing' ? `Ronda ${g.round} de 6 · ${esc(ROUNDS[g.round].title)}` : 'Setmana de comprar regals'}</span>${d != null && d >= 0 ? `<span>Sopar: ${d === 0 ? 'avui!' : `${d} dies`}</span>` : ''}</div>
  ${a ? caganer(a.pose, a.html) : ''}
  <div class="duo">
    <button class="duo-f" data-tab="investiga">${img(S.me.targetFigure)}<span><small>Fas el regal a</small><b>${esc(fig(S.me.targetFigure).name)}</b><small>Mira'n les pistes →</small></span></button>
    <button class="duo-f" data-tab="jo">${img(S.me.figure)}<span><small>Tu ets</small><b>${esc(fig(S.me.figure).name)}</b><small>Com et veuen →</small></span></button>
  </div>
  ${feedHTML() || '<div class="card"><h3>El Caganer informa</h3><p class="small muted" style="margin:0">Encara no ha passat res. De moment…</p></div>'}
  <details class="card"><summary>Què es desbloqueja a cada ronda</summary><ul class="unlocks">${Object.values(UNLOCK_INFO).map(u => `<li class="${R() >= u.r ? 'on' : ''}"><span class="rn">R${u.r}</span><div><b>${esc(u.title)}</b><br><span class="small muted">${esc(u.text)}</span></div></li>`).join('')}</ul></details>
  <button class="btn ghost wide" data-act="tut-open">Com es juga?</button>
  ${setupCard()}`;
}

function clueList(f) {
  if (!f.visible && !f.mine) return `<p class="hint">Les pistes d'aquesta figura només les veu qui l'ha triada. Però la caca, els rumors i els bloquejos sí que es veuen.</p>`;
  const rows = S.questions.map(Q => {
    const a = f.answers.find(x => x.qdef === Q.id), o = a && Q.kind === 'opcions' && Q.opts.find(o => o.t === a.answer);
    const val = !a ? '<span class="a wait">encara no</span>' : Q.kind === 'veu' ? `<span class="a"><button class="btn sm ghost" data-act="listen" data-fig="${esc(f.figure)}" data-q="${Q.id}" data-sq="${f.squirrel ? 1 : ''}">▶ Escolta</button></span>` : `<span class="a">${o?.e || ''} ${esc(a.answer)}</span>`;
    return `<li><span class="q">${esc(Q.q)}</span>${val}</li>`;
  });
  return rows.length ? `<div class="notebook"><ul>${rows.join('')}</ul></div>` : '';
}

function investiga() {
  const f = S.figures.find(x => x.figure === S.me.targetFigure), inv = S.investiga || {}, r = R();
  if (!f) return '';
  if (S.me.blocked) return caganer('caganer-tron', rescueUI());
  return `<h2>Investiga</h2><p class="muted">Has triat aquesta figura. Qui s'hi amaga és a qui faràs el regal.</p>
  <div class="solo">${figCard(f, { tag: 'La teva' })}</div>
  ${S.confirm ? `<div class="who"><span class="muted">S'hi amaga</span><div class="name">${esc(S.confirm.name)}</div><div class="wishcard">${wishView(parseWish(S.confirm.wish))}</div></div>` : ''}
  ${clueList(f)}
  ${inv.order ? `<div class="card spy"><h3>🕵️ Vigila a la quedada</h3><p>Aquesta figura ha de fer: <b>${esc(inv.order.text)}</b></p><p class="small muted">Qui ho fa, és ella.${inv.order.done === true ? ' Diu que l’ha complerta.' : inv.order.done === false ? ' No l’ha complerta!' : ''}</p></div>` : ''}
  ${unlocked('pregunta') ? `<div class="card"><h3>Pregunta-li</h3><p class="small muted">Una pregunta de sí o no per ronda.</p>
    ${!inv.questions?.some(q => q.round === r) ? `<form data-form="ask" class="row"><input name="q" maxlength="200" required placeholder="Ex.: Portes ulleres?" style="flex:1" aria-label="Pregunta"><button class="btn sm">Pregunta</button></form>` : ''}
    ${(inv.questions || []).map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : 'esperant…'}</b></div>`).join('')}</div>` : ''}
  ${unlocked('aposta') ? `<div class="card"><h3>La teva aposta</h3><p class="small muted">Qui s'amaga darrere ${esc(figl(f.figure))}?</p>
    <select data-act="guess" aria-label="Aposta"><option value="">Encara no ho sé</option>${S.roster.map(p => `<option value="${esc(p.id)}" ${S.me.guess === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>` : ''}`;
}

function wishView(w) {
  if (!w) return '<p class="small muted">Encara no ha omplert la carta.</p>';
  const it = (k, v) => v ? `<li><span>${k}</span><b>${esc(v)}</b></li>` : '';
  return `<ul class="wishlist">${it('Talla', w.size)}${it('Peu', w.shoe)}${it('Color', w.color)}${it('Li agrada', (w.likes || []).join(', '))}${it('Li faria il·lusió', w.want)}${it('No li regalis', w.no)}</ul>`;
}
function wishForm(w) {
  return `<form class="card" data-form="wish"><h3>La meva carta de desitjos</h3><p class="small muted">La veurà qui et regala quan sàpiga que ets tu.</p>
    <label>Talla de samarreta</label><div class="chips">${WISH.sizes.map(s => `<label class="chip"><input type="radio" name="size" value="${s}" ${w.size === s ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label for="w-shoe">Número de peu</label><input id="w-shoe" name="shoe" inputmode="numeric" maxlength="4" value="${esc(w.shoe)}">
    <label>Color preferit</label><div class="chips">${WISH.colors.map(s => `<label class="chip"><input type="radio" name="color" value="${s}" ${w.color === s ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label>M'agrada…</label><div class="chips">${WISH.likes.map(s => `<label class="chip"><input type="checkbox" name="likes" value="${s}" ${(w.likes || []).includes(s) ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label for="w-want">Una cosa que em faria il·lusió</label><input id="w-want" name="want" maxlength="120" value="${esc(w.want)}">
    <label for="w-no">No em regaleu…</label><input id="w-no" name="no" maxlength="120" value="${esc(w.no)}">
    <button class="btn wide" style="margin-top:14px">Desa la carta</button></form>`;
}
function jo() {
  const f = S.figures.find(x => x.mine), w = parseWish(S.me.wish) || {}, me = S.me;
  return `<h2>La meva figura</h2><p class="muted">Així et veuen els altres.</p>
  <div class="solo">${figCard(f, { tag: 'Tu' })}</div>
  ${me.order ? `<div class="card"><h3>🕵️ La teva ordre secreta</h3><p><b>${esc(me.order.text)}</b></p><p class="small muted">${me.order.done == null ? 'Compleix-la a la propera quedada sense que es noti massa.' : me.order.done ? 'Complerta!' : 'No complerta: caca al cap!'}</p></div>` : ''}
  ${S.toReply.length ? `<div class="card"><h3>Preguntes que t'han fet</h3>${S.toReply.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : '…'}</b></div>`).join('')}</div>` : ''}
  ${unlocked('carta') || S.confirm ? (me.wish && !wishEdit ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}<button class="btn sm ghost" data-act="wish-edit">Canvia-la</button></div>` : wishForm(w)) : `<div class="card locked"><h3>Carta de desitjos</h3><p class="small muted" style="margin:0">S'obre a la ronda 5.</p></div>`}
  ${setupCard()}`;
}
function aliats() {
  const live = playing(), acc = S.alliances.filter(a => a.status === 'accepted'), inc = S.alliances.filter(a => a.status === 'pending' && !a.mine), out = S.alliances.filter(a => a.status === 'pending' && a.mine);
  const taken = new Set(S.alliances.map(a => a.other));
  return `<h2>Aliats</h2><p class="muted">Fes equip amb una altra figura per compartir sospites. No saps qui és… i ella tampoc sap qui ets tu.</p>
  ${inc.map(a => `<div class="card"><p><b>${esc(fig(a.other).name)}</b> vol ser el teu aliat.</p><div class="row"><button class="btn sm" data-act="ally-yes" data-id="${a.id}">Accepta</button><button class="btn sm ghost" data-act="ally-no" data-id="${a.id}">No</button></div></div>`).join('')}
  ${acc.map(a => `<div class="card"><h3>${img(a.other, 'av')} ${esc(fig(a.other).name)}</h3><div class="chat">${a.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.body)}</div>`).join('') || '<p class="small muted">Encara no us heu dit res.</p>'}</div>
    ${live ? `<form class="row" data-form="say" data-id="${a.id}"><input name="body" maxlength="600" required placeholder="Escriu-li" style="flex:1" aria-label="Missatge"><button class="btn sm">Envia</button></form>` : ''}</div>`).join('')}
  ${out.length ? `<div class="card"><h3>Esperant resposta</h3>${out.map(a => `<p>${esc(fig(a.other).name)}</p>`).join('')}</div>` : ''}
  ${live ? `<div class="minigrid">${S.figures.filter(f => !f.mine && !taken.has(f.figure)).map(f => `<button class="mini-f" data-act="ally" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}</span></button>`).join('')}</div><p class="small muted">Toca una figura per proposar-li aliança.</p>` : ''}`;
}
function revealHTML() {
  return `${caganer('caganer-tron', '<b>El pessebre es gira!</b> Mireu qui s’amagava darrere cada figura.')}
  <div class="grid">${S.reveal.map((r, i) => `<div class="fcard flip" style="animation-delay:${0.3 + i * 0.6}s"><div class="fstage">${img(r.figure)}</div><span class="fname">${esc(fig(r.figure).name)}</span><span class="who-is">${esc(r.name)}</span><span class="small muted">regal de ${esc(r.santa || '?')}${r.guessed ? ' · ho va endevinar!' : ''}</span></div>`).join('')}</div>
  ${adminCard()}`;
}

function adminCard() {
  if (!admin || !A) return '';
  const g = S.game; let act = '', help = '';
  const all = A.players.length;
  if (g.status === 'lobby') { const n = A.players.filter(p => p.hasFigure).length; act = `<button class="btn red" data-act="adm-picking" ${n < all || all < 3 ? 'disabled' : ''}>${armed === 'adm-picking' ? 'Segur? Ja no podrà entrar ningú' : 'Comença: tothom tria a cegues'}</button>`; help = `${n} de ${all} ja tenen figura.`; }
  else if (g.status === 'picking') { const n = A.players.filter(p => p.picked).length; act = `<button class="btn" data-act="adm-next" ${n < all ? 'disabled' : ''}>Obre la ronda 1</button>`; help = `${n} de ${all} ja han triat a cegues.`; }
  else if (g.status === 'playing' && g.round < 6) { act = `<button class="btn" data-act="adm-next">${armed === 'adm-next' ? 'Segur? Toca de nou' : `Obre la ronda ${g.round + 1}`}</button>`; help = 'Una ronda dura el que tu vulguis: no passa a la següent fins que toques aquest botó.'; }
  else if (g.status === 'playing') { act = `<button class="btn red" data-act="adm-confirm">${armed === 'adm-confirm' ? 'Segur?' : 'Digues a cadascú a qui regala'}</button>`; help = 'Fes-ho uns dies abans del sopar.'; }
  else if (g.status === 'confirmed') { act = `<button class="btn red" data-act="adm-reveal">${armed === 'adm-reveal' ? 'Segur? Es veurà tot' : 'Gira el pessebre!'}</button>`; help = 'El dia del sopar, tots junts.'; }
  return `<div class="card admin"><h3>Organitzador</h3><p class="small muted">Codi: <b>${esc(A.code)}</b> · Tu tampoc no saps qui és qui.</p>
    <ul class="tasks">${A.players.map(p => `<li><span>${esc(p.name)}</span><span class="small muted" style="margin-left:auto">${g.status === 'lobby' ? (p.hasFigure ? 'figura ✓' : 'sense figura') : g.status === 'picking' ? (p.picked ? 'ha triat ✓' : 'triant…') : g.status === 'playing' ? `${p.answered} resp.` : ''}</span></li>`).join('')}</ul>
    <p class="small muted" style="margin-top:10px">${help}</p><div class="row">${act}${g.status === 'lobby' ? '<button class="btn sm ghost" data-act="copycode">Copia la invitació</button>' : ''}</div>
    <form class="row" data-form="date" style="margin-top:12px"><label for="adate" class="small" style="margin:0">Dia del sopar</label><input id="adate" name="d" type="date" value="${esc(g.date || '')}" style="flex:1"><button class="btn sm ghost">Desa</button></form>
    ${['lobby', 'picking'].includes(g.status) ? '<button class="btn sm ghost wide" data-act="qedit-open" style="margin-top:10px">Prepara les preguntes de les rondes</button>' : ''}</div>`;
}

// Pestanya d'organitzador: control de rondes, preguntes i ordres secretes
function adminTab() {
  return `<h2>Organitza</h2>${adminCard()}${playing() ? ordersCard() : ''}${qEditor()}`;
}
const KINDS = { opcions: 'Amb opcions (surt dibuixat a la figura)', veu: 'Àudio amb veu distorsionada', text: 'Resposta escrita' };
function qEditor() {
  const g = S.game, cur = g.status === 'playing' ? g.round : 0;
  const rounds = [1, 2, 3, 4, 5, 6].filter(r => r >= Math.max(cur, 1));
  const form = (q, r) => `<form class="qform" data-form="qsave" data-id="${q?.id ?? ''}" data-r="${r}">
      <label>Tipus</label><select name="kind">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}" ${(q?.kind || 'opcions') === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label>Pregunta</label><input name="q" maxlength="200" required value="${esc(q?.q || '')}" placeholder="Ex.: Vi o cervesa?">
      <label>Opcions (una per línia; si vols, comença amb un emoji)</label><textarea name="opts" rows="4" placeholder="🍷 Vi&#10;🍺 Cervesa&#10;🥤 Aigua i prou">${esc((q?.opts || []).map(o => `${o.e ? o.e + ' ' : ''}${o.t}`).join('\n'))}</textarea>
      <span class="small muted">Les opcions només calen si el tipus és «Amb opcions».</span>
      <div class="row" style="margin-top:8px"><button class="btn sm">Desa</button><button type="button" class="btn sm ghost" data-act="qedit-cancel">Cancel·la</button></div></form>`;
  return `<div class="card"><h3>Preguntes de cada ronda</h3><p class="small muted">Canvia-les abans que comenci la ronda. També pots afegir una pregunta més a la ronda actual quan vulguis: arribarà a tothom amb un avís.</p>
    ${rounds.map(r => { const qs = A.qdefs.filter(q => q.round === r);
      return `<div class="qround"><h4>Ronda ${r}${r === cur ? ' · ara' : ''}</h4>
        ${qs.map(q => qedit?.id === q.id ? form(q, r) : `<div class="qrow"><div><b>${esc(q.q)}</b><br><span class="small muted">${q.kind === 'opcions' ? q.opts.map(o => `${o.e || ''} ${esc(o.t)}`).join(' · ') : KINDS[q.kind]}${q.answers ? ` · ${q.answers} respostes` : ''}</span></div>
          ${q.answers ? '' : `<div class="row"><button class="btn sm ghost" data-act="qedit" data-id="${q.id}">Edita</button><button class="btn sm ghost" data-act="qdel" data-id="${q.id}">${armed === 'qdel' + q.id ? 'Segur?' : 'Esborra'}</button></div>`}</div>`).join('') || '<p class="small muted">Sense preguntes.</p>'}
        ${qedit && qedit.id == null && qedit.round === r ? form(null, r) : `<button class="btn sm ghost" data-act="qadd" data-r="${r}">${r === cur ? '+ Afegeix una pregunta més ara' : '+ Afegeix pregunta'}</button>`}</div>`; }).join('')}</div>`;
}
function ordersCard() {
  const o = A.orders || {}, list = LS.get('orderList', ORDRES.join('\n'));
  return `<div class="card"><h3>🕵️ Ordres secretes</h3><p class="small muted">Envia-les quan vulguis, per exemple el dia abans d'una quedada. Cadascú en rebrà una a l'atzar d'aquesta llista, i qui l'ha triat sabrà quina és.</p>
    ${o.batch ? `<p class="small">Última tanda: ${o.done || 0} complertes · ${o.fail || 0} amb caca · ${(o.total || 0) - (o.done || 0) - (o.fail || 0)} pendents</p>` : ''}
    <form data-form="orders"><textarea name="list" rows="6" aria-label="Llista d'ordres, una per línia">${esc(list)}</textarea>
    <button class="btn wide" style="margin-top:8px">${armed === 'orders' ? 'Segur? Toca de nou' : 'Envia ordres noves a tothom'}</button></form></div>`;
}
function parseOpts(txt) {
  return String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(/^(\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*)\s*(.+)$/u);
    const t = (m ? m[2] : l).trim(); return { t, e: m ? m[1] : '⭐', ...(/pels terres/i.test(t) ? { pose: 'terra' } : {}) };
  });
}
function myLink() { return `${location.origin}${location.pathname}?t=${token}${admin ? '&m=' + admin : ''}`; }
function setupCard() {
  if (SIM) return '';
  return `<details class="card"><summary>Configuració</summary>${S.push ? '<p>Avisos activats.</p>' : isIOS && !standalone ? '<p class="hint">A l’iPhone: <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>.</p>' : '<button class="btn sm" data-act="push">Activa els avisos</button>'}
    ${installEvt ? '<button class="btn sm ghost" data-act="install">Instal·la l’app</button>' : ''}
    <p class="small muted" style="margin-top:12px">El teu enllaç personal (si canvies de mòbil). No el comparteixis.</p><div class="linkbox">${esc(myLink())}</div>
    <button class="btn sm ghost" data-act="copylink">Copia l'enllaç</button><hr><button class="btn sm red" data-act="logout">${armed === 'logout' ? 'Segur?' : 'Surt d’aquest mòbil'}</button></details>`;
}

// Fitxa d'una figura (finestra)
function renderSheet() {
  let el = $('#sheet');
  if (!sheet || !S) { el?.remove(); return; }
  const f = S.figures.find(x => x.figure === sheet); if (!f) { sheet = null; el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'sheet'; document.body.appendChild(el); }
  el.innerHTML = `<div class="sheet-bg" data-act="close"></div><div class="sheet" role="dialog" aria-label="${esc(fig(f.figure).name)}"><button class="x" data-act="close" aria-label="Tanca">✕</button>
    <div class="solo">${figCard(f, { tag: f.mine ? 'Tu' : f.figure === S.me.targetFigure ? 'La teva' : '' })}</div>${clueList(f)}</div>`;
}

// ---------- accions ----------
// Retorna el resultat (o true) si ha anat bé, i false si ha fallat
async function act(fn, args, ok) { try { const r = await api(fn, args); if (ok) toast(ok); flush(); await load(true); return r ?? true; } catch (e) { toast(e.message); return false; } }
function arm(k) { if (armed === k) { armed = null; return true; } armed = k; render(); setTimeout(() => { if (armed === k) { armed = null; render(); } }, 4000); return false; }

document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const fd = new FormData(f), v = Object.fromEntries(fd);
  try {
    switch (f.dataset.form) {
      case 'join': { const r = await api('pes_join', { p_code: v.code, p_name: v.name }); token = r.token; LS.set('token', token); FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; await load(true); break; }
      case 'create': { const r = await api('pes_create', { p_name: v.gname, p_admin_name: v.you, p_date: null }); token = r.token; admin = r.admin_token; LS.set('token', token); LS.set('admin', admin); FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; await load(true); break; }
      case 'wish': { const w = { size: v.size || '', shoe: (v.shoe || '').trim(), color: v.color || '', likes: fd.getAll('likes'), want: (v.want || '').trim(), no: (v.no || '').trim() }; wishEdit = false; await act('pes_wish', { p_token: token, p_wish: JSON.stringify(w) }, 'Carta desada!'); break; }
      case 'ask': await act('pes_ask', { p_token: token, p_q: v.q }, 'Pregunta enviada.'); break;
      case 'say': await act('pes_ally_say', { p_token: token, p_id: +f.dataset.id, p_body: v.body }); break;
      case 'radiotxt': await sendAnswer(+f.dataset.q, 'tts:' + v.t.trim()); break;
      case 'anstxt': await sendAnswer(+f.dataset.q, v.t.trim()); break;
      case 'qsave': {
        const r = await act('pes_admin_q_save', { p_admin: admin, p_id: f.dataset.id ? +f.dataset.id : null, p_round: +f.dataset.r, p_kind: v.kind, p_q: v.q, p_opts: v.kind === 'opcions' ? parseOpts(v.opts) : null }, 'Pregunta desada.');
        if (r !== false) { qedit = null; render(); } break;
      }
      case 'orders': {
        LS.set('orderList', v.list);
        if (arm('orders')) await act('pes_admin_orders', { p_admin: admin, p_list: v.list.split('\n') }, 'Ordres enviades!'); break;
      }
      case 'date': await act('pes_admin_date', { p_admin: admin, p_date: v.d || null }, 'Data desada.'); break;
    }
  } catch (err) { toast(err.message); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.act === 'guess' && t.value) act('pes_guess', { p_token: token, p_player: t.value }, 'Aposta guardada.');
  if (t.dataset.act === 'rescue' && t.files?.[0]) { try { const url = await photoDataUrl(t.files[0]); await act('pes_rescue', { p_token: token, p_photo: url }, 'Foto enviada! Ara vota el grup.'); } catch { toast('No s’ha pogut llegir la foto.'); } }
});
async function sendAnswer(q, a) {
  const r = await act('pes_answer', { p_token: token, p_qdef: q, p_answer: a }, 'Resposta enviada!');
  if (r?.throne) toast('Has guanyat el Tron del Caganer! Fes una putada.');
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-view],[data-act]'); if (!t || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
  if (t.dataset.tab) { tab = t.dataset.tab; LS.set('tab', tab); sheet = null; render(); scrollTo(0, 0); return; }
  if (t.dataset.view) { view = t.dataset.view === 'start' ? null : t.dataset.view; render(); return; }
  const id = t.dataset.id, f = t.dataset.fig;
  switch (t.dataset.act) {
    case 'retry': load(true); break;
    case 'tut-open': step = 0; view = 'tutorial'; render(); scrollTo(0, 0); break;
    case 'tut-back': step = Math.max(0, step - 1); render(); break;
    case 'tut-next': if (step < TUTORIAL.length - 1) step++; else view = null; render(); scrollTo(0, 0); break;
    case 'onboarded': LS.set('onboarded', true); view = null; render(); break;
    case 'round-seen': LS.set('seenRound', R()); view = null; tab = 'pessebre'; render(); scrollTo(0, 0); break;
    case 'conf-seen': LS.set('confSeen', true); view = null; tab = 'investiga'; render(); scrollTo(0, 0); break;
    case 'own': act('pes_pick_own', { p_token: token, p_figure: f }, `Ara ets ${figl(f)}!`); break;
    case 'target': if (arm('pick' + f)) act('pes_pick_target', { p_token: token, p_figure: f }, 'Triada! Ara descobreix qui és.'); break;
    case 'ans': t.disabled = true; await sendAnswer(+t.dataset.q, t.dataset.a); break;
    case 'qedit-open': view = 'qeditView'; qedit = null; render(); scrollTo(0, 0); break;
    case 'qedit-close': view = null; qedit = null; render(); break;
    case 'qedit': qedit = { id: +id }; render(); break;
    case 'qadd': qedit = { id: null, round: +t.dataset.r }; render(); break;
    case 'qedit-cancel': qedit = null; render(); break;
    case 'qdel': if (arm('qdel' + id)) act('pes_admin_q_del', { p_admin: admin, p_id: +id }, 'Pregunta esborrada.'); break;
    case 'rec':
      if (recording()) { t.disabled = true; const blob = await stopRec(); try { recUrl = await distort(blob); } catch { toast('No s’ha pogut processar l’àudio.'); } render(); }
      else { try { recSecs = 0; recQ = +t.dataset.q; await startRec(15, s => { recSecs = s; const b = $('[data-act=rec]'); if (b) b.textContent = `⏹ Para (${s}s)`; if (s >= 15) $('[data-act=rec]')?.click(); }); render(); } catch { toast('No tinc permís per al micròfon. Pots escriure-ho.'); } }
      break;
    case 'rec-play': play(recUrl); break;
    case 'rec-redo': recUrl = null; render(); break;
    case 'rec-send': if (recUrl) { const u = recUrl; recUrl = null; await sendAnswer(recQ, u); } break;
    case 'listen': { const src = await api('pes_audio', { p_token: token, p_figure: f, p_qdef: +t.dataset.q }).catch(() => null); play(src, !!t.dataset.sq); break; }
    case 'put': putKind = t.dataset.k || null; render(); break;
    case 'victim': { const txt = $('#rumor')?.value; await act('pes_putada', { p_token: token, p_kind: putKind, p_figure: f, p_text: txt || null }, 'Putada feta. Mua-ha-ha!'); putKind = null; render(); break; }
    case 'demo-photo': act('pes_rescue', { p_token: token, p_photo: 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="400" height="280" fill="#f3efe6"/><circle cx="200" cy="115" r="62" fill="#e8c4a0"/><circle cx="178" cy="100" r="7" fill="#333"/><circle cx="222" cy="100" r="7" fill="#333"/><path d="M128 135 q72 110 144 0 q-8 78 -72 88 q-64 -10 -72 -88z" fill="#fff"/><text x="200" y="265" font-size="18" text-anchor="middle" font-family="sans-serif">Barba d’escuma (foto de prova)</text></svg>'))) }, 'Foto enviada! Ara vota el grup.'); break;
    case 'vote': act('pes_vote', { p_token: token, p_attack: +id, p_yes: t.dataset.y === '1' }, 'Vot comptat.'); break;
    case 'order': act('pes_order_done', { p_token: token, p_done: t.dataset.done === '1' }, t.dataset.done === '1' ? 'Molt bé!' : 'Caca al cap! 💩'); break;
    case 'reply': act('pes_reply', { p_token: token, p_qid: +id, p_answer: t.dataset.a }, 'Resposta enviada.'); break;
    case 'ally': act('pes_ally_propose', { p_token: token, p_figure: f }, 'Proposta enviada.'); break;
    case 'ally-yes': act('pes_ally_respond', { p_token: token, p_id: +id, p_accept: true }, 'Ara sou aliats!'); break;
    case 'ally-no': act('pes_ally_respond', { p_token: token, p_id: +id, p_accept: false }); break;
    case 'wish-edit': wishEdit = true; render(); break;
    case 'open': sheet = f; renderSheet(); break;
    case 'close': sheet = null; renderSheet(); break;
    case 'adm-picking': if (arm('adm-picking')) act('pes_admin_picking', { p_admin: admin }, 'Ara tothom tria a cegues!'); break;
    case 'adm-next': if (S.game.status === 'picking' || arm('adm-next')) act('pes_admin_next', { p_admin: admin }, 'Ronda oberta!'); break;
    case 'adm-confirm': if (arm('adm-confirm')) act('pes_admin_confirm', { p_admin: admin }, 'Fet!'); break;
    case 'adm-reveal': if (arm('adm-reveal')) act('pes_admin_reveal', { p_admin: admin }, 'El pessebre es gira!'); break;
    case 'push': enablePush(); break;
    case 'install': installEvt?.prompt(); installEvt = null; break;
    case 'copylink': copy(myLink(), 'Enllaç copiat.'); break;
    case 'copycode': copy(`Entra al Pessebre dels Secrets: ${location.origin}${location.pathname} · codi ${S.game.code}`, 'Invitació copiada.'); break;
    case 'logout': if (arm('logout')) { ['token', 'admin', ...FLAGS].forEach(k => LS.del(k)); token = admin = S = A = null; render(); } break;
  }
});
async function copy(t, m) { try { await navigator.clipboard.writeText(t); toast(m); } catch { toast('No s’ha pogut copiar.'); } }
function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast(isIOS ? 'Primer afegeix l’app a la pantalla d’inici.' : 'Aquest navegador no permet avisos.'); return; }
  try {
    if (await Notification.requestPermission() !== 'granted') { toast('Sense permís no et podré avisar.'); return; }
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
    const j = sub.toJSON(); await api('pes_save_push', { p_token: token, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    toast('Fet! T’avisarem.'); await load(true);
  } catch { toast('No s’han pogut activar els avisos.'); }
}

// ---------- engegada ----------
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
if (!SIM && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (SIM) { SIM.subscribe(() => load()); window.addEventListener('message', e => { if (e.data === 'reset') { FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; tab = 'pessebre'; sheet = null; putKind = null; recUrl = null; load(true); } }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
setInterval(() => { if (!document.hidden) load(); }, SIM ? 3000 : 30000);
if (SIM) { view = 'tutorial'; load(true); } else if (token) load(true); else render();
