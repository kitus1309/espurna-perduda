import { FIGURES, fig, figl, figPic, setFeatures, TUTORIAL, FEATURES, CAGANER_NO, HISTORIA, FINAL, RESCATS, PENITENCIES, CONCURSOS, ORDRES, PUTADES, WISH, AVISOS, UNLOCKS, QBANK } from './story.js';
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
  SENSE_PREGUNTA: 'Ara no tens cap pregunta per fer.', JA_POTS: 'Ja pots fer una pregunta!', JA_DEMANAT: 'Ja ho has demanat. Espera que el Caganer et contesti.', JA_EXISTEIX: 'Ja sou aliats (o ja li ho has proposat).', MASSA_ALIATS: 'Ja has triat tots els aliats que podies.', MASSA_GRAN: 'L’arxiu és massa gran.',
  POCS: 'Calen com a mínim 3 persones.', FALTEN_FIGURES: 'Encara hi ha qui no ha triat la seva figura.', FALTEN_TRIES: 'Encara hi ha qui no ha triat a cegues.',
  NO_ADMIN: 'No ets l’organitzador.', SILENCIAT: 'Aquesta aliança està silenciada.', GLACAT: 'El pessebre està glaçat! Espera que es desglaci.', FOTO_APROVADA: 'La teva foto ja està aprovada!', JA_HI_HA_CONCURS: 'Ja hi ha un concurs en marxa.', POQUES_FOTOS: 'Calen com a mínim dues fotos per poder votar.', LA_TEVA_FOTO: 'La teva foto no te la pots votar, espavilat!', NOMES_ROBAR: 'El tron del concurs només serveix per robar una pregunta.',
  CALEN_OPCIONS: 'Posa com a mínim dues opcions, una per línia.', JA_TE_RESPOSTES: 'Ja l’ha respost algú: no es pot canviar.',
  MASSA_AVIAT: 'Encara no: la traïció ha de durar com a mínim 24 hores.', POCS_TRAIDOR: 'Calen com a mínim 4 persones perquè hi hagi traïdors.',
  JA_EXPLICAT: 'Aquest capítol ja l’ha explicat el Caganer.', SENSE_AVISOS: 'Primer activa els avisos en aquest mòbil.', JA_ACABAT: 'El joc ja s’ha acabat.', JA_LLANCADA: 'Aquesta pregunta ja està llançada.', JA_TE_TRON: 'Algú ja seu al tron d’aquesta pregunta.',
};

