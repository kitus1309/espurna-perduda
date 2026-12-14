import { FIGURES, fig, figl, figPic, setFeatures, TUTORIAL, FEATURES, CAGANER_NO, HISTORIA, FINAL, RESCATS, CONCURSOS, ORDRES, PUTADES, WISH, AVISOS, UNLOCKS, QBANK } from './story.js';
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
  ENCARA_NO: 'Encara no està obert.', JA_RESPOST: 'Ja està respost.', NO_PERMIS: 'Això no es pot fer.', FIGURA_AGAFADA: 'Aquesta figura ja l’ha agafada algú.',
  LA_TEVA: 'Aquesta és la teva figura!', JA_TRIADA: 'Ja has triat.', BLOQUEJA_ALTRE: 'Si tries aquesta, algú es quedaria sense opció. Tria’n una altra!',
  BLOQUEJAT: 'Estàs bloquejat! Supera el repte de rescat.', NO_TRON: 'No ets al tron.', JA_USAT: 'Ja has fet la putada.',
  SENSE_PREGUNTA: 'Ara no tens cap pregunta per fer.', JA_POTS: 'Ja pots fer una pregunta!', JA_DEMANAT: 'Ja ho has demanat. Espera que el Caganer et contesti.', JA_EXISTEIX: 'Ja sou aliats (o ja li ho has proposat).', MASSA_ALIATS: 'Ja tens dos aliats (o propostes enviades). No en pots tenir més.', MASSA_GRAN: 'L’arxiu és massa gran.',
  POCS: 'Calen com a mínim 3 persones.', FALTEN_FIGURES: 'Encara hi ha qui no ha triat la seva figura.', FALTEN_TRIES: 'Encara hi ha qui no ha triat a cegues.',
  NO_ADMIN: 'No ets l’organitzador.', GLACAT: 'El pessebre està glaçat! Espera que es desglaci.', JA_BOLA: 'Ja has llançat la teva bola de neu.', JA_HI_HA_CONCURS: 'Ja hi ha un concurs en marxa.', POQUES_FOTOS: 'Calen com a mínim dues fotos per poder votar.', LA_TEVA_FOTO: 'La teva foto no te la pots votar, espavilat!', NOMES_ROBAR: 'El tron del concurs només serveix per robar una pregunta.',
  CALEN_OPCIONS: 'Posa com a mínim dues opcions, una per línia.', JA_TE_RESPOSTES: 'Ja l’ha respost algú: no es pot canviar.',
  JA_EXPLICAT: 'Aquest capítol ja l’ha explicat el Caganer.', SENSE_AVISOS: 'Primer activa els avisos en aquest mòbil.', JA_ACABAT: 'El joc ja s’ha acabat.', JA_LLANCADA: 'Aquesta pregunta ja està llançada.', JA_TE_TRON: 'Algú ja seu al tron d’aquesta pregunta.',
};

// ---------- estat local ----------
const PFX = DEMO_I != null ? `demo${DEMO_I}-` : 'pes-';
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(PFX + k); } catch {} },
};
const FLAGS = ['onboarded', 'askSeen', 'confSeen', 'tab', 'seenFeed', 'seenAlly'];
if (SIM) { FLAGS.forEach(k => LS.del(k)); LS.set('token', SIM.token(DEMO_I)); LS.set('admin', DEMO_I === 0 ? 'demo-admin' : null); }
else if (qs.get('t')) { LS.set('token', qs.get('t')); if (qs.get('m')) LS.set('admin', qs.get('m')); history.replaceState(null, '', location.pathname); }
if (!SIM && qs.get('c')) { LS.set('invite', qs.get('c').toUpperCase().slice(0, 5)); history.replaceState(null, '', location.pathname); }
const NOU = !SIM && qs.has('nou');
// els dibuixos del tutorial, carregats d'entrada perquè no apareguin a mitges
['caganer', 'caganer-riu', 'caganer-radio', 'caganer-tron', 'pastor', 'bugadera', 'mula', 'castanyera', 'angel'].forEach(i => { new Image().src = `fig/${i}.webp`; });
let token = LS.get('token'), admin = LS.get('admin');
let storyEdit = null; // capítol de la història que s'està editant
let pushHere = null; // aquest mòbil té els avisos activats? (null = encara no ho sabem)
let S = null, A = null, tab = LS.get('tab', 'pessebre'), view = null, step = 0, armed = null, sheet = null, putKind = null, recUrl = null, recQ = null, recSecs = 0, wishEdit = false, installEvt = null, qedit = null;

// ---------- utilitats ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), Math.max(3200, m.length * 60)); }
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const playing = () => S?.game.status === 'playing';
// les funcions que l'organitzador ha engegat (pregunta, aliats, carta, aposta)
const unlocked = k => playing() && !!S.game.features?.[k];
// «Roba una pregunta» i el concurs només quan hi ha preguntes de sí o no: finestreta oberta o pregunta regalada a tothom
// Nevada: tot glaçat (pistes tapades, tron glaçat, aliats sense missatges) fins que es desglaça
const neu = () => playing() && S.nevada ? S.nevada : null;
const stealOpen = () => unlocked('pregunta') || unlocked('ask');
const parseWish = w => { if (!w) return null; try { const j = JSON.parse(w); return j && typeof j === 'object' ? j : { want: w }; } catch { return { want: w }; } };
function daysLeft() { if (!S?.game.date) return null; const [y, m, d] = S.game.date.split('-').map(Number); const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((new Date(y, m - 1, d) - n) / 864e5); }
const img = (id, cls = '') => `<img src="fig/${figPic(id)}.webp" alt="" class="${cls}" width="400" height="400" decoding="async">`;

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
  if (!token) { if (force || !$('#app').innerHTML.trim()) render(); return; } // sense sessió no cal refrescar (esborraria el que escrius)
  try {
    // les dues alhora (abans anaven una darrere l'altra)
    const [s, a] = await Promise.all([api('pes_state', { p_token: token }), admin ? api('pes_admin_state', { p_admin: admin }).catch(() => null) : null]);
    if (!SIM) LS.set('cache', { t: token, s, a });
    // també es redibuixa si només canvia el que veu l'organitzador (p. ex. algú demana una pregunta)
    const changed = JSON.stringify([s, a]) !== JSON.stringify([S, A]); S = s; A = a; setFeatures(S?.game?.features);
    await Promise.all([loadContestPhotos(), loadThawPhotos()]);
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || [...document.querySelectorAll('#app textarea, #app input:not([type=hidden])')].some(x => x.value && x.value !== x.defaultValue);
    if (force || (changed && !typing && !recording())) render();
  } catch (e) {
    if (e.code === 'NO_PLAYER') { LS.del('token'); LS.del('admin'); LS.del('cache'); token = admin = null; S = null; render(); }
    else if (!S) $('#app').innerHTML = `<p class="loading">No hi ha connexió. <button class="btn sm" data-act="retry">Torna-ho a provar</button></p>`;
  }
}

