import { spirit, gripau } from './spirit.js';
import { TUTORIAL, UNLOCKS, ROUNDS, CONFIRM_TEXT, REVEAL_TEXT, WISH } from './story.js';
import { createSim } from './sim.js';

const SB = 'https://qzzgtmmvtqctpqhirqqv.supabase.co';
const KEY = 'sb_publishable_MFy0QL_Mjsq6A1fbKMSPNQ_P_M0cz2S';
const VAPID = 'BAbTFFKo0MLRe711DJUZAiGZ6e0FTh2N1u4E40VK4R5cXd3XgRQjoGsAjF3d0Eail2Lm_7i5ufnVn94ZjXIv5d0';
const DEMO = new URLSearchParams(location.search).has('demo');
const sim = DEMO ? createSim(() => load()) : null;

const ERR = {
  NO_PLAYER: 'Aquest mòbil ja no està vinculat al joc.', NO_GAME: 'No hi ha cap joc amb aquest codi.',
  JA_SORTEJAT: 'El sorteig ja està fet: ja no s’hi pot entrar.', BUIT: 'Falta respondre.', PLE: 'El joc és ple.',
  NOM_REPETIT: 'Ja hi ha algú amb aquest nom. Afegeix-hi una inicial.', ENCARA_NO: 'Encara no s’ha desbloquejat.',
  JA_PREGUNTAT: 'Ja has fet la pregunta d’aquesta ronda.', JA_RESPOST: 'Ja està respost.', NO_PERMIS: 'Això no es pot fer.',
  JA_EXISTEIX: 'Ja sou aliats (o ja li has proposat).', MASSA_ALIANCES: 'Com a molt pots tenir 3 aliats.',
  POCS: 'Calen com a mínim 3 persones per fer el sorteig.', ULTIM: 'Ja és l’última ronda.', NO_ADMIN: 'No ets l’organitzador d’aquest joc.',
};

// ---------- estat local ----------
const PFX = DEMO ? 'demo-' : 'esp-';
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(PFX + k); } catch {} },
};
const FLAGS = ['onboarded', 'seenA', 'tab', 'confSeen', 'seenRound'];
const qs = new URLSearchParams(location.search);
if (DEMO) { ['token', 'admin', ...FLAGS].forEach(k => LS.del(k)); LS.set('token', 'demo'); LS.set('admin', 'demo-admin'); }
else if (qs.get('t')) { LS.set('token', qs.get('t')); if (qs.get('m')) LS.set('admin', qs.get('m')); history.replaceState(null, '', location.pathname); }
let token = LS.get('token'), admin = LS.get('admin');
let S = null, A = null, tab = LS.get('tab', 'home'), view = null, step = 0, installEvt = null, armed = null, peek = false, wishEdit = false;

// ---------- utilitats ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const badge = (name, hue) => `<span class="badge" style="--h:${+hue || 0}" aria-hidden="true">${esc((name || '?')[0])}</span>`;
const guard = (name, hue) => `<span class="guard">${badge(name, hue)}${esc(name)}</span>`;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200); }
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function daysLeft() {
  if (!S?.game.date) return null;
  const [y, m, d] = S.game.date.split('-').map(Number); const n = new Date(); n.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - n) / 864e5);
}
const parseWish = w => { if (!w) return null; try { const j = JSON.parse(w); return typeof j === 'object' && j ? j : { want: w }; } catch { return { want: w }; } };
const round = () => S.game.status === 'drawn' ? S.game.chapter : S.game.status === 'lobby' ? 0 : 7;
const unlocked = r => round() >= r;

// ---------- veu de l'Esperit ----------
let voice = null;
function pickVoice() { const vs = window.speechSynthesis?.getVoices?.() || []; voice = vs.find(v => /^ca/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = () => { pickVoice(); if (S || view) render(); }; }
function speak(text) {
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, '')); u.voice = voice; u.lang = voice.lang; u.rate = 0.95; u.pitch = 1.15;
  speechSynthesis.speak(u);
}
const listen = text => voice ? `<button class="btn sm ghost listen" data-act="speak" data-say="${esc(text)}">Escolta l'Esperit</button>` : '';

// ---------- servidor ----------
async function api(fn, args) {
  if (DEMO) { try { return await sim.api(fn, args); } catch (e) { const x = new Error(ERR[e.sim] || 'Alguna cosa ha fallat.'); x.code = e.sim; throw x; } }
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  const txt = await r.text(); const j = txt ? JSON.parse(txt) : null;
  if (!r.ok) { const code = (j?.message || '').trim(); const e = new Error(ERR[code] || 'Alguna cosa ha fallat. Torna-ho a provar.'); e.code = code; throw e; }
  return j;
}
function flush() { if (DEMO) return; fetch(`${SB}/functions/v1/nadal-push`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ token: admin || token }) }).catch(() => {}); }

async function load(force) {
  if (!token) return render();
  try {
    const s = await api('nadal_state', { p_token: token });
    if (admin) { try { A = await api('nadal_admin_state', { p_admin: admin }); } catch { A = null; } }
    const changed = JSON.stringify(s) !== JSON.stringify(S); S = s;
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) && document.activeElement.value;
    if (force || (changed && !typing)) render();
  } catch (e) {
    if (e.code === 'NO_PLAYER') { LS.del('token'); LS.del('admin'); token = admin = null; S = null; render(); }
    else if (!S) $('#app').innerHTML = `<p class="loading">No hi ha connexió. <button class="btn sm" data-act="retry">Torna-ho a provar</button></p>`;
  }
}