// ---------- estat local ----------
const PFX = DEMO_I != null ? `demo${DEMO_I}-` : 'pes-';
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(PFX + k); } catch {} },
};
const FLAGS = ['onboarded', 'askSeen', 'confSeen', 'tab', 'seenFeed', 'seenAlly', 'seenChats', 'snowFx'];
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
// a la garjola: mentre es juga, qui està bloquejat només pot fer el repte de rescat (i omplir la carta o tocar els avisos)
const jailed = () => playing() && !!S.me.blocked;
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
    await Promise.all([loadContestPhotos(), loadThawPhotos(), loadThawQueue()]);
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || [...document.querySelectorAll('#app textarea, #app input:not([type=hidden])')].some(x => x.value && x.value !== x.defaultValue);
    if (force || (changed && !typing && !recording())) render();
    snowFx();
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
  // quan ja se sap a qui es regala (o amb el pessebre girat) la pàgina dels aliats desapareix
  if (playing() && (unlocked('aliats') || S.alliances.length)) t.push(['aliats', 'Aliats', '🤝']);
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
  const seen = LS.get('seenFeed', ''), news = S.feed.filter(f => f.at > seen || (f.vote && !jailed() && !f.vote.isMe && f.vote.mine == null)).length;
  if (navigator.setAppBadge && !SIM) (news ? navigator.setAppBadge(news) : navigator.clearAppBadge()).catch(() => {});
  const count = { pessebre: news, investiga: playing() && !jailed() ? S.me.askCredits || 0 : 0 };
  const open = !jailed() && tab === 'aliats' && allySec === 'xat' && document.visibilityState === 'visible' && S.alliances.find(a => a.id === allyChat);
  if (open && chatNew(open)) LS.set('seenChats', { ...LS.get('seenChats', {}), [open.id]: chatLast({ msgs: open.msgs.filter(m => !m.me) }).at });
  const dot = { admin: !!A?.nevada?.wait, aliats: !jailed() && (S.alliances.some(chatNew) || S.alliances.some(a => a.status === 'pending' && !a.mine)) };
  nav.innerHTML = T.map(([k, l, e]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${count[k] ? `<span class="badge ${k === 'investiga' ? 'q' : ''}">${count[k] > 99 ? '99+' : count[k]}</span>` : dot[k] ? '<span class="pip"></span>' : ''}<span class="ti" aria-hidden="true">${e}</span>${l}</button>`).join('');
}

// ---------- render ----------
function render() {
  const app = $('#app'), was = $('.chat.big'), keep = was && was.scrollHeight - was.scrollTop - was.clientHeight > 40 ? was.scrollTop : null;
  flakes(!!(S && neu()));
  if (view === 'tutorial') app.innerHTML = tutorial();
  else if (!token) app.innerHTML = welcome();
  else if (!S) return;
  else if (!LS.get('onboarded')) { view = 'onboard'; app.innerHTML = onboard(); }
  else if (view === 'avisos') app.innerHTML = avisosPage();
  else if (view === 'qeditView' && admin && A) app.innerHTML = `<button class="btn sm ghost" data-act="qedit-close">← Torna</button>${qEditor()}`;
  else if (S.game.status === 'lobby') { view = null; app.innerHTML = S.me.figure ? lobby() : pickOwn(); }
  else if (S.game.status === 'picking') { view = null; app.innerHTML = S.me.targetFigure ? pickWait() : pickTarget(); }
  else if (S.confirm && !LS.get('confSeen')) { view = 'confirm'; app.innerHTML = confirmScreen(); }
  else { view = null; if (tab === 'aliats' && !playing()) tab = 'pessebre'; app.innerHTML = ({ pessebre, investiga, jo, aliats, admin: adminTab }[tab] || pessebre)(); }
  if (token && S && isIOS && !standalone && !SIM && !view) app.insertAdjacentHTML('afterbegin', `<div class="card k" style="--k:#3a86ff"><h3>📲 Passa a l’app</h3><p class="small">A l’iPhone només et poden arribar avisos des de l’app instal·lada.</p>
    <ol class="small steps"><li><button class="btn sm" data-act="copylink">Copia el meu enllaç</button></li><li>Toca <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>.</li><li>Obre l’app, toca <b>«Ja hi jugo»</b> i enganxa l’enllaç.</li></ol></div>`);
  renderTabs(); renderSheet();
  const box = $('.chat.big'); if (box) box.scrollTop = keep ?? box.scrollHeight; // el xat, sempre a l'últim missatge (si no n'estaves llegint de vells)
  if (S?.game.status === 'revealed' && !W) loadWrapped();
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
  if (jailed()) return { kind: 'vota', priv: true, pose: 'caganer-tron', html: rescueUI() };
  const pq = pendingQs();
  if (pq.length) { const q = pq[0]; return { kind: 'pregunta', pose: q.kind === 'veu' ? 'caganer-radio' : 'caganer-riu', html: questionUI(q, pq.length) }; }
  if (me.throne && !me.throne.used && !neu()) return { kind: 'tron', priv: true, pose: 'caganer-tron', html: putadaUI() };
  const tp = S.temptation;
  if (tp) return { kind: 'aliats', priv: true, pose: 'caganer-tron', html: `<b>🐍 Psst… tinc un tracte per a tu.</b> Et deixo enganyar <b>qui vulguis</b>, un aliat nou o un que ja tens: es pensarà que investigues una altra figura, i totes les pistes que veurà seran d’aquella. Tu sí que veuràs les seves de veritat, i quan piqui et regalo <b>una pregunta de sí o no</b>. Quan s’acabi, la víctima sabrà que has estat tu.<div class="chips"><button class="chip" data-act="betray" data-id="${tp.id}">${armed === 'betray' ? 'Segur? Toca de nou' : '🐍 Accepto'}</button><button class="chip" data-act="betray-no" data-id="${tp.id}">😇 No, sóc legal</button></div>` };
  if (S.hunting) return { kind: 'aliats', priv: true, pose: 'caganer-tron', html: `<b>🐍 Tens una traïció a punt.</b> Només et falta la víctima.<br><button class="btn sm" data-tab="aliats">Tria a qui enganyes</button>` };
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
  if (playing() && unlocked('aliats') && me.allySlots > me.allyUsed) return { kind: 'aliats', priv: true, pose: 'caganer-riu', html: `Pots triar <b>${me.allySlots - me.allyUsed > 1 ? `${me.allySlots - me.allyUsed} aliats` : 'un aliat'}</b>. Veuràs les pistes de la figura que investiga.<br><button class="btn sm" data-tab="aliats">Tria’l</button>` };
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
  return `${only ? '<b>🏆 Has guanyat el concurs i seus al tron!</b> Però aquest tron només serveix per robar. ' : ''}<b>${p.e} ${esc(p.title)}</b>: a qui li fotem?${only ? ` <span class="small">${esc(p.text)}</span>` : ''}${putKind === 'rumor' ? '<input id="rumor" maxlength="140" placeholder="Escriu aquí el rumor: diuen que…" style="margin:8px 0">' : ''}
    <div class="minigrid">${S.figures.filter(f => !f.mine).map(f => `<button class="mini-f" data-act="victim" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}</span></button>`).join('')}</div>
    ${only ? '' : '<button class="btn sm ghost" data-act="put" data-k="">Enrere</button>'}`;
}
// «queden 5 h» fins a l'hora límit de la votació (24 h des de la foto)
const voteLeft = v => { if (!v.deadline) return ''; const m = Math.max(0, Math.round((new Date(v.deadline) - Date.now()) / 6e4)); return m >= 60 ? `queden ${Math.round(m / 60)} h` : `queden ${m} min`; };
// els bloquejats no voten, així que tampoc no compten (la figura que es vota també ho està)
const votesNeeded = () => Math.floor((playing() ? S.figures.filter(f => !f.blocked).length : S.game.players - 1) / 2) + 1;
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
// fotos calentes que esperen el vistiplau del Caganer (només les veu l'organitzador, i sense saber de qui són)
let thawQueue = { key: '', list: [] };
async function loadThawQueue() {
  const n = admin && A?.nevada, key = n?.wait ? `${n.id}:${n.waitKey}` : '';
  if (key === thawQueue.key) return;
  const list = key ? await api('pes_admin_thaw_photos', { p_admin: admin }).catch(() => null) : [];
  thawQueue = list ? { key, list } : { key: '', list: [] };
}
const thawQueueHTML = () => thawQueue.list.length ? `<div class="tqueue">${thawQueue.list.map(p => `<div class="tq"><img src="${esc(p.photo)}" alt="Foto per aprovar"><input data-tqmsg="${p.id}" maxlength="120" value="" placeholder="Digues-li alguna cosa…" aria-label="Missatge per a qui ha enviat la foto"><div class="row"><button class="btn sm" data-act="tq-ok" data-id="${p.id}">🔥 Crema!</button><button class="btn sm ghost" data-act="tq-no" data-id="${p.id}">🥶 Això és fred</button></div></div>`).join('')}</div>` : '';
// Fotos plegades dins d'una notícia (concurs acabat, neu fosa): es baixen només quan algú les obre
const openAlb = new Set(), albums = {};
const albumGrid = list => `<div class="cgrid">${[...list].sort((a, b) => (b.votes || 0) - (a.votes || 0)).map(p => `<div class="cph ${p.figure ? 'win' : ''}"><img src="${esc(p.photo)}" alt="Foto"><span>${p.figure ? `🏆 ${esc(fig(p.figure).name)} · ` : ''}${p.votes != null ? `${p.votes} ${p.votes === 1 ? 'vot' : 'vots'}` : ''}${p.mine ? `${p.votes != null ? ' · ' : ''}La teva` : p.votes == null ? '🔥' : ''}</span></div>`).join('')}</div>`;
const albumBody = id => { const a = albums[id]; return Array.isArray(a) ? albumGrid(a) : `<p class="small muted">${a === 'error' ? 'No s’han pogut carregar. Plega-ho i torna-ho a obrir.' : 'Carregant les fotos…'}</p>`; };
const albumHTML = f => f.album ? `<details class="alb" data-album="${f.id}" ${openAlb.has(String(f.id)) ? 'open' : ''}><summary>📷 Mira les fotos</summary><div data-albody="${f.id}">${openAlb.has(String(f.id)) ? albumBody(f.id) : ''}</div></details>` : '';
async function toggleAlbum(el) {
  const id = el.dataset.album; if (!el.open) { openAlb.delete(id); return; }
  openAlb.add(id); if (id === 'neu' || albums[id] === 'carrega') return;
  const paint = () => { const b = document.querySelector(`[data-albody="${id}"]`); if (b) b.innerHTML = albumBody(id); };
  if (Array.isArray(albums[id])) { if (!el.querySelector('.cgrid')) paint(); return; }
  albums[id] = 'carrega'; paint();
  albums[id] = await api('pes_album', { p_token: token, p_feed: +id }).catch(() => 'error'); paint();
}
const thawGrid = () => `<div class="cgrid">${thawPhotos.list.map(p => `<div class="cph"><img src="${esc(p.photo)}" alt="Foto calenta"><span>${p.mine ? 'La teva' : '🔥'}</span></div>`).join('')}</div>`;

// ---------- animacions de la nevada ----------
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const tra = (a, b) => a + Math.random() * (b - a);
// neu que cau: fora de #app perquè no torni a començar cada cop que es redibuixa
function flakes(on) {
  const el = $('#flakes');
  if (!on) { el?.remove(); return; }
  if (el) return;
  document.body.insertAdjacentHTML('beforeend', `<div id="flakes" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${tra(-5, 100).toFixed(1)}%;--s:${(i % 5 ? tra(3, 7) : tra(9, 14)).toFixed(1)}px;--x:${tra(-40, 70).toFixed(0)}px;--t:${tra(6, 14).toFixed(1)}s;--d:-${tra(0, 14).toFixed(1)}s;--o:${tra(.45, .95).toFixed(2)}"></i>`).join('')}</div>`);
}
function bigFx(cls, html, ms) {
  if (calm()) return;
  $('#bigfx')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="bigfx" class="${cls}" aria-hidden="true">${html}</div>`);
  const el = $('#bigfx'); setTimeout(() => el.remove(), ms);
}
const bits = (n, cls, e = '') => Array.from({ length: n }, () => `<i class="${cls}" style="left:${tra(0, 100).toFixed(1)}%;top:${tra(0, 100).toFixed(1)}%;--d:${tra(0, .9).toFixed(2)}s;--s:${tra(.6, 1.5).toFixed(2)}">${e}</i>`).join('');
const stormFx = () => bigFx('fx-storm', `<div class="frost"></div>${bits(26, 'gust', '❄')}<b>NEVADA!</b>`, 3600);
const thawFx = () => bigFx('fx-thaw', `<div class="frost"></div><div class="warm"></div>${bits(22, 'drop')}<b>Desglaçat!</b>`, 3600);
function hitFx(k) {
  bigFx('fx-hit', `<div class="splat">${Array.from({ length: 9 }, (_, i) => `<i style="--a:${i * 40 + tra(-12, 12) | 0}deg;--r:${tra(18, 34).toFixed(0)}vmin;--z:${tra(10, 24).toFixed(0)}vmin"></i>`).join('')}</div><b>PLAF!${k > 1 ? `<br>×${k}` : ''}</b>`, 2800);
  if (!calm()) { $('#app').classList.add('shake'); setTimeout(() => $('#app').classList.remove('shake'), 600); navigator.vibrate?.([60, 40, 120]); }
}
// cada cosa surt un sol cop per mòbil: comença a nevar, et toca una bola, es desglaça
function snowFx() {
  if (document.hidden || !S) return;
  const n = neu(), was = LS.get('snowFx');
  if (n) {
    const hits = n.balls?.[S.me.figure] || 0, fresh = was?.id !== n.id, had = fresh ? 0 : was.hits;
    if (!fresh && hits === had) return;
    LS.set('snowFx', { id: n.id, hits });
    if (fresh) stormFx();
    if (hits > had) setTimeout(() => hitFx(hits - had), fresh ? 3700 : 0);
  } else if (was) { LS.del('snowFx'); if (playing()) thawFx(); }
}
// la bola vola des de baix fins a la figura que has triat i s'hi esclafa
function throwBall(target) {
  if (!target || calm()) return;
  const r = target.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .4, x0 = innerWidth / 2, y0 = innerHeight + 60;
  const b = document.createElement('div'); b.className = 'flyball'; b.setAttribute('aria-hidden', 'true'); document.body.append(b);
  const at = (px, py, s, deg) => `translate(${px}px,${py}px) scale(${s}) rotate(${deg}deg)`;
  b.animate([{ transform: at(x0, y0, 2.6, 0) }, { transform: at((x0 + x) / 2, Math.min(y, y0) - 90, 1.7, 260), offset: .6, easing: 'ease-in' }, { transform: at(x, y, .9, 480) }], { duration: 650, easing: 'ease-out', fill: 'forwards' }).onfinish = () => {
    b.remove();
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('div'); p.className = 'flybit'; p.setAttribute('aria-hidden', 'true'); document.body.append(p);
      const a = tra(0, 6.28), d = tra(30, 95), s = tra(.5, 1.6);
      p.animate([{ transform: at(x, y, s, 0), opacity: 1 }, { transform: at(x + Math.cos(a) * d, y + Math.sin(a) * d + 30, s * .3, 0), opacity: 0 }], { duration: tra(450, 800), easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => p.remove();
    }
  };
}
function nevadaCard() {
  const n = neu(); if (!n || jailed()) return '';
  const h = Math.max(0, Math.ceil((new Date(n.until) - Date.now()) / 36e5)), left = Math.max(0, n.need - n.photos);
  const ball = `<p class="small"><b>Llança boles de neu</b> a qui vulguis, totes les que vulguis. Ningú no sabrà que has estat tu${n.myBalls ? ` (ja n’has llançat ${n.myBalls})` : ''}:</p><div class="minigrid">${S.figures.filter(f => !f.mine).map(f => `<button class="mini-f" data-act="bola" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}</span></button>`).join('')}</div>`;
  return `<div class="card k nevada" style="--k:#7cc6ff">${kindTag('nevada', 'per a tothom')}<h3>❄️ El pessebre està glaçat</h3>
    <p class="small">La neu tapa les pistes, el tron està glaçat${S.me.throne && !S.me.throne.used ? ' (la teva putada t’espera fins que es desglaci)' : ''} i els aliats no es poden escriure. Es fon sol d’aquí ${h <= 1 ? 'menys d’una hora' : `${h} hores`}… o abans, si arriben prou fotos calentes.</p>
    <div class="melt" style="--p:${Math.min(100, n.photos / n.need * 100)}%"><i></i><span>🔥</span></div>
    <p><b>${n.photos} de ${n.need}</b> fotos aprovades${left ? ` · en falten ${left}` : ''}</p>
    ${n.mine === 'espera' ? '<p class="hint">👀 El Caganer s’està mirant la teva foto. Si la troba prou calenta, la publicarà i comptarà.</p>' : n.mine === 'no' ? `<p class="hint">🥶 ${n.reply ? `El Caganer diu: <b>«${esc(n.reply)}»</b>` : 'El Caganer diu que la teva foto no és prou calenta.'} Envia’n una altra!</p>` : n.mine === 'ok' ? `<p class="hint">🔥 La teva foto està aprovada. ${n.reply ? `El Caganer diu: <b>«${esc(n.reply)}»</b>` : 'Ben fet!'}</p>` : ''}
    ${n.mine === 'ok' ? '' : `<div class="row"><label class="btn sm">📷 ${n.mine === 'espera' ? 'Canvia la teva foto' : n.mine === 'no' ? 'Envia’n una altra' : 'Envia una foto calenta'}<input type="file" accept="image/*" capture="environment" data-act="tphoto" hidden></label>${SIM ? '<button class="btn sm ghost" data-act="demo-tphoto">Usa una foto de prova</button>' : ''}</div>
    <p class="small muted">Un cafè, una manta, l’estufa, una sopa, la calefacció… Que no se’t vegi la cara. El Caganer la mira abans de publicar-la, i no sap de qui és.</p>`}
    ${thawPhotos.list.length ? `<details class="alb" data-album="neu" ${openAlb.has('neu') ? 'open' : ''}><summary>📷 Mira les fotos aprovades (${thawPhotos.list.length})</summary>${thawGrid()}</details>` : ''}
    ${ball}</div>`;
}
let contestPhotos = { key: '', list: [] };
async function loadContestPhotos() {
  const c = S?.contest, key = c?.status === 'vota' ? `${c.id}:${c.status}` : '';
  if (key === contestPhotos.key) return;
  contestPhotos = { key, list: key ? await api('pes_contest_photos', { p_token: token }).catch(() => []) : [] };
}
const demoPhoto = label => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="400" height="280" fill="#f3efe6"/><circle cx="200" cy="115" r="62" fill="hsl(${Math.random() * 360 | 0},60%,70%)"/><text x="200" y="265" font-size="18" text-anchor="middle" font-family="sans-serif">${label}</text></svg>`)));
const contestPhotoBtn = () => `<div class="row"><label class="btn sm">📷 ${S.contest?.sent ? 'Canvia la foto' : 'Fes la foto'}<input type="file" accept="image/*" capture="environment" data-act="cphoto" hidden></label>${SIM ? '<button class="btn sm ghost" data-act="demo-cphoto">Usa una foto de prova</button>' : ''}</div>`;
function contestGrid() {
  const c = S.contest, list = contestPhotos.list;
  return `<div class="cgrid">${list.map(p => `<button class="cph ${c.myVote === p.id ? 'on' : ''}" ${p.mine ? 'disabled' : `data-act="cvote" data-id="${p.id}"`}>
    <img src="${esc(p.photo)}" alt="Foto del concurs"><span>${p.mine ? 'La teva' : c.myVote === p.id ? '✓ El teu vot' : 'Vota-la'}</span></button>`).join('')}</div>`;
}
function contestCard(inBubble) {
  const c = S.contest; if (!c || c.status === 'fet' || jailed()) return ''; // acabat: les fotos són plegades a la notícia del resultat
  const head = `<div class="card k" style="--k:${KIND.concurs.c}">${kindTag('concurs')}<h3>🏆 Concurs del tron</h3><p class="order">${esc(c.text)}</p>`;
  if (c.status === 'fotos') return inBubble ? '' : `${head}<p class="small">${c.sent ? '✓ La teva foto ja hi és.' : 'Encara no has enviat la teva foto.'} De moment n’hi ha ${c.photos}. Quan l’organitzador ho digui, es vota.</p>${playing() ? contestPhotoBtn() : ''}</div>`;
  return inBubble ? '' : `${head}<p class="small">${c.myVote != null ? 'Ja has votat. Pots canviar el vot fins que es tanqui.' : 'Tria la millor foto. La teva no la pots votar.'}</p>${contestGrid()}</div>`;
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
  return S.feed.length ? `<div class="card"><h3>El Caganer informa</h3>${S.feed.filter((f, i) => i < 20 || f.album).map(f => { const k = feedKind(f); return `<div class="post k" style="--k:${KIND[k].c}">${kindTag(k)}${esc(f.text)}${albumHTML(f)}${f.vote && !done.has(f.vote.attack) && done.add(f.vote.attack) ? `<div class="vote"><img src="${esc(f.vote.photo)}" alt="Foto del repte"><span class="small">${esc(f.vote.rescat)} · ${voteLeft(f.vote)}</span>
      ${f.vote.isMe || jailed() ? `<span class="small">Vots: ${f.vote.yes} sí · ${f.vote.no} no</span>` : `<div class="chips"><button class="chip ${f.vote.mine === true ? 'on' : ''}" data-act="vote" data-id="${f.vote.attack}" data-y="1">👍 Lliure (${f.vote.yes})</button><button class="chip ${f.vote.mine === false ? 'on' : ''}" data-act="vote" data-id="${f.vote.attack}" data-y="0">👎 Que repeteixi (${f.vote.no})</button></div>`}</div>` : ''}</div>`; }).join('')}</div>` : '';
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
  ${contestCard(a?.kind === 'concurs')}
  ${feedHTML(a?.vote) || '<div class="card"><h3>El Caganer informa</h3><p class="small muted" style="margin:0">Encara no ha passat res. De moment…</p></div>'}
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

// L'aposta: es tria un nom i no compta fins que es toca el botó (betPick = el que has triat i encara no has enviat)
let betPick = null;
function betCard(f) {
  const done = S.me.guess, pick = betPick ?? done ?? '', same = !pick || pick === done, who = S.roster.find(p => p.id === done);
  return `<div class="card"><h3>🎯 La teva aposta</h3><p class="small muted">Qui s'amaga darrere ${esc(figl(f.figure))}?</p>
    ${who ? `<p class="small">✅ Has apostat per <b>${esc(who.name)}</b>. La pots canviar mentre duri el joc.</p>` : ''}
    <p class="small muted">💩 El dia del sopar, qui falla fa <b>una penitència</b>. Qui no aposta, <b>dues</b>.</p>
    <select data-act="guess" aria-label="Aposta"><option value="">Encara no ho sé</option>${S.roster.map(p => `<option value="${esc(p.id)}" ${pick === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
    <button class="btn wide" style="margin-top:10px" data-act="guess-send" ${same ? 'disabled' : ''}>${done ? 'Canvia l’aposta' : '🎯 Envia l’aposta'}</button></div>`;
}
function investiga() {
  const f = S.figures.find(x => x.figure === S.me.targetFigure), inv = S.investiga || {};
  if (!f) return '';
  if (jailed()) return caganer('caganer-tron', rescueUI(), 'vota', true);
  return `<h2>Investiga</h2><p class="muted">Has triat aquesta figura. Qui s'hi amaga és a qui faràs el regal.</p>
  <div class="solo">${figCard(f, { tag: 'La teva' })}</div>
  ${S.confirm ? `<div class="who"><span class="muted">S'hi amaga</span><div class="name">${esc(S.confirm.name)}</div><div class="wishcard">${wishView(parseWish(S.confirm.wish))}</div></div>` : ''}
  ${clueList(f)}
  ${inv.order ? `<div class="card spy"><h3>🕵️ Vigila a la quedada</h3><p>Aquesta figura ha de fer: <b>${esc(inv.order.text)}</b></p><p class="small muted">Qui ho fa, és ella.${inv.order.done === true ? ' Diu que l’ha complerta.' : inv.order.done === false ? ' No l’ha complerta!' : ''}</p></div>` : ''}
  ${askCard(inv)}
  ${unlocked('aposta') ? betCard(f) : ''}`;
}

// Pregunta personal de sí o no: l'organitzador l'obre per a tothom o accepta qui la demana
function askCard(inv) {
  const me = S.me, req = me.askReq, list = inv.questions || [];
  if (!me.askCredits && !unlocked('pregunta') && !list.length) return '';
  const have = `<p class="credits ${me.askCredits ? 'on' : ''}">❓ ${me.askCredits ? `Tens <b>${saved(me.askCredits)}</b>` : 'No tens cap pregunta guardada'}</p>`;
  const body = have + (me.askCredits > 0 ? `<p class="small muted">Fes-la ara o guarda-la per quan vulguis: no caduca.</p><form data-form="ask" class="row"><input name="q" maxlength="200" required placeholder="Ex.: Portes ulleres?" style="flex:1" aria-label="Pregunta"><button class="btn sm">Pregunta</button></form>`
    : req?.status === 'pending' ? '<p class="small muted">Has demanat fer una pregunta. El Caganer s’ho està pensant…</p>'
    : unlocked('pregunta') ? `${req?.status === 'denied' ? `<p class="small">L’últim cop el Caganer et va dir: «${esc(req.reply)}»</p>` : ''}<button class="btn sm" data-act="ask-req">Demana fer una pregunta</button>` : '');
  return `<div class="card k" style="--k:${KIND.personal.c}">${kindTag('personal')}<h3>Pregunta-li</h3>${body}${qaList(list)}</div>`;
}

const qaList = list => list.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : 'esperant…'}</b></div>`).join('');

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
  ${jailed() ? caganer('caganer-tron', rescueUI(), 'vota', true) : ''}
  <div class="solo">${figCard(f, { tag: 'Tu' })}</div>
  ${clueList(f)}
  ${me.order ? `<div class="card spy"><h3>🕵️ La teva ordre secreta</h3><p>Has de fer: <b>${esc(me.order.text)}</b></p><p class="small muted">${me.order.done == null ? 'Qui t’ha triat (i els seus aliats) també la sap: et vigilarà a la propera quedada. Fes-la sense que es noti massa!' : me.order.done ? 'Complerta!' : 'No complerta: caca al cap!'}</p></div>` : ''}
  ${S.toReply.length ? `<div class="card"><h3>Preguntes que t'han fet</h3>${S.toReply.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : '…'}</b></div>`).join('')}</div>` : ''}
  ${S.game.status === 'revealed' ? (me.wish ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}</div>` : '') : unlocked('carta') || S.confirm ? (me.wish && !wishEdit ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}<button class="btn sm ghost" data-act="wish-edit">Canvia-la</button></div>` : wishForm(w)) : `<div class="card locked"><h3>💌 Carta de desitjos</h3><p class="small muted" style="margin:0">El Caganer l'obrirà més endavant.</p></div>`}
  ${setupCard()}`;
}
// Aliats: cadascú en tria un (o més, si l'organitzador n'hi regala) i pot acceptar tots els que el triïn. No sabeu qui sou, però parleu
// lliurement i veus les pistes de la figura que investiga el teu aliat… si no és un traïdor: aleshores veus una figura falsa.
// Nota sota d'un aliat: si l'estàs traint (i el botó per aturar-ho, passades 24 hores) o si t'ha estat mentint
function trapNote(a) {
  if (a.lied) return `<p class="hint">🐍 <b>T’ha estat mentint!</b> Et deia que investigava ${esc(figl(a.lied))}. La de veritat és la d’aquí sota.</p>`;
  if (!a.trap?.since) return ''; const end = new Date(+new Date(a.trap.since) + 864e5), k = 'betray-stop' + a.trap.id;
  return `<p class="hint">🐍 <b>L’estàs enganyant</b> (va començar ${ago(a.trap.since)}). Es pensa que investigues una altra figura: no te’n vagis de la llengua! ${end <= Date.now() ? 'Si ho atures, sabrà que has estat tu.' : `Ho podràs aturar a partir de ${esc(end.toLocaleString('ca', { weekday: 'long', hour: '2-digit', minute: '2-digit' }))}.`}</p>${end <= Date.now() ? `<button class="btn sm ghost" data-act="betray-stop" data-id="${a.trap.id}">${armed === k ? 'Segur? Toca de nou' : 'Atura la traïció'}</button>` : ''}`;
}
// El que el teu aliat sap de la seva figura, a més de les pistes: les preguntes de sí o no i l'ordre secreta
function allyExtra(a) {
  return `${a.questions?.length ? `<div class="card k" style="--k:${KIND.personal.c}">${kindTag('personal')}<h3>El que li han preguntat</h3>${qaList(a.questions)}</div>` : ''}
  ${a.order ? `<div class="card spy"><h3>🕵️ La seva ordre secreta</h3><p>Aquesta figura ha de fer: <b>${esc(a.order.text)}</b></p>${a.order.done == null ? '' : `<p class="small muted">${a.order.done ? 'Diu que l’ha complerta.' : 'No l’ha complerta!'}</p>`}</div>` : ''}`;
}
// Cada aliança és un xat: la pestanya és la llista i, en tocar-ne una, s'hi entra (el xat o el que sap de la seva figura)
let allyChat = null, allySec = 'xat';
const chatLast = a => a.msgs[a.msgs.length - 1];
const chatSeen = a => LS.get('seenChats', {})[a.id] || LS.get('seenAlly', '');
const chatNew = a => a.status === 'accepted' ? a.msgs.filter(m => !m.me && m.at > chatSeen(a)).length : 0;
function allyTags(a) {
  const t = (c, l) => `<span class="atag ${c}">${l}</span>`;
  return (a.trap ? t('trap', '🐍 L’enganyes') : a.lied ? t('trap', '🐍 T’ha enganyat') : t('', '🤝 Aliat')) + (a.muted ? t('mute', '🔇 Silenciat') : '') + (a.mutedMe ? t('mute', '🔇 T’ha silenciat') : '');
}
function chatRow(a) {
  const m = chatLast(a), n = chatNew(a);
  return `<button class="ci" data-act="chat-open" data-id="${a.id}">${img(a.other)}<span class="ci-t"><b>${esc(fig(a.other).name)}</b><span class="ci-m">${m ? `${m.me ? 'Tu: ' : ''}${esc(m.body)}` : 'Encara no us heu dit res.'}</span><span class="atags">${allyTags(a)}</span></span><span class="ci-r">${m ? `<small>${ago(m.at)}</small>` : ''}${n ? `<span class="ci-n">${n > 99 ? '99+' : n}</span>` : ''}</span></button>`;
}
function chatView(a) {
  const live = playing(), name = esc(fig(a.other).name), f = a.targetFigure && S.figures.find(x => x.figure === a.targetFigure), mine = f && f.figure === S.me.figure, sec = f ? allySec : 'xat';
  const write = !live ? '' : a.muted ? `<p class="hint">🔇 <b>Has silenciat aquesta aliança.</b> No us podeu escriure fins que la tornis a activar. ${name} ho veu al seu xat.</p>`
    : a.mutedMe ? `<p class="hint">🔇 <b>${name} ha silenciat l’aliança.</b> No us podeu escriure fins que la torni a activar.</p>`
    : neu() ? '<p class="small muted">❄️ Els missatges s’han glaçat pel camí. Quan es desglaci el pessebre us podreu tornar a escriure.</p>'
    : `<form class="row" data-form="say" data-id="${a.id}"><input name="body" maxlength="600" required placeholder="Escriu-li" style="flex:1" aria-label="Missatge"><button class="btn sm">Envia</button></form>`;
  return `<div class="chead"><button class="bell" data-act="chat-close" aria-label="Torna als aliats">←</button>${img(a.other)}<div class="ci-t"><h2>${name}</h2><span class="atags">${allyTags(a)}</span></div>
    ${live ? `<button class="btn sm ghost" data-act="ally-mute" data-id="${a.id}" data-on="${a.muted ? '' : 1}">${a.muted ? '🔔 Activa' : '🔇 Silencia'}</button>` : ''}</div>
  ${trapNote(a)}
  ${f ? `<div class="chips"><button class="chip ${sec === 'xat' ? 'on' : ''}" data-act="chat-sec" data-k="xat">💬 Xat</button><button class="chip ${sec === 'pistes' ? 'on' : ''}" data-act="chat-sec" data-k="pistes">🔍 Què investiga</button></div>` : ''}
  ${sec === 'xat' ? `<div class="card"><div class="chat big">${a.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.body)}</div>`).join('') || '<p class="small muted">Encara no us heu dit res.</p>'}</div>${write}</div>`
    : `<h3 class="sub">🔍 La figura que investiga ${name}</h3>${mine ? caganer('caganer-riu', 'Ep… aquestes pistes et sonen? 😏', null) : ''}<div class="solo">${figCard(f, { tag: mine ? 'Tu!' : 'Del teu aliat' })}</div>${clueList(f)}${allyExtra(a)}`}`;
}
function aliats() {
  if (jailed()) return `<h2>Aliats</h2>${caganer('caganer-tron', rescueUI(), 'vota', true)}<p class="small muted">Des de la garjola no pots parlar amb els aliats, ni triar-ne, ni enganyar ningú. Quan surtis ho trobaràs tot aquí.</p>`;
  const live = playing(), by = (x, y) => (chatLast(y)?.at || '').localeCompare(chatLast(x)?.at || '') || y.id - x.id;
  const acc = S.alliances.filter(a => a.status === 'accepted').sort(by), inc = S.alliances.filter(a => a.status === 'pending' && !a.mine), out = S.alliances.filter(a => a.status === 'pending' && a.mine);
  const open = acc.find(a => a.id === allyChat); if (open) return chatView(open);
  allyChat = null;
  const taken = new Set(S.alliances.map(a => a.other)), free = S.me.allySlots - S.me.allyUsed, good = acc.filter(a => !a.trap), bad = acc.filter(a => a.trap);
  const trapped = new Set(S.alliances.filter(a => a.trap).map(a => a.other)), friends = new Set(acc.map(a => a.other));
  // per trair val qualsevol (també qui ja és aliat), menys qui ja estàs enganyant
  const grid = (act, out = taken, sub = () => '') => `<div class="minigrid">${S.figures.filter(f => !f.mine && !out.has(f.figure)).map(f => `<button class="mini-f" data-act="${act}" data-fig="${esc(f.figure)}">${img(f.figure)}<span>${esc(fig(f.figure).name)}${sub(f.figure)}</span></button>`).join('')}</div>`;
  const help = '<b>Tria un aliat</b>, i accepta els que et triïn a tu. No sabeu qui sou, però veuràs tot el que sap de la figura que investiga (pistes, preguntes de sí o no i ordre secreta), i ell el mateix de la teva. Si hi surt la teva cara, és qui et fa el regal. 👀';
  return `<h2>Aliats</h2>
  ${acc.length ? '' : caganer('caganer-riu', help, 'aliats', true)}
  ${live && S.hunting ? `<div class="card"><h3>🐍 Tria a qui enganyes${S.hunting > 1 ? ` (${S.hunting})` : ''}</h3><p class="small muted">Pots enganyar qui vulguis. Si encara no és aliat teu, li arribarà una proposta normal i corrent. Si ja ho és (🤝), comences a enganyar-lo ara mateix i sense cap avís, però ull: ja ha vist la teva figura de veritat i pot notar que ha canviat.</p>${grid('betray-pick', trapped, f => friends.has(f) ? '<br>🤝' : '')}</div>` : ''}
  ${inc.map(a => `<div class="card"><p><b>${esc(fig(a.other).name)}</b> vol ser el teu aliat.</p><div class="row"><button class="btn sm" data-act="ally-yes" data-id="${a.id}">Accepta</button><button class="btn sm ghost" data-act="ally-no" data-id="${a.id}">No</button></div></div>`).join('')}
  ${good.length ? `<h3 class="sub">🤝 Els teus aliats</h3><div class="clist">${good.map(chatRow).join('')}</div>` : ''}
  ${bad.length ? `<h3 class="sub">🐍 A qui enganyes</h3><div class="clist">${bad.map(chatRow).join('')}</div>` : ''}
  ${out.length ? `<div class="card"><h3>Esperant resposta</h3>${out.map(a => `<div class="row" style="align-items:center"><span style="flex:1">${esc(fig(a.other).name)}</span><button class="btn sm ghost" data-act="ally-cancel" data-id="${a.id}">Retira la proposta</button></div>`).join('')}</div>` : ''}
  ${live && free > 0 ? `<h3 class="sub">🤝 ${free > 1 ? `Pots triar ${free} aliats` : 'Pots triar un aliat'}</h3>${grid('ally')}<p class="small muted">Toca una figura per proposar-li aliança.</p>` : ''}
  ${live && free <= 0 ? '<p class="small muted">Ja has triat. Encara pots acceptar qui et triï a tu.</p>' : ''}
  ${acc.length ? `<details class="card"><summary>Com funcionen els aliats?</summary><p class="small">${help}</p></details>` : ''}`;
}
function revealHTML() {
  const list = W ? W.players.map(p => ({ figure: p.figure, name: p.name, santa: p.santa, guessed: p.guessed })) : S.reveal;
  return `${caganer('caganer-tron', `<b>Es gira el pessebre!</b> Mireu qui collons s’amagava darrere cada figura.<br><br>${esc(FINAL)}`, 'historia')}
  <button class="btn red wide w-btn" data-act="wrap-open" ${W ? '' : 'disabled'}>🎬 ${LS.get('wrapSeen') ? 'Torna a veure el Wrapped' : 'Mira el Wrapped del Caganer'}</button>
  <h3 class="sub">Totes les figures</h3><p class="small muted" style="margin:0 0 6px">${W ? 'Toca una figura per veure totes les seves respostes.' : 'Carregant les respostes…'}</p>
  <div class="grid">${list.map((r, i) => `<button class="fcard flip w-card" data-act="wfig" data-fig="${esc(r.figure)}" style="animation-delay:${0.2 + i * 0.15}s"><div class="fstage">${img(r.figure)}</div><span class="fname">${esc(fig(r.figure).name)}</span><span class="who-is">${esc(r.name)}</span><span class="small muted">regal de ${esc(r.santa || '?')}${r.guessed ? ' · ho va endevinar!' : ''}</span></button>`).join('')}</div>`;
}