// ---------- figura amb accessoris ----------
const qdef = id => S.questions.find(q => q.id === id);
function stickers(f) {
  return f.answers.map(a => { const q = qdef(a.qdef); return q?.kind === 'opcions' ? q.opts.find(o => o.t === a.answer) : null; }).filter(Boolean);
}
// estirada a terra si ha contestat «pels terres»… però no si el Caganer ha aixecat tothom després d'aquella pregunta
// (features.dempeus = quantes preguntes hi havia llançades quan ho va explicar)
function jeu(f) {
  const up = S.game.features?.dempeus, from = typeof up === 'number' ? up : up ? Infinity : 0;
  return f.answers.some(a => { const i = S.questions.findIndex(q => q.id === a.qdef), q = S.questions[i];
    return i >= from && q?.kind === 'opcions' && q.opts.find(o => o.t === a.answer)?.pose === 'terra'; });
}
const pendingQs = () => playing() ? S.questions.filter(q => !S.myAnswers.includes(q.id)) : [];
function figCard(f, o = {}) {
  const nv = neu(), balls = nv?.balls?.[f.figure] || 0;
  const st = stickers(f), terra = jeu(f), audios = nv ? 0 : f.answers.filter(a => a.answer === 'AUDIO').length;
  const tag = o.tag ? `<span class="ftag">${o.tag}</span>` : '';
  return `<${o.btn ? 'button' : 'div'} class="fcard ${o.cls || ''} ${f.blocked ? 'blk' : ''}" ${o.btn ? `data-act="${o.btn}" data-fig="${esc(f.figure)}"` : ''} ${o.disabled ? 'disabled' : ''}>
    ${tag}<div class="fstage ${nv ? 'neu' : ''}">${img(f.figure, terra ? 'terra' : '')}
      ${nv ? (balls ? `<span class="bola" title="Boles de neu">❄️${balls > 1 ? '×' + balls : ''}</span>` : '') : st.map((s, i) => `<span class="stk s${i}" title="${esc(s.t)}">${s.e}</span>`).join('')}
      ${f.poop ? '<span class="poop">💩</span>' : ''}${f.blocked ? '<span class="lock">🔒</span>' : ''}${f.squirrel ? '<span class="sq">🐿️</span>' : ''}
      ${audios ? `<span class="mic">🎙️${audios > 1 ? audios : ''}</span>` : ''}</div>
    <span class="fname">${esc(fig(f.figure).name)}</span>
    ${f.rumor && !o.noRumor ? `<span class="rumor">«${esc(f.rumor)}»</span>` : ''}</${o.btn ? 'button' : 'div'}>`;
}
// Cada cosa que diu el Caganer té un color segons de què va, i la bombolla diu si és només per a tu
const KIND = {
  tron: { e: '👑', l: 'El tron', c: '#9b5de5' }, pregunta: { e: '📣', l: 'Pregunta del Caganer', c: '#3a86ff' },
  personal: { e: '❓', l: 'Pregunta personal', c: '#00a896' }, vota: { e: '🗳️', l: 'Votació', c: '#f77f00' },
  ordre: { e: '🕵️', l: 'Ordre secreta', c: '#2a9d4a' }, aliats: { e: '🤝', l: 'Aliats', c: '#d4a017' },
  nou: { e: '✨', l: 'Novetat', c: '#e5488a' }, historia: { e: '📜', l: 'La història', c: '#c79a63' }, concurs: { e: '🏆', l: 'Concurs del tron', c: '#ff8c42' }, nevada: { e: '❄️', l: 'Nevada', c: '#7cc6ff' }, info: { e: '📰', l: 'El Caganer', c: '#8a94b8' },
};
function feedKind(f) {
  const t = f.text;
  if (f.kind && KIND[f.kind]) return f.kind;
  if (f.vote || /foto del repte|queda lliure|temps de votar|rebutjat la foto/i.test(t)) return 'vota';
  if (/^Pregunta nova|^Ràdio Caganer/.test(t)) return 'pregunta';
  if (/tron|ha atacat/i.test(t)) return 'tron';
  if (/pregunta de sí o no|finestreta/i.test(t)) return 'personal';
  if (/ordre/i.test(t)) return 'ordre';
  if (/aliances/i.test(t)) return 'aliats';
  if (/^Nou!|^Comença el joc/.test(t)) return 'nou';
  return 'info';
}
const kindTag = (k, who) => { const K = KIND[k] || KIND.info; return `<span class="kt">${K.e} ${K.l}${who ? ` · ${who}` : ''}</span>`; };
const saved = n => n > 1 ? `${n} preguntes guardades` : `${n} pregunta guardada`;
const perA = f => { const l = figl(f); return l.startsWith('el ') ? 'per al ' + l.slice(3) : l.startsWith('l’') ? 'per a l’' + l.slice(2) : 'per a ' + l; };
const caganer = (pose, html, kind, priv) => `<div class="cag">${img(pose)}<div class="bub ${kind ? 'k' : ''}" ${kind ? `style="--k:${(KIND[kind] || KIND.info).c}"` : ''}>${kind ? kindTag(kind, priv ? '🤫 només ho veus tu' : 'per a tothom') : ''}${html}</div></div>`;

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
  // globus com al WhatsApp: notícies del Caganer que encara no has vist (i votacions pendents)
  const last = S.feed.reduce((m, f) => f.at > m ? f.at : m, '');
  if (tab === 'pessebre' && document.visibilityState === 'visible' && last) LS.set('seenFeed', last);
  const seen = LS.get('seenFeed', ''), news = S.feed.filter(f => f.at > seen || (f.vote && !f.vote.isMe && f.vote.mine == null)).length;
  if (navigator.setAppBadge && !SIM) (news ? navigator.setAppBadge(news) : navigator.clearAppBadge()).catch(() => {});
  const count = { pessebre: news, investiga: playing() ? S.me.askCredits || 0 : 0 }, lastAlly = S.alliances.flatMap(a => a.msgs).filter(m => !m.me).reduce((x, m) => m.at > x ? m.at : x, '');
  if (tab === 'aliats' && lastAlly) LS.set('seenAlly', lastAlly);
  const dot = { aliats: lastAlly > LS.get('seenAlly', '') || S.alliances.some(a => a.status === 'pending' && !a.mine) };
  nav.innerHTML = T.map(([k, l, e]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${count[k] ? `<span class="badge ${k === 'investiga' ? 'q' : ''}">${count[k] > 99 ? '99+' : count[k]}</span>` : dot[k] ? '<span class="pip"></span>' : ''}<span class="ti" aria-hidden="true">${e}</span>${l}</button>`).join('');
}

// ---------- render ----------
function render() {
  const app = $('#app');
  document.body.classList.toggle('nevant', !!(S && neu()));
  if (view === 'tutorial') app.innerHTML = tutorial();
  else if (!token) app.innerHTML = welcome();
  else if (!S) return;
  else if (!LS.get('onboarded')) { view = 'onboard'; app.innerHTML = onboard(); }
  else if (view === 'avisos') app.innerHTML = avisosPage();
  else if (view === 'qeditView' && admin && A) app.innerHTML = `<button class="btn sm ghost" data-act="qedit-close">← Torna</button>${qEditor()}`;
  else if (S.game.status === 'lobby') { view = null; app.innerHTML = S.me.figure ? lobby() : pickOwn(); }
  else if (S.game.status === 'picking') { view = null; app.innerHTML = S.me.targetFigure ? pickWait() : pickTarget(); }
  else if (S.confirm && !LS.get('confSeen')) { view = 'confirm'; app.innerHTML = confirmScreen(); }
  else { view = null; app.innerHTML = ({ pessebre, investiga, jo, aliats, admin: adminTab }[tab] || pessebre)(); }
  if (token && S && isIOS && !standalone && !SIM && !view) app.insertAdjacentHTML('afterbegin', `<div class="card k" style="--k:#3a86ff"><h3>📲 Passa a l’app</h3><p class="small">A l’iPhone només et poden arribar avisos des de l’app instal·lada.</p>
    <ol class="small steps"><li><button class="btn sm" data-act="copylink">Copia el meu enllaç</button></li><li>Toca <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>.</li><li>Obre l’app, toca <b>«Ja hi jugo»</b> i enganxa l’enllaç.</li></ol></div>`);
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
  const code = LS.get('invite'), mode = view || (NOU ? 'create' : 'start');
  if (mode === 'start') return `<section class="hero">${img('caganer-riu', 'big')}<h1>El Pessebre dels Secrets</h1><p class="lead">L'amic invisible del Caganer: descobreix qui s'amaga darrere de cada figura.</p></section>
  ${isIOS && !standalone && code ? `<div class="card"><h3>📲 Primer, instal·la l’app</h3><p class="small">Només així et podrà avisar el Caganer.</p><ol class="small steps"><li>Toca <b>Compartir</b> (el quadrat amb la fletxa, a baix).</li><li>Tria <b>Afegeix a la pantalla d’inici</b>.</li><li>Obre l’app des de la icona del Caganer i posa aquest codi:</li></ol><div class="code">${esc(code)}</div></div>` : ''}
  <form class="card" data-form="join"><h2>Entra al pessebre</h2>
    ${code ? `<input type="hidden" name="code" value="${esc(code)}">` : `<label for="j-code">Codi</label><input id="j-code" name="code" maxlength="5" autocapitalize="characters" autocomplete="off" required placeholder="T’ho ha enviat l’organitzador">`}
    <label for="j-name">Com et dius?</label><input id="j-name" name="name" maxlength="40" required autocomplete="given-name">
    <button class="btn wide" style="margin-top:14px">Entra</button>${code ? `<button type="button" class="link small" data-act="other-code">Tinc un altre codi</button>` : ''}</form>
  <details class="card"><summary>Ja hi jugo (des del navegador o un altre mòbil)</summary>
    <p class="small">Al navegador on ja jugues, toca <b>«Copia el meu enllaç»</b>. Després enganxa’l aquí:</p>
    <form data-form="relink"><textarea name="link" rows="3" required aria-label="El teu enllaç personal" placeholder="https://…?t=…"></textarea><button class="btn wide" style="margin-top:8px">Entra amb el meu enllaç</button></form></details>
  <div class="stack"><button class="btn ghost wide" data-act="tut-open">Com es juga?</button></div>`;
  return `<section class="hero">${img('caganer-riu', 'big')}<h1>El Pessebre dels Secrets</h1><p class="lead">L'amic invisible del Caganer: descobreix qui s'amaga darrere de cada figura.</p></section>
  ${mode === 'start' ? `<div class="stack"><button class="btn wide" data-act="tut-open">Com es juga?</button>
    <button class="btn ghost wide" data-view="join">Tinc un codi per entrar</button><button class="btn ghost wide" data-view="create">Sóc l'organitzador</button>
    <a class="btn ghost wide" href="demo.html">Veure la simulació</a></div>` : ''}
  ${mode === 'join' ? `<form class="card" data-form="join"><h2>Entra al pessebre</h2>
    <label for="j-code">Codi</label><input id="j-code" name="code" maxlength="5" autocapitalize="characters" autocomplete="off" required placeholder="Ex.: K7MQ2">
    <label for="j-name">El teu nom</label><input id="j-name" name="name" maxlength="40" required>
    <div class="row" style="margin-top:14px"><button class="btn">Entra</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}
  ${mode === 'create' ? `<form class="card" data-form="create"><h2>Crea el pessebre</h2>
    <label for="c-you">El teu nom</label><input id="c-you" name="you" maxlength="40" required>
    <p class="hint">Faràs de mestre de cerimònies, però també jugues: no sabràs qui és qui.</p>
    <div class="row"><button class="btn">Crea</button></div></form>` : ''}`;
}

function onboard() {
  return `<section class="hero">${img('caganer-riu', 'big')}<h2>Benvingut al pessebre, ${esc(S.me.name)}!</h2></section>
  ${admin ? `<div class="card"><h3>Convida el grup</h3><div class="code">${esc(S.game.code)}</div><button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div>` : ''}
  ${!SIM && !S.push ? `<div class="card"><h3>Activa els avisos</h3><p class="small muted">Així sabràs quan el Caganer et necessita.</p>${isIOS && !standalone ? '<p class="hint">A l’iPhone: <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b> i obre-la des de la icona.</p>' : '<button class="btn sm" data-act="push">Activa els avisos</button>'}</div>` : ''}
  <button class="btn wide" data-act="onboarded">Tria la teva figura</button>`;
}

function pickOwn() {
  const taken = new Set(S.figures.map(f => f.figure));
  return `${caganer('caganer-riu', `<b>Tria la teva figura.</b> Seràs aquesta figura tot el joc i ningú sabrà que ets tu. Muts i a la gàbia, eh!`)}
  <div class="grid">${FIGURES.map(f => `<button class="fcard pick" data-act="own" data-fig="${f.id}" ${taken.has(f.id) ? 'disabled' : ''}>${taken.has(f.id) ? '<span class="ftag gray">Agafada</span>' : ''}<div class="fstage">${img(f.id)}</div><span class="fname">${esc(f.name)}</span></button>`).join('')}</div>`;
}
function lobby() {
  const g = S.game;
  return `${caganer('caganer', `Ets <b>${esc(figl(S.me.figure))}</b>. Ja sou ${g.withFigure} de ${g.players} amb figura. Quan hi sigueu tots, a triar a cegues. Espavileu, que no tinc tot el dia.`)}
  <div class="solo">${figCard({ figure: S.me.figure, answers: [] }, { tag: 'Tu' })}</div>${S.feed.length ? feedHTML() : ''}
  ${adminCard()}${notifyCard()}${setupCard()}`;
}
function pickTarget() {
  const own = S.me.figure;
  return `${caganer('caganer-riu', `<b>Ara tria a cegues.</b> Toca una figura: qui s’hi amagui és a qui li fas el regal. I no, no saps qui és.`)}
  <div class="grid">${S.figures.filter(f => f.figure !== own).map(f => `<button class="fcard pick ${armed === 'pick' + f.figure ? 'armed' : ''}" data-act="target" data-fig="${esc(f.figure)}" ${f.chosen ? 'disabled' : ''}>${f.chosen ? '<span class="ftag gray">Ja triada</span>' : armed === 'pick' + f.figure ? '<span class="ftag">Toca de nou</span>' : ''}<div class="fstage">${img(f.figure)}</div><span class="fname">${esc(fig(f.figure).name)}</span></button>`).join('')}</div>`;
}
function pickWait() {
  return `${caganer('caganer', `Has triat <b>${esc(figl(S.me.targetFigure))}</b>. Qui coi deu ser? Esperem els lents (${S.game.picked} de ${S.game.players}).`)}
  <div class="solo">${figCard(S.figures.find(f => f.figure === S.me.targetFigure), { tag: 'La teva' })}</div>${adminCard()}${notifyCard()}`;
}

function confirmScreen() {
  const c = S.confirm;
  return `<section class="hero">${img('caganer-riu', 'big')}<p class="lead" style="margin:0">${c.correct === true ? 'L’has encertat! ' : c.correct === false ? 'Uix, no era qui creies! ' : ''}Darrere ${esc(figl(S.me.targetFigure))} s'amaga…</p>
    <div class="drawname">${esc(c.name)}</div><p class="muted">Tens fins al sopar per comprar-li el regal.</p></section>
  <div class="wishcard"><div class="eyebrow">La carta de desitjos de ${esc(c.name)}</div>${wishView(parseWish(c.wish))}</div>
  <button class="btn wide" data-act="conf-seen" style="margin-top:16px">Entesos!</button>`;
}

// Què ha de fer ara el jugador?
function action() {
  const me = S.me;
  if (S.game.status === 'revealed') return null;
  if (S.game.status === 'confirmed') return { kind: 'info', priv: true, pose: 'caganer-riu', html: `Fas el regal a <b>${esc(S.confirm?.name)}</b>. ${daysLeft() > 0 ? `Queden ${daysLeft()} dies per al sopar: mou el cul i compra-li alguna cosa decent.` : ''}${me.wish ? '' : '<br><button class="btn sm" data-tab="jo">Omple la teva carta</button>'}` };
  if (me.blocked) return { kind: 'vota', priv: true, pose: 'caganer-tron', html: rescueUI() };
  const pq = pendingQs();
  if (pq.length) { const q = pq[0]; return { kind: 'pregunta', pose: q.kind === 'veu' ? 'caganer-radio' : 'caganer-riu', html: questionUI(q, pq.length) }; }
  if (me.throne && !me.throne.used && !neu()) return { kind: 'tron', priv: true, pose: 'caganer-tron', html: putadaUI() };
  const ct = S.contest;
  if (ct?.status === 'fotos' && !ct.sent && playing()) return { kind: 'concurs', pose: 'caganer-riu', html: `<b>🏆 Concurs del tron!</b> Qui faci la millor foto seurà al meu tron i podrà robar una pregunta a qui vulgui. El repte:<p class="order">${esc(ct.text)}</p><p class="hint">⚠️ Que no se’t vegi la cara ni res que et delati: les fotos es voten sense saber de qui són.</p>${contestPhotoBtn()}` };
  if (ct?.status === 'vota' && ct.myVote == null && contestPhotos.list.some(p => !p.mine)) return { kind: 'concurs', pose: 'caganer-riu', html: `<b>🏆 A votar!</b> Tria la foto que millor fa el repte «${esc(ct.text)}». No saps de qui és cap, i la teva no la pots votar.${contestGrid()}` };
  if (me.askReq?.status === 'denied' && LS.get('askSeen') !== me.askReq.id) return { kind: 'personal', priv: true, pose: 'caganer-riu', html: `Volies fer una pregunta personal. <b>Doncs mira:</b><p class="order">«${esc(me.askReq.reply)}»</p><button class="btn sm" data-act="ask-seen" data-id="${me.askReq.id}">Vale…</button>` };
  const pend = S.toReply.find(q => !q.a);
  if (pend) return { kind: 'personal', priv: true, pose: 'caganer-riu', html: `Ep, qui t’ha triat et vol tafanejar: <b>«${esc(pend.q)}»</b><div class="chips">${['Sí', 'No', 'Potser'].map(a => `<button class="chip" data-act="reply" data-id="${pend.id}" data-a="${a}">${a}</button>`).join('')}</div>` };
  const vote = S.feed.find(f => f.vote && !f.vote.isMe && f.vote.mine == null);
  if (vote) return { kind: 'vota', pose: 'caganer-riu', html: voteUI(vote.vote), vote: vote.vote.attack };
  if (me.order && me.order.done == null) return { kind: 'ordre', priv: true, pose: 'caganer', html: `<b>Tinc una feineta per a tu</b> a la propera quedada. Que no t’enxampin:<p class="order">${esc(me.order.text)}</p><span class="small">Després, digues la veritat, que t’estic vigilant:</span><div class="chips"><button class="chip" data-act="order" data-done="1">L'he complerta</button><button class="chip" data-act="order" data-done="0">No l'he complerta 💩</button></div>` };
  if (me.askCredits > 0) return { kind: 'personal', priv: true, pose: 'caganer-riu', html: `Tens <b>${me.askCredits > 1 ? `${me.askCredits} preguntes de sí o no guardades` : 'una pregunta de sí o no guardada'}</b> ${esc(perA(me.targetFigure))}. Fes-la ara o guarda-te-la, tu mateix.<br><button class="btn sm" data-tab="investiga">Pregunta-li</button>` };
  const inv = S.alliances.find(a => a.status === 'pending' && !a.mine);
  if (inv) return { kind: 'aliats', priv: true, pose: 'caganer-riu', html: `<b>${esc(fig(inv.other).name)}</b> vol ser el teu aliat.<br><button class="btn sm" data-tab="aliats">Mira-ho</button>` };
  if (unlocked('carta') && !me.wish) return { kind: 'nou', priv: true, pose: 'caganer', html: `Omple la <b>carta de desitjos</b>, que si no et regalaran mitjons. La veurà qui et regala.<br><button class="btn sm" data-tab="jo">Omple-la</button>` };
  if (unlocked('aposta') && !me.guess) return { kind: 'nou', priv: true, pose: 'caganer-riu', html: `Va, mulla’t: <b>qui s’amaga darrere ${esc(figl(me.targetFigure))}?</b><br><button class="btn sm" data-tab="investiga">Fes l'aposta</button>` };
  if (playing() && !S.questions.length) return { pose: 'caganer', html: `Pessebre muntat. <b>Ull viu:</b> en qualsevol moment llanço la primera pregunta, i qui respongui primer seu al meu tron.` };
  return { pose: 'caganer', html: `De moment ja està. Repassa les <b>pistes de la teva figura</b> i no perdis de vista el que passa aquí sota.` };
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
  const only = S.me.throne?.only;
  if (only && putKind !== only) putKind = only;
  if (!putKind) return `<b>Collons, has guanyat el tron!</b> Va, fot-li una putada a algú:<div class="puts">${PUTADES.filter(p => p.id !== 'robar' || stealOpen()).map(p => `<button class="put" data-act="put" data-k="${p.id}"><span>${p.e}</span><b>${esc(p.title)}</b><small>${esc(p.text)}</small></button>`).join('')}</div>`;
  const p = PUTADES.find(x => x.id === putKind);
  return `${only ? '<b>🏆 Has guanyat el concurs i seus al tron!</b> Però aquest tron només serveix per robar. ' : ''}<b>${p.e} ${esc(p.title)}</b>: a qui li fotem?${only ? ` <span class="small">${esc(p.text)}</span>` : ''}${putKind === 'rumor' ? '<input id="rumor" maxlength="140" placeholder="Diuen que…" style="margin:8px 0">' : ''}
    <div class="minigrid">${S.figures.filter(f => !f.mine).map(f => `<button class="mini-f" data-act="victim" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}</span></button>`).join('')}</div>
    ${only ? '' : '<button class="btn sm ghost" data-act="put" data-k="">Enrere</button>'}`;
}
// «queden 5 h» fins a l'hora límit de la votació (24 h des de la foto)
const voteLeft = v => { if (!v.deadline) return ''; const m = Math.max(0, Math.round((new Date(v.deadline) - Date.now()) / 6e4)); return m >= 60 ? `queden ${Math.round(m / 60)} h` : `queden ${m} min`; };
const votesNeeded = () => Math.floor((S.game.players - 1) / 2) + 1;
function voteUI(v) {
  return `<b>🗳️ A votar!</b> ${esc(fig(v.figure).name)} ha fet el repte per sortir de la garjola:<p class="order">${esc(v.rescat)}</p>
    <img class="vphoto" src="${esc(v.photo)}" alt="Foto del repte">
    <span class="small">La deixem anar? Calen ${votesNeeded()} vots a favor. Ara: ${v.yes} sí · ${v.no} no. Per votar, ${voteLeft(v)}: si no vota tothom, guanya el que tingui més vots (i si hi ha empat, queda lliure).</span>
    <div class="chips"><button class="chip" data-act="vote" data-id="${v.attack}" data-y="1">👍 Sí, lliure</button><button class="chip" data-act="vote" data-id="${v.attack}" data-y="0">👎 Que ho repeteixi</button></div>`;
}
function rescueUI() {
  const b = S.me.block, mine = S.feed.find(f => f.vote?.isMe)?.vote;
  return `<b>🔒 Uix, t’han enxampat!</b> Quiet aquí fins que facis el repte i el grup et deixi anar:<p class="order">${esc(b?.rescat)}</p><p class="hint">⚠️ Que no se’t vegi la cara ni res que et delati (mans, roba, casa…). Si et reconeixen, tothom sabrà quina figura ets!</p>
    ${b?.photo ? `<span class="small">Foto enviada! El grup està votant: ${mine ? `${mine.yes} sí · ${mine.no} no (calen ${votesNeeded()} sí, ${voteLeft(mine)})` : 'esperant vots…'}</span>`
      : `<div class="row"><label class="btn sm">📷 Fes la foto<input type="file" accept="image/*" capture="environment" data-act="rescue" hidden></label>${SIM ? '<button class="btn sm ghost" data-act="demo-photo">Usa una foto de prova</button>' : ''}</div>`}`;
}

// ---------- Concurs del tron: foto per a un repte, es vota sense saber de qui és, i qui guanya pot robar una pregunta ----------
let thawPhotos = { key: '', list: [] };
async function loadThawPhotos() {
  const n = neu(), key = n ? `${n.id}:${n.photos}` : '';
  if (key === thawPhotos.key) return;
  thawPhotos = { key, list: key && n.photos ? await api('pes_thaw_photos', { p_token: token }).catch(() => []) : [] };
}
function nevadaCard() {
  const n = neu(); if (!n) return '';
  const h = Math.max(0, Math.ceil((new Date(n.until) - Date.now()) / 36e5)), left = Math.max(0, n.need - n.photos);
  const ball = n.myBall ? `<p class="small">⛄ Ja has llançat la teva bola de neu a <b>${esc(figl(n.myBall))}</b>. Ningú no sabrà que has estat tu.</p>`
    : `<p class="small"><b>Llança una bola de neu</b> a qui vulguis (només una, i ningú no sabrà que has estat tu):</p><div class="minigrid">${S.figures.filter(f => !f.mine).map(f => `<button class="mini-f" data-act="bola" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${armed === 'bola' + f.figure ? 'Toca de nou' : esc(fig(f.figure).name)}</span></button>`).join('')}</div>`;
  return `<div class="card k nevada" style="--k:#7cc6ff">${kindTag('nevada', 'per a tothom')}<h3>❄️ El pessebre està glaçat</h3>
    <p class="small">La neu tapa les pistes, el tron està glaçat${S.me.throne && !S.me.throne.used ? ' (la teva putada t’espera fins que es desglaci)' : ''} i els aliats no es poden escriure. Es fon sol d’aquí ${h <= 1 ? 'menys d’una hora' : `${h} hores`}… o abans, si arriben prou fotos calentes.</p>
    <p><b>🔥 ${n.photos} de ${n.need}</b> fotos calentes${left ? ` · en falten ${left}` : ''}</p>
    <div class="row"><label class="btn sm">📷 ${n.sent ? 'Canvia la teva foto' : 'Envia una foto calenta'}<input type="file" accept="image/*" capture="environment" data-act="tphoto" hidden></label>${SIM ? '<button class="btn sm ghost" data-act="demo-tphoto">Usa una foto de prova</button>' : ''}</div>
    <p class="small muted">Un cafè, una manta, l’estufa, una sopa, la calefacció… Que no se’t vegi la cara.</p>
    ${thawPhotos.list.length ? `<div class="cgrid">${thawPhotos.list.map(p => `<div class="cph"><img src="${esc(p.photo)}" alt="Foto calenta"><span>${p.mine ? 'La teva' : '🔥'}</span></div>`).join('')}</div>` : ''}
    ${ball}</div>`;
}
let contestPhotos = { key: '', list: [] };
async function loadContestPhotos() {
  const c = S?.contest, key = c && ['vota', 'fet'].includes(c.status) ? `${c.id}:${c.status}` : '';
  if (key === contestPhotos.key) return;
  contestPhotos = { key, list: key ? await api('pes_contest_photos', { p_token: token }).catch(() => []) : [] };
}
const demoPhoto = label => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="400" height="280" fill="#f3efe6"/><circle cx="200" cy="115" r="62" fill="hsl(${Math.random() * 360 | 0},60%,70%)"/><text x="200" y="265" font-size="18" text-anchor="middle" font-family="sans-serif">${label}</text></svg>`)));
const contestPhotoBtn = () => `<div class="row"><label class="btn sm">📷 ${S.contest?.sent ? 'Canvia la foto' : 'Fes la foto'}<input type="file" accept="image/*" capture="environment" data-act="cphoto" hidden></label>${SIM ? '<button class="btn sm ghost" data-act="demo-cphoto">Usa una foto de prova</button>' : ''}</div>`;
function contestGrid() {
  const c = S.contest, done = c.status === 'fet', list = done ? [...contestPhotos.list].sort((a, b) => b.votes - a.votes) : contestPhotos.list;
  return `<div class="cgrid">${list.map(p => `<button class="cph ${c.myVote === p.id ? 'on' : ''} ${p.figure ? 'win' : ''}" ${done || p.mine ? 'disabled' : `data-act="cvote" data-id="${p.id}"`}>
    <img src="${esc(p.photo)}" alt="Foto del concurs"><span>${done ? `${p.figure ? `🏆 ${esc(fig(p.figure).name)} · ` : ''}${p.votes} ${p.votes === 1 ? 'vot' : 'vots'}` : p.mine ? 'La teva' : c.myVote === p.id ? '✓ El teu vot' : 'Vota-la'}</span></button>`).join('')}</div>`;
}
function contestCard(inBubble) {
  const c = S.contest; if (!c) return '';
  const head = `<div class="card k" style="--k:${KIND.concurs.c}">${kindTag('concurs')}<h3>🏆 Concurs del tron</h3><p class="order">${esc(c.text)}</p>`;
  if (c.status === 'fotos') return inBubble ? '' : `${head}<p class="small">${c.sent ? '✓ La teva foto ja hi és.' : 'Encara no has enviat la teva foto.'} De moment n’hi ha ${c.photos}. Quan l’organitzador ho digui, es vota.</p>${playing() ? contestPhotoBtn() : ''}</div>`;
  if (c.status === 'vota') return inBubble ? '' : `${head}<p class="small">${c.myVote != null ? 'Ja has votat. Pots canviar el vot fins que es tanqui.' : 'Tria la millor foto. La teva no la pots votar.'}</p>${contestGrid()}</div>`;
  // acabat: plegat a sota de les notícies (abans es quedava a dalt de tot dos dies)
  return `<details class="card k" style="--k:${KIND.concurs.c}"><summary>🏆 Resultats del concurs${c.won ? ' · <b>has guanyat!</b>' : ''}</summary><p class="order">${esc(c.text)}</p><p class="small">${c.won ? 'Seus al tron i pots robar una pregunta.' : 'Així han quedat les fotos:'}</p>${contestGrid()}</details>`;
}
function contestAdminCard() {
  if (!playing()) return '';
  const c = A.contest, live = c && ['fotos', 'vota'].includes(c.status), n = A.players.filter(p => p.figure).length;
  if (!live && !stealOpen()) return `<div class="card k locked" style="--k:${KIND.concurs.c}"><h3>🏆 Concurs del tron</h3><p class="small muted" style="margin:0">Qui guanya només pot robar una pregunta de sí o no, així que el podràs llançar quan hi hagi preguntes per robar: quan obris la finestreta o regalis una pregunta a tothom.</p></div>`;
  return `<div class="card k" style="--k:${KIND.concurs.c}"><h3>🏆 Concurs del tron</h3>
    <p class="small muted">Tothom fa una foto per a un repte i després voten la millor, sense saber de qui és (la pròpia no es pot votar). Qui guanya seu al tron, però només pot <b>robar una pregunta</b>. Si hi ha empat, hi seuen tots els empatats.</p>
    ${live ? `<p class="order">${esc(c.text)}</p>
      <p class="credits">${c.status === 'fotos' ? `📷 ${c.photos} de ${n} fotos enviades` : `🗳️ ${c.votes} de ${n} vots`}</p>
      <div class="row"><button class="btn sm" data-act="contest-next">${armed === 'contest-next' ? 'Segur? Toca de nou' : c.status === 'fotos' ? 'Tanca les fotos i a votar' : 'Tanca la votació i dona el tron'}</button>
      <button class="btn sm ghost" data-act="contest-cancel">${armed === 'contest-cancel' ? 'Segur?' : 'Anul·la’l'}</button></div>`
    : `${c?.status === 'fet' ? `<p class="small">Últim concurs: ${c.winners.length ? `ha guanyat ${c.winners.map(f => esc(fig(f).name)).join(' i ')}` : 'ningú no va votar'}.</p>` : ''}
      <form data-form="contest"><label class="small">Tria un repte:</label>
        <select name="pick" aria-label="Repte">${[...CONCURSOS, ...RESCATS].map(t => `<option>${esc(t)}</option>`).join('')}</select>
        <input name="own" maxlength="300" placeholder="…o escriu-ne un de teu" aria-label="Repte propi" style="margin-top:6px">
        <button class="btn sm" style="margin-top:8px">Llança el concurs</button></form>`}</div>`;
}

function feedHTML(shown) {
  // cada votació surt un sol cop: a la bombolla del Caganer o, si no, a la notícia més recent
  // (l'atac i la foto són dues notícies que apunten a la mateixa votació)
  const done = new Set([shown]);
  return S.feed.length ? `<div class="card"><h3>El Caganer informa</h3>${S.feed.slice(0, 20).map(f => { const k = feedKind(f); return `<div class="post k" style="--k:${KIND[k].c}">${kindTag(k)}${esc(f.text)}${f.vote && !done.has(f.vote.attack) && done.add(f.vote.attack) ? `<div class="vote"><img src="${esc(f.vote.photo)}" alt="Foto del repte"><span class="small">${esc(f.vote.rescat)} · ${voteLeft(f.vote)}</span>
      ${f.vote.isMe ? `<span class="small">Vots: ${f.vote.yes} sí · ${f.vote.no} no</span>` : `<div class="chips"><button class="chip ${f.vote.mine === true ? 'on' : ''}" data-act="vote" data-id="${f.vote.attack}" data-y="1">👍 Lliure (${f.vote.yes})</button><button class="chip ${f.vote.mine === false ? 'on' : ''}" data-act="vote" data-id="${f.vote.attack}" data-y="0">👎 Que repeteixi (${f.vote.no})</button></div>`}</div>` : ''}</div>`; }).join('')}</div>` : '';
}

function pessebre() {
  const g = S.game;
  if (g.status === 'revealed') return revealHTML();
  const a = action(), d = daysLeft();
  return `<div class="top"><span>${g.status === 'playing' ? 'El pessebre està en marxa' : 'Setmana de comprar regals'}</span><span class="row" style="gap:10px">${d != null && d >= 0 ? `<span>Sopar: ${d === 0 ? 'avui!' : `${d} dies`}</span>` : ''}<button class="bell" data-act="avisos-open" aria-label="Avisos">🔔</button></span></div>
  ${a ? caganer(a.pose, a.html, a.kind, a.priv) : ''}
  <div class="duo">
    <button class="duo-f" data-tab="investiga">${img(S.me.targetFigure)}<span><small>Fas el regal a</small><b>${esc(fig(S.me.targetFigure).name)}</b><small>${S.me.askCredits && playing() ? `❓ ${saved(S.me.askCredits)}` : "Mira'n les pistes →"}</small></span></button>
    <button class="duo-f" data-tab="jo">${img(S.me.figure)}<span><small>Tu ets</small><b>${esc(fig(S.me.figure).name)}</b><small>Com et veuen →</small></span></button>
  </div>
  ${nevadaCard()}
  ${S.contest?.status === 'fet' ? '' : contestCard(a?.kind === 'concurs')}
  ${feedHTML(a?.vote) || '<div class="card"><h3>El Caganer informa</h3><p class="small muted" style="margin:0">Encara no ha passat res. De moment…</p></div>'}
  ${S.contest?.status === 'fet' ? contestCard() : ''}
  <details class="card"><summary>Què hi ha obert ara</summary><ul class="unlocks"><li class="on"><span class="rn">👑</span><div><b>El Tron del Caganer</b><br><span class="small muted">Qui respon primer una pregunta pot fer una putada.</span></div></li>${Object.entries(FEATURES).map(([k, u]) => `<li class="${unlocked(k) ? 'on' : ''}"><span class="rn">${u.e}</span><div><b>${esc(u.title)}</b>${unlocked(k) ? '' : ' <span class="small muted">· encara no</span>'}<br><span class="small muted">${esc(u.text)}</span></div></li>`).join('')}</ul></details>
  <button class="btn ghost wide" data-act="tut-open">Com es juga?</button>
  ${setupCard()}`;
}

function clueList(f) {
  if (neu()) return `<p class="hint">❄️ La neu tapa les pistes. Quan es desglaci el pessebre es tornaran a veure.</p>`;
  if (!f.visible && !f.mine && !f.allyTarget) return `<p class="hint">Les pistes d'aquesta figura només les veu qui l'ha triada. Però la caca, els rumors i els bloquejos sí que es veuen.</p>`;
  const rows = S.questions.map(Q => {
    const a = f.answers.find(x => x.qdef === Q.id), o = a && Q.kind === 'opcions' && Q.opts.find(o => o.t === a.answer);
    const val = !a ? '<span class="a wait">encara no</span>' : Q.kind === 'veu' ? `<span class="a"><button class="btn sm ghost" data-act="listen" data-fig="${esc(f.figure)}" data-q="${Q.id}" data-sq="${f.squirrel ? 1 : ''}">▶ Escolta</button></span>` : `<span class="a">${o?.e || ''} ${esc(a.answer)}</span>`;
    return `<li><span class="q">${esc(Q.q)}</span>${val}</li>`;
  });
  return rows.length ? `<div class="notebook"><ul>${rows.join('')}</ul></div>` : '<p class="hint">Encara no hi ha pistes: el Caganer encara no ha fet cap pregunta.</p>';
}

function investiga() {
  const f = S.figures.find(x => x.figure === S.me.targetFigure), inv = S.investiga || {};
  if (!f) return '';
  if (S.me.blocked) return caganer('caganer-tron', rescueUI());
  return `<h2>Investiga</h2><p class="muted">Has triat aquesta figura. Qui s'hi amaga és a qui faràs el regal.</p>
  <div class="solo">${figCard(f, { tag: 'La teva' })}</div>
  ${S.confirm ? `<div class="who"><span class="muted">S'hi amaga</span><div class="name">${esc(S.confirm.name)}</div><div class="wishcard">${wishView(parseWish(S.confirm.wish))}</div></div>` : ''}
  ${clueList(f)}
  ${inv.order ? `<div class="card spy"><h3>🕵️ Vigila a la quedada</h3><p>Aquesta figura ha de fer: <b>${esc(inv.order.text)}</b></p><p class="small muted">Qui ho fa, és ella.${inv.order.done === true ? ' Diu que l’ha complerta.' : inv.order.done === false ? ' No l’ha complerta!' : ''}</p></div>` : ''}
  ${askCard(inv)}
  ${unlocked('aposta') ? `<div class="card"><h3>La teva aposta</h3><p class="small muted">Qui s'amaga darrere ${esc(figl(f.figure))}?</p>
    <select data-act="guess" aria-label="Aposta"><option value="">Encara no ho sé</option>${S.roster.map(p => `<option value="${esc(p.id)}" ${S.me.guess === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>` : ''}`;
}

// Pregunta personal de sí o no: l'organitzador l'obre per a tothom o accepta qui la demana
function askCard(inv) {
  const me = S.me, req = me.askReq, list = inv.questions || [];
  if (!me.askCredits && !unlocked('pregunta') && !list.length) return '';
  const have = `<p class="credits ${me.askCredits ? 'on' : ''}">❓ ${me.askCredits ? `Tens <b>${saved(me.askCredits)}</b>` : 'No tens cap pregunta guardada'}</p>`;
  const body = have + (me.askCredits > 0 ? `<p class="small muted">Fes-la ara o guarda-la per quan vulguis: no caduca.</p><form data-form="ask" class="row"><input name="q" maxlength="200" required placeholder="Ex.: Portes ulleres?" style="flex:1" aria-label="Pregunta"><button class="btn sm">Pregunta</button></form>`
    : req?.status === 'pending' ? '<p class="small muted">Has demanat fer una pregunta. El Caganer s’ho està pensant…</p>'
    : unlocked('pregunta') ? `${req?.status === 'denied' ? `<p class="small">L’últim cop el Caganer et va dir: «${esc(req.reply)}»</p>` : ''}<button class="btn sm" data-act="ask-req">Demana fer una pregunta</button>` : '');
  return `<div class="card k" style="--k:${KIND.personal.c}">${kindTag('personal')}<h3>Pregunta-li</h3>${body}${list.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : 'esperant…'}</b></div>`).join('')}</div>`;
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
  return `<h2>La meva figura</h2><p class="muted">Així et veu qui t'ha triat: la figura, totes les pistes que has donat i el que t'ha preguntat.</p>
  <div class="solo">${figCard(f, { tag: 'Tu' })}</div>
  ${clueList(f)}
  ${me.order ? `<div class="card spy"><h3>🕵️ La teva ordre secreta</h3><p>Has de fer: <b>${esc(me.order.text)}</b></p><p class="small muted">${me.order.done == null ? 'Qui t’ha triat també la sap: et vigilarà a la propera quedada. Fes-la sense que es noti massa!' : me.order.done ? 'Complerta!' : 'No complerta: caca al cap!'}</p></div>` : ''}
  ${S.toReply.length ? `<div class="card"><h3>Preguntes que t'han fet</h3>${S.toReply.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : '…'}</b></div>`).join('')}</div>` : ''}
  ${S.game.status === 'revealed' ? (me.wish ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}</div>` : '') : unlocked('carta') || S.confirm ? (me.wish && !wishEdit ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}<button class="btn sm ghost" data-act="wish-edit">Canvia-la</button></div>` : wishForm(w)) : `<div class="card locked"><h3>💌 Carta de desitjos</h3><p class="small muted" style="margin:0">El Caganer l'obrirà més endavant.</p></div>`}
  ${setupCard()}`;
}
// Aliats: cadascú tria amb quines figures fa equip (màxim 2). No sabeu qui sou, però parleu lliurement
// i veus les pistes de la figura que investiga el teu aliat. Si és la teva… ja saps qui et fa el regal.
const MAX_ALLIES = 2;
function aliats() {
  const live = playing(), acc = S.alliances.filter(a => a.status === 'accepted'), inc = S.alliances.filter(a => a.status === 'pending' && !a.mine), out = S.alliances.filter(a => a.status === 'pending' && a.mine);
  const taken = new Set(S.alliances.map(a => a.other)), full = acc.length + out.length >= MAX_ALLIES;
  const theirs = a => a.targetFigure && S.figures.find(f => f.figure === a.targetFigure);
  return `<h2>Aliats</h2>
  ${caganer('caganer-riu', `Fes equip amb ${MAX_ALLIES === 2 ? 'una o dues figures' : 'altres figures'}. No sabeu qui sou… però <b>veuràs les pistes de la figura que investiga el teu aliat</b>, i ell les de la teva. Tria bé: si encertes qui et fa el regal, hi veuràs la teva pròpia cara. 👀`, 'aliats', true)}
  ${inc.map(a => `<div class="card"><p><b>${esc(fig(a.other).name)}</b> vol ser el teu aliat.</p><div class="row"><button class="btn sm" data-act="ally-yes" data-id="${a.id}">Accepta</button><button class="btn sm ghost" data-act="ally-no" data-id="${a.id}">No</button></div></div>`).join('')}
  ${acc.map(a => { const f = theirs(a), mine = f && f.figure === S.me.figure;
    return `<div class="card"><h3>${img(a.other, 'av')} ${esc(fig(a.other).name)}</h3><div class="chat">${a.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.body)}</div>`).join('') || '<p class="small muted">Encara no us heu dit res.</p>'}</div>
    ${live && neu() ? '<p class="small muted">❄️ Els missatges s’han glaçat pel camí. Quan es desglaci el pessebre us podreu tornar a escriure.</p>' : live ? `<form class="row" data-form="say" data-id="${a.id}"><input name="body" maxlength="600" required placeholder="Escriu-li" style="flex:1" aria-label="Missatge"><button class="btn sm">Envia</button></form>` : ''}</div>
    ${f ? `<h3 class="sub">🔍 La figura que investiga ${esc(fig(a.other).name)}</h3>${mine ? caganer('caganer-riu', 'Ep… aquestes pistes et sonen? 😏', null) : ''}<div class="solo">${figCard(f, { tag: mine ? 'Tu!' : 'Del teu aliat' })}</div>${clueList(f)}` : ''}`; }).join('')}
  ${out.length ? `<div class="card"><h3>Esperant resposta</h3>${out.map(a => `<p>${esc(fig(a.other).name)}</p>`).join('')}</div>` : ''}
  ${live && !full ? `<div class="minigrid">${S.figures.filter(f => !f.mine && !taken.has(f.figure)).map(f => `<button class="mini-f" data-act="ally" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}</span></button>`).join('')}</div><p class="small muted">Toca una figura per proposar-li aliança (en pots tenir ${MAX_ALLIES}).</p>` : ''}
  ${live && full ? `<p class="small muted">Ja tens ${MAX_ALLIES} aliats (o propostes enviades). No en pots fer més.</p>` : ''}`;
}
function revealHTML() {
  return `${caganer('caganer-tron', `<b>Es gira el pessebre!</b> Mireu qui collons s’amagava darrere cada figura.<br><br>${esc(FINAL)}`, 'historia')}
  <div class="grid">${S.reveal.map((r, i) => `<div class="fcard flip" style="animation-delay:${0.3 + i * 0.6}s"><div class="fstage">${img(r.figure)}</div><span class="fname">${esc(fig(r.figure).name)}</span><span class="who-is">${esc(r.name)}</span><span class="small muted">regal de ${esc(r.santa || '?')}${r.guessed ? ' · ho va endevinar!' : ''}</span></div>`).join('')}</div>
`;
}