// ---------- pestanyes (apareixen a mesura que es desbloquegen) ----------
const ICONS = {
  home: '<path d="M12 3c2 3 4 4.5 3.5 7A3.5 3.5 0 0 1 8.5 10C8 7.5 10 6 12 3Z"/><circle cx="12" cy="16" r="5"/>',
  pistes: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  regal: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1"/>',
  aliats: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5"/>',
};
function tabs() {
  const t = [['home', 'Inici']];
  if (unlocked(1)) t.push(['pistes', 'Pistes']);
  if (unlocked(4)) t.push(['aliats', 'Aliats']);
  if (unlocked(5)) t.push(['regal', S.giftee ? 'El regal' : 'La meva carta']);
  return t;
}
function unread() {
  const seen = LS.get('seenA', 0);
  return { pistes: S.clues.filter(a => a.id > seen).length + S.myQuestions.filter(q => q.a && !LS.get('qa' + q.id)).length,
    aliats: S.alliances.filter(a => a.status === 'pending' && !a.mine).length };
}
function renderTabs() {
  const nav = $('#tabs'), T = S ? tabs() : [];
  if (!S || view || T.length < 2) { nav.hidden = true; return; }
  if (!T.some(([k]) => k === tab)) tab = 'home';
  const u = unread(); nav.hidden = false;
  nav.style.gridTemplateColumns = `repeat(${T.length},1fr)`;
  nav.innerHTML = T.map(([k, l]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${u[k] ? '<span class="pip"></span>' : ''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join('');
}

// ---------- pantalles ----------
function render() {
  const app = $('#app');
  if (S && !tabs().some(([k]) => k === tab)) tab = 'home';
  if (view === 'tutorial') app.innerHTML = tutorial();
  else if (!token) app.innerHTML = welcome();
  else if (!S) return;
  else if (view === 'onboard' || !LS.get('onboarded')) { view = 'onboard'; app.innerHTML = onboard(); }
  else if (S.giftee && S.game.status === 'confirmed' && !LS.get('confSeen')) { view = 'confirm'; app.innerHTML = confirmScreen(); }
  else if (S.game.status === 'drawn' && LS.get('seenRound', 0) < S.game.chapter) { view = 'round'; app.innerHTML = roundScreen(); }
  else app.innerHTML = ({ home, pistes, regal, aliats }[tab] || home)();
  if (S && !view && tab === 'pistes') { if (S.clues.length) LS.set('seenA', Math.max(...S.clues.map(a => a.id))); S.myQuestions.forEach(q => q.a && LS.set('qa' + q.id, 1)); }
  renderTabs();
  if (DEMO && S) renderDirector();
}

function renderDirector() {
  let d = $('#director');
  if (!d) { d = document.createElement('div'); d.id = 'director'; document.body.prepend(d); document.body.classList.add('demo'); }
  const done = S.game.status === 'revealed', drawn = S.game.status === 'drawn';
  d.innerHTML = `<div class="dt"><b>Simulació</b> · ${esc(sim.where())} · ets l'Anna i jugues amb 5 amics robot${peek && drawn ? ` · <span class="peek">regales a: ${esc(sim.secret())}</span>` : ''}</div>
    <div class="row">${done ? '' : `<button class="btn sm" data-act="sim-next">Avança el temps: ${esc(sim.label())}</button>`}
    ${drawn ? `<button class="btn sm ghost" data-act="sim-peek">${peek ? 'Amaga' : 'Fes trampa'}</button>` : ''}
    <button class="btn sm ghost" data-act="sim-reset">Reinicia</button><a class="btn sm ghost" href="./">Surt</a></div>`;
}

const PICS = {
  toad: () => `<div class="pics">${gripau(false, 'sm')}${gripau(true)}${gripau(false, 'sm')}</div>`,
  gift: () => `<div class="pics"><svg class="giftsvg" viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="40" width="72" height="52" rx="4" fill="#c8323a"/><rect x="8" y="28" width="84" height="16" rx="3" fill="#e04650"/><rect x="44" y="28" width="12" height="64" fill="#ffc861"/><path d="M50 28c-8-18-28-16-24-4 3 8 24 4 24 4Zm0 0c8-18 28-16 24-4-3 8-24 4-24 4Z" fill="#ffc861"/></svg><div class="bubble big">Per a ???</div></div>`,
  ask: () => `<div class="pics">${spirit(45, 'md')}<div class="bubble">Dolç o salat?</div></div>`,
  think: () => `<div class="pics"><div class="bubble">Salat · Groc · Platja…<br><b>Deu ser en Biel!</b></div></div>`,
  spirit: () => `<div class="pics">${spirit(100, 'md')}</div>`,
};
function tutorial() {
  const t = TUTORIAL[step], last = step === TUTORIAL.length - 1;
  return `<section class="tut">
    <p class="small muted">Com es juga · ${step + 1} de ${TUTORIAL.length}</p>
    ${PICS[t.pic]()}
    <h2>${t.title}</h2><p class="lead">${t.text}</p>
    ${listen(t.title + '. ' + t.text)}
    <div class="dots">${TUTORIAL.map((_, i) => `<span class="${i === step ? 'on' : ''}"></span>`).join('')}</div>
    <div class="row center">${step ? '<button class="btn ghost" data-act="tut-back">Enrere</button>' : ''}<button class="btn" data-act="tut-next">${last ? (token ? 'Entesos, som-hi!' : 'Entesos') : 'Següent'}</button></div>
  </section>`;
}

function welcome() {
  const mode = view || 'start';
  return `<section class="hero"><div class="pics">${spirit(4, 'md')}${gripau(true, 'sm')}</div>
    <h1>L'Esperit i els Gripaus</h1><p class="lead">L'amic invisible on has de descobrir a qui fas el regal.</p></section>
  ${mode === 'start' ? `<div class="stack">
    <button class="btn wide" data-act="tut-open">Com es juga? (1 minut)</button>
    <button class="btn ghost wide" data-view="join">Tinc un codi per entrar</button>
    <button class="btn ghost wide" data-view="create">Sóc l'organitzador: crear el joc</button>
    <a class="btn ghost wide" href="?demo">Prova una partida de mentida</a></div>` : ''}
  ${mode === 'join' ? `<form class="card" data-form="join"><h2>Entra al joc</h2>
    <label for="j-code">Codi que t'han enviat</label><input id="j-code" name="code" autocomplete="off" autocapitalize="characters" maxlength="5" required placeholder="Ex.: K7MQ2">
    <label for="j-name">El teu nom</label><input id="j-name" name="name" maxlength="40" required placeholder="Com et diu el grup">
    <div class="row" style="margin-top:14px"><button class="btn">Entra</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}
  ${mode === 'create' ? `<form class="card" data-form="create"><h2>Crea el joc</h2>
    <label for="c-name">Nom del grup</label><input id="c-name" name="gname" maxlength="60" required placeholder="Ex.: Els de Ribes">
    <label for="c-date">Dia que us doneu els regals</label><input id="c-date" name="date" type="date" value="2027-01-06">
    <label for="c-you">El teu nom</label><input id="c-you" name="you" maxlength="40" required>
    <p class="hint">Tu faràs el sorteig i obriràs les rondes, però tampoc no sabràs a qui regales. Així també jugues.</p>
    <div class="row"><button class="btn">Crea el joc</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}`;
}

function myLink() { return `${location.origin}${location.pathname}?t=${token}${admin ? '&m=' + admin : ''}`; }
function setupCard() {
  if (DEMO) return '';
  const notif = S.push ? '<p>Avisos activats.</p>'
    : isIOS && !standalone ? '<p class="hint">Per rebre avisos a l’iPhone: toca <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>, i obre l’app des de la icona.</p>'
    : '<button class="btn sm" data-act="push">Activa els avisos</button>';
  const inst = standalone ? '' : installEvt ? '<button class="btn sm ghost" data-act="install">Instal·la l’app</button>' : '';
  return `<details class="card"><summary>Configuració</summary>${notif}<div class="row" style="margin-top:8px">${inst}</div>
    <p class="small muted" style="margin-top:12px">El teu enllaç personal (per si canvies de mòbil). No el comparteixis.</p>
    <div class="linkbox">${esc(myLink())}</div><button class="btn sm ghost" data-act="copylink">Copia l'enllaç</button>
    <hr><button class="btn sm red" data-act="logout">${armed === 'logout' ? 'Segur? Toca de nou' : 'Surt d’aquest mòbil'}</button></details>`;
}

function onboard() {
  return `<section class="hero"><div class="pics">${spirit(15, 'md')}</div><h2>Ja ets dins!</h2></section>
  ${admin ? `<div class="card"><h3>Ara convida el grup</h3><p class="small muted">Envia aquest codi al grup de WhatsApp.</p><div class="code">${esc(S.game.code)}</div><button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div>` : ''}
  ${!DEMO && !S.push ? `<div class="card"><h3>Activa els avisos</h3><p class="small muted">Així sabràs quan l'Esperit fa preguntes noves.</p>${isIOS && !standalone ? '<p class="hint">A l’iPhone, primer: <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>.</p>' : '<button class="btn sm" data-act="push">Activa els avisos</button>'}</div>` : ''}
  <button class="btn wide" data-act="onboarded">Continua</button>`;
}

// Pantalla que surt un cop quan s'obre una ronda nova
function roundScreen() {
  const r = S.game.chapter, R = ROUNDS[r], news = UNLOCKS.filter(u => u.round === r);
  return `<section class="tut"><p class="small muted">Ronda ${r} de 6</p>
    <div class="pics">${r === 1 ? spirit(10, 'md') : gripau(r >= 3, '')}</div>
    <h2>${r === 1 ? 'El sorteig està fet!' : esc(R.title)}</h2>
    <p class="lead">${r === 1 ? 'L’Esperit ja sap a qui fas el regal, però no t’ho dirà. Descobreix-ho amb les seves preguntes.' : esc(R.story)}</p>
    ${listen(r === 1 ? 'El sorteig està fet! L’Esperit ja sap a qui fas el regal, però no t’ho dirà.' : R.story)}
    ${news.length ? `<div class="unlock-new">${news.map(u => `<div><span class="tag">${u.soon ? 'Aviat' : 'Nou!'}</span><b>${esc(u.title)}</b><br><span class="small">${esc(u.text)}</span></div>`).join('')}</div>` : ''}
    <button class="btn wide" data-act="round-seen" style="margin-top:16px">Som-hi</button></section>`;
}

function confirmScreen() {
  const ok = S.giftee.correct;
  return `<section class="hero"><div class="pics">${spirit(90, 'md')}</div>
    <p class="lead" style="margin:0">${ok ? 'Ho has encertat! ' : 'Uix, no era qui creies. '}Fas el regal a…</p>
    <div class="drawname">${esc(S.giftee.name)}</div>
    <p class="muted">${CONFIRM_TEXT}</p></section>
  <div class="wishcard"><div class="eyebrow">La carta de desitjos de ${esc(S.giftee.name)}</div>${wishView(parseWish(S.giftee.wish))}</div>
  <button class="btn wide" data-act="conf-seen" style="margin-top:16px">Entesos!</button>`;
}

function chapterBar() { const c = round(); return `<div class="chapters" aria-label="Ronda ${c} de 6">${[1, 2, 3, 4, 5, 6].map(i => `<span class="${i <= c ? 'on' : ''}"></span>`).join('')}</div>`; }

// Quina és la pròxima cosa que ha de fer el jugador?
function nextStep() {
  const g = S.game;
  if (g.status === 'lobby') return { title: 'Esperant que entri tothom', done: true, body: `<p>Ja sou <b>${g.players}</b>. Quan hi sigueu tots, ${admin ? 'faràs' : 'l’organitzador farà'} el sorteig secret i començarà la primera ronda.</p>${admin ? '<p class="small muted">El botó del sorteig és aquí sota, a «Organitzador».</p>' : ''}` };
  if (g.status === 'confirmed') return S.me.wish ? null : { title: 'Omple la teva carta de desitjos', body: '<p>Qui et fa el regal ja sap que ets tu: digue-li què t’agrada!</p><button class="btn" data-tab="regal">Omple la carta</button>' };
  if (g.status !== 'drawn') return null;
  for (let r = 1; r <= g.chapter; r++) for (let q = 0; q < 2; q++) {
    if (S.myAnswers.some(a => a.round === r && a.qidx === q)) continue;
    const Q = ROUNDS[r].qs[q];
    return { title: `L'Esperit et pregunta`, body: `<p class="small muted">Respon de veritat: la teva resposta li arribarà, sense el teu nom, a qui et fa el regal.</p>
      <p class="bigq">${esc(Q.q)}</p>${listen(Q.q)}
      ${Q.opts ? `<div class="chips">${Q.opts.map(o => `<button class="chip" data-act="ans" data-r="${r}" data-q="${q}" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div>`
        : `<form data-form="ans" data-r="${r}" data-q="${q}"><input name="a" maxlength="200" required placeholder="${esc(Q.text)}" aria-label="${esc(Q.q)}"><button class="btn" style="margin-top:10px">Respon</button></form>`}
      <p class="small muted" style="margin-top:10px">Ronda ${r} · pregunta ${q + 1} de 2</p>` };
  }
  const pend = S.toAnswer.find(q => !q.a);
  if (pend) return { title: 'Qui et fa el regal et pregunta', body: `<p class="bigq">«${esc(pend.q)}»</p><p class="small muted">No saps qui és. Respon de veritat!</p><div class="chips">${['Sí', 'No', 'Potser', 'No ho puc dir'].map(a => `<button class="chip" data-act="answer" data-id="${pend.id}" data-a="${a}">${a}</button>`).join('')}</div>` };
  if (unread().pistes) return { title: 'Tens pistes noves!', body: '<p>La teva persona misteriosa ha respost. Mira què ha dit.</p><button class="btn" data-tab="pistes">Mira les pistes</button>' };
  const inv = S.alliances.find(a => a.status === 'pending' && !a.mine);
  if (inv) return { title: 'Algú vol ser el teu aliat', body: `<p>${guard(inv.other, inv.hue)} vol fer equip amb tu.</p><button class="btn" data-tab="aliats">Mira-ho</button>` };
  if (unlocked(3) && !S.myQuestions.some(q => q.chapter === g.chapter)) return { title: 'Pregunta-li tu directament', body: '<p>Fes una pregunta de sí o no a la teva persona misteriosa. Ex.: «Portes ulleres?»</p><button class="btn" data-tab="pistes">Fes la pregunta</button>' };
  if (unlocked(5) && !S.me.wish) return { title: 'Omple la teva carta de desitjos', body: '<p>Només la veurà qui et fa el regal, quan l’Esperit li digui que ets tu.</p><button class="btn" data-tab="regal">Omple la carta</button>' };
  if (unlocked(6) && !S.me.guess) return { title: 'Qui és la teva persona misteriosa?', body: '<p>Fes la teva aposta. Aviat l’Esperit et dirà si l’has encertat.</p><button class="btn" data-tab="pistes">Fes l’aposta</button>' };
  return { title: 'Ja ho tens tot fet!', done: true, body: `<p>${g.chapter < 6 ? 'Quan s’obri la ronda següent, l’Esperit et farà preguntes noves i t’avisarem.' : 'Aviat l’Esperit et dirà a qui fas el regal de veritat.'}</p><button class="btn ghost sm" data-tab="pistes">Repassa les pistes</button>` };
}

function unlockList() {
  const r = round();
  return `<details class="card"><summary>Què es desbloqueja a cada ronda</summary><ul class="unlocks">${UNLOCKS.map(u => `<li class="${r >= u.round && !u.soon ? 'on' : ''}"><span class="rn">R${u.round}</span><div><b>${esc(u.title)}</b>${u.soon ? ' <span class="small muted">(aviat)</span>' : ''}<br><span class="small muted">${esc(u.text)}</span></div></li>`).join('')}</ul></details>`;
}

function home() {
  const g = S.game, d = daysLeft(), pct = g.status === 'revealed' ? 100 : g.pct;
  if (g.status === 'revealed') {
    const right = S.reveal.filter(r => r.guessed).length;
    return `<section class="hero"><div class="pics">${spirit(100, 'md')}</div><h2>La revelació</h2><p class="lead">${REVEAL_TEXT}</p>${listen(REVEAL_TEXT)}</section>
      <div class="reveal">${S.reveal.map((r, i) => `<div class="rv" style="animation-delay:${0.4 + i * 0.7}s"><div><b>${esc(r.giver)}</b> regalava a <b>${esc(r.receiver)}</b></div><div class="small muted">${r.guessed ? 'ho va endevinar!' : 'no ho va endevinar'}</div></div>`).join('')}</div>
      <p class="muted" style="margin-top:12px;text-align:center">${right} de ${S.reveal.length} van endevinar a qui regalaven.</p>${admin && A ? adminCard() : ''}`;
  }
  const n = nextStep(), R = ROUNDS[g.chapter];
  const who = g.status === 'drawn' ? `<button class="mini gift" data-tab="pistes"><span>Fas el regal a</span><b>???</b></button>`
    : S.giftee ? `<button class="mini gift" data-tab="regal"><span>Fas el regal a</span><b>${esc(S.giftee.name)}</b></button>` : '';
  return `<section class="hero compact"><div class="pics">${spirit(pct, 'sm2')}<div>
      <div class="meter"><div class="lbl"><span>Màgia recuperada</span><strong>${pct}%</strong></div><div class="bar"><b style="width:${pct}%"></b></div></div>
      ${g.status !== 'lobby' ? chapterBar() + `<p class="small muted" style="margin:4px 0 0">${g.status === 'drawn' ? `Ronda ${g.chapter} de 6` : 'Setmana de comprar regals'}${d != null && d >= 0 ? ` · ${d === 0 ? 'avui és el dia!' : `regals d’aquí a ${d} ${d === 1 ? 'dia' : 'dies'}`}` : ''}</p>` : `<p class="small muted" style="margin:4px 0 0">${esc(g.name)}</p>`}
    </div></div></section>
  ${who}
  ${n ? `<div class="next ${n.done ? 'done' : ''}"><div class="eyebrow">Què he de fer ara?</div><h2>${n.title}</h2>${n.body}</div>` : ''}
  ${R && g.status === 'drawn' ? `<div class="story">${gripau(g.chapter >= 3, 'xs')}<div><div class="eyebrow">Ronda ${g.chapter}: ${esc(R.title)}</div><p>${esc(R.story)}</p>${listen(R.story)}</div></div>` : ''}
  ${g.status === 'drawn' || g.status === 'lobby' ? unlockList() : ''}
  <button class="btn ghost wide" data-act="tut-open" style="margin-top:12px">Com es juga?</button>
  ${admin && A ? adminCard() : ''}
  ${setupCard()}`;
}

function adminCard() {
  const g = S.game, next = ROUNDS[g.chapter + 1];
  let act = '', help = '';
  if (g.status === 'lobby') { act = `<button class="btn red" data-act="draw">${armed === 'draw' ? 'Segur? Ja no podrà entrar ningú més' : 'Fes el sorteig'}</button>`; help = 'Fes-lo quan hagi entrat tothom. Començarà la ronda 1.'; }
  else if (g.status === 'drawn' && next) { act = `<button class="btn" data-act="next">${armed === 'next' ? 'Segur? Toca de nou' : `Obre la ronda ${g.chapter + 1}`}</button>`; help = 'Obre una ronda nova cada 3 o 4 dies.'; }
  else if (g.status === 'drawn') { act = `<button class="btn red" data-act="confirm">${armed === 'confirm' ? 'Segur? Toca de nou' : 'Digues a cadascú a qui regala'}</button>`; help = 'Fes-ho una setmana abans de l’intercanvi, perquè tothom tingui temps de comprar el regal.'; }
  else if (g.status === 'confirmed') { act = `<button class="btn red" data-act="reveal">${armed === 'reveal' ? 'Segur? Es veurà tot' : 'Revelació final'}</button>`; help = 'Fes-la el dia de l’intercanvi, amb tothom junt.'; }
  return `<div class="card admin"><h3>Organitzador</h3><p class="small muted">Codi del joc: <b>${esc(A.code)}</b> · Tu tampoc no saps qui regala a qui.</p>
    <ul class="tasks">${A.players.map(p => `<li><span>${esc(p.name)}</span><span class="small muted" style="margin-left:auto">${g.status !== 'lobby' ? `${p.clues} respostes` : 'dins'}</span>${g.status === 'lobby' && p.id !== S.me.id && !DEMO ? `<button class="btn sm ghost" data-act="remove" data-id="${esc(p.id)}">${armed === 'remove' + p.id ? 'Segur?' : 'Treu'}</button>` : ''}</li>`).join('')}</ul>
    <p class="small muted" style="margin-top:10px">${help}</p><div class="row">${act}<button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div></div>`;
}

function pistes() {
  const g = S.game, live = g.status === 'drawn';
  const rows = [];
  for (let r = 1; r <= Math.min(6, round()); r++) ROUNDS[r].qs.forEach((Q, q) => {
    const a = S.clues.find(x => x.round === r && x.qidx === q);
    rows.push(`<li><span class="q">${esc(Q.q)}</span><span class="a ${a ? '' : 'wait'}">${a ? esc(a.answer) : 'encara no ha respost'}</span></li>`);
  });
  const askNow = S.myQuestions.find(q => q.chapter === g.chapter);
  return `<h2>La meva persona misteriosa</h2><p class="muted">És la persona a qui fas el regal. Aquí tens tot el que ha respost. Qui deu ser?</p>
  <div class="notebook"><ul>${rows.join('')}</ul></div>
  ${unlocked(3) ? `<div class="card"><h3>Pregunta-li tu</h3><p class="small muted">Una pregunta de sí o no a cada ronda. No sabrà que ets tu.</p>
    ${live && !askNow ? `<form data-form="ask" class="row"><input name="q" maxlength="200" required placeholder="Ex.: Portes ulleres?" aria-label="La teva pregunta" style="flex:1"><button class="btn sm">Pregunta</button></form>` : ''}
    ${S.myQuestions.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : 'esperant…'}</b></div>`).join('')}</div>`
    : `<div class="card locked"><h3>Pregunta-li tu</h3><p class="small muted" style="margin:0">Es desbloqueja a la ronda 3.</p></div>`}
  ${unlocked(6) && live ? `<div class="card"><h3>La meva aposta</h3><p class="small muted">Qui creus que és la teva persona misteriosa?</p>
    <select data-act="guess" aria-label="Qui creus que és"><option value="">Encara no ho sé</option>${S.roster.map(r => `<option value="${esc(r.id)}" ${S.me.guess === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>` : ''}
  ${S.myAnswers.length ? `<details class="card"><summary>El que he respost jo</summary><ul class="mine">${S.myAnswers.map(a => `<li><span class="muted">${esc(ROUNDS[a.round]?.qs[a.qidx]?.q)}</span> ${esc(a.answer)}</li>`).join('')}</ul></details>` : ''}`;
}

function wishView(w) {
  if (!w) return '<p class="small muted">Encara no ha omplert la carta.</p>';
  const it = (k, v) => v ? `<li><span>${k}</span><b>${esc(v)}</b></li>` : '';
  return `<ul class="wishlist">${it('Talla de samarreta', w.size)}${it('Número de peu', w.shoe)}${it('Color preferit', w.color)}${it('Li agrada', (w.likes || []).join(', '))}${it('Li faria il·lusió', w.want)}${it('No li regalis', w.no)}</ul>`;
}
function regal() {
  const d = daysLeft(), w = parseWish(S.me.wish) || {};
  const form = `<form class="card" data-form="wish"><h3>La meva carta de desitjos</h3><p class="small muted">Només la veurà qui et fa el regal, quan l'Esperit li digui que ets tu.</p>
    <label>Talla de samarreta</label><div class="chips">${WISH.sizes.map(s => `<label class="chip"><input type="radio" name="size" value="${s}" ${w.size === s ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label for="w-shoe">Número de peu</label><input id="w-shoe" name="shoe" inputmode="numeric" maxlength="4" value="${esc(w.shoe)}" placeholder="Ex.: 40">
    <label>Color preferit</label><div class="chips">${WISH.colors.map(s => `<label class="chip"><input type="radio" name="color" value="${s}" ${w.color === s ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label>M'agrada… (marca'n uns quants)</label><div class="chips">${WISH.likes.map(s => `<label class="chip"><input type="checkbox" name="likes" value="${s}" ${(w.likes || []).includes(s) ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label for="w-want">Una cosa que em faria il·lusió</label><input id="w-want" name="want" maxlength="120" value="${esc(w.want)}" placeholder="Ex.: una tassa gran per al cafè">
    <label for="w-no">Si us plau, no em regaleu…</label><input id="w-no" name="no" maxlength="120" value="${esc(w.no)}" placeholder="Ex.: colònies">
    <button class="btn wide" style="margin-top:14px">Desa la carta</button></form>`;
  return `<h2>${S.giftee ? 'El regal' : 'La meva carta'}</h2>
  ${S.giftee ? `<div class="who"><p class="muted" style="margin:0">Fas el regal a</p><div class="name">${esc(S.giftee.name)}</div>
    ${d != null && d >= 0 ? `<p class="small muted">${d === 0 ? 'L’intercanvi és avui!' : `Tens ${d} ${d === 1 ? 'dia' : 'dies'} per comprar-lo.`}</p>` : ''}
    <div class="wishcard"><div class="eyebrow">La seva carta</div>${wishView(parseWish(S.giftee.wish))}</div></div>` : ''}
  ${S.me.wish && !wishEdit ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}<button class="btn sm ghost" data-act="wish-edit">Canvia-la</button></div>` : form}`;
}

function aliats() {
  const g = S.game, live = g.status === 'drawn';
  const inc = S.alliances.filter(a => a.status === 'pending' && !a.mine), out = S.alliances.filter(a => a.status === 'pending' && a.mine), acc = S.alliances.filter(a => a.status === 'accepted');
  const taken = new Set(S.alliances.map(a => a.other));
  return `<h2>Aliats</h2>
  <div class="card"><p style="margin:0"><b>Com funciona:</b> proposa a un altre jugador fer equip. Si accepta, tindreu un xat secret per passar-vos pistes i ajudar-vos a endevinar. Només en veus el nom inventat, i ell només veu el teu.</p>
    <p class="small muted" style="margin:10px 0 0">El teu nom inventat: ${guard(S.me.guardian, S.me.hue)}</p></div>
  ${inc.map(a => `<div class="card"><p>${guard(a.other, a.hue)} vol ser el teu aliat.</p><div class="row"><button class="btn sm" data-act="accept" data-id="${a.id}">Accepta</button><button class="btn sm ghost" data-act="decline" data-id="${a.id}">No, gràcies</button></div></div>`).join('')}
  ${acc.map(a => `<div class="card"><h3>Xat secret amb ${guard(a.other, a.hue)}</h3>
    <div class="chat">${a.msgs.length ? a.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.body)}</div>`).join('') : '<p class="small muted">Encara no us heu dit res.</p>'}</div>
    ${live ? `${S.clues.length ? `<button class="btn sm ghost" data-act="share" data-id="${a.id}">Envia-li les meves pistes</button>` : ''}
      <form class="row" data-form="say" data-id="${a.id}" style="margin-top:8px"><input name="body" maxlength="600" required aria-label="Missatge" placeholder="Escriu-li" style="flex:1"><button class="btn sm">Envia</button></form>` : ''}</div>`).join('')}
  ${out.length ? `<div class="card"><h3>Esperant que acceptin</h3>${out.map(a => `<p>${guard(a.other, a.hue)}</p>`).join('')}</div>` : ''}
  ${live ? `<div class="card"><h3>Jugadors</h3><ul class="tasks">${S.guardians.map(x => `<li>${guard(x.guardian, x.hue)}${taken.has(x.guardian) ? '' : `<button class="btn sm ghost" data-act="propose" data-id="${esc(x.alias)}">Fes-te aliat</button>`}</li>`).join('')}</ul></div>` : ''}`;
}

// ---------- accions ----------
async function act(fn, args, ok) {
  try { await api(fn, args); if (ok) toast(ok); flush(); await load(true); } catch (e) { toast(e.message); }
}
function arm(key) { if (armed === key) { armed = null; return true; } armed = key; render(); setTimeout(() => { if (armed === key) { armed = null; render(); } }, 4000); return false; }
function newGame() { FLAGS.forEach(k => LS.del(k)); view = 'tutorial'; step = 0; tab = 'home'; }

document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const fd = new FormData(f), v = Object.fromEntries(fd); const b = f.querySelector('button:not([type=button])'); if (b) b.disabled = true;
  try {
    switch (f.dataset.form) {
      case 'join': { const r = await api('nadal_join', { p_code: v.code, p_name: v.name }); token = r.token; LS.set('token', token); newGame(); await load(true); break; }
      case 'create': { const r = await api('nadal_create_game', { p_name: v.gname, p_date: v.date || null, p_admin_name: v.you }); token = r.token; admin = r.admin_token; LS.set('token', token); LS.set('admin', admin); newGame(); await load(true); break; }
      case 'wish': {
        const w = { size: v.size || '', shoe: (v.shoe || '').trim(), color: v.color || '', likes: fd.getAll('likes'), want: (v.want || '').trim(), no: (v.no || '').trim() };
        if (!w.size && !w.color && !w.likes.length && !w.want) { toast('Marca almenys una cosa.'); break; }
        wishEdit = false; await act('nadal_set_wish', { p_token: token, p_wish: JSON.stringify(w) }, 'Carta desada!'); break;
      }
      case 'ans': await act('nadal_answer_spirit', { p_token: token, p_round: +f.dataset.r, p_qidx: +f.dataset.q, p_answer: v.a }, 'Resposta enviada!'); break;
      case 'ask': await act('nadal_ask', { p_token: token, p_q: v.q }, 'Pregunta enviada.'); break;
      case 'say': await act('nadal_ally_say', { p_token: token, p_id: +f.dataset.id, p_body: v.body }); break;
    }
  } catch (err) { toast(err.message); }
  if (b) b.disabled = false;
});

document.addEventListener('change', e => {
  if (e.target.dataset.act === 'guess' && e.target.value) act('nadal_guess', { p_token: token, p_player: e.target.value }, 'Aposta guardada.');
});

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-view],[data-act]'); if (!t || t.tagName === 'SELECT') return;
  if (t.dataset.tab) { tab = t.dataset.tab; LS.set('tab', tab); if (view !== 'tutorial') view = null; render(); scrollTo(0, 0); return; }
  if (t.dataset.view) { view = t.dataset.view === 'start' ? null : t.dataset.view; render(); return; }
  const id = t.dataset.id;
  switch (t.dataset.act) {
    case 'retry': load(true); break;
    case 'speak': speak(t.dataset.say); break;
    case 'tut-open': step = 0; view = 'tutorial'; render(); scrollTo(0, 0); break;
    case 'tut-back': step = Math.max(0, step - 1); render(); break;
    case 'tut-next':
      if (step < TUTORIAL.length - 1) { step++; render(); }
      else { window.speechSynthesis?.cancel?.(); view = token && !LS.get('onboarded') ? 'onboard' : null; render(); }
      scrollTo(0, 0); break;
    case 'onboarded': LS.set('onboarded', true); view = null; tab = 'home'; render(); scrollTo(0, 0); break;
    case 'round-seen': LS.set('seenRound', S.game.chapter); view = null; tab = 'home'; render(); scrollTo(0, 0); break;
    case 'conf-seen': LS.set('confSeen', true); view = null; tab = 'home'; render(); scrollTo(0, 0); break;
    case 'ans': t.disabled = true; await act('nadal_answer_spirit', { p_token: token, p_round: +t.dataset.r, p_qidx: +t.dataset.q, p_answer: t.dataset.a }, 'Resposta enviada!'); break;
    case 'wish-edit': wishEdit = true; render(); break;
    case 'push': enablePush(); break;
    case 'install': installEvt?.prompt(); installEvt = null; break;
    case 'copylink': copy(myLink(), 'Enllaç copiat. Guarda’l bé.'); break;
    case 'copycode': copy(`Us convido a «L'Esperit i els Gripaus», l'amic invisible de ${S.game.name}. Entra a ${location.origin}${location.pathname} i posa el codi ${S.game.code}`, 'Invitació copiada. Enganxa-la al WhatsApp.'); break;
    case 'logout': if (arm('logout')) { LS.del('token'); LS.del('admin'); FLAGS.forEach(k => LS.del(k)); token = admin = S = A = null; view = null; render(); } break;
    case 'answer': act('nadal_answer', { p_token: token, p_qid: +id, p_answer: t.dataset.a }, 'Resposta enviada.'); break;
    case 'propose': act('nadal_propose', { p_token: token, p_alias: id }, 'Proposta enviada.'); break;
    case 'accept': act('nadal_respond', { p_token: token, p_id: +id, p_accept: true }, 'Ara sou aliats!'); break;
    case 'decline': act('nadal_respond', { p_token: token, p_id: +id, p_accept: false }); break;
    case 'share': act('nadal_ally_say', { p_token: token, p_id: +id, p_body: 'Les pistes de la meva persona misteriosa: ' + S.clues.map(a => `${ROUNDS[a.round].qs[a.qidx].q} ${a.answer}`).join(' · ') }, 'Pistes enviades.'); break;
    case 'draw': if (arm('draw')) act('nadal_admin_draw', { p_admin: admin }, 'Sorteig fet!'); break;
    case 'next': if (arm('next')) act('nadal_admin_next', { p_admin: admin, p_title: ROUNDS[S.game.chapter + 1].title }, 'Ronda nova oberta.'); break;
    case 'confirm': if (arm('confirm')) act('nadal_admin_confirm', { p_admin: admin }, 'Fet! Cadascú ja sap a qui regala.'); break;
    case 'reveal': if (arm('reveal')) act('nadal_admin_reveal', { p_admin: admin }, 'Que comenci la revelació!'); break;
    case 'remove': if (arm('remove' + id)) act('nadal_admin_remove', { p_admin: admin, p_player: id }); break;
    case 'sim-next': sim.advance(); armed = null; tab = 'home'; view = null; await load(true); scrollTo(0, 0); break;
    case 'sim-peek': peek = !peek; render(); break;
    case 'sim-reset': sim.reset(); peek = false; wishEdit = false; newGame(); await load(true); scrollTo(0, 0); break;
  }
});

async function copy(text, msg) { try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast('No s’ha pogut copiar. Copia-ho a mà.'); } }
function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast(isIOS ? 'Primer afegeix l’app a la pantalla d’inici.' : 'Aquest navegador no permet avisos.'); return; }
  try {
    if (await Notification.requestPermission() !== 'granted') { toast('Sense permís no et podré avisar.'); return; }
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
    const j = sub.toJSON();
    await api('nadal_save_push', { p_token: token, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    toast('Fet! T’avisarem.'); await load(true);
  } catch (err) { toast('No s’han pogut activar els avisos.'); console.error(err); }
}

// ---------- engegada ----------
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S) render(); });
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
(function snow() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('#snow').innerHTML = Array.from({ length: 40 }, () => { const s = 2 + Math.random() * 5; return `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${0.3 + Math.random() * 0.6};--dx:${(Math.random() - 0.5) * 80}px;animation-duration:${8 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s"></i>`; }).join('');
})();
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
setInterval(() => { if (!document.hidden) load(); }, 40000);
if (DEMO) { view = 'tutorial'; load(true); } else if (token) load(true); else render();