// ---------- Wrapped del sopar ----------
// Quan es gira el pessebre: un resum a pantalla completa, a l'estil del Wrapped de l'Spotify.
// Les diapositives avancen soles (o tocant), i a sota de tot hi ha totes les figures amb totes les respostes.
let W = null, wrapFail = false, wrapBusy = false, wrapS = null, wrapI = -1;
async function loadWrapped() {
  if (W || wrapBusy || wrapFail || S?.game.status !== 'revealed') return;
  wrapBusy = true;
  try { W = await api('pes_wrapped', { p_token: token }); } catch { wrapFail = true; } finally { wrapBusy = false; }
  if (!W) return;
  render();
  if (!LS.get('wrapSeen')) openWrap(); // el primer cop surt sol
}
const andJoin = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' i ' + a.at(-1);
const dur = s => s < 60 ? `${s} segons` : s < 3600 ? `${Math.round(s / 60)} minuts` : s < 86400 ? `${Math.round(s / 3600)} hores` : `${Math.round(s / 86400)} dies`;
const sumO = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const best = (list, val) => { const v = list.map(val), m = Math.max(0, ...v); return m > 0 ? list.filter((_, i) => v[i] === m) : []; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const PUT = { bloqueig: ['🔒', 'bloquejos'], caca: ['💩', 'caques al cap'], rumor: ['🗣️', 'rumors'], esquirol: ['🐿️', 'veus d’esquirol'], robar: ['🦹', 'preguntes robades'] };
const BG = [['#c8323a', '#4a0b16'], ['#3a86ff', '#14213f'], ['#ffb347', '#e5488a'], ['#00a896', '#0b3d3a'], ['#9b5de5', '#2b0b4f'], ['#ff8c42', '#7d1a21'],
  ['#2a9d4a', '#0b2a14'], ['#4fa8f0', '#1b3a6b'], ['#a1887f', '#2e1b14'], ['#e5488a', '#3a0b2a']];
const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
// qui guanya un premi: la figura, que es gira i ensenya qui era
const wWho = (ps, sub) => `<div class="w-who">${ps.slice(0, 4).map((p, i) => `<div class="w-fig" style="--d:${0.6 + i * 0.3}s"><div class="w-flip"><div class="w-face">${img(p.figure)}</div></div><b>${esc(fig(p.figure).name)}</b><span class="w-real" style="--d:${1.3 + i * 0.3}s">${esc(p.name)}</span></div>`).join('')}</div>${sub ? `<p class="w-sub up" style="--d:${1.6 + Math.min(ps.length, 4) * 0.3}s">${sub}</p>` : ''}`;
const kick = t => `<p class="w-kick up">${t}</p>`;
const aFig = f => { const l = figl(f); return l.startsWith('el ') ? 'Al ' + l.slice(3) : l.startsWith('l’') ? 'A l’' + l.slice(2) : 'A ' + l; };
const letters = (t, d0 = 0.15) => { let i = 0; return t.split('\n').map(line => line.split(' ').map(w => `<span class="w-w">${[...w].map(c => `<span class="w-l" style="--d:${(d0 + i++ * 0.06).toFixed(2)}s">${esc(c)}</span>`).join('')}</span>`).join(' ')).join('<br>'); };

// Les penitències de les apostes: una per a qui ha fallat, dues per a qui no ha apostat. Només si algú ha apostat.
// Surten a l'atzar però segons l'id de cadascú, així tots els mòbils ensenyen les mateixes.
const hash = s => [...String(s)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
function penitSlides(P, add) {
  if (!P.some(p => p.bet)) return;
  const bad = P.filter(p => !p.guessedMine).sort((a, b) => !!b.bet - !!a.bet || (a.id < b.id ? -1 : 1)); if (!bad.length) return;
  const seed = P.map(p => p.id).sort().join(), bag = PENITENCIES.map(t => [hash(seed + t), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let n = 0; const next = () => bag[n++ % bag.length], list = bad.map(p => ({ p, t: p.bet ? [next()] : [next(), next()] }));
  for (let i = 0; i < list.length; i += 5) { const part = list.slice(i, i + 5);
    add(`${kick('💩 Penitències')}<p class="w-sub up" style="--d:.2s">Qui falla l’aposta, la paga. Qui no ha apostat, doble.</p><div class="w-asks">${part.map(({ p, t }, j) => `<div class="up" style="--d:${0.5 + j * 0.5}s">${img(p.figure)}<div><span>💩 ${esc(p.name)} · ${p.bet ? 'ha fallat' : 'no ha apostat'}</span>${t.map(x => `<b>${esc(x)}</b>`).join('')}</div></div>`).join('')}</div>`, 9000,
      { fx: '💩', snd: 'fart', card: { kick: '💩 Penitències', figs: part.slice(0, 4).map(x => x.p), sub: `Els toca penitència per l’aposta: ${andJoin(part.map(x => x.p.name))}.` } }); }
}

// Cada diapositiva: el que es veu (html), quant dura (ms), els efectes (fx) i la imatge per compartir (card)
function wrapSlides() {
  const P = W.players, T = W.totals, Q = W.questions, out = [];
  let bi = 0; const add = (html, ms = 7000, o = {}) => out.push({ bg: BG[bi++ % BG.length], html, ms, ...o });
  const days = Math.max(1, Math.round((Date.now() - new Date(W.started)) / 864e5)), puts = sumO(T.attacks);
  const award = (k, ps, sub, fx = 'confetti', q) => add(`${kick(k)}${wWho(ps, sub)}`, 0, { fx, guess: q ? { kick: k, q, ans: ps.map(p => p.figure) } : null, card: { kick: k, figs: ps, sub: strip(sub) } });

  add(`${kick('El Pessebre dels Secrets')}<h1 class="w-big w-title">${letters('WRAPPED\nDEL CAGANER')}</h1><div class="w-cag">${img('caganer-riu')}</div>
    <p class="w-sub up" style="--d:1.6s">${days} dies espiant-vos. Ho tinc tot apuntat. Seieu, que comença.</p>`, 7000,
    { fx: '💩', card: { kick: 'El Pessebre dels Secrets', big: 'WRAPPED\nDEL CAGANER', pic: 'caganer-riu', sub: `${days} dies espiant-vos. Ho tinc tot apuntat.` } });

  const nums = [[P.length, 'figures al pessebre'], [Q.length, 'preguntes del Caganer'], [T.answers, 'respostes'], [T.audios, 'àudios gravats'], [puts, 'putades'], [T.asked, 'preguntes de sí o no'], [T.msgs, 'missatges entre aliats'], [T.photos, 'fotos de concurs'], [T.chapters, 'capítols de la història']].filter(x => x[0]).slice(0, 8);
  add(`${kick('Els números del Nadal')}<div class="w-nums">${nums.map(([v, l], i) => `<div class="up" style="--d:${0.3 + i * 0.22}s"><b data-n="${v}">0</b><span>${l}</span></div>`).join('')}</div>`, 8500,
    { fx: '✨', snd: 'tick', card: { kick: 'Els números del Nadal', nums } });

  // les preguntes d'opcions: la més unànime, la més repartida i qui va anar sol
  const poll = q => { const got = P.map(p => [p, p.answers.find(a => a.qdef === q.id)]).filter(x => x[1]);
    return { q, n: got.length, opts: q.opts.map(o => ({ ...o, ps: got.filter(x => x[1].answer === o.t).map(x => x[0]) })).filter(o => o.ps.length).sort((a, b) => b.ps.length - a.ps.length) }; };
  const polls = Q.filter(q => q.kind === 'opcions').map(poll).filter(p => p.n >= 2), ratio = p => p.opts[0].ps.length / p.n;
  const pc = (o, p) => Math.round(o.ps.length / p.n * 100);
  const bars = p => `<h2 class="w-q up" style="--d:.2s">${esc(p.q.q)}</h2><div class="w-bars">${p.opts.map((o, i) =>
    `<div class="w-bar up" style="--d:${0.5 + i * 0.3}s"><div class="w-fill" style="--w:${pc(o, p)}%;--d:${0.8 + i * 0.3}s"></div><span class="w-lab">${o.e || ''} ${esc(o.t)}</span><span class="w-pc">${pc(o, p)}%</span><div class="w-avs">${o.ps.map((x, j) => `<span style="--d:${1.4 + i * 0.3 + j * 0.08}s">${img(x.figure)}</span>`).join('')}</div></div>`).join('')}</div>`;
  const pollCard = (k, p, sub) => ({ kick: k, title: p.q.q, bars: p.opts.map(o => ({ t: `${o.e || ''} ${o.t}`.trim(), pc: pc(o, p), figs: o.ps.map(x => x.figure) })), sub });
  if (polls.length) {
    const srt = [...polls].sort((a, b) => ratio(b) - ratio(a) || b.n - a.n), u = srt[0], d = srt.at(-1);
    const us = ratio(u) === 1 ? 'Unanimitat total. Quina colla més previsible.' : `El ${Math.round(ratio(u) * 100)}% ho té claríssim. La resta, a la seva.`;
    if (ratio(u) > 0.5) add(`${kick('🤝 Tots d’acord (o gairebé)')}${bars(u)}<p class="w-sub up" style="--d:2.4s">${us}</p>`, 0, { guess: { kick: '🤝 Tots d’acord (o gairebé)', q: `${u.q.q} Què va contestar la majoria?`, opts: u.q.opts, ans: u.opts.filter(o => o.ps.length === u.opts[0].ps.length).map(o => o.t) }, card: pollCard('🤝 Tots d’acord (o gairebé)', u, us) });
    if (ratio(d) <= 0.5 && (d !== u || ratio(u) <= 0.5)) add(`${kick('⚔️ La pregunta que us va dividir')}${bars(d)}<p class="w-sub up" style="--d:2.4s">Aquí hi va haver guerra civil al pessebre.</p>`, 9500, { fx: '⚔️', card: pollCard('⚔️ La pregunta que us va dividir', d, 'Aquí hi va haver guerra civil al pessebre.') });
    const lone = shuffle(polls).map(p => p.opts.length > 1 && p.opts.at(-1).ps.length === 1 && p.opts[0].ps.length >= 3 ? { p, o: p.opts.at(-1) } : null).find(Boolean);
    if (lone) { const sub = `De ${lone.p.n} figures, només una va dir «${lone.o.t}». Personalitat o ganes de portar la contrària?`;
      add(`${kick('🦄 Sol contra el món')}<h2 class="w-q up" style="--d:.2s">${esc(lone.p.q.q)}</h2>${wWho([lone.o.ps[0]], esc(sub))}`, 0, { fx: '🦄', guess: { kick: '🦄 Sol contra el món', q: `${lone.p.q.q} Només una figura va dir «${lone.o.t}». Qui?`, ans: [lone.o.ps[0].figure] }, card: { kick: '🦄 Sol contra el món', title: lone.p.q.q, figs: [lone.o.ps[0]], sub } }); }
  }

  // velocitat: la mediana del temps que triga a contestar
  const med = p => { const v = p.answers.map(a => a.secs).filter(x => x != null && x >= 0).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
  const sp = P.filter(p => p.answers.length >= Math.max(1, Math.ceil(Q.length / 2)) && med(p) != null).sort((a, b) => med(a) - med(b));
  if (sp.length >= 2) {
    award('⚡ El dit més ràpid del pessebre', [sp[0]], `Contestava en <b>${dur(med(sp[0]))}</b> de mitjana. Notificacions al màxim i zero vida social.`, '⚡', 'Qui contestava més ràpid les preguntes?');
    award('🐢 La tortuga d’or', [sp.at(-1)], `Trigava <b>${dur(med(sp.at(-1)))}</b> a contestar. Segurament encara està llegint la primera pregunta.`, '🐢', 'Qui trigava més a contestar?');
  }

  const th = best(P, p => p.thrones);
  if (th.length) award('👑 Rei del Tron', th, `${th.length > 1 ? 'Van seure' : 'Va seure'} al meu tron <b>${th[0].thrones} ${th[0].thrones > 1 ? 'vegades' : 'vegada'}</b>. Les meves putades, en mans sense escrúpols.`, '👑', 'Qui va seure més cops al tron del Caganer?');

  if (puts) {
    const kinds = Object.entries(T.attacks).sort((a, b) => b[1] - a[1]);
    add(`${kick('😈 Les putades')}<div class="w-nums">${kinds.map(([k, v], i) => `<div class="up" style="--d:${0.3 + i * 0.25}s"><b><span class="w-e">${(PUT[k] || ['💥'])[0]}</span> <span data-n="${v}">0</span></b><span>${(PUT[k] || ['', k])[1]}</span></div>`).join('')}</div><p class="w-sub up" style="--d:2s">Aquest pessebre no és un lloc segur.</p>`, 8000,
      { fx: '💩', snd: 'fart', card: { kick: '😈 Les putades', nums: kinds.map(([k, v]) => [v, `${(PUT[k] || ['💥'])[0]} ${(PUT[k] || ['', k])[1]}`]), sub: 'Aquest pessebre no és un lloc segur.' } });
    const bad = best(P, p => sumO(p.made)), hit = best(P, p => sumO(p.got));
    if (bad.length) award('🔥 El més cabró del pessebre', bad, `<b>${sumO(bad[0].made)} putades</b>${bad.length > 1 ? ' cadascú' : ''}. ${bad.length > 1 ? 'Us mereixeu' : 'Es mereix'} carbó per a tres Nadals.`, '😈', 'Qui va fer més putades?');
    if (hit.length) award('🎯 La diana', hit, `${hit.length > 1 ? 'Van rebre' : 'Va rebre'} <b>${sumO(hit[0].got)} putades</b>. Algú ${hit.length > 1 ? 'us' : 'li'} té moltes ganes.`, '🎯', 'Qui va rebre més putades?');
  }

  const ch = best(P, p => p.msgs);
  if (ch.length) award('💬 La xerraire oficial', ch, `<b>${ch[0].msgs} missatges</b> als aliats. Això no és investigar, és fer-la petar.`, '💬', 'Qui va escriure més missatges als aliats?');
  const tr = best(P, p => p.betrayals || 0);
  if (tr.length) award('🐍 El Judes del pessebre', tr, `${tr.length > 1 ? 'Van trair' : 'Va trair'} els seus aliats <b>${tr[0].betrayals} ${tr[0].betrayals > 1 ? 'vegades' : 'vegada'}</b>${tr.length > 1 ? ' cadascú' : ''}. Tot per una pregunta de sí o no.`, '🐍', 'Qui va trair els seus aliats?');
  const wins = best(P, p => p.wins);
  if (wins.length) award('🏆 Campions dels concursos', wins, `${wins[0].wins} ${wins[0].wins > 1 ? 'concursos guanyats' : 'concurs guanyat'}. Fotògrafs de talent o vots comprats?`, '📸', 'Qui va guanyar els concursos de fotos?');

  const ords = P.flatMap(p => p.orders.map(o => ({ p, o }))).filter(x => x.o.done != null);
  if (ords.length) {
    const ok = ords.filter(x => x.o.done).length, bad = [...new Set(ords.filter(x => !x.o.done).map(x => x.p))];
    add(`${kick('🕵️ Ordres secretes')}<h1 class="w-big pop"><span data-n="${ok}">0</span><small> de ${ords.length}</small></h1><p class="w-sub up" style="--d:.8s">ordres complertes a les quedades.</p>
      ${bad.length ? `<p class="w-sub up" style="--d:1.4s">💩 Caca al cap per a:</p><div class="w-avrow">${bad.map((p, i) => `<span class="up" style="--d:${1.7 + i * 0.15}s">${img(p.figure)}<b>${esc(p.name)}</b></span>`).join('')}</div>` : '<p class="w-sub up" style="--d:1.4s">Tothom va obeir. Fa por i tot.</p>'}`, 8500,
      { fx: '🕵️', snd: bad.length ? 'fart' : 'fanfare', card: { kick: '🕵️ Ordres secretes', big: `${ok} de ${ords.length}`, sub: 'ordres complertes a les quedades.' + (bad.length ? ` Caca al cap per a: ${andJoin(bad.map(p => p.name))}.` : ' Tothom va obeir.'), figs: bad.slice(0, 4) } });
  }

  const det = P.filter(p => p.guessedMine);
  if (det.length) award('🔍 Detectius de primera', det, `${det.length > 1 ? 'Van endevinar' : 'Va endevinar'} qui s’amagava darrere la seva figura. ${det.length === P.length ? 'Tots! Massa fàcil, aquest any.' : 'La resta, detectius de pa sucat amb oli. Si la penitència d’algú us sembla fluixa, la podeu canviar.'}`, '🔍', 'Qui va endevinar a qui feia el regal?');
  penitSlides(P, add);

  const asked = shuffle(P.flatMap(p => p.asked.filter(x => x.a).map(x => ({ p, ...x })))).slice(0, 3);
  if (asked.length) add(`${kick('❓ Preguntes de sí o no')}<div class="w-asks">${asked.map((x, i) => `<div class="up" style="--d:${0.4 + i * 0.6}s">${img(x.p.figure)}<div><span>${esc(aFig(x.p.figure))}:</span><b>«${esc(x.q)}»</b><i style="--d:${0.9 + i * 0.6}s">${esc(x.a)}</i></div></div>`).join('')}</div>`, 9000,
    { fx: '❓', card: { kick: '❓ Preguntes de sí o no', asks: asked.map(x => ({ f: x.p.figure, q: x.q, a: x.a })) } });

  const au = P.flatMap(p => p.answers.filter(a => a.answer === 'AUDIO').map(a => ({ p, a })));
  if (au.length) { const x = rnd(au), q = Q.find(q => q.id === x.a.qdef);
    const play = `<button class="btn w-play" data-act="listen" data-fig="${esc(x.p.figure)}" data-q="${x.a.qdef}">▶ Escolta-ho</button>`;
    add(`${kick('📻 Ràdio Caganer')}<h2 class="w-q up" style="--d:.2s">${esc(q?.q || '')}</h2>${wWho([x.p], 'Era aquesta veu! Torna-la a escoltar, ara que ja ho saps.')}${play}`, 0,
      { fx: '🎙️', guess: { kick: '📻 Ràdio Caganer', q: 'De qui és aquesta veu?', pre: `<p class="w-sub up" style="--d:.3s">${esc(q?.q || '')}</p>${play}`, ans: [x.p.figure] } }); }

  // la teva targeta, la que fa més ganes de penjar
  const me = P.find(p => p.figure === S.me.figure);
  if (me) {
    const st = [[me.answers.length, 'respostes'], [me.thrones, 'cops al tron'], [sumO(me.made), 'putades fetes'], [sumO(me.got), 'putades rebudes'], [me.msgs, 'missatges'], [me.orders.filter(o => o.done).length, 'ordres complertes']].filter(x => x[0]).slice(0, 4);
    const sub = `Em va fer el regal ${me.santa || '?'}${me.guessedMine ? ' · i vaig endevinar a qui regalava!' : ''}`;
    add(`${kick('🌟 La teva targeta')}${wWho([me])}<div class="w-nums w-mine">${st.map(([v, l], i) => `<div class="up" style="--d:${1.8 + i * 0.2}s"><b data-n="${v}">0</b><span>${l}</span></div>`).join('')}</div><p class="w-sub up" style="--d:2.6s">${esc(sub)}</p>`, 11000,
      { fx: 'confetti', snd: 'fanfare', card: { kick: 'El meu Wrapped del Caganer', figs: [me], nums: st, sub } });
  }

  add(`<div class="w-cag">${img('caganer-tron')}</div><h1 class="w-big w-title">${letters('I ara…\nqui era qui?', 0.3)}</h1><p class="w-sub up" style="--d:1.4s">Totes les figures, totes les respostes. Toqueu-ne una i a riure.</p>
    <div class="w-end up" style="--d:1.8s"><button class="btn" data-act="wrap-end">Mira totes les figures</button><button class="btn ghost" data-act="wrap-all">📥 Desa totes les imatges</button><button class="btn ghost" data-act="wrap-open">↺ Torna-ho a veure</button></div>`, 0, { fx: 'confetti', snd: 'finale' });
  return out;
}
// ---------- sons (sintetitzats amb l'àudio del navegador: res per descarregar) ----------
// Una petita «orquestra»: caixa, bombo, plat, metalls, campanetes, cascavells, aplaudiments i un pet de caganer, amb eco de sala.
let AC = null, OUT = null, REV = null;
function actx() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination);
      OUT = AC.createGain(); OUT.gain.value = 0.9; OUT.connect(comp);
      // eco de sala: una resposta d'impuls feta de soroll que s'apaga
      REV = AC.createConvolver(); const n = AC.sampleRate * 1.6, ir = AC.createBuffer(2, n, AC.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
      REV.buffer = ir; const wet = AC.createGain(); wet.gain.value = 0.22; REV.connect(wet).connect(comp);
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch { return null; }
}
const T = d => AC.currentTime + d;
function bus(g, rev = true) { g.connect(OUT); if (rev) g.connect(REV); return g; }
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
let NOISE = null;
const noiseBuf = () => { if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NOISE; };
function noise(t, d, v, type, freq, q = 1, rev = true) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf();
  f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, 0.003, v, d); s.connect(f).connect(g); bus(g, rev); s.start(t, Math.random() * 0.15); s.stop(t + d + 0.05); return f;
}
function osc(type, f0, t, d, v, f1, rev = true) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
  env(g, t, 0.005, v, d); o.connect(g); bus(g, rev); o.start(t); o.stop(t + d + 0.05); return o;
}
const snare = (t, v) => { noise(t, 0.12, v, 'highpass', 1400, 0.7); osc('triangle', 220, t, 0.07, v * 0.5, 140); };
const bassDrum = (t, v = 0.9) => osc('sine', 150, t, 0.45, v, 38, false);
const crash = (t, v = 0.35) => { noise(t, 1.8, v, 'highpass', 5000, 0.5); noise(t, 0.9, v * 0.6, 'bandpass', 8000, 1.5); };
function bell(f, t, v = 0.12, d = 1.4) { [[1, 1], [2.76, 0.4], [5.4, 0.2], [8.9, 0.08]].forEach(([m, a]) => osc('sine', f * m, t, d / m ** 0.3, v * a)); }
function brass(f, t, d, v = 0.13) {
  const g = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(500, t); lp.frequency.exponentialRampToValueAtTime(3200, t + 0.06); lp.frequency.exponentialRampToValueAtTime(1600, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.03); g.gain.setValueAtTime(v * 0.8, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.15);
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5.5; lg.gain.value = f * 0.006; lfo.connect(lg);
  [-6, 0, 7].forEach(det => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; lg.connect(o.frequency); o.connect(lp); o.start(t); o.stop(t + d + 0.2); });
  lfo.start(t + 0.15); lfo.stop(t + d + 0.2); lp.connect(g); bus(g);
}
function applause(t, d = 2.2, v = 0.5) { for (let i = 0; i < 160; i++) { const x = t + Math.random() * d, k = 1 - (x - t) / d; noise(x, 0.03, v * (0.3 + Math.random() * 0.7) * Math.max(0.15, k), 'bandpass', 1200 + Math.random() * 2400, 1.2); } }
function sleigh(t, d = 1.2, v = 0.18) { for (let x = 0; x < d; x += 0.11) { noise(t + x, 0.08, v * (1 - x / d * 0.6), 'highpass', 7000, 2); bell(2600 + Math.random() * 600, t + x + 0.02, 0.025, 0.25); } }
const SFX = {
  // obrir: cascavells i una melodieta de glockenspiel
  intro() { const t = T(0.05); sleigh(t, 1.6); [784, 988, 1175, 1568, 1319, 1568, 2093].forEach((f, i) => bell(f, t + 0.15 + i * 0.14, 0.11)); },
  // passar de diapositiva: un cop d'aire
  swoosh() { const t = T(0), f = noise(t, 0.35, 0.28, 'bandpass', 400, 2, false); f.frequency.exponentialRampToValueAtTime(3500, t + 0.3); },
  // apostar: un «blup» de bombolla
  pop() { const t = T(0); osc('sine', 420, t, 0.12, 0.25, 1100); osc('sine', 1400, t + 0.06, 0.08, 0.08); },
  // els números que compten: tic-tac
  tick(n = 10) { const t = T(0.6); for (let i = 0; i < n; i++) osc('square', 1800 + i * 40, t + i * 0.12 * (1 + i * 0.04), 0.03, 0.04, null, false); },
  // redoble: caixa accelerant i pujant, i bombo + plat al final (2,1 s)
  roll() { const t = T(0); let x = 0; for (let i = 0; x < 1.95; i++) { const k = x / 1.95; snare(t + x, 0.12 + k * 0.35); x += 0.075 - k * 0.045; } bassDrum(t + 2.02); crash(t + 2.02); },
  // encert: fanfara de trompetes, campanetes i aplaudiments
  tada() { const t = T(0.05); [[392, 0, 0.12], [392, 0.13, 0.12], [392, 0.26, 0.12], [523, 0.4, 0.75]].forEach(([f, x, d]) => brass(f, t + x, d));
    brass(659, t + 0.4, 0.75, 0.09); brass(784, t + 0.4, 0.75, 0.08); [1568, 2093, 2637].forEach((f, i) => bell(f, t + 0.42 + i * 0.08, 0.06)); applause(t + 0.3, 2.4, 0.45); },
  // sense aposta: una fanfara més curta
  fanfare() { const t = T(0.05); brass(523, t, 0.14); brass(659, t + 0.15, 0.14); brass(784, t + 0.3, 0.6); bell(2093, t + 0.32, 0.06); applause(t + 0.25, 1.6, 0.3); },
  // error: trombó trist, «uaa uaa uaa uaaaaa»
  fail() { const t = T(0.05); [[466, 0, 0.42], [440, 0.45, 0.42], [415, 0.9, 0.42], [392, 1.35, 1.3]].forEach(([f, x, d], i) => {
    const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(); o.type = 'sawtooth'; lp.type = 'lowpass'; lp.Q.value = 6;
    o.frequency.setValueAtTime(f * 1.03, t + x); o.frequency.exponentialRampToValueAtTime(f * (i === 3 ? 0.94 : 0.98), t + x + d);
    lp.frequency.setValueAtTime(350, t + x); lp.frequency.exponentialRampToValueAtTime(1400, t + x + 0.12); lp.frequency.exponentialRampToValueAtTime(400, t + x + d);
    if (i === 3) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 6; lg.gain.value = 12; l.connect(lg).connect(o.frequency); l.start(t + x + 0.3); l.stop(t + x + d); }
    env(g, t + x, 0.04, 0.16, d); o.connect(lp).connect(g); bus(g); o.start(t + x); o.stop(t + x + d + 0.05); }); },
  // pet de caganer (per a les putades)
  fart() { const t = T(0.25), o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(), w = AC.createOscillator(), wg = AC.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(70, t + 0.7); w.type = 'square'; w.frequency.setValueAtTime(28, t); w.frequency.linearRampToValueAtTime(14, t + 0.7); wg.gain.value = 30;
    w.connect(wg).connect(o.frequency); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 5; env(g, t, 0.02, 0.5, 0.75); o.connect(lp).connect(g); bus(g, false);
    noise(t, 0.7, 0.12, 'lowpass', 300, 1, false); o.start(t); w.start(t); o.stop(t + 0.8); w.stop(t + 0.8); },
  // final: gran fanfara
  finale() { const t = T(0.1); bassDrum(t); crash(t); [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]].forEach(([f, x]) => brass(f, t + x, 0.9 - x, 0.1)); sleigh(t + 0.4, 1.8); applause(t + 0.2, 3, 0.55); },
};
const sfx = (k, ...a) => { if (!LS.get('wrapMute') && actx()) try { SFX[k](...a); } catch {} };