// Qui encara no té l'app amb avisos? (🔔 = té l'app instal·lada i els avisos activats)
function pushNag() {
  const off = A.players.filter(p => !p.push); if (!off.length) return '<p class="small muted" style="margin-top:10px">🔔 Tothom té els avisos activats.</p>';
  const who = S.game.status === 'lobby' ? off.map(p => p.name).join(', ') : '';
  const msg = `💩 Ep${who ? ` ${who}` : ''}! Encara no rebeu els meus avisos, i us perdreu les preguntes, el tron i les putades.

🍏 iPhone: obriu ${location.origin + location.pathname.replace(/index\.html$/, '')}?c=${A.code} amb Safari → Compartir → «Afegeix a la pantalla d'inici». Obriu l'app des de la icona del Caganer i toqueu 🔔 → «Activa els avisos».
🤖 Android: amb Chrome → ⋮ → «Instal·la l'app» → 🔔 → «Activa els avisos».

Después, «Envia'm un avís de prova». Au, espavileu!`;
  return `<p class="small" style="margin-top:10px">🔕 ${off.length === 1 ? '1 persona encara no té' : `${off.length} persones encara no tenen`} l’app amb els avisos activats${who ? `: <b>${esc(who)}</b>` : ''}.</p>
    <a class="btn sm ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">💬 Recorda-li per WhatsApp</a>`;
}
// Avisos de l'organitzador: a una figura, a qui li falta contestar o a tothom. Plantilles amb comodins + les teves
const ntfLib = () => LS.get('ntfLib', []);
let ntf = { to: 'all', t: '', b: '', feed: false, mine: null };
const ntfName = p => p.figure ? fig(p.figure).name : p.name;
const lastQ = () => A.qdefs.filter(q => q.launched).at(-1);
const ntfPend = p => Math.max(0, (A.launched || 0) - (p.answered || 0));
function ntfTargets() {
  if (ntf.to === 'all') return A.players;
  if (ntf.to === 'pending') return A.players.filter(ntfPend);
  return A.players.filter(p => p.id === ntf.to);
}
// omple els comodins; amb diversos destinataris, {nom} es converteix en la llista de figures
function ntfFill(s, list) {
  const q = lastQ(), d = daysLeft(), pend = [...new Set(list.map(ntfPend))];
  const v = { nom: list.length === 1 ? ntfName(list[0]) : list.map(ntfName).join(', '), pendents: pend.length === 1 ? pend[0] : 'unes quantes', pregunta: q?.q ?? '…',
    respostes: q?.answers ?? 0, total: A.players.length, queden: A.players.length - (q?.answers ?? 0), dies: d ?? '?' };
  return String(s || '').replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m);
}
const NTF_TAGS = ['nom', 'pendents', 'pregunta', 'respostes', 'queden', 'total', 'dies'];
// les plantilles de serie només surten quan tenen sentit (p. ex. el recompte, si ja hi ha alguna pregunta llançada)
const ntfFits = a => !(/\{(pregunta|respostes|queden)\}/.test(a.t + a.b) && !lastQ()) && !(/\{pendents\}/.test(a.t + a.b) && !A.launched) && !(/\{dies\}/.test(a.t + a.b) && daysLeft() == null);
function ntfPreview() {
  const list = ntfTargets();
  if (!list.length) return '<p class="small muted">Ningú no compleix aquesta condició ara mateix. 🎉</p>';
  const p = list[0], off = list.filter(x => !x.push);
  const one = `<div class="ntf-prev"><img src="icon-192.png" alt="" width="36" height="36"><div><b>${esc(ntfFill(ntf.t, [p]) || 'El Caganer 💩')}</b><br><span>${esc(ntfFill(ntf.b, [p]) || '…')}</span></div></div>`;
  const wa = ntfFill(`${ntf.t ? ntf.t + '\n' : ''}${ntf.b}`, list);
  return `<p class="small muted" style="margin:10px 0 4px">Així li arribarà${list.length > 1 ? ` a ${esc(ntfName(p))} (i a ${list.length - 1} més, amb el seu nom)` : ''}:</p>${one}
    ${off.length ? `<p class="small" style="margin-top:8px">🔕 ${off.length === list.length && list.length === 1 ? 'No té' : `${off.map(x => esc(ntfName(x))).join(', ')} no ${off.length === 1 ? 'té' : 'tenen'}`} els avisos activats: no ${off.length === 1 ? 'li' : 'els'} arribarà.</p>
      ${ntf.b.trim() ? `<a class="btn sm ghost" href="https://wa.me/?text=${encodeURIComponent(wa)}" target="_blank" rel="noopener">💬 Envia-ho per WhatsApp</a>` : ''}` : ''}`;
}
function notifyCard() {
  if (!admin || !A || S.game.status === 'revealed') return '';
  const pend = A.players.filter(ntfPend).length, lib = ntfLib();
  if (ntf.to !== 'all' && ntf.to !== 'pending' && !A.players.some(p => p.id === ntf.to)) ntf.to = 'all';
  const GR = { recorda: '⏰ Per recordar que contestin', recompte: '📊 Recompte', general: '🎄 Per a tothom' };
  const chips = Object.entries(GR).map(([g, l]) => { const xs = AVISOS.map((a, i) => [a, i]).filter(([a]) => a.g === g && ntfFits(a)); return xs.length ? `<p class="small muted" style="margin:8px 0 0">${l}</p><div class="chips">${xs.map(([a, i]) => `<button class="chip" data-act="ntf-tpl" data-i="${i}">${esc(a.t.replace(/\{\w+\}/g, '…'))}</button>`).join('')}</div>` : ''; }).join('');
  const mine = lib.length ? `<p class="small muted" style="margin:8px 0 0">⭐ Les teves</p><div class="chips">${lib.map((a, i) => `<button class="chip ${ntf.mine === i ? 'on' : ''}" data-act="ntf-mine" data-i="${i}">${esc((a.t || a.b).slice(0, 40))}</button>`).join('')}</div>` : '';
  const n = ntfTargets().length;
  return `<div class="card k" id="ntf" style="--k:${KIND.pregunta.c}"><span class="kt">📣 Avisos del Caganer</span><h3>Envia un avís</h3>
    <p class="small muted">A una figura sola, a qui li falta contestar o a tothom. Tria una idea i canvia-la tant com vulguis, o escriu-ne una de nova.</p>
    <label for="ntf-to">A qui?</label><select id="ntf-to" data-ntf="to">
      <option value="all" ${ntf.to === 'all' ? 'selected' : ''}>👥 Tothom (${A.players.length})</option>
      ${A.launched ? `<option value="pending" ${ntf.to === 'pending' ? 'selected' : ''}>⏰ Qui té preguntes per contestar (${pend})</option>` : ''}
      ${A.players.map(p => `<option value="${esc(p.id)}" ${ntf.to === p.id ? 'selected' : ''}>${p.push ? '🔔' : '🔕'} ${esc(ntfName(p))}${A.launched ? ` · ${p.answered} de ${A.launched}` : ''}</option>`).join('')}</select>
    ${chips}${mine}
    <label for="ntf-t" style="margin-top:10px">Títol</label><input id="ntf-t" data-ntf="t" maxlength="80" value="${esc(ntf.t)}" placeholder="El Caganer 💩">
    <label for="ntf-b">Missatge</label><textarea id="ntf-b" data-ntf="b" rows="3" maxlength="400" placeholder="Ex.: {nom}, que et quedes sense torrons si no contestes!">${esc(ntf.b)}</textarea>
    <p class="small muted" style="margin:6px 0 0">Comodins (toca’n un per posar-lo al missatge):</p>
    <div class="chips">${NTF_TAGS.map(k => `<button class="chip" data-act="ntf-tag" data-k="${k}" style="min-height:34px;padding:4px 10px;font-size:13px">{${k}}</button>`).join('')}</div>
    <div id="ntf-prev">${ntfPreview()}</div>
    ${ntf.to === 'all' ? `<label class="small row" style="gap:8px;margin-top:8px"><input type="checkbox" data-ntf="feed" ${ntf.feed ? 'checked' : ''} style="width:auto"> Publica-ho també a les notícies del Caganer (ho veu tothom, també qui no té avisos)</label>` : ''}
    <div class="row" style="margin-top:10px"><button class="btn" data-act="ntf-send" ${n ? '' : 'disabled'}>${armed === 'ntf-send' ? `Segur? S’envia a ${n}` : `📣 Envia${n > 1 ? ` a ${n}` : ''}`}</button>
      ${ntf.mine != null ? `<button class="btn sm ghost" data-act="ntf-save" data-upd="1">💾 Actualitza la plantilla</button><button class="btn sm ghost" data-act="ntf-del">${armed === 'ntf-del' ? 'Segur?' : 'Esborra-la'}</button>` : ''}
      <button class="btn sm ghost" data-act="ntf-save">⭐ Desa com a plantilla nova</button></div></div>`;
}
function adminCard() {
  if (!admin || !A) return '';
  const g = S.game; let act = '', help = '';
  const all = A.players.length;
  if (g.status === 'lobby') { const n = A.players.filter(p => p.hasFigure).length; act = `<button class="btn red" data-act="adm-picking" ${n < all || all < 3 ? 'disabled' : ''}>${armed === 'adm-picking' ? 'Segur? Ja no podrà entrar ningú' : 'Comença: tothom tria a cegues'}</button>`; help = `${n} de ${all} ja tenen figura.`; }
  else if (g.status === 'picking') { const n = A.players.filter(p => p.picked).length; act = `<button class="btn" data-act="adm-next" ${n < all - 1 ? 'disabled' : ''}>Comença el joc</button>`; help = `${n} de ${all} ja han triat a cegues.${n === all - 1 ? ' Si comences ara, al que falta li tocarà la figura que queda.' : ''}`; }
  else if (g.status === 'playing') { act = `<button class="btn red" data-act="adm-confirm">${armed === 'adm-confirm' ? 'Segur? Ja no es podrà jugar més' : 'Digues a cadascú a qui regala'}</button>`; help = 'Tu manes: llança preguntes i engega coses quan vulguis. Quan faltin uns dies per al sopar, digues a cadascú a qui regala.'; }
  else if (g.status === 'confirmed') { act = `<button class="btn red" data-act="adm-reveal">${armed === 'adm-reveal' ? 'Segur? Es veurà tot' : 'Gira el pessebre!'}</button>`; help = 'El dia del sopar, tots junts.'; }
  return `<div class="card admin"><h3>Organitzador</h3><p class="small muted">Codi: <b>${esc(A.code)}</b> · ${g.status === 'lobby' ? 'Tu tampoc no sabràs qui és qui.' : 'Ara només veus figures: tu tampoc no saps qui és qui.'}</p>
    <ul class="tasks">${A.players.map(p => `<li>${p.figure ? `${img(p.figure, 'av')}<span>${esc(fig(p.figure).name)}</span>` : `<span>${esc(p.name)}</span>`}<span class="small muted" style="margin-left:auto">${p.push ? '🔔' : '<span title="Sense avisos">🔕</span>'} ${g.status === 'lobby' ? (p.hasFigure ? 'figura ✓' : 'sense figura') : g.status === 'picking' ? (p.picked ? 'ha triat ✓' : 'triant…') : g.status === 'playing' ? `${A.launched ? `${p.answered} de ${A.launched} resp.` : ''}${p.credits ? ` · ❓${p.credits}` : ''}` : ''}</span><button class="btn sm ghost" data-act="ntf-to" data-id="${esc(p.id)}" aria-label="Envia-li un avís" style="padding:4px 8px;min-height:0">📣</button></li>`).join('')}</ul>
    ${pushNag()}<p class="small muted" style="margin-top:10px">${help}</p><div class="row">${act}${g.status === 'lobby' ? '<button class="btn sm ghost" data-act="copycode">Copia la invitació</button>' : ''}</div>
    <form class="row" data-form="date" style="margin-top:12px"><label for="adate" class="small" style="margin:0">Dia del sopar</label><input id="adate" name="d" type="date" value="${esc(g.date || '')}" style="flex:1"><button class="btn sm ghost">Desa</button></form>
    ${['lobby', 'picking'].includes(g.status) ? '<button class="btn sm ghost wide" data-act="qedit-open" style="margin-top:10px">Prepara les preguntes</button>' : ''}</div>`;
}