// Al ritme del grup: no avança sol. Abans de cada premi, «Endevina-ho!»: aposteu, redoble i es gira la carta.
let wrapPhase = 'reveal', wrapPick = null, wrapRolling = false, wrapDone = new Set();
const wrapGuess = () => wrapS?.[wrapI]?.guess && wrapPhase === 'guess';
function openWrap() { if (!W) return; actx(); LS.set('wrapSeen', true); wrapS = wrapSlides(); wrapDone = new Set(); sheet = null; renderSheet(); wrapTo(0); sfx('intro'); render(); }
function closeWrap() { wrapI = -1; renderWrap(); render(); }
function wrapTo(i) { wrapI = i; wrapPick = null; wrapPhase = wrapS[i]?.guess && !wrapDone.has(i) ? 'guess' : 'reveal'; if (wrapPhase === 'reveal') wrapDone.add(i); renderWrap(); sfx('swoosh'); if (wrapPhase === 'reveal' && wrapS[i].snd) sfx(wrapS[i].snd); }
function wrapGo(d) {
  if (wrapI < 0 || wrapRolling) return;
  if (d > 0 && wrapGuess()) return wrapReveal();
  const i = wrapI + d; if (i < 0) return; if (i >= wrapS.length) return closeWrap(); wrapTo(i);
}
function wrapReveal() {
  if (wrapRolling) return; wrapRolling = true;
  const el = $('#wrap'); el?.classList.add('rolling'); sfx('roll');
  setTimeout(() => {
    wrapRolling = false; wrapPhase = 'reveal'; wrapDone.add(wrapI); renderWrap();
    const g = wrapS[wrapI].guess; sfx(wrapPick == null ? 'fanfare' : g.ans.includes(wrapPick) ? 'tada' : 'fail');
    if (navigator.vibrate) navigator.vibrate(wrapPick == null || g.ans.includes(wrapPick) ? [30, 40, 60] : 200);
  }, 2100);
}
// efectes: confeti als premis, o una pluja de l'emoji de la diapositiva
function wrapFx(fx) {
  if (!fx || matchMedia('(prefers-reduced-motion: reduce)').matches) return '';
  if (fx === 'confetti') { const C = ['#ffc861', '#ff4d5a', '#fff', '#7cc6ff', '#2a9d4a', '#e5488a'];
    return Array.from({ length: 70 }, (_, i) => `<i class="w-conf" style="--x:${Math.random() * 100}%;--dx:${(Math.random() - 0.5) * 160}px;--r:${Math.random() * 900 - 450}deg;--c:${C[i % C.length]};--t:${2.2 + Math.random() * 2}s;--d:${0.4 + Math.random() * 1.2}s;--w:${6 + Math.random() * 8}px"></i>`).join(''); }
  return Array.from({ length: 16 }, () => `<i class="w-rain" style="--x:${Math.random() * 100}%;--t:${5 + Math.random() * 5}s;--d:${-Math.random() * 8}s;--s:${18 + Math.random() * 26}px">${fx}</i>`).join('');
}
// la pantalla d'apostes: la pregunta, totes les figures (o les opcions) i la carta tapada
function guessHTML(g) {
  const list = g.opts ? `<div class="w-opts">${g.opts.map((o, i) => `<button class="w-opt up ${wrapPick === o.t ? 'on' : ''}" style="--d:${0.5 + i * 0.12}s" data-act="wrap-pick" data-v="${esc(o.t)}">${o.e || ''} ${esc(o.t)}</button>`).join('')}</div>`
    : `<div class="w-picks">${W.players.map((p, i) => `<button class="w-pick up ${wrapPick === p.figure ? 'on' : ''}" style="--d:${0.5 + i * 0.07}s" data-act="wrap-pick" data-v="${esc(p.figure)}">${img(p.figure)}<span>${esc(fig(p.figure).name)}</span></button>`).join('')}</div>`;
  return `<p class="w-kick up">🎲 Endevina-ho!</p><h2 class="w-q up" style="--d:.15s">${esc(g.q)}</h2>${g.pre || ''}${list}
    <div class="w-card-back up" style="--d:${g.opts ? 1 : 1.2}s">${img('caganer')}</div>
    <p class="w-hint up" style="--d:1.4s">Discutiu-ho en veu alta i toqueu la vostra aposta.<br>O toqueu la pantalla per girar la carta.</p>`;
}
function renderWrap() {
  let el = $('#wrap');
  if (wrapI < 0 || !wrapS) { el?.remove(); document.body.classList.remove('wrapping'); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'wrap'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Wrapped del Caganer'); document.body.appendChild(el);
    // un toc a la dreta avança (o gira la carta); a l'esquerra torna enrere
    el.addEventListener('click', e => { if (e.target.closest('button, .w-prev')) return; wrapGo(e.clientX < innerWidth / 3 ? -1 : 1); });
  }
  document.body.classList.add('wrapping');
  const s = wrapS[wrapI], [c1, c2] = s.bg, guess = wrapGuess(), g = s.guess;
  el.classList.remove('rolling');
  el.style.setProperty('--c1', guess ? '#1b1036' : c1); el.style.setProperty('--c2', guess ? '#0b1328' : c2);
  const verdict = !guess && g && wrapPick != null ? (g.ans.includes(wrapPick) ? '<div class="w-verdict ok">✅ L’heu clavat!</div>' : '<div class="w-verdict ko">❌ Ni de conya!</div>') : '';
  el.innerHTML = `<div class="w-bg"></div><div class="w-blob a"></div><div class="w-blob b"></div><div class="w-snow" aria-hidden="true"></div><div class="w-fx" aria-hidden="true">${guess ? wrapFx('❓') : wrapFx(s.fx)}</div>
    <div class="w-prog">${wrapS.map((x, i) => `<i class="${i < wrapI ? 'done' : i === wrapI ? 'on' : ''}"></i>`).join('')}</div>
    <button class="w-mute" data-act="wrap-mute" aria-label="${LS.get('wrapMute') ? 'Activa el so' : 'Treu el so'}">${LS.get('wrapMute') ? '🔇' : '🔊'}</button>
    <button class="w-x" data-act="wrap-close" aria-label="Tanca">✕</button>
    <div class="w-slide e${wrapI % 3}"><div class="w-fit">${guess ? guessHTML(g) : s.html}</div></div>
    <div class="w-foot">${verdict}${!guess && s.card ? `<button class="w-share" data-act="wrap-share" data-i="${wrapI}">📸 Desa la imatge</button>` : ''}${wrapI < wrapS.length - 1 ? `<span class="w-next">${guess ? 'Toca per girar la carta' : 'Toca per continuar'} ›</span>` : ''}</div>`;
  fitWrap(); document.fonts?.ready.then(fitWrap); setTimeout(fitWrap, 400);
  // els números compten des de zero i fan un bot en arribar
  el.querySelectorAll('[data-n]').forEach(b => { const to = +b.dataset.n, t1 = performance.now() + 600, ms = 1300;
    const step = now => { const k = Math.min(1, Math.max(0, (now - t1) / ms)); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && b.isConnected) requestAnimationFrame(step); else if (k >= 1) b.classList.add('w-beat'); };
    requestAnimationFrame(step); });
}
// Que hi càpiga tot, sense scroll: si no hi cap, la diapositiva s'encongeix (i s'eixampla perquè el text ocupi menys línies)
function fitWrap() {
  const sl = $('#wrap .w-slide'), f = sl?.querySelector('.w-fit'); if (!f) return;
  const fits = k => { f.style.width = `${100 / k}%`; return f.offsetHeight * k <= sl.clientHeight; };
  f.style.transform = ''; let k = 1;
  if (!fits(1)) { let lo = 0.3, hi = 1; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; } k = lo; fits(k); }
  f.style.transform = k < 1 ? `scale(${k})` : '';
}
addEventListener('resize', () => { if (wrapI >= 0) fitWrap(); });
addEventListener('keydown', e => { if (wrapI < 0) return; if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); wrapGo(1); } else if (e.key === 'ArrowLeft') wrapGo(-1); else if (e.key === 'Escape') closeWrap(); });