// Pestanya d'organitzador: preguntes, què hi ha obert, preguntes personals i ordres secretes
function adminTab() {
  if (S.game.status === 'revealed') return `<h2>Organitza</h2>${caganer('caganer-riu', '<b>Pessebre girat!</b> S’ha acabat el joc. Gràcies per fer de mestre de cerimònies, crack. Bon profit!')}`;
  const conf = S.game.status === 'confirmed', reqs = A.askReqs?.length || 0;
  const SECS = [['resum', '🏠', 'Avui'], ...(conf ? [] : [['preguntes', '❓', 'Preguntes'], ['historia', '📜', 'Història']]), ['avisos', '📣', 'Avisos'], ...(playing() ? [['mes', '🎛️', 'Més']] : []), ...(SUPER.includes(A.code) ? [['totes', '🌍', 'Totes']] : [])];
  if (!SECS.some(([k]) => k === asec)) asec = 'resum';
  const nav = `<nav class="asec">${SECS.map(([k, e, l]) => `<button data-act="asec" data-k="${k}" ${asec === k ? 'aria-current="page"' : ''}><span aria-hidden="true">${e}</span>${l}${k === 'preguntes' && reqs ? `<i class="badge">${reqs}</i>` : ''}</button>`).join('')}</nav>`;
  const body = { resum: () => todayCard() + adminCard(), preguntes: () => (playing() ? askAdminCard() : '') + qEditor(), historia: storyCard, avisos: notifyCard, mes: () => contestAdminCard() + featuresCard() + ordersCard() + (PEEK[A.code] ? superCard(true) : ''), totes: superCard }[asec]();
  return `<h2>Organitza</h2>${nav}${body}`;
}
// «Totes»: totes les partides creades (només per a l'organitzador de les partides de SUPER; el servidor també ho comprova).
// Mai lliga persona amb figura ni diu qui regala a qui.
const SUPER = ['VNNBH'];
// Organitzadors d'altres partides que poden fer una ullada a una partida concreta, a sota de tot de «Més» (el servidor també ho comprova)
const PEEK = { UEJM5: 'VNNBH' };
let SUP = null, supBusy = false, supOpen = null;
async function loadSuper() {
  if (supBusy) return; supBusy = true;
  try { SUP = await api('pes_super_state', { p_admin: admin }); } catch (e) { SUP = { err: e.message }; }
  supBusy = false; if (tab === 'admin' && (asec === 'totes' || asec === 'mes')) render();
}
const ST = { lobby: ['🚪', 'Sala d’espera'], picking: ['🎲', 'Triant figures'], playing: ['🎮', 'En joc'], confirmed: ['🎁', 'Ja saben a qui regalen'], revealed: ['🎉', 'Pessebre girat'] };
function ago(t) {
  if (!t) return '—'; const m = Math.round((Date.now() - new Date(t)) / 6e4);
  return m < 1 ? 'ara mateix' : m < 60 ? `fa ${m} min` : m < 1440 ? `fa ${Math.round(m / 60)} h` : `fa ${Math.round(m / 1440)} dies`;
}
function superCard(peek = false) {
  if (!SUP) { loadSuper(); return `<p class="loading">Carregant ${peek ? 'la partida ' + esc(PEEK[A.code]) : 'totes les partides'}…</p>`; }
  if (SUP.err) return `<div class="card"><p>${esc(SUP.err)}</p><button class="btn sm" data-act="sup-reload">Torna-ho a provar</button></div>`;
  const G = SUP, n = s => G.filter(g => g.status === s).length, people = G.reduce((a, g) => a + g.players.length, 0);
  const sum = `<div class="card admin"><h3>Totes les partides</h3>
    <p><b>${G.length}</b> partides · <b>${people}</b> persones apuntades</p>
    <p class="small muted">${Object.entries(ST).map(([k, [e, l]]) => n(k) ? `${e} ${l}: <b>${n(k)}</b>` : '').filter(Boolean).join(' · ')}</p>
    <button class="btn sm ghost" data-act="sup-reload">${supBusy ? 'Actualitzant…' : '↻ Actualitza'}</button></div>`;
  const kv = (l, v) => `<li><span>${l}</span><span style="margin-left:auto"><b>${v}</b></span></li>`;
  const card = g => {
    const [e, l] = ST[g.status] || ['❔', g.status], open = supOpen === g.code, np = g.players.length;
    const feats = Object.entries(g.features || {}).filter(([, v]) => v).map(([k]) => ({ pregunta: '❓ Finestreta', carta: '💌 Carta de desitjos', aliats: '🤝 Aliats', aposta: '🎯 Apostes', ask: '🎁 Pregunta regalada a tothom', camell: '🐪 El camell ha tornat', dempeus: '🧍 Tothom dempeus', gall: '🐓 Gall Cantaire', tio: '🪵 Tió Desembussat', peix: '🐟 Pescador Sincer', nevada: '❄️ Nevant' })[k] || esc(k));
    const att = g.attacks || {}, natt = Object.values(att).reduce((a, b) => a + b, 0), pa = g.personal.filter(q => q.a != null).length;
    const detail = !open ? '' : `
      <ul class="tasks" style="margin-top:10px">
        ${kv('👥 Amb figura', `${g.figs} de ${np}`)}${['lobby'].includes(g.status) ? '' : kv('🎲 Han triat a cegues', `${g.picked} de ${np}`)}
        ${kv('🔔 Amb avisos activats', `${g.push} de ${np}`)}
        ${kv('📜 Història explicada', `${g.story_told} de ${g.story_total}`)}
        ${kv('❓ Preguntes llançades', `${g.launched.length} (${g.qpending} per llançar)`)}
        ${kv('✍️ Respostes', g.answers)}
        ${kv('🙋 Preguntes personals', `${g.personal.length} (${pa} contestades${g.askreqs ? ` · ${g.askreqs} esperant` : ''})`)}
        ${kv('💌 Cartes de desitjos', `${g.wishes} de ${np}`)}${kv('🎯 Apostes fetes', `${g.guesses} de ${np}`)}
        ${kv('🤝 Aliats', `${g.allied || g.alliances} · ${g.allymsgs} missatges`)}
        ${kv('👑 Putades', natt ? Object.entries(att).map(([k, v]) => `${esc(k)} ${v}`).join(', ') : 0)}
        ${kv('🏆 Concursos', `${g.contests} (${g.photos} fotos)`)}
        ${g.orders?.total ? kv('🕵️ Ordres secretes', `${g.orders.done} de ${g.orders.total} fetes`) : ''}
        ${kv('📣 Avisos enviats', g.notifs)}
      </ul>
      <p class="small" style="margin-top:10px"><b>Desbloquejat:</b> ${feats.length ? feats.join(' · ') : 'res encara'}</p>
      ${g.launched.length ? `<details><summary>Preguntes llançades (${g.launched.length})</summary><ul class="tasks">${g.launched.map(q => `<li><span class="small">${q.throne ? '👑 ' : ''}${esc(q.q)}</span><span class="small muted" style="margin-left:auto;white-space:nowrap">${q.n} de ${np}</span></li>`).join('')}</ul></details>` : ''}
      ${g.personal.length ? `<details><summary>Preguntes personals (${g.personal.length})</summary><ul class="tasks">${g.personal.map(q => `<li><span class="small">${img(q.fig, 'av')} ${esc(q.q)}</span><span class="small muted" style="margin-left:auto">${q.a == null ? '⏳' : esc(q.a)}</span></li>`).join('')}</ul></details>` : ''}
      ${g.feed.length ? `<details><summary>El que ha passat (últimes ${g.feed.length})</summary><ul class="tasks">${g.feed.map(f => `<li><span class="small">${esc(f.t)}</span><span class="small muted" style="margin-left:auto;white-space:nowrap">${ago(f.at)}</span></li>`).join('')}</ul></details>` : ''}`;
    return `<div class="card ${g.code === A.code ? 'admin' : ''}">
      <h3>${e} ${esc(g.code)}${g.code === A.code ? ' · la teva' : ''}</h3>
      <p class="small muted">${l} · creada ${ago(g.created)} · últim moviment ${ago(g.last)}${g.date ? ` · sopar el ${esc(g.date.split('-').reverse().join('/'))}` : ''}</p>
      <p class="small"><b>${np} ${np === 1 ? 'persona' : 'persones'}:</b> ${g.players.map(esc).join(', ')}</p>
      ${g.status !== 'lobby' && g.status !== 'picking' ? `<p class="small muted">❓ ${g.launched.length} preguntes · ✍️ ${g.answers} respostes · 🙋 ${g.personal.length} personals · 📜 ${g.story_told}/${g.story_total}</p>` : ''}
      <button class="btn sm ghost wide" data-act="sup-open" data-k="${esc(g.code)}">${open ? 'Amaga el detall' : 'Mira-ho tot'}</button>${detail}</div>`;
  };
  if (peek) return `<h3 class="sub">👀 Com va la partida ${esc(PEEK[A.code])}</h3>${G.map(card).join('')}<p class="small muted">Només la mires: no hi surt qui és cada figura ni qui regala a qui. <button class="btn sm ghost" data-act="sup-reload">${supBusy ? 'Actualitzant…' : '↻ Actualitza'}</button></p>`;
  return sum + G.map(card).join('') + '<p class="small muted">No hi surt mai qui és cada figura ni qui regala a qui.</p>';
}
// «Avui»: el que toca fer ara, amb el botó a mà (capítol següent, pregunta següent, peticions, qui no ha contestat)
let asec = LS.get('asec', 'resum');
function todayCard() {
  if (!playing()) return '';
  const nextS = (A.story || []).find(s => !s.told), nextQ = A.qdefs.find(q => !q.launched), lq = lastQ(), reqs = A.askReqs?.length || 0, behind = A.players.filter(ntfPend);
  const told = (A.story || []).filter(s => s.told).length, total = (A.story || []).length;
  const item = (e, html, btn) => `<li><span class="rn">${e}</span><div>${html}${btn ? `<div class="row" style="margin-top:6px">${btn}</div>` : ''}</div></li>`;
  const items = [
    A.nevada ? item('❄️', `<b>El pessebre està glaçat.</b> ${A.nevada.photos} de ${A.nevada.need} fotos calentes. Es fon sol a les ${new Date(A.nevada.until).toLocaleTimeString('ca', { hour: '2-digit', minute: '2-digit' })}.`, `<button class="btn sm ghost" data-act="thaw">${armed === 'thaw' ? 'Segur?' : 'Desglaça’l ara'}</button>`) : '',
    reqs ? item('🙋', `<b>${reqs === 1 ? 'Una figura vol' : `${reqs} figures volen`} fer una pregunta personal.</b>`, '<button class="btn sm" data-act="asec" data-k="preguntes">Mira-ho</button>') : '',
    lq && behind.length ? item('⏰', `<b>${lq.answers} de ${A.players.length}</b> han contestat «${esc(lq.q)}». ${behind.length === 1 ? 'Falta' : 'Falten'}: ${behind.map(p => esc(ntfName(p))).join(', ')}.`, '<button class="btn sm ghost" data-act="ntf-behind">📣 Recorda-ho</button>') : '',
    nextS ? item('📜', `<b>Capítol ${told + 1} de ${total}</b>${nextS.unlock && UNLOCKS[nextS.unlock] ? ` · ${UNLOCKS[nextS.unlock].e} ${esc(UNLOCKS[nextS.unlock].l)}` : ''}<br><span class="small">${esc(nextS.text)}</span>`, `<button class="btn sm" data-act="story-tell" data-id="${nextS.id}">${armed === 'story' + nextS.id ? 'Segur?' : 'Explica’l ara'}</button>`) : item('📜', 'Ja has explicat tota la història.'),
    nextQ ? item('❓', `<b>Següent pregunta:</b> «${esc(nextQ.q)}»<br><span class="small muted">${{ opcions: '🎨 Amb opcions', veu: '🎙️ Àudio', text: '✍️ Escrita' }[nextQ.kind]}${nextQ.throne ? ' · 👑 amb tron' : ''}</span>`, `<button class="btn sm" data-act="qlaunch" data-id="${nextQ.id}">${armed === 'qlaunch' + nextQ.id ? 'Segur?' : 'Llança-la'}</button><button class="btn sm ghost" data-act="asec" data-k="preguntes">Tria’n una altra</button>`) : item('❓', 'No et queden preguntes per llançar.', '<button class="btn sm ghost" data-act="asec" data-k="preguntes">📚 Afegeix-ne del banc</button>'),
  ].join('');
  return `<div class="card today"><h3>Què toca avui</h3><p class="small muted">Un capítol cada dos o tres dies i una pregunta de tant en tant. Les preguntes, millor al vespre, que és quan la gent mira el mòbil.</p><ul class="unlocks">${items}</ul></div>`;
}
const KINDS = { opcions: 'Amb opcions (surt dibuixat a la figura)', veu: 'Àudio amb veu distorsionada', text: 'Resposta escrita' };
// Reptes de rescat (bloqueig): llista editable i, a cada pregunta amb tron, quin toca
// Si l'organitzador ja té la llista desada, hi afegeix els reptes nous de RESCATS (els que ha esborrat no tornen)
const rescatLib = () => {
  const saved = LS.get('rescatLib', null); if (!saved) return [...RESCATS];
  const seen = new Set(LS.get('rescatSeen', null) || RESCATS.slice(0, 16)), extra = RESCATS.filter(t => !seen.has(t) && !saved.includes(t));
  if (extra.length) LS.set('rescatLib', saved.push(...extra) && saved);
  if (seen.size !== RESCATS.length) LS.set('rescatSeen', RESCATS);
  return saved;
};
let rescatEdit = null;
function rescatEditor() {
  const lib = rescatLib();
  const ed = (i, t) => `<form class="row" data-form="rlib" data-i="${i ?? ''}" style="margin:6px 0"><input name="t" maxlength="200" required value="${esc(t || '')}" placeholder="Ex.: Foto fent el pi amb barret de Nadal" style="flex:1" aria-label="Repte"><button class="btn sm">Desa</button><button type="button" class="btn sm ghost" data-act="rlib-cancel">✕</button></form>`;
  return `<details class="qround" ${rescatEdit != null ? 'open' : ''}><summary class="small"><b>🔒 Reptes de bloqueig</b> (${lib.length}) · toca per editar-los</summary>
    <p class="small muted">Si qui guanya el tron fa un bloqueig, la víctima haurà de fer aquest repte i enviar-ne la foto. A cada pregunta amb tron pots triar quin toca, o deixar-ho a l’atzar.</p><p class="hint">⚠️ Que siguin fotos on no surti la persona: tothom veu de quina figura és la foto, i si surt la cara se sabrà qui és.</p>
    <ul class="olib">${lib.map((t, i) => rescatEdit === i ? `<li>${ed(i, t)}</li>` : `<li><span>${esc(t)}</span><span class="qbtns"><button class="btn sm ghost" data-act="rlib-edit" data-i="${i}">Edita</button><button class="btn sm ghost" data-act="rlib-del" data-i="${i}">${armed === 'rdel' + i ? 'Segur?' : 'Esborra'}</button></span></li>`).join('')}</ul>
    ${rescatEdit === 'new' ? ed(null, '') : '<button class="btn sm ghost" data-act="rlib-add">+ Afegeix un repte</button>'}</details>`;
}
function qEditor() {
  const live = playing(), over = ['confirmed', 'revealed'].includes(S.game.status);
  const form = q => `<form class="qform" data-form="qsave" data-id="${q?.id ?? ''}">
      <label>Tipus</label><select name="kind">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}" ${(q?.kind || 'opcions') === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label>Pregunta</label><input name="q" maxlength="200" required value="${esc(q?.q || '')}" placeholder="Ex.: Vi o cervesa?">
      <label>Opcions (una per línia; si vols, comença amb un emoji)</label><textarea name="opts" rows="4" placeholder="🍷 Vi&#10;🍺 Cervesa&#10;🥤 Aigua i prou">${esc((q?.opts || []).map(o => `${o.e ? o.e + ' ' : ''}${o.t}`).join('\n'))}</textarea>
      <span class="small muted">Les opcions només calen si el tipus és «Amb opcions».</span>
      <div class="row" style="margin-top:8px"><button class="btn sm">Desa</button><button type="button" class="btn sm ghost" data-act="qedit-cancel">Cancel·la</button></div></form>`;
  const row = q => qedit?.id === q.id ? form(q) : `<div class="qrow ${q.launched ? 'done' : ''}"><div><b>${esc(q.q)}</b><br><span class="small muted">${q.kind === 'opcions' ? q.opts.map(o => `${o.e || ''} ${esc(o.t)}`).join(' · ') : KINDS[q.kind]}</span>
      <br><span class="small">${q.launched ? `✅ Llançada · ${q.answers} de ${A.players.length} han respost` : '⏳ Encara no llançada'} · ${q.throne ? (q.throneTaken ? '👑 algú ja seu al tron' : '👑 amb tron') : 'sense tron'}</span></div>
    <div class="qbtns">${live && !q.launched ? `<button class="btn sm" data-act="qlaunch" data-id="${q.id}">${armed === 'qlaunch' + q.id ? 'Segur?' : 'Llança-la'}</button>` : ''}
      ${q.throne && !q.throneTaken && !over ? `<label class="small rlabel">🔒 Repte si algú fa un bloqueig<select data-rescat="${q.id}">${[...new Set([...rescatLib(), ...(q.rescat ? [q.rescat] : [])])].reduce((h, t) => h + `<option value="${esc(t)}" ${q.rescat === t ? 'selected' : ''}>${esc(t)}</option>`, `<option value="">🎲 Un repte a l’atzar</option>`)}</select></label>` : ''}
      ${!over && !q.throneTaken ? `<button class="btn sm ghost" data-act="qthrone" data-id="${q.id}" data-on="${q.throne ? '' : '1'}">${q.throne ? 'Treu el tron' : 'Posa-hi tron'}</button>` : ''}
      ${q.answers || over ? '' : `<button class="btn sm ghost" data-act="qedit" data-id="${q.id}">Edita</button><button class="btn sm ghost" data-act="qdel" data-id="${q.id}">${armed === 'qdel' + q.id ? 'Segur?' : 'Esborra'}</button>`}</div></div>`;
  const out = A.qdefs.filter(q => q.launched), next = A.qdefs.filter(q => !q.launched);
  return `<div class="card"><h3>Preguntes del Caganer</h3><p class="small muted">${live ? 'Llança-les quan vulguis, d’una en una. Arriben a tothom amb un avís, i qui respon primer seu al tron (si la pregunta en té).' : 'Prepara-les ara. Quan comenci el joc, les aniràs llançant d’una en una quan vulguis.'}</p>
    ${next.length ? `<div class="qround"><h4>Per llançar</h4>${next.map(row).join('')}</div>` : ''}
    ${over ? '' : `<div class="qround">${qedit && qedit.id == null ? form(qedit.preset || null) : '<button class="btn sm ghost" data-act="qadd">+ Escriu-ne una de nova</button>'}</div>${qBank()}`}
    ${over ? '' : rescatEditor()}
    ${out.length ? `<div class="qround"><h4>Ja llançades</h4>${out.map(row).join('')}</div>` : ''}</div>`;
}
// Banc de preguntes: exemples de cada tipus per afegir amb un toc (o editar-los abans)
let qbankKind = 'opcions', qbankOpen = false;
function qBank() {
  const have = new Set(A.qdefs.map(q => q.q.trim().toLowerCase()));
  const list = QBANK.map((q, i) => [q, i]).filter(([q]) => q.kind === qbankKind);
  const KL = { opcions: '🎨 Amb opcions', veu: '🎙️ Àudio', text: '✍️ Escrita' };
  return `<details class="qround" ${qbankOpen ? 'open' : ''} data-qbank><summary class="small"><b>📚 Banc de preguntes</b> (${QBANK.length}) · tria’n de noves</summary>
    <p class="small muted">Les millors són les que donen pistes de qui és qui. Toca «Afegeix» i quedarà a la llista per llançar; amb «Edita» la pots canviar abans.</p>
    <div class="chips">${Object.entries(KL).map(([k, l]) => `<button class="chip ${qbankKind === k ? 'on' : ''}" data-act="qbank-kind" data-k="${k}">${l} (${QBANK.filter(q => q.kind === k).length})</button>`).join('')}</div>
    ${list.map(([q, i]) => { const got = have.has(q.q.trim().toLowerCase()); return `<div class="qrow ${got ? 'done' : ''}"><div><b>${esc(q.q)}</b>${q.kind === 'opcions' ? `<br><span class="small muted">${q.opts.map(o => `${o.e} ${esc(o.t)}`).join(' · ')}</span>` : ''}</div>
      <div class="qbtns">${got ? '<span class="small">✓ Ja la tens</span>' : `<button class="btn sm" data-act="qbank-add" data-i="${i}">+ Afegeix</button><button class="btn sm ghost" data-act="qbank-edit" data-i="${i}">Edita</button>`}</div></div>`; }).join('')}</details>`;
}
// La història: capítols que el Caganer explica a tothom quan l'organitzador vol
function storyCard() {
  const can = S.game.status !== 'revealed', list = A.story || [];
  const form = s => `<form class="qform" data-form="story" data-id="${s?.id ?? ''}"><textarea name="t" rows="4" maxlength="600" required aria-label="Capítol de la història" placeholder="Ex.: Avui he vist el Pastor menjant-se els torrons d’amagat…">${esc(s?.text || '')}</textarea>
    <label class="small" style="margin-top:8px">Quan l’expliqui, què desbloqueja?</label><select name="u"><option value="">— Res, només explica la història —</option>${Object.entries(UNLOCKS).map(([k, u]) => `<option value="${k}" ${s?.unlock === k ? 'selected' : ''}>${u.e} ${esc(u.l)}</option>`).join('')}</select>
    <div class="row" style="margin-top:8px"><button class="btn sm">Desa</button><button type="button" class="btn sm ghost" data-act="story-cancel">Cancel·la</button></div></form>`;
  const row = s => storyEdit?.id === s.id ? form(s) : `<div class="qrow ${s.told ? 'done' : ''}"><div><span>${esc(s.text)}</span><br><span class="small">${s.told ? '✅ Ja explicat' : '⏳ Per explicar'}${s.unlock && UNLOCKS[s.unlock] ? ` · <b>${UNLOCKS[s.unlock].e} ${s.told ? esc(UNLOCKS[s.unlock].l).replace(/^\S+/, m => ({ Engega: 'Va engegar', Obre: 'Va obrir', Dona: 'Va donar', Regala: 'Va regalar' })[m] || m) : esc(UNLOCKS[s.unlock].l)}</b>` : ''}</span></div>
    ${s.told ? '' : `<div class="qbtns">${can ? `<button class="btn sm" data-act="story-tell" data-id="${s.id}">${armed === 'story' + s.id ? 'Segur?' : 'Explica-ho ara'}</button>` : ''}<button class="btn sm ghost" data-act="story-edit" data-id="${s.id}">Edita</button><button class="btn sm ghost" data-act="story-del" data-id="${s.id}">${armed === 'sdel' + s.id ? 'Segur?' : 'Esborra'}</button></div>`}</div>`;
  const next = list.filter(s => !s.told), told = list.filter(s => s.told);
  return `<div class="card k" style="--k:${KIND.historia.c}">${kindTag('historia')}<h3>La història del Caganer</h3><p class="small muted">El Caganer va explicant què passa al pessebre i, a cada capítol, desbloqueja una cosa nova del joc (la carta, la finestreta, els aliats, les apostes…). Explica’ls en ordre, un cada dos o tres dies: surten a les notícies i arriben amb un avís.</p>
    ${next.length ? `<div class="qround"><h4>Per explicar</h4>${next.map(row).join('')}</div>` : ''}
    <div class="qround">${storyEdit && storyEdit.id == null ? form(null) : '<button class="btn sm ghost" data-act="story-add">+ Afegeix un capítol</button>'}</div>
    ${told.length ? `<div class="qround"><h4>Ja explicats</h4>${told.map(row).join('')}</div>` : ''}</div>`;
}
function featuresCard() {
  const F = A.features || {};
  return `<div class="card"><h3>Què hi ha obert</h3><p class="small muted">Engega-ho quan vulguis. Quan n’engeguis una, el Caganer ho anunciarà a tothom.</p>
    <ul class="toggles">${Object.entries(FEATURES).map(([k, f]) => `<li><div><b>${f.e} ${esc(f.title)}</b><br><span class="small muted">${esc(f.text)}</span></div>
      <button class="switch ${F[k] ? 'on' : ''}" data-act="feat" data-k="${k}" data-on="${F[k] ? '' : '1'}" role="switch" aria-checked="${!!F[k]}" aria-label="${esc(f.title)}"><span></span></button></li>`).join('')}</ul></div>`;
}
function askAdminCard() {
  return `<div class="card"><h3>❓ Preguntes personals</h3><p class="small muted">Una pregunta de sí o no a la figura que cadascú ha triat. «Obre una pregunta per a tothom» en suma una a cadascú, i se la poden guardar per més endavant. També pots decidir tu quan algú en demana una (si les preguntes personals estan engegades). A la llista de dalt, ❓ diu quantes en té guardades cadascú.</p>
    <button class="btn sm" data-act="ask-all">${armed === 'ask-all' ? 'Segur? Toca de nou' : 'Obre una pregunta per a tothom'}</button>
    ${A.askReqs?.length ? A.askReqs.map(r => `<div class="req"><p>${img(r.figure, 'av')} <b>${esc(fig(r.figure).name)}</b> vol fer una pregunta.</p>
      <button class="btn sm" data-act="req-yes" data-id="${r.id}">Deixa-li fer</button>
      <form data-form="req-no" data-id="${r.id}"><label class="small">O que el Caganer li digui que no:</label>
        <select name="pick" aria-label="Resposta del Caganer">${CAGANER_NO.map((t, i) => `<option ${i === r.id % CAGANER_NO.length ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <input name="own" maxlength="200" placeholder="…o escriu-la tu" aria-label="Resposta pròpia del Caganer">
        <button class="btn sm ghost" style="margin-top:6px">El Caganer diu que no</button></form></div>`).join('') : '<p class="small muted" style="margin-top:10px">Ara mateix ningú no demana res.</p>'}</div>
  ${personalCard()}`;
}
// Recompte de preguntes personals per figura: fetes, contestades i per fer. Mai no surt a qui s'han fet.
function personalCard() {
  const figs = A.players.filter(p => p.figure), list = A.personal || [];
  const tot = figs.reduce((t, p) => ({ asked: t.asked + (p.asked || 0), ans: t.ans + (p.askAnswered || 0), left: t.left + (p.credits || 0) }), { asked: 0, ans: 0, left: 0 });
  return `<div class="card"><h3>📊 Qui n’ha fet i quantes</h3>
    <p class="small muted">Fetes: les que ha enviat. Contestades: les que ja li han respost. Per fer: les que té guardades.</p>
    <ul class="tasks ptable"><li class="small muted"><span>Figura</span><span>Fetes</span><span>Contestades</span><span>Per fer</span></li>
    ${figs.map(p => `<li><span>${img(p.figure, 'av')} ${esc(fig(p.figure).name)}</span><span>${p.asked || 0}</span><span>${p.asked ? `${p.askAnswered || 0}${p.asked > (p.askAnswered || 0) ? ` <i class="small muted">(${p.asked - (p.askAnswered || 0)} esperant)</i>` : ' ✓'}` : '—'}</span><span>${p.credits ? `❓${p.credits}` : '—'}</span></li>`).join('')}
    <li><b>Total</b><b>${tot.asked}</b><b>${tot.ans}</b><b>${tot.left}</b></li></ul>
    ${list.length ? `<details><summary class="small">Mostra el text de les preguntes (${list.length})</summary>
      <p class="hint">Compte: si tu també jugues, aquí pots reconèixer les que t’han fet a tu i saber quina figura et regala.</p>
      <ul class="tasks">${list.map(q => `<li style="display:block">${img(q.figure, 'av')} <b>${esc(fig(q.figure).name)}</b>: «${esc(q.q)}» → ${q.a ? `<b>${esc(q.a)}</b>` : '<i class="small muted">encara no contestada</i>'}</li>`).join('')}</ul></details>` : ''}</div>`;
}
// Ordres secretes: la teva llista (exemples editables) i quina ordre va a cada figura
const orderLib = () => LS.get('orderLib', null) || LS.get('orderList', ORDRES.join('\n')).split('\n').map(x => x.trim()).filter(Boolean);
let orderEdit = null, orderPick = null;
function ordersCard() {
  const o = A.orders || {}, lib = orderLib(), figs = A.players.filter(p => p.figure);
  if (!orderPick) orderPick = LS.get('orderPick', {});
  const ed = (i, t) => `<form class="row" data-form="olib" data-i="${i ?? ''}" style="margin:6px 0"><input name="t" maxlength="200" required value="${esc(t || '')}" placeholder="Ex.: Digues «mare meva» tres vegades" style="flex:1" aria-label="Ordre"><button class="btn sm">Desa</button><button type="button" class="btn sm ghost" data-act="olib-cancel">✕</button></form>`;
  const opts = f => [...new Set([...lib, ...(orderPick[f] ? [orderPick[f]] : [])])];
  return `<div class="card k" style="--k:${KIND.ordre.c}">${kindTag('ordre')}<h3>Ordres secretes</h3><p class="small muted">Envia-les quan vulguis, per exemple el dia abans d'una quedada. Qui ha triat cada figura també sabrà quina ordre té.</p>
    ${o.batch ? `<p class="credits">Última tanda: ${o.done || 0} complertes · ${o.fail || 0} amb caca · ${(o.total || 0) - (o.done || 0) - (o.fail || 0)} pendents</p>` : ''}
    <details ${orderEdit != null ? 'open' : ''}><summary class="small"><b>La teva llista d’ordres</b> (${lib.length}) · toca per editar-la</summary>
      <ul class="olib">${lib.map((t, i) => orderEdit === i ? `<li>${ed(i, t)}</li>` : `<li><span>${esc(t)}</span><span class="qbtns"><button class="btn sm ghost" data-act="olib-edit" data-i="${i}">Edita</button><button class="btn sm ghost" data-act="olib-del" data-i="${i}">${armed === 'odel' + i ? 'Segur?' : 'Esborra'}</button></span></li>`).join('')}</ul>
      ${orderEdit === 'new' ? ed(null, '') : '<button class="btn sm ghost" data-act="olib-add">+ Afegeix una ordre</button>'}</details>
    <h4 style="margin:14px 0 6px">Quina ordre té cada figura?</h4>
    <p class="small muted">Pots repetir la mateixa ordre en més d’una figura per despistar. Si en deixes una sense ordre, aquesta vegada no en rebrà.</p>
    <ul class="opick">${figs.map(p => `<li>${img(p.figure, 'av')}<div><b class="small">${esc(fig(p.figure).name)}</b>
      <select data-pick="${p.figure}" aria-label="Ordre per ${esc(fig(p.figure).name)}"><option value="">— Cap ordre —</option>${opts(p.figure).map(t => `<option value="${esc(t)}" ${orderPick[p.figure] === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div></li>`).join('')}</ul>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="orand">🎲 Omple a l’atzar</button><button class="btn sm ghost" data-act="oclear">Buida</button></div>
    <button class="btn wide" data-act="osend" style="margin-top:10px">${armed === 'osend' ? `Segur? S’enviaran ${figs.filter(p => orderPick[p.figure]).length} ordres` : 'Envia les ordres'}</button></div>`;
}
function parseOpts(txt) {
  return String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(/^(\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*)\s*(.+)$/u);
    const t = (m ? m[2] : l).trim(); return { t, e: m ? m[1] : '⭐', ...(/pels terres/i.test(t) ? { pose: 'terra' } : {}) };
  });
}
function myLink() { return `${location.origin}${location.pathname}?t=${token}${admin ? '&m=' + admin : ''}`; }
// Pàgina d'avisos: activar-los en aquest mòbil, provar-los i triar quins vols rebre
const NOTIF = [
  ['pregunta', 'Preguntes noves del Caganer'], ['tron', 'Quan et fan una putada des del tron'],
  ['personal', 'Preguntes personals: et pregunten, et responen, peticions'], ['vota', 'Votacions i bloquejos'],
  ['ordre', 'Ordres secretes'], ['historia', 'Quan el Caganer explica un capítol de la història'], ['aliats', 'Aliats: propostes i missatges'], ['nou', 'Novetats: quan el Caganer obre alguna cosa'],
];
async function checkPush() {
  try { const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager?.getSubscription(); pushHere = sub ? sub.endpoint : false; } catch { pushHere = false; }
  if (view === 'avisos') render();
}
function avisosPage() {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, denied = supported && Notification.permission === 'denied';
  const N = S?.me?.notif || {};
  const status = SIM ? '<p class="small muted" style="margin:0">A la simulació no arriben avisos de veritat, però pots provar els interruptors.</p>'
    : isIOS && !standalone ? '<p class="hint" style="margin:0">A l’iPhone, primer instal·la l’app: <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>. Després obre-la des de la icona del Caganer i torna aquí.</p>'
    : !supported ? '<p class="small muted" style="margin:0">Aquest navegador no permet avisos. Prova amb Chrome (Android) o instal·lant l’app.</p>'
    : denied ? '<p class="hint" style="margin:0">Has bloquejat els avisos. Per activar-los, ves a la configuració del mòbil (o del navegador) → Notificacions → permet-les per al Pessebre.</p>'
    : pushHere ? `<p class="credits on" style="margin:0 0 10px">✅ Els avisos estan activats en aquest mòbil.</p><div class="row"><button class="btn sm" data-act="push-test">Envia’m un avís de prova</button><button class="btn sm ghost" data-act="push-off">${armed === 'push-off' ? 'Segur?' : 'Desactiva’ls aquí'}</button></div>`
    : pushHere === null ? '<p class="small muted" style="margin:0">Comprovant…</p>'
    : `<p class="small muted">Els avisos encara no estan activats en aquest mòbil.</p><button class="btn" data-act="push">🔔 Activa els avisos</button>`;
  return `<button class="btn sm ghost" data-act="avisos-close">← Torna</button><h2 style="margin-top:12px">🔔 Avisos</h2>
  <div class="card"><h3>En aquest mòbil</h3>${status}</div>
  <div class="card"><h3>Què vols que t’avisi?</h3><p class="small muted">Els avisos importants (comença el joc, a qui regales i girar el pessebre) arriben sempre.</p>
    <ul class="toggles">${NOTIF.map(([k, l]) => { const on = N[k] !== false; return `<li><div><span class="kt" style="--k:${KIND[k].c}">${KIND[k].e} ${KIND[k].l}</span><br><span class="small">${esc(l)}</span></div>
      <button class="switch ${on ? 'on' : ''}" data-act="notif" data-k="${k}" data-on="${on ? '' : '1'}" role="switch" aria-checked="${on}" aria-label="${esc(l)}"><span></span></button></li>`; }).join('')}</ul></div>`;
}
function setupCard() {
  if (SIM) return '';
  return `<details class="card"><summary>Configuració</summary><button class="btn sm" data-act="avisos-open">🔔 Avisos</button>
    ${installEvt ? '<button class="btn sm ghost" data-act="install">Instal·la l’app</button>' : ''}
    <p class="small muted" style="margin-top:12px">El teu enllaç personal (si canvies de mòbil). No el comparteixis.</p><div class="linkbox">${esc(myLink())}</div>
    <button class="btn sm ghost" data-act="copylink">Copia el meu enllaç</button><hr><button class="btn sm red" data-act="logout">${armed === 'logout' ? 'Segur?' : 'Surt d’aquest mòbil'}</button></details>`;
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
  // un sol enviament: si es toca el botó dos cops, el segon no fa res
  if (f.dataset.busy) return; f.dataset.busy = '1'; f.querySelectorAll('button').forEach(b => { b.disabled = true; });
  const fd = new FormData(f), v = Object.fromEntries(fd);
  try {
    switch (f.dataset.form) {
      case 'relink': {
        const t = (v.link || '').match(/[?&]t=([0-9a-f-]{36})/i), m = (v.link || '').match(/[?&]m=([0-9a-f-]{36})/i);
        if (!t) { toast('Aquest no és el teu enllaç personal. Copia’l amb «Copia el meu enllaç».'); break; }
        token = t[1]; admin = m ? m[1] : null; LS.set('token', token); LS.set('admin', admin); LS.del('invite'); LS.set('onboarded', true);
        await load(true); if (S) toast('Ja hi ets!'); break;
      }
      case 'join': { const r = await api('pes_join', { p_code: v.code, p_name: v.name }); token = r.token; LS.set('token', token); LS.del('invite'); FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; await load(true); break; }
      case 'create': { const r = await api('pes_create', { p_name: 'El Pessebre dels Secrets', p_admin_name: v.you, p_date: null }); token = r.token; admin = r.admin_token; LS.set('token', token); LS.set('admin', admin); LS.del('invite'); if (NOU) history.replaceState(null, '', location.pathname); FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; await load(true); break; }
      case 'wish': { const w = { size: v.size || '', shoe: (v.shoe || '').trim(), color: v.color || '', likes: fd.getAll('likes'), want: (v.want || '').trim(), no: (v.no || '').trim() }; wishEdit = false; await act('pes_wish', { p_token: token, p_wish: JSON.stringify(w) }, 'Carta desada!'); break; }
      case 'ask': await act('pes_ask', { p_token: token, p_q: v.q }, 'Pregunta enviada.'); break;
      case 'say': await act('pes_ally_say', { p_token: token, p_id: +f.dataset.id, p_body: v.body }); break;
      case 'radiotxt': await sendAnswer(+f.dataset.q, 'tts:' + v.t.trim()); break;
      case 'anstxt': await sendAnswer(+f.dataset.q, v.t.trim()); break;
      case 'qsave': {
        const r = await act('pes_admin_q_save', { p_admin: admin, p_id: f.dataset.id ? +f.dataset.id : null, p_kind: v.kind, p_q: v.q, p_opts: v.kind === 'opcions' ? parseOpts(v.opts) : null }, 'Pregunta desada.');
        if (r !== false) { qedit = null; render(); } break;
      }
      case 'rlib': { const lib = rescatLib(), t = v.t.trim(); if (f.dataset.i === '') lib.push(t); else lib[+f.dataset.i] = t; LS.set('rescatLib', lib); rescatEdit = null; render(); break; }
      case 'olib': { const lib = orderLib(), t = v.t.trim(); if (f.dataset.i === '') lib.push(t); else { const old = lib[+f.dataset.i]; lib[+f.dataset.i] = t; Object.keys(orderPick).forEach(k => { if (orderPick[k] === old) orderPick[k] = t; }); LS.set('orderPick', orderPick); } LS.set('orderLib', lib); orderEdit = null; render(); break; }
      case 'story': { const r = await act('pes_admin_story_save', { p_admin: admin, p_id: f.dataset.id ? +f.dataset.id : null, p_text: v.t, p_unlock: v.u || null }, 'Capítol desat.'); if (r !== false) { storyEdit = null; render(); } break; }
      case 'req-no': await act('pes_admin_ask_answer', { p_admin: admin, p_id: +f.dataset.id, p_accept: false, p_reply: (v.own || '').trim() || v.pick }, 'El Caganer ha dit que no.'); break;
      case 'contest': await act('pes_admin_contest_start', { p_admin: admin, p_text: (v.own || '').trim() || v.pick }, 'Concurs llançat!'); break;
      case 'date': await act('pes_admin_date', { p_admin: admin, p_date: v.d || null }, 'Data desada.'); break;
    }
  } catch (err) { toast(err.message); } finally { delete f.dataset.busy; f.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
});
// recorda si el banc de preguntes és obert, perquè no es plegui sol en refrescar
document.addEventListener('toggle', e => { if (e.target.matches?.('[data-qbank]')) qbankOpen = e.target.open; }, true);
document.addEventListener('input', e => {
  const k = e.target.dataset?.ntf; if (k !== 't' && k !== 'b') return;
  ntf[k] = e.target.value; const p = $('#ntf-prev'); if (p) p.innerHTML = ntfPreview();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.ntf === 'to') { ntf.to = t.value; t.blur(); render(); return; }
  if (t.dataset.ntf === 'feed') { ntf.feed = t.checked; return; }
  if (t.dataset.rescat) { t.blur(); act('pes_admin_q_rescat', { p_admin: admin, p_id: +t.dataset.rescat, p_text: t.value }, t.value ? 'Repte triat.' : 'Repte a l’atzar.'); return; }
  if (t.dataset.pick) { orderPick[t.dataset.pick] = t.value; if (!t.value) delete orderPick[t.dataset.pick]; LS.set('orderPick', orderPick); t.blur(); return; }
  if (t.dataset.act === 'guess' && t.value) act('pes_guess', { p_token: token, p_player: t.value }, 'Aposta guardada.');
  if (t.dataset.act === 'cphoto' && t.files?.[0]) { try { const url = await photoDataUrl(t.files[0]); await act('pes_contest_photo', { p_token: token, p_photo: url }, 'Foto enviada al concurs!'); } catch { toast('No s’ha pogut llegir la foto.'); } }
  if (t.dataset.act === 'tphoto' && t.files?.[0]) { try { const url = await photoDataUrl(t.files[0]); const r = await act('pes_thaw_photo', { p_token: token, p_photo: url }); if (r) toast(r.thawed ? 'La teva foto ha acabat de fondre la neu! 🔥' : 'Foto calenta enviada! La neu es comença a fondre. 🔥'); } catch { toast('No s’ha pogut llegir la foto.'); } }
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
    case 'bola': if (arm('bola' + f)) act('pes_snowball', { p_token: token, p_figure: f }, 'PLAF! Bola de neu llançada. ❄️'); break;
    case 'thaw': if (arm('thaw')) act('pes_admin_thaw', { p_admin: admin }, 'Pessebre desglaçat!'); break;
    case 'demo-tphoto': { const r = await act('pes_thaw_photo', { p_token: token, p_photo: demoPhoto('Tassa de xocolata desfeta') }); if (r) toast(r.thawed ? 'La teva foto ha acabat de fondre la neu! 🔥' : 'Foto calenta enviada! 🔥'); break; }
    case 'cvote': act('pes_contest_vote', { p_token: token, p_photo: +id }, 'Vot comptat!'); break;
    case 'demo-cphoto': act('pes_contest_photo', { p_token: token, p_photo: demoPhoto('Mitjó amb barret (foto de prova)') }, 'Foto enviada al concurs!'); break;
    case 'contest-next': if (arm('contest-next')) act('pes_admin_contest_next', { p_admin: admin }, A.contest?.status === 'fotos' ? 'Ara toca votar!' : 'Concurs tancat!'); break;
    case 'contest-cancel': if (arm('contest-cancel')) act('pes_admin_contest_cancel', { p_admin: admin }, 'Concurs anul·lat.'); break;
    case 'tut-open': step = 0; view = 'tutorial'; render(); scrollTo(0, 0); break;
    case 'tut-back': step = Math.max(0, step - 1); render(); break;
    case 'tut-next': if (step < TUTORIAL.length - 1) step++; else view = null; render(); scrollTo(0, 0); break;
    case 'onboarded': LS.set('onboarded', true); view = null; render(); break;
    case 'ask-seen': LS.set('askSeen', +id); render(); break;
    case 'ask-req': act('pes_ask_request', { p_token: token }, 'Petició enviada al Caganer.'); break;
    case 'conf-seen': LS.set('confSeen', true); view = null; tab = 'investiga'; render(); scrollTo(0, 0); break;
    case 'own': act('pes_pick_own', { p_token: token, p_figure: f }, `Ara ets ${figl(f)}!`); break;
    case 'target': if (arm('pick' + f)) act('pes_pick_target', { p_token: token, p_figure: f }, 'Triada! Ara descobreix qui és.'); break;
    case 'ans': t.disabled = true; await sendAnswer(+t.dataset.q, t.dataset.a); break;
    case 'qedit-open': view = 'qeditView'; qedit = null; render(); scrollTo(0, 0); break;
    case 'qedit-close': view = null; qedit = null; render(); break;
    case 'qedit': qedit = { id: +id }; render(); break;
    case 'qadd': qedit = { id: null }; render(); break;
    case 'qbank-kind': qbankKind = t.dataset.k; qbankOpen = true; render(); break;
    case 'qbank-add': { const q = QBANK[+t.dataset.i]; qbankOpen = true; await act('pes_admin_q_save', { p_admin: admin, p_id: null, p_kind: q.kind, p_q: q.q, p_opts: q.kind === 'opcions' ? q.opts : null }, 'Afegida a la llista per llançar!'); break; }
    case 'qbank-edit': { const q = QBANK[+t.dataset.i]; qedit = { id: null, preset: { ...q, id: null } }; render(); document.querySelector('[data-form="qsave"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break; }
    case 'qlaunch': if (arm('qlaunch' + id)) act('pes_admin_q_launch', { p_admin: admin, p_id: +id }, 'Pregunta llançada!'); break;
    case 'qthrone': act('pes_admin_q_throne', { p_admin: admin, p_id: +id, p_on: !!t.dataset.on }, t.dataset.on ? 'Ara té tron.' : 'Ara no té tron.'); break;
    case 'feat': act('pes_admin_feature', { p_admin: admin, p_key: t.dataset.k, p_on: !!t.dataset.on }, t.dataset.on ? 'Engegat! El Caganer ho anuncia.' : 'Apagat.'); break;
    case 'ask-all': if (arm('ask-all')) act('pes_admin_ask_all', { p_admin: admin }, 'Tothom pot fer una pregunta!'); break;
    case 'req-yes': act('pes_admin_ask_answer', { p_admin: admin, p_id: +id, p_accept: true, p_reply: null }, 'Li has deixat fer la pregunta.'); break;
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
    case 'victim': {
      const txt = $('#rumor')?.value, k = putKind, r = await act('pes_putada', { p_token: token, p_kind: k, p_figure: f, p_text: txt || null }, k === 'robar' ? null : 'Putada feta. Mua-ha-ha!');
      if (k === 'robar' && r) toast(r === 'ROBADA' ? `Pregunta robada a ${figl(f)}! Ara en tens una més. Mua-ha-ha! 🦹` : `${fig(f).name} no tenia cap pregunta per fer. T’has quedat amb les mans buides! 🤷`);
      putKind = null; render(); break;
    }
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
    case 'adm-next': act('pes_admin_next', { p_admin: admin }, 'Comença el joc!'); break;
    case 'adm-confirm': if (arm('adm-confirm')) act('pes_admin_confirm', { p_admin: admin }, 'Fet!'); break;
    case 'adm-reveal': if (arm('adm-reveal')) act('pes_admin_reveal', { p_admin: admin }, 'El pessebre es gira!'); break;
    case 'push': enablePush(); break;
    case 'story-add': storyEdit = { id: null }; render(); break;
    case 'story-edit': storyEdit = { id: +id }; render(); break;
    case 'story-cancel': storyEdit = null; render(); break;
    case 'story-del': if (arm('sdel' + id)) act('pes_admin_story_del', { p_admin: admin, p_id: +id }, 'Capítol esborrat.'); break;
    case 'story-tell': if (arm('story' + id)) act('pes_admin_story_tell', { p_admin: admin, p_id: +id }, 'El Caganer ho explica a tothom!'); break;
    case 'rlib-add': rescatEdit = 'new'; render(); break;
    case 'rlib-edit': rescatEdit = +t.dataset.i; render(); break;
    case 'rlib-cancel': rescatEdit = null; render(); break;
    case 'rlib-del': if (arm('rdel' + t.dataset.i)) { const lib = rescatLib(); lib.splice(+t.dataset.i, 1); LS.set('rescatLib', lib); render(); } break;
    case 'olib-add': orderEdit = 'new'; render(); break;
    case 'olib-edit': orderEdit = +t.dataset.i; render(); break;
    case 'olib-cancel': orderEdit = null; render(); break;
    case 'olib-del': if (arm('odel' + t.dataset.i)) { const lib = orderLib(); lib.splice(+t.dataset.i, 1); LS.set('orderLib', lib); render(); } break;
    case 'orand': { const lib = orderLib(); let bag = []; A.players.filter(p => p.figure).forEach(p => { if (!bag.length) bag = [...lib].sort(() => Math.random() - 0.5); orderPick[p.figure] = bag.pop(); }); LS.set('orderPick', orderPick); render(); break; }
    case 'oclear': orderPick = {}; LS.set('orderPick', orderPick); render(); break;
    case 'osend': if (arm('osend')) { const r = await act('pes_admin_orders_assign', { p_admin: admin, p_assign: orderPick }, 'Ordres enviades! Cadascú veu només la seva.'); if (r !== false) { orderPick = {}; LS.set('orderPick', orderPick); render(); } } break;
    case 'ntf-to': { const p = A.players.find(x => x.id === id); ntf.to = id; if (!ntf.b.trim()) { const a = AVISOS.find(x => x.g === (p && ntfPend(p) ? 'recorda' : 'general') && ntfFits(x)) || AVISOS.find(ntfFits); if (a) { ntf.t = a.t; ntf.b = a.b; ntf.mine = null; } } if (tab === 'admin') { asec = 'avisos'; LS.set('asec', asec); } render(); $('#ntf')?.scrollIntoView({ behavior: 'smooth' }); break; }
    case 'asec': asec = t.dataset.k; LS.set('asec', asec); if (asec === 'totes') SUP = null; render(); scrollTo(0, 0); break;
    case 'sup-reload': SUP = null; render(); break;
    case 'sup-open': supOpen = supOpen === t.dataset.k ? null : t.dataset.k; render(); break;
    case 'ntf-behind': { ntf.to = 'pending'; const a = AVISOS.find(x => x.g === 'recorda' && ntfFits(x)); if (a && !ntf.b.trim()) { ntf.t = a.t; ntf.b = a.b; ntf.mine = null; } asec = 'avisos'; LS.set('asec', asec); render(); scrollTo(0, 0); break; }
    case 'ntf-tpl': { const a = AVISOS[+t.dataset.i]; ntf.t = a.t; ntf.b = a.b; ntf.mine = null; if (a.g === 'recorda' && ntf.to === 'all' && A.launched) ntf.to = 'pending'; render(); break; }
    case 'ntf-mine': { const a = ntfLib()[+t.dataset.i]; if (a) { ntf.t = a.t; ntf.b = a.b; ntf.mine = +t.dataset.i; } render(); break; }
    case 'ntf-tag': { const el = $('#ntf-b'), k = `{${t.dataset.k}}`, i = el.selectionStart ?? el.value.length; el.value = el.value.slice(0, i) + k + el.value.slice(el.selectionEnd ?? i); ntf.b = el.value; el.defaultValue = el.value; el.focus(); el.setSelectionRange(i + k.length, i + k.length); $('#ntf-prev').innerHTML = ntfPreview(); break; }
    case 'ntf-save': { if (!ntf.b.trim()) { toast('Primer escriu el missatge.'); break; } const lib = ntfLib(), a = { t: ntf.t.trim(), b: ntf.b.trim() }; if (t.dataset.upd && ntf.mine != null) lib[ntf.mine] = a; else { lib.push(a); ntf.mine = lib.length - 1; } LS.set('ntfLib', lib); toast('Plantilla desada.'); render(); break; }
    case 'ntf-del': if (arm('ntf-del') && ntf.mine != null) { const lib = ntfLib(); lib.splice(ntf.mine, 1); LS.set('ntfLib', lib); ntf.mine = null; toast('Plantilla esborrada.'); render(); } break;
    case 'ntf-send': {
      const list = ntfTargets();
      if (!ntf.b.trim()) { toast('Primer escriu el missatge.'); break; }
      if (!list.length || !arm('ntf-send')) break;
      const msgs = list.map(p => ({ p: p.id, t: ntfFill(ntf.t, [p]), b: ntfFill(ntf.b, [p]) }));
      const feed = ntf.to === 'all' && ntf.feed ? ntfFill(`${ntf.t ? ntf.t + ' — ' : ''}${ntf.b}`, list) : null;
      const r = await act('pes_admin_notify', { p_admin: admin, p_msgs: msgs, p_feed: feed });
      if (r) { toast(r.reach === r.queued ? `Enviat! Arribarà ${r.queued > 1 ? `a les ${r.queued} figures` : 'de seguida'}.` : `Enviat! Arribarà a ${r.reach} de ${r.queued} (la resta no té avisos).`); ntf = { ...ntf, t: '', b: '', feed: false, mine: null }; render(); }
      break;
    }
    case 'avisos-open': view = 'avisos'; sheet = null; render(); scrollTo(0, 0); checkPush(); break;
    case 'avisos-close': view = null; render(); scrollTo(0, 0); break;
    case 'notif': act('pes_notif_set', { p_token: token, p_key: t.dataset.k, p_on: !!t.dataset.on }); break;
    case 'push-test': act('pes_push_test', { p_token: token }, 'Avís enviat! Hauria d’arribar en uns segons.'); break;
    case 'push-off': if (arm('push-off')) { try { const reg = await navigator.serviceWorker.getRegistration(); const sub = await reg?.pushManager.getSubscription(); if (sub) { await api('pes_push_remove', { p_token: token, p_endpoint: sub.endpoint }); await sub.unsubscribe(); } toast('Avisos desactivats en aquest mòbil.'); } catch { toast('No s’han pogut desactivar.'); } await checkPush(); await load(true); } break;
    case 'install': installEvt?.prompt(); installEvt = null; break;
    case 'copylink': copy(myLink(), 'Enllaç copiat. No el passis a ningú!'); break;
    case 'other-code': LS.del('invite'); render(); break;
    case 'copycode': copy(`💩 El Caganer t’espera al Pessebre dels Secrets!
Obre l’enllaç i posa el teu nom: ${location.origin}${location.pathname}?c=${S.game.code}
(A l’iPhone, primer afegeix-la a la pantalla d’inici i posa el codi ${S.game.code})`, 'Invitació copiada. Enganxa-la al grup!'); break;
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
    toast('Fet! T’avisarem.'); await checkPush(); await load(true);
  } catch { toast('No s’han pogut activar els avisos.'); }
}

// ---------- engegada ----------
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
if (!SIM && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    // en tornar a l'app, mira si hi ha versió nova; si n'hi ha, recarrega quan no estiguis escrivint
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloaded = !navigator.serviceWorker.controller; // la primera vegada no cal recarregar
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return; reloaded = true;
    const go = () => { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return setTimeout(go, 3000); location.reload(); };
    go();
  });
}
if (SIM) { SIM.subscribe(() => load()); window.addEventListener('message', e => { if (e.data === 'reset') { FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; tab = 'pessebre'; sheet = null; putKind = null; recUrl = null; load(true); } }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
setInterval(() => { if (!document.hidden) load(); }, SIM ? 3000 : 10000);
// quan arriba un avís amb l'app oberta, es refresca de seguida
navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'refresh') load(); });
// per obrir de seguida: es pinta el que es va veure l'últim cop i, mentrestant, es demana l'estat nou al servidor
if (SIM) { view = 'tutorial'; load(true); }
else if (token) { const c = LS.get('cache'); if (c?.t === token && c.s) { S = c.s; A = c.a; setFeatures(S.game?.features); try { render(); } catch { S = A = null; } } load(true); }
else render();
// sense zoom amb pinça (Safari de l’iPhone no fa cas del viewport)
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