// ---------- imatges per penjar (format història d'Instagram, 1080×1920) ----------
const imgCache = {};
const loadImg = src => imgCache[src] ||= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
function wrapLines(ctx, text, maxW) {
  const out = [];
  String(text).split('\n').forEach(par => { let line = '';
    par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    out.push(line); });
  return out;
}
async function drawCard(slide) {
  const c = slide.card, [c1, c2] = slide.bg, Wd = 1080, Ht = 1920, cv = document.createElement('canvas'); cv.width = Wd; cv.height = Ht;
  const x = cv.getContext('2d');
  await Promise.all(['800 80px Grandstander', '800 40px Nunito', '700 40px Nunito'].map(f => document.fonts?.load(f).catch(() => {})));
  const g = x.createLinearGradient(0, 0, Wd * 0.6, Ht); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, Wd, Ht);
  // taques de llum i neu
  [[200, 300, 520, '#ffffff22'], [900, 1500, 620, '#00000026']].forEach(([cx, cy, r, col]) => { const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, col); rg.addColorStop(1, '#0000'); x.fillStyle = rg; x.fillRect(0, 0, Wd, Ht); });
  x.fillStyle = '#ffffff55'; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(Math.random() * Wd, Math.random() * Ht, Math.random() * 4 + 1, 0, 7); x.fill(); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.shadowColor = '#0000'; 
  const text = (t, font, col, y, maxW = 900, lh = 1.15, shadow) => { x.font = font; x.fillStyle = col; const size = parseInt(font.match(/(\d+)px/)[1]);
    if (shadow) { x.shadowColor = '#0005'; x.shadowOffsetY = 8; } const L = wrapLines(x, t, maxW); L.forEach((l, i) => x.fillText(l, Wd / 2, y + i * size * lh)); x.shadowColor = '#0000'; x.shadowOffsetY = 0; return y + L.length * size * lh; };
  // capçalera
  x.font = '800 34px Nunito'; x.fillStyle = '#ffffffcc'; x.fillText('W R A P P E D   D E L   C A G A N E R', Wd / 2, 130);
  x.fillStyle = '#ffffff55'; x.fillRect(Wd / 2 - 60, 160, 120, 6);
  // el contingut es dibuixa en una columna i després es centra a l'alçada
  const ops = []; let h = 0; const push = (hgt, fn) => { ops.push([h, fn]); h += hgt; };
  const measure = (t, font, maxW = 900, lh = 1.15) => { x.font = font; return wrapLines(x, t, maxW).length * parseInt(font.match(/(\d+)px/)[1]) * lh; };
  if (c.kick) { const f = '800 46px Nunito'; push(measure(c.kick.toUpperCase(), f) + 30, y => text(c.kick.toUpperCase(), f, '#fff', y + 46)); }
  if (c.pic) { const im = await loadImg(`fig/${figPic(c.pic)}.webp`); push(470, y => im && x.drawImage(im, Wd / 2 - 230, y, 460, 460)); }
  if (c.big) { const f = `800 ${c.big.length > 14 ? 118 : 150}px Grandstander`; push(measure(c.big, f, 980, 1) + 40, y => text(c.big, f, '#fff', y + parseInt(f.match(/(\d+)px/)[1]) * 0.85, 980, 1, true)); }
  if (c.title) { const f = '800 64px Grandstander'; push(measure(c.title, f) + 40, y => text(c.title, f, '#fff', y + 60)); }
  if (c.figs?.length) { const n = Math.min(4, c.figs.length), size = n === 1 ? (c.nums ? 420 : 520) : n === 2 ? 400 : 300, ims = await Promise.all(c.figs.slice(0, n).map(p => loadImg(`fig/${figPic(p.figure)}.webp`)));
    const cols = n > 2 ? 2 : n, rows = Math.ceil(n / cols), cellH = size + (n === 1 ? 190 : 150);
    push(rows * cellH + 10, y => c.figs.slice(0, n).forEach((p, i) => { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols), cx = Wd / 2 + (k - (inRow - 1) / 2) * (size + 40), top = y + r * cellH;
      const rg = x.createRadialGradient(cx, top + size * 0.6, 0, cx, top + size * 0.6, size * 0.55); rg.addColorStop(0, '#ffffff55'); rg.addColorStop(1, '#fff0'); x.fillStyle = rg; x.fillRect(cx - size, top, size * 2, size * 1.2);
      if (ims[i]) x.drawImage(ims[i], cx - size / 2, top, size, size);
      x.font = `800 ${n === 1 ? 42 : 32}px Nunito`; x.fillStyle = '#ffffffcc'; x.fillText(fig(p.figure).name, cx, top + size + (n === 1 ? 50 : 40));
      x.font = `800 ${n === 1 ? 110 : 68}px Grandstander`; x.fillStyle = '#ffc861'; x.shadowColor = '#0005'; x.shadowOffsetY = 6; x.fillText(p.name, cx, top + size + (n === 1 ? 160 : 112)); x.shadowColor = '#0000'; x.shadowOffsetY = 0; })); }
  if (c.nums?.length) { const cols = 2, rows = Math.ceil(c.nums.length / cols), cw = 440, ch = 210;
    push(rows * (ch + 24) + 20, y => c.nums.forEach(([v, l], i) => { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, c.nums.length - r * cols), cx = Wd / 2 + (k - (inRow - 1) / 2) * (cw + 24), top = y + r * (ch + 24);
      x.fillStyle = '#ffffff26'; x.beginPath(); x.roundRect(cx - cw / 2, top, cw, ch, 36); x.fill();
      x.font = '800 96px Grandstander'; x.fillStyle = '#fff'; x.fillText(String(v), cx, top + 110); x.font = '700 34px Nunito'; x.fillStyle = '#ffffffdd'; wrapLines(x, l, cw - 40).slice(0, 2).forEach((s, j) => x.fillText(s, cx, top + 160 + j * 36)); })); }
  if (c.bars?.length) { const bw = 920, bh = 150, list = c.bars.slice(0, 5), ims = await Promise.all(list.map(b => Promise.all(b.figs.slice(0, 12).map(f => loadImg(`fig/${figPic(f)}.webp`)))));
    push(list.length * (bh + 20) + 10, y => list.forEach((b, i) => { const top = y + i * (bh + 20), left = (Wd - bw) / 2;
      x.fillStyle = '#00000038'; x.beginPath(); x.roundRect(left, top, bw, bh, 30); x.fill();
      x.save(); x.beginPath(); x.roundRect(left, top, bw, bh, 30); x.clip(); x.fillStyle = '#ffffff40'; x.fillRect(left, top, bw * b.pc / 100, bh); x.restore();
      x.textAlign = 'left'; x.font = '800 40px Nunito'; x.fillStyle = '#fff'; x.fillText(wrapLines(x, b.t, bw - 200)[0], left + 28, top + 58);
      ims[i].forEach((im, j) => im && x.drawImage(im, left + 24 + j * 52, top + 80, 54, 54));
      x.textAlign = 'right'; x.font = '800 64px Grandstander'; x.fillText(b.pc + '%', left + bw - 28, top + 96); x.textAlign = 'center'; })); }
  if (c.asks?.length) { const ims = await Promise.all(c.asks.map(a => loadImg(`fig/${figPic(a.f)}.webp`)));
    push(c.asks.length * 250, y => c.asks.forEach((a, i) => { const top = y + i * 250, left = 80;
      x.fillStyle = '#ffffff26'; x.beginPath(); x.roundRect(left, top, 920, 220, 36); x.fill(); if (ims[i]) x.drawImage(ims[i], left + 20, top + 30, 160, 160);
      x.textAlign = 'left'; x.font = '700 30px Nunito'; x.fillStyle = '#ffffffbb'; x.fillText(aFig(a.f) + ':', left + 210, top + 60);
      x.font = '800 40px Nunito'; x.fillStyle = '#fff'; wrapLines(x, `«${a.q}»`, 680).slice(0, 2).forEach((l, j) => x.fillText(l, left + 210, top + 110 + j * 46));
      x.font = '800 40px Grandstander'; const aw = x.measureText(a.a).width + 50; x.fillStyle = '#ffc861'; x.beginPath(); x.roundRect(left + 210, top + 150 - 10, aw, 60, 30); x.fill(); x.fillStyle = '#2a2140'; x.fillText(a.a, left + 235, top + 185); x.textAlign = 'center'; })); }
  if (c.sub) { const f = '700 46px Nunito'; push(measure(c.sub, f, 900, 1.3) + 20, y => text(c.sub, f, '#fff', y + 46, 900, 1.3)); }
  const y0 = Math.max(230, (Ht - h) / 2 - 40); for (const [dy, fn] of ops) fn(y0 + dy);
  // peu: el Caganer i la marca
  const cag = await loadImg('fig/caganer.webp'); if (cag) x.drawImage(cag, Wd / 2 - 75, Ht - 300, 150, 150);
  x.font = '800 40px Grandstander'; x.fillStyle = '#ffc861'; x.fillText('El Pessebre dels Secrets', Wd / 2, Ht - 105);
  x.font = '700 30px Nunito'; x.fillStyle = '#ffffffaa'; x.fillText(`Nadal ${new Date().getFullYear()}`, Wd / 2, Ht - 60);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
const cardFile = async (s, i) => new File([await drawCard(s)], `wrapped-caganer-${String(i + 1).padStart(2, '0')}.png`, { type: 'image/png' });
function download(file) { const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
async function shareFiles(files) {
  if (SIM) return previewFiles(files);
  try { if (!SIM && navigator.canShare?.({ files })) { await navigator.share({ files, title: 'El Wrapped del Caganer' }); return; } }
  catch (e) { if (e.name === 'AbortError') return; }
  for (const f of files) { download(f); await new Promise(r => setTimeout(r, 400)); }
  toast(files.length > 1 ? `${files.length} imatges desades!` : 'Imatge desada! Ja la pots penjar a l’Insta.');
}
// a la simulació: ensenya com queden les imatges (dins del visor no es pot descarregar res)
function previewFiles(files) {
  const el = document.createElement('div'); el.className = 'w-prev';
  el.innerHTML = `<div class="w-prev-in"><p><b>Així queda${files.length > 1 ? 'ran les imatges' : ' la imatge'}</b> (a l’app de veritat es desa o s’obre el menú de compartir per penjar-la a l’Insta)</p>${files.map(f => `<img src="${URL.createObjectURL(f)}" alt="Imatge del Wrapped">`).join('')}<button class="btn">Tanca</button></div>`;
  $('#wrap')?.classList.add('paused'); // el Wrapped s'espera mentre mires la imatge
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('button')) { el.remove(); $('#wrap')?.classList.remove('paused'); } });
  document.body.appendChild(el);
}
async function wrapShare(btn, which) {
  const el = $('#wrap'), old = btn.textContent; el?.classList.add('paused'); btn.disabled = true; btn.textContent = '⏳ Preparant…';
  try { const list = which === 'all' ? wrapS.map((s, i) => [s, i]).filter(([s]) => s.card) : [[wrapS[which], which]]; await shareFiles(await Promise.all(list.map(([s, i]) => cardFile(s, i)))); }
  catch { toast('No s’ha pogut fer la imatge.'); }
  finally { btn.disabled = false; btn.textContent = old; if (!$('.w-prev')) el?.classList.remove('paused'); }
}

// la fitxa d'una figura quan ja s'ha girat el pessebre: tot el que va contestar i fer
function wFigSheet(p) {
  const ans = W.questions.map(q => { const a = p.answers.find(x => x.qdef === q.id);
    if (!a) return `<li><span class="q">${esc(q.q)}</span><span class="a wait">no va contestar</span></li>`;
    const o = q.kind === 'opcions' && q.opts.find(o => o.t === a.answer);
    return `<li><span class="q">${esc(q.q)}</span>${a.answer === 'AUDIO' ? `<span class="a"><button class="btn sm ghost" data-act="listen" data-fig="${esc(p.figure)}" data-q="${q.id}">▶ Escolta</button></span>` : `<span class="a">${o?.e || ''} ${esc(a.answer)}</span>`}</li>`; });
  const st = [[p.thrones, '👑', 'cops al tron'], [sumO(p.made), '😈', 'putades fetes'], [sumO(p.got), '🎯', 'putades rebudes'], [p.msgs, '💬', 'missatges'], [p.allies, '🤝', 'aliats'], [p.wins, '🏆', 'concursos']].filter(x => x[0]);
  const w = parseWish(p.wish);
  return `<div class="w-head">${img(p.figure)}<div><span class="small muted">${esc(fig(p.figure).name)}</span><div class="who-is" style="font-size:30px;line-height:1.1">${esc(p.name)}</div>
      <span class="small muted">Li va fer el regal: <b>${esc(p.santa || '?')}</b>${p.guessed ? ' · ho va endevinar!' : ''}</span></div></div>
    ${st.length ? `<div class="w-stats">${st.map(([v, e, l]) => `<span><b>${e} ${v}</b>${l}</span>`).join('')}</div>` : ''}
    <h3 class="sub">Les seves respostes</h3>${W.questions.length ? `<div class="notebook"><ul>${ans.join('')}</ul></div>` : '<p class="small muted">No hi va haver preguntes.</p>'}
    ${p.asked.length ? `<h3 class="sub">Li van preguntar</h3><div class="card" style="margin-top:6px">${p.asked.map(x => `<div class="qa"><span>${esc(x.q)}</span><b>${esc(x.a || '—')}</b></div>`).join('')}</div>` : ''}
    ${p.orders.length ? `<h3 class="sub">Ordres secretes</h3><div class="card" style="margin-top:6px">${p.orders.map(o => `<div class="qa"><span>${esc(o.text)}</span><b>${o.done === true ? '✅ Feta' : o.done === false ? '💩 No' : '🤷'}</b></div>`).join('')}</div>` : ''}
    ${w && Object.values(w).some(v => v && v.length) ? `<h3 class="sub">La seva carta</h3><div class="card" style="margin-top:6px">${wishView(w)}</div>` : ''}`;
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
// qui encara no ha apostat (guessed ve del servidor: només diu si ho ha fet, mai per qui)
const noBet = () => unlocked('aposta') ? A.players.filter(p => p.figure && p.guessed === false) : [];
function ntfTargets() {
  if (ntf.to === 'all') return A.players;
  if (ntf.to === 'pending') return A.players.filter(ntfPend);
  if (ntf.to === 'nobet') return noBet();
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
const ntfFits = a => !(a.g === 'aposta' && !unlocked('aposta')) && !(/\{(pregunta|respostes|queden)\}/.test(a.t + a.b) && !lastQ()) && !(/\{pendents\}/.test(a.t + a.b) && !A.launched) && !(/\{dies\}/.test(a.t + a.b) && daysLeft() == null);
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
  if (ntf.to === 'nobet' && !unlocked('aposta')) ntf.to = 'all';
  if (!['all', 'pending', 'nobet'].includes(ntf.to) && !A.players.some(p => p.id === ntf.to)) ntf.to = 'all';
  const GR = { aposta: '🎯 Per recordar que apostin', recorda: '⏰ Per recordar que contestin', recompte: '📊 Recompte', general: '🎄 Per a tothom' };
  const chips = Object.entries(GR).map(([g, l]) => { const xs = AVISOS.map((a, i) => [a, i]).filter(([a]) => a.g === g && ntfFits(a)); return xs.length ? `<p class="small muted" style="margin:8px 0 0">${l}</p><div class="chips">${xs.map(([a, i]) => `<button class="chip" data-act="ntf-tpl" data-i="${i}">${esc(a.t.replace(/\{\w+\}/g, '…'))}</button>`).join('')}</div>` : ''; }).join('');
  const mine = lib.length ? `<p class="small muted" style="margin:8px 0 0">⭐ Les teves</p><div class="chips">${lib.map((a, i) => `<button class="chip ${ntf.mine === i ? 'on' : ''}" data-act="ntf-mine" data-i="${i}">${esc((a.t || a.b).slice(0, 40))}</button>`).join('')}</div>` : '';
  const n = ntfTargets().length;
  return `<div class="card k" id="ntf" style="--k:${KIND.pregunta.c}"><span class="kt">📣 Avisos del Caganer</span><h3>Envia un avís</h3>
    <p class="small muted">A una figura sola, a qui li falta contestar o a tothom. Tria una idea i canvia-la tant com vulguis, o escriu-ne una de nova.</p>
    <label for="ntf-to">A qui?</label><select id="ntf-to" data-ntf="to">
      <option value="all" ${ntf.to === 'all' ? 'selected' : ''}>👥 Tothom (${A.players.length})</option>
      ${A.launched ? `<option value="pending" ${ntf.to === 'pending' ? 'selected' : ''}>⏰ Qui té preguntes per contestar (${pend})</option>` : ''}
      ${unlocked('aposta') ? `<option value="nobet" ${ntf.to === 'nobet' ? 'selected' : ''}>🎯 Qui encara no ha apostat (${noBet().length})</option>` : ''}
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
  if (S.game.status === 'revealed') return `<h2>Organitza</h2>${caganer('caganer-riu', '<b>Pessebre girat!</b> S’ha acabat el joc. Gràcies per fer de mestre de cerimònies, crack. Bon profit!')}<button class="btn red wide w-btn" data-act="wrap-open" ${W ? '' : 'disabled'}>🎬 Posa el Wrapped del Caganer</button><p class="small muted">Connecta el mòbil a la tele i que el vegi tothom alhora.</p>`;
  const conf = S.game.status === 'confirmed', reqs = A.askReqs?.length || 0;
  const SECS = [['resum', '🏠', 'Avui'], ...(conf ? [] : [['preguntes', '❓', 'Preguntes']]), ['historia', '📜', 'Història'], ['avisos', '📣', 'Avisos'], ...(playing() ? [['mes', '🎛️', 'Més']] : []), ...(SUPER.includes(A.code) ? [['totes', '🌍', 'Totes']] : [])];
  if (!SECS.some(([k]) => k === asec)) asec = 'resum';
  const nav = `<nav class="asec">${SECS.map(([k, e, l]) => `<button data-act="asec" data-k="${k}" ${asec === k ? 'aria-current="page"' : ''}><span aria-hidden="true">${e}</span>${l}${k === 'preguntes' && reqs ? `<i class="badge">${reqs}</i>` : ''}</button>`).join('')}</nav>`;
  const body = { resum: () => todayCard() + adminCard(), preguntes: () => (playing() ? askAdminCard() : '') + qEditor(), historia: storyCard, avisos: notifyCard, mes: () => contestAdminCard() + featuresCard() + betsCard() + temptCard() + ordersCard() + (PEEK[A.code] ? superCard(true) : ''), totes: superCard }[asec]();
  return `<h2>Organitza</h2>${nav}${body}`;
}
// «Totes»: totes les partides creades (només per a l'organitzador de les partides de SUPER; el servidor també ho comprova).
// Mai lliga persona amb figura ni diu qui regala a qui.
const SUPER = ['VNNBH'];
// Organitzadors d'altres partides que poden fer una ullada a una partida concreta, a sota de tot de «Més» (el servidor també ho comprova)
const PEEK = { UEJM5: 'VNNBH', YN4EV: 'VNNBH' };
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
    const feats = Object.entries(g.features || {}).filter(([, v]) => v).map(([k]) => ({ pregunta: '❓ Finestreta', carta: '💌 Carta de desitjos', aliats: '🤝 Aliats', aposta: '🎯 Apostes', ask: '🎁 Pregunta regalada a tothom', camell: '🐪 El camell ha tornat', dempeus: '🧍 Tothom dempeus', gall: '🐓 Gall Cantaire', tio: '🪵 Tió Desembussat', peix: '🐟 Pescador Sincer', nevada: '❄️ Nevant', desglac: '🔥 Desglaçat' })[k] || esc(k));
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
// Quan ja se sap a qui es regala, la història continua; només queden fora els capítols que obren coses del joc que ja no es poden fer
const JOC_ACABAT = ['pregunta', 'aliats', 'aposta', 'ask', 'nevada'];
const tellable = s => !s.told && (playing() || (S.game.status === 'confirmed' ? !JOC_ACABAT.includes(s.unlock) : !s.unlock));
function todayCard() {
  const conf = S.game.status === 'confirmed';
  if (!playing() && !conf) return '';
  const nextS = (A.story || []).find(tellable), nextQ = A.qdefs.find(q => !q.launched), lq = lastQ(), reqs = A.askReqs?.length || 0, behind = A.players.filter(ntfPend);
  const told = (A.story || []).filter(s => s.told).length, total = (A.story || []).length;
  const item = (e, html, btn) => `<li><span class="rn">${e}</span><div>${html}${btn ? `<div class="row" style="margin-top:6px">${btn}</div>` : ''}</div></li>`;
  const items = [
    !conf && A.nevada ? item('❄️', `<b>El pessebre està glaçat.</b> ${A.nevada.photos} de ${A.nevada.need} fotos aprovades. Es fon sol a les ${new Date(A.nevada.until).toLocaleTimeString('ca', { hour: '2-digit', minute: '2-digit' })}.${thawQueue.list.length ? `<br><b>📷 ${thawQueue.list.length === 1 ? 'Una foto espera' : `${thawQueue.list.length} fotos esperen`} el teu vistiplau.</b> Si l’aproves, es publica i compta.${thawQueueHTML()}` : ''}`, `<button class="btn sm ghost" data-act="thaw">${armed === 'thaw' ? 'Segur?' : 'Desglaça’l ara'}</button>`) : '',
    !conf && reqs ? item('🙋', `<b>${reqs === 1 ? 'Una figura vol' : `${reqs} figures volen`} fer una pregunta personal.</b>`, '<button class="btn sm" data-act="asec" data-k="preguntes">Mira-ho</button>') : '',
    !conf && lq && behind.length ? item('⏰', `<b>${lq.answers} de ${A.players.length}</b> han contestat «${esc(lq.q)}». ${behind.length === 1 ? 'Falta' : 'Falten'}: ${behind.map(p => esc(ntfName(p))).join(', ')}.`, '<button class="btn sm ghost" data-act="ntf-behind">📣 Recorda-ho</button>') : '',
    nextS ? item('📜', `<b>Capítol ${told + 1} de ${total}</b>${nextS.unlock && UNLOCKS[nextS.unlock] ? ` · ${UNLOCKS[nextS.unlock].e} ${esc(UNLOCKS[nextS.unlock].l)}` : ''}<br><span class="small">${esc(nextS.text)}</span>`, `<button class="btn sm" data-act="story-tell" data-id="${nextS.id}">${armed === 'story' + nextS.id ? 'Segur?' : 'Explica’l ara'}</button>`) : item('📜', conf && (A.story || []).some(s => !s.told) ? 'Ja has explicat tots els capítols que encara es poden explicar.' : 'Ja has explicat tota la història.'),
    conf ? '' : nextQ ? item('❓', `<b>Següent pregunta:</b> «${esc(nextQ.q)}»<br><span class="small muted">${{ opcions: '🎨 Amb opcions', veu: '🎙️ Àudio', text: '✍️ Escrita' }[nextQ.kind]}${nextQ.throne ? ' · 👑 amb tron' : ''}</span>`, `<button class="btn sm" data-act="qlaunch" data-id="${nextQ.id}">${armed === 'qlaunch' + nextQ.id ? 'Segur?' : 'Llança-la'}</button><button class="btn sm ghost" data-act="asec" data-k="preguntes">Tria’n una altra</button>`) : item('❓', 'No et queden preguntes per llançar.', '<button class="btn sm ghost" data-act="asec" data-k="preguntes">📚 Afegeix-ne del banc</button>'),
  ].join('');
  return `<div class="card today"><h3>Què toca avui</h3><p class="small muted">${conf ? 'El joc s’ha acabat, però la història continua fins al sopar: un capítol de tant en tant.' : 'Un capítol cada dos o tres dies i una pregunta de tant en tant. Les preguntes, millor al vespre, que és quan la gent mira el mòbil.'}</p><ul class="unlocks">${items}</ul></div>`;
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
    ${s.told ? '' : `${can && !tellable(s) && S.game.status === 'confirmed' ? '<span class="small muted">Aquest capítol obre una cosa del joc que ja no es pot fer. Si el vols explicar igualment, edita’l i tria «Res».</span>' : ''}<div class="qbtns">${can && tellable(s) ? `<button class="btn sm" data-act="story-tell" data-id="${s.id}">${armed === 'story' + s.id ? 'Segur?' : 'Explica-ho ara'}</button>` : ''}<button class="btn sm ghost" data-act="story-edit" data-id="${s.id}">Edita</button><button class="btn sm ghost" data-act="story-del" data-id="${s.id}">${armed === 'sdel' + s.id ? 'Segur?' : 'Esborra'}</button></div>`}</div>`;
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
// Qui ha apostat i qui no (mai per qui), només amb les apostes obertes
function betsCard() {
  if (!unlocked('aposta')) return '';
  const ps = A.players.filter(p => p.figure && p.guessed != null), yes = ps.filter(p => p.guessed), no = noBet(); if (!ps.length) return '';
  const row = (t, l) => l.length ? `<h4>${t} (${l.length})</h4><div class="minigrid">${l.map(p => `<div class="mini-f" style="cursor:default">${img(p.figure)}<span>${esc(fig(p.figure).name)}</span></div>`).join('')}</div>` : '';
  return `<div class="card"><h3>🎯 Apostes</h3><p class="small muted">${no.length ? `Han apostat <b>${yes.length} de ${ps.length}</b>.` : 'Ja ha apostat tothom. 🎉'} No hi surt mai per qui han apostat.</p>
    ${row('⏳ Encara no han apostat', no)}${no.length ? '<button class="btn sm ghost" style="margin-top:10px" data-act="ntf-nobet">📣 Recorda’ls-ho</button>' : ''}${row('✅ Ja han apostat', yes)}</div>`;
}
// Aliats i traïdors: l'organitzador tempta qui vol (tants cops com vulgui, també la mateixa figura) o regala aliats de més.
// Veu qui està traint (no pas a qui) i ho pot aturar.
let allyMode = 'tempt';
// Qui ha triat aliat, qui espera resposta i qui encara no (mai a qui han triat)
function allyStatus() {
  const ps = A.players.filter(p => p.figure && p.allyUsed != null), row = (t, l) => l.length ? `<h4>${t} (${l.length})</h4><div class="minigrid">${l.map(p => `<div class="mini-f" style="cursor:default">${img(p.figure)}<span>${esc(fig(p.figure).name)}${p.allySlots > 1 ? `<br>${p.allyUsed} de ${p.allySlots}` : ''}</span></div>`).join('')}</div>` : '';
  return row('⏳ Encara no han triat', ps.filter(p => !p.allyUsed)) + row('💌 Esperen resposta', ps.filter(p => p.allyUsed && p.allyUsed === p.allyWait)) + row('✅ Ja tenen l’aliat que han triat', ps.filter(p => p.allyUsed > p.allyWait));
}
function temptCard() {
  if (!unlocked('aliats')) return '';
  const n = p => (A.betrayals || []).filter(b => b.figure === p.figure).length, tempt = allyMode === 'tempt';
  const sub = p => tempt ? [p.tempted && `🤔${p.tempted}`, p.hunting && `🔍${p.hunting}`, n(p) && `🐍${n(p)}`].filter(Boolean).join(' ') : `🤝${p.allySlots}`;
  return `<div class="card"><h3>🤝 Aliats i traïdors</h3><p class="small muted">Cadascú tria un aliat. Si algú n’ha de tenir més, l’hi has de donar tu.</p>
    ${allyStatus()}<h4>Què vols fer?</h4>
    <div class="chips"><button class="chip ${tempt ? 'on' : ''}" data-act="ally-mode" data-k="tempt">🐍 Tempta</button><button class="chip ${tempt ? '' : 'on'}" data-act="ally-mode" data-k="slot">🤝 Regala un aliat</button></div>
    <p class="small muted">${tempt ? 'Ofereix a una figura enganyar qui vulgui, sigui un aliat nou o un que ja té: li ensenyarà una figura falsa. Cada temptació és una víctima nova, i en pots enviar més d’una a la mateixa figura. 🤔 s’ho pensa · 🔍 busca víctima · 🐍 està traint.' : '<b>Toca la figura a qui vols regalar un aliat més</b>, sense trampa. Només ho sabrà ella. El número és quants en pot triar.'}</p>
    <div class="minigrid">${A.players.filter(p => p.figure).map(p => `<button class="mini-f" data-act="${tempt ? 'tempt' : 'slot'}" data-id="${p.id}">${img(p.figure)}<span>${armed === (tempt ? 'tempt' : 'slot') + p.id ? 'Segur?' : esc(fig(p.figure).name)}${sub(p) ? `<br>${sub(p)}` : ''}</span></button>`).join('')}</div>
    ${tempt ? '' : `<button class="btn sm ghost" style="margin-top:10px" data-act="slot" data-id="">${armed === 'slot' ? 'Segur? Toca de nou' : 'O un aliat més per a tothom'}</button>`}
    ${A.betrayals?.length ? `<h4>Traïcions en marxa</h4>${A.betrayals.map(b => `<div class="row" style="align-items:center;margin-bottom:8px">${img(b.figure, 'av')}<span style="flex:1"><b>${esc(fig(b.figure).name)}</b><br><span class="small muted">${ago(b.since)}</span></span><button class="btn sm ghost" data-act="tempt-stop" data-id="${b.id}">${armed === 'tempt-stop' + b.id ? 'Segur?' : 'Atura-la'}</button></div>`).join('')}<p class="small muted">No et dic a qui enganyen: podries ser tu. Quan n’aturis una, ho anunciaré a tothom sense dir noms, però la víctima ho veurà.</p>` : ''}</div>`;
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
  const wp = W && S.game.status === 'revealed' ? W.players.find(x => x.figure === sheet) : null;
  const f = S.figures.find(x => x.figure === sheet); if (!f && !wp) { sheet = null; el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'sheet'; document.body.appendChild(el); }
  if (wp) { el.innerHTML = `<div class="sheet-bg" data-act="close"></div><div class="sheet" role="dialog" aria-label="${esc(fig(wp.figure).name)}"><button class="x" data-act="close" aria-label="Tanca">✕</button>${wFigSheet(wp)}</div>`; return; }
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
document.addEventListener('toggle', e => { if (e.target.matches?.('[data-qbank]')) qbankOpen = e.target.open; else if (e.target.matches?.('[data-album]')) toggleAlbum(e.target); }, true);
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
  if (t.dataset.act === 'guess') { betPick = t.value || null; t.blur(); render(); return; }
  if (t.dataset.act === 'cphoto' && t.files?.[0]) { try { const url = await photoDataUrl(t.files[0]); await act('pes_contest_photo', { p_token: token, p_photo: url }, 'Foto enviada al concurs!'); } catch { toast('No s’ha pogut llegir la foto.'); } }
  if (t.dataset.act === 'tphoto' && t.files?.[0]) { try { const url = await photoDataUrl(t.files[0]); const r = await act('pes_thaw_photo', { p_token: token, p_photo: url }); if (r) toast('Foto enviada! Ara el Caganer ha de dir si és prou calenta. 👀'); } catch { toast('No s’ha pogut llegir la foto.'); } }
  if (t.dataset.act === 'rescue' && t.files?.[0]) { try { const url = await photoDataUrl(t.files[0]); await act('pes_rescue', { p_token: token, p_photo: url }, 'Foto enviada! Ara vota el grup.'); } catch { toast('No s’ha pogut llegir la foto.'); } }
});
async function sendAnswer(q, a) {
  const r = await act('pes_answer', { p_token: token, p_qdef: q, p_answer: a }, 'Resposta enviada!');
  if (r?.throne) toast('Has guanyat el Tron del Caganer! Fes una putada.');
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-view],[data-act]'); if (!t || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
  if (t.dataset.tab) { tab = t.dataset.tab; LS.set('tab', tab); sheet = null; allyChat = null; render(); scrollTo(0, 0); return; }
  if (t.dataset.view) { view = t.dataset.view === 'start' ? null : t.dataset.view; render(); return; }
  const id = t.dataset.id, f = t.dataset.fig;
  switch (t.dataset.act) {
    case 'retry': load(true); break;
    case 'bola': throwBall(t); act('pes_snowball', { p_token: token, p_figure: f }); break;
    case 'thaw': if (arm('thaw')) act('pes_admin_thaw', { p_admin: admin }, 'Pessebre desglaçat!'); break;
    case 'demo-tphoto': { const r = await act('pes_thaw_photo', { p_token: token, p_photo: demoPhoto('Tassa de xocolata desfeta') }); if (r) toast('Foto enviada! Ara el Caganer ha de dir si és prou calenta. 👀'); break; }
    case 'tq-ok': case 'tq-no': { const ok = t.dataset.act === 'tq-ok', msg = document.querySelector(`[data-tqmsg="${id}"]`)?.value.trim() || null; act('pes_admin_thaw_review', { p_admin: admin, p_id: +id, p_ok: ok, p_reply: msg }, ok ? 'Foto aprovada i publicada! 🔥' : 'Foto rebutjada. En podrà enviar una altra.'); break; }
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
      const txt = $('#rumor')?.value.trim(), k = putKind;
      // el rumor s'ha d'escriure abans de triar la víctima
      if (k === 'rumor' && !txt) { toast('Escriu primer el rumor i després tria a qui li fots.'); $('#rumor')?.focus(); break; }
      const r = await act('pes_putada', { p_token: token, p_kind: k, p_figure: f, p_text: txt || null }, k === 'robar' ? null : 'Putada feta. Mua-ha-ha!');
      if (k === 'robar' && r) toast(r === 'ROBADA' ? `Pregunta robada a ${figl(f)}! Ara en tens una més. Mua-ha-ha! 🦹` : `${fig(f).name} no tenia cap pregunta per fer. T’has quedat amb les mans buides! 🤷`);
      if (!r) break; // si ha fallat, no es perd el que has escrit
      putKind = null; render(); break;
    }
    case 'demo-photo': act('pes_rescue', { p_token: token, p_photo: 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="400" height="280" fill="#f3efe6"/><circle cx="200" cy="115" r="62" fill="#e8c4a0"/><circle cx="178" cy="100" r="7" fill="#333"/><circle cx="222" cy="100" r="7" fill="#333"/><path d="M128 135 q72 110 144 0 q-8 78 -72 88 q-64 -10 -72 -88z" fill="#fff"/><text x="200" y="265" font-size="18" text-anchor="middle" font-family="sans-serif">Barba d’escuma (foto de prova)</text></svg>'))) }, 'Foto enviada! Ara vota el grup.'); break;
    case 'vote': act('pes_vote', { p_token: token, p_attack: +id, p_yes: t.dataset.y === '1' }, 'Vot comptat.'); break;
    case 'order': act('pes_order_done', { p_token: token, p_done: t.dataset.done === '1' }, t.dataset.done === '1' ? 'Molt bé!' : 'Caca al cap! 💩'); break;
    case 'reply': act('pes_reply', { p_token: token, p_qid: +id, p_answer: t.dataset.a }, 'Resposta enviada.'); break;
    case 'ally': act('pes_ally_propose', { p_token: token, p_figure: f }, 'Proposta enviada.'); break;
    case 'ally-yes': act('pes_ally_respond', { p_token: token, p_id: +id, p_accept: true }, 'Ara sou aliats!'); break;
    case 'tempt': if (arm('tempt' + id)) act('pes_admin_tempt', { p_admin: admin, p_player: id }, 'Temptació enviada. A veure què fa… 🐍'); break;
    case 'ally-mode': allyMode = t.dataset.k; render(); break;
    case 'slot': if (arm('slot' + (id || ''))) act('pes_admin_ally_slot', { p_admin: admin, p_player: id || null }, id ? 'Ja pot triar un aliat més.' : 'Tothom pot triar un aliat més.'); break;
    case 'betray': if (arm('betray')) act('pes_betray', { p_token: token, p_id: +id, p_yes: true }, 'Tracte fet. Ara tria a qui enganyes. 🐍'); break;
    case 'betray-pick': act('pes_betray_pick', { p_token: token, p_figure: f }, S.alliances.some(a => a.other === f && (a.status === 'accepted' || !a.mine)) ? 'Fet! Ja l’estàs enganyant. 🐍' : 'Proposta enviada. A veure si pica… 🐍'); break;
    case 'betray-stop': if (arm('betray-stop' + id)) act('pes_betray_stop', { p_token: token, p_id: +id }, 'Traïció aturada. Corre! 🏃'); break;
    case 'tempt-stop': if (arm('tempt-stop' + id)) act('pes_admin_betray_stop', { p_admin: admin, p_id: +id }, 'Traïció aturada. El Caganer ja ho ha anunciat.'); break;
    case 'betray-no': act('pes_betray', { p_token: token, p_id: +id, p_yes: false }, 'Quina persona més avorrida. 😇'); break;
    case 'chat-open': allyChat = +id; allySec = 'xat'; render(); scrollTo(0, 0); break;
    case 'chat-close': allyChat = null; render(); scrollTo(0, 0); break;
    case 'chat-sec': allySec = t.dataset.k; render(); break;
    case 'ally-mute': act('pes_ally_mute', { p_token: token, p_id: +id, p_on: !!t.dataset.on }, t.dataset.on ? 'Aliança silenciada. 🔇' : 'Aliança activada de nou. 🔔'); break;
    case 'ally-cancel': act('pes_ally_cancel', { p_token: token, p_id: +id }, 'Proposta retirada.'); break;
    case 'ally-no': act('pes_ally_respond', { p_token: token, p_id: +id, p_accept: false }); break;
    case 'wish-edit': wishEdit = true; render(); break;
    case 'open': sheet = f; renderSheet(); break;
    case 'close': sheet = null; renderSheet(); break;
    case 'wfig': if (W) { sheet = f; renderSheet(); } break;
    case 'wrap-open': openWrap(); break;
    case 'wrap-close': closeWrap(); break;
    case 'wrap-share': wrapShare(t, +t.dataset.i); break;
    case 'wrap-all': wrapShare(t, 'all'); break;
    case 'wrap-pick': if (!wrapRolling && wrapGuess()) { wrapPick = t.dataset.v; sfx('pop'); $('#wrap').querySelectorAll('[data-act="wrap-pick"]').forEach(b => b.classList.toggle('on', b === t)); wrapReveal(); } break;
    case 'wrap-mute': LS.set('wrapMute', !LS.get('wrapMute')); renderWrap(); break;
    case 'wrap-end': closeWrap(); tab = 'pessebre'; render(); $('.grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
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
    case 'guess-send': { if (!betPick) break; t.disabled = true; const r = await act('pes_guess', { p_token: token, p_player: betPick }, 'Aposta enviada!'); if (r) betPick = null; render(); break; }
    // si al missatge hi ha un text teu es respecta; si està buit o és una plantilla de serie, s'hi posa la de les apostes
    case 'ntf-nobet': { ntf.to = 'nobet'; const a = AVISOS.find(x => x.g === 'aposta'); if (!ntf.b.trim() || AVISOS.some(x => x.b === ntf.b)) { ntf.t = a.t; ntf.b = a.b; ntf.mine = null; } asec = 'avisos'; LS.set('asec', asec); render(); scrollTo(0, 0); break; }
    case 'ntf-behind': { ntf.to = 'pending'; const a = AVISOS.find(x => x.g === 'recorda' && ntfFits(x)); if (a && !ntf.b.trim()) { ntf.t = a.t; ntf.b = a.b; ntf.mine = null; } asec = 'avisos'; LS.set('asec', asec); render(); scrollTo(0, 0); break; }
    case 'ntf-tpl': { const a = AVISOS[+t.dataset.i]; ntf.t = a.t; ntf.b = a.b; ntf.mine = null; if (a.g === 'recorda' && ntf.to === 'all' && A.launched) ntf.to = 'pending'; if (a.g === 'aposta' && ['all', 'pending'].includes(ntf.to)) ntf.to = 'nobet'; render(); break; }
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
if (SIM) { SIM.subscribe(() => load()); window.addEventListener('message', e => { if (e.data === 'reset') { FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; tab = 'pessebre'; allyChat = null; sheet = null; putKind = null; recUrl = null; load(true); } }); }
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
