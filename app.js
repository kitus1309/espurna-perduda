import { spirit, gripau } from './spirit.js';
import { TUTORIAL, ROUNDS, REVEAL_TEXT, WISH } from './story.js';
import { createSim } from './sim.js';

const SB = 'https://qzzgtmmvtqctpqhirqqv.supabase.co';
const KEY = 'sb_publishable_MFy0QL_Mjsq6A1fbKMSPNQ_P_M0cz2S';
const VAPID = 'BAbTFFKo0MLRe711DJUZAiGZ6e0FTh2N1u4E40VK4R5cXd3XgRQjoGsAjF3d0Eail2Lm_7i5ufnVn94ZjXIv5d0';
const DEMO = new URLSearchParams(location.search).has('demo');
const sim = DEMO ? createSim(() => load()) : null;

const ERR = {
  NO_PLAYER: 'Aquest mòbil ja no està vinculat al joc.', NO_GAME: 'No hi ha cap joc amb aquest codi.',
  JA_SORTEJAT: 'El sorteig ja està fet: ja no s’hi pot entrar.', BUIT: 'Falta respondre.', PLE: 'El joc és ple.',
  NOM_REPETIT: 'Ja hi ha algú amb aquest nom. Afegeix-hi una inicial.', ENCARA_NO: 'Encara no és el moment.',
  JA_PREGUNTAT: 'Ja has fet la pregunta d’aquesta ronda.', JA_RESPOST: 'Ja està respost.', NO_PERMIS: 'Això no es pot fer.',
  JA_EXISTEIX: 'Ja sou aliats (o ja li has proposat).', MASSA_ALIANCES: 'Com a molt pots tenir 3 aliats.',
  POCS: 'Calen com a mínim 3 persones per fer el sorteig.', ULTIM: 'Ja és l’última ronda. Ara toca la revelació.', NO_ADMIN: 'No ets l’organitzador d’aquest joc.',
};

// ---------- estat local ----------
const PFX = DEMO ? 'demo-' : 'esp-';
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(PFX + k); } catch {} },
};
const qs = new URLSearchParams(location.search);
if (DEMO) { ['token', 'admin', 'onboarded', 'seenA', 'tab', 'drawSeen'].forEach(k => LS.del(k)); LS.set('token', 'demo'); LS.set('admin', 'demo-admin'); }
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

// ---------- pestanyes ----------
const ICONS = {
  home: '<path d="M12 3c2 3 4 4.5 3.5 7A3.5 3.5 0 0 1 8.5 10C8 7.5 10 6 12 3Z"/><circle cx="12" cy="16" r="5"/>',
  pistes: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  regal: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1"/>',
  aliats: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5"/>',
};
const TABS = [['home', 'Inici'], ['pistes', 'Qui em regala?'], ['regal', 'El meu regal'], ['aliats', 'Aliats']];
function unread() {
  const seen = LS.get('seenA', 0);
  return { pistes: S.santaAnswers.filter(a => a.id > seen).length + S.myQuestions.filter(q => q.a && !LS.get('qa' + q.id)).length,
    aliats: S.alliances.filter(a => a.status === 'pending' && !a.mine).length };
}
function renderTabs() {
  const nav = $('#tabs');
  if (!S || view) { nav.hidden = true; return; }
  const u = unread(); nav.hidden = false;
  nav.innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${u[k] ? '<span class="pip"></span>' : ''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join('');
}

// ---------- pantalles ----------
function render() {
  const app = $('#app');
  if (view === 'tutorial') app.innerHTML = tutorial();
  else if (!token) app.innerHTML = welcome();
  else if (!S) return;
  else if (view === 'onboard' || !LS.get('onboarded')) { view = 'onboard'; app.innerHTML = onboard(); }
  else if (S.giftee && S.game.status === 'drawn' && !LS.get('drawSeen')) { view = 'draw'; app.innerHTML = drawReveal(); }
  else app.innerHTML = ({ home, pistes, regal, aliats }[tab] || home)();
  if (S && !view && tab === 'pistes') { if (S.santaAnswers.length) LS.set('seenA', Math.max(...S.santaAnswers.map(a => a.id))); S.myQuestions.forEach(q => q.a && LS.set('qa' + q.id, 1)); }
  renderTabs();
  if (DEMO && S) renderDirector();
}

function renderDirector() {
  let d = $('#director');
  if (!d) { d = document.createElement('div'); d.id = 'director'; document.body.prepend(d); document.body.classList.add('demo'); }
  const done = S.game.status === 'revealed';
  d.innerHTML = `<div class="dt"><b>Simulació</b> · ${esc(sim.where())} · ets l'Anna i jugues amb 5 amics robot${peek && S.game.status !== 'lobby' ? ` · <span class="peek">et regala: ${esc(sim.santaName())}</span>` : ''}</div>
    <div class="row">${done ? '' : `<button class="btn sm" data-act="sim-next">Avança el temps: ${esc(sim.label())}</button>`}
    ${S.game.status !== 'lobby' && !done ? `<button class="btn sm ghost" data-act="sim-peek">${peek ? 'Amaga' : 'Fes trampa'}</button>` : ''}
    <button class="btn sm ghost" data-act="sim-reset">Reinicia</button><a class="btn sm ghost" href="./">Surt</a></div>`;
}

const PICS = {
  toad: () => `<div class="pics">${gripau(false, 'sm')}${gripau(true)}${gripau(false, 'sm')}</div>`,
  gift: () => `<div class="pics">${spirit(30, 'md')}<svg class="giftsvg" viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="40" width="72" height="52" rx="4" fill="#c8323a"/><rect x="8" y="28" width="84" height="16" rx="3" fill="#e04650"/><rect x="44" y="28" width="12" height="64" fill="#ffc861"/><path d="M50 28c-8-18-28-16-24-4 3 8 24 4 24 4Zm0 0c8-18 28-16 24-4-3 8-24 4-24 4Z" fill="#ffc861"/></svg></div>`,
  ask: () => `<div class="pics">${spirit(45, 'md')}<div class="bubble">Dolç o salat?</div></div>`,
  think: () => `<div class="pics"><div class="bubble">Salat · Groc · Platja…<br><b>És en Biel!</b></div></div>`,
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
    <h1>L'Esperit i els Gripaus</h1><p class="lead">L'amic invisible on heu de recuperar la màgia de Nadal que els gripaus han robat a Ribes.</p></section>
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
    <p class="hint">Tu faràs el sorteig i obriràs les rondes, però no veuràs qui regala a qui. Així també pots jugar.</p>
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
  return `<section class="hero"><div class="pics">${spirit(15, 'md')}</div></section>
  <div class="who"><p class="muted" style="margin:0">Per jugar en secret, tindràs un nom inventat:</p>
    <div class="name">${esc(S.me.guardian)}</div><p class="small muted" style="margin:0">Els altres només veuran aquest nom quan et facis aliat. No el diguis a ningú!</p></div>
  ${admin ? `<div class="card"><h3>Ara convida el grup</h3><p class="small muted">Envia aquest codi al grup de WhatsApp.</p><div class="code">${esc(S.game.code)}</div><button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div>` : ''}
  ${!DEMO && !S.push ? `<div class="card"><h3>Activa els avisos</h3><p class="small muted">Així sabràs quan l'Esperit fa preguntes noves.</p>${isIOS && !standalone ? '<p class="hint">A l’iPhone, primer: <b>Compartir</b> → <b>Afegeix a la pantalla d’inici</b>.</p>' : '<button class="btn sm" data-act="push">Activa els avisos</button>'}</div>` : ''}
  <button class="btn wide" data-act="onboarded">Següent: la meva carta de desitjos</button>`;
}

function drawReveal() {
  return `<section class="hero"><div class="pics">${spirit(25, 'md')}</div>
    <p class="lead" style="margin:0">L'Esperit ha fet el sorteig. Has de fer el regal a…</p>
    <div class="drawname">${esc(S.giftee.name)}</div>
    <p class="muted">És secret: no ho diguis a ningú! Ni a ${esc(S.giftee.name)}, és clar.</p></section>
  <div class="wishcard"><div class="eyebrow">La carta de desitjos de ${esc(S.giftee.name)}</div>${wishView(parseWish(S.giftee.wish))}</div>
  <div class="card"><p style="margin:0"><b>Com funciona ara:</b> tu també tens algú que et fa un regal a tu, però no saps qui és. L'Esperit et farà preguntes i, amb les respostes de l'altra persona, l'hauràs d'endevinar.</p></div>
  <button class="btn wide" data-act="draw-seen">Entesos!</button>`;
}

function chapterBar() { const c = S.game.status === 'revealed' ? 7 : S.game.chapter; return `<div class="chapters" aria-label="Ronda ${c} de 6">${[1, 2, 3, 4, 5, 6].map(i => `<span class="${i <= c ? 'on' : ''}"></span>`).join('')}</div>`; }

// Quina és la pròxima cosa que ha de fer el jugador?
function nextStep() {
  const g = S.game;
  if (!S.me.wish) return { title: 'Omple la teva carta de desitjos', body: '<p>Marca 4 coses perquè qui et regali l’encerti.</p><button class="btn" data-tab="regal">Omple la carta</button>' };
  if (g.status === 'lobby') return { title: 'Esperant que entri tothom', body: `<p>Ja sou <b>${g.players}</b>. Quan hi sigueu tots, ${admin ? 'tu faràs' : 'l’organitzador farà'} el sorteig i et dirà a qui regales.</p>${admin ? '<p class="small muted">El botó del sorteig és aquí sota, a «Organitzador».</p>' : ''}` };
  if (g.status !== 'drawn') return null;
  for (let r = 1; r <= g.chapter; r++) for (let q = 0; q < 2; q++) {
    if (S.myAnswers.some(a => a.round === r && a.qidx === q)) continue;
    const Q = ROUNDS[r].qs[q];
    return { title: `L'Esperit et pregunta (ronda ${r})`, ask: true, body: `<p class="small muted">La teva resposta li arribarà a la persona a qui regales, sense el teu nom. Respon de veritat!</p>
      <p class="bigq">${esc(Q.q)}</p>${listen(Q.q)}
      ${Q.opts ? `<div class="chips">${Q.opts.map(o => `<button class="chip" data-act="ans" data-r="${r}" data-q="${q}" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div>`
        : `<form data-form="ans" data-r="${r}" data-q="${q}"><input name="a" maxlength="200" required placeholder="${esc(Q.text)}" aria-label="${esc(Q.q)}"><button class="btn" style="margin-top:10px">Respon</button></form>`}
      <p class="small muted" style="margin-top:10px">Pregunta ${q + 1} de 2</p>` };
  }
  const pend = S.toAnswer.find(q => !q.a);
  if (pend) return { title: 'La persona a qui regales et pregunta', body: `<p class="bigq">«${esc(pend.q)}»</p><p class="small muted">No sap que ets tu. Respon sense delatar-te!</p><div class="chips">${['Sí', 'No', 'Potser', 'No ho puc dir'].map(a => `<button class="chip" data-act="answer" data-id="${pend.id}" data-a="${a}">${a}</button>`).join('')}</div>` };
  const inv = S.alliances.find(a => a.status === 'pending' && !a.mine);
  if (inv) return { title: 'Algú vol ser el teu aliat', body: `<p>${guard(inv.other, inv.hue)} et proposa fer equip per compartir pistes.</p><button class="btn" data-tab="aliats">Mira-ho</button>` };
  if (unread().pistes) return { title: 'Tens pistes noves', body: '<p>Qui et regala ha respost. Mira què ha dit.</p><button class="btn" data-tab="pistes">Mira les pistes</button>' };
  if (!S.myQuestions.some(q => q.chapter === g.chapter)) return { title: 'Fes una pregunta a qui et regala', body: '<p>Pots fer-li una pregunta de sí o no a cada ronda. Ex.: «Portes ulleres?»</p><button class="btn" data-tab="pistes">Fes la pregunta</button>' };
  if (g.chapter >= 5 && !S.me.guess) return { title: 'Qui creus que et regala?', body: '<p>Fes la teva aposta. La pots canviar fins al dia de la revelació.</p><button class="btn" data-tab="pistes">Fes l’aposta</button>' };
  return { title: 'Ja ho tens tot fet!', done: true, body: `<p>${g.chapter < 6 ? 'Quan l’organitzador obri la ronda següent, l’Esperit et farà noves preguntes i t’avisarem.' : 'Ara només queda esperar el dia de la revelació.'}</p>${g.chapter >= 2 && !S.alliances.some(a => a.status === 'accepted') ? '<button class="btn ghost sm" data-tab="aliats">Mentrestant, busca un aliat</button>' : ''}` };
}

function home() {
  const g = S.game, d = daysLeft(), pct = g.status === 'revealed' ? 100 : g.pct;
  if (g.status === 'revealed') {
    const right = S.reveal.filter(r => r.guessed).length;
    return `<section class="hero"><div class="pics">${spirit(100, 'md')}</div><h2>La revelació</h2><p class="lead">${REVEAL_TEXT}</p>${listen(REVEAL_TEXT)}</section>
      <div class="reveal">${S.reveal.map((r, i) => `<div class="rv" style="animation-delay:${0.4 + i * 0.7}s"><div><b>${esc(r.giver)}</b> regalava a <b>${esc(r.receiver)}</b></div><div class="small muted">era ${esc(r.guardian)}${r.guessed ? ' · ' + esc(r.receiver) + ' ho va endevinar!' : ''}</div></div>`).join('')}</div>
      <p class="muted" style="margin-top:12px;text-align:center">${right} de ${S.reveal.length} van endevinar qui els regalava.</p>${admin && A ? adminCard() : ''}`;
  }
  const n = nextStep(), R = ROUNDS[g.chapter];
  return `<section class="hero compact"><div class="pics">${spirit(pct, 'sm2')}<div>
      <div class="meter"><div class="lbl"><span>Màgia recuperada</span><strong>${pct}%</strong></div><div class="bar"><b style="width:${pct}%"></b></div></div>
      ${g.status === 'drawn' ? chapterBar() + `<p class="small muted" style="margin:4px 0 0">Ronda ${g.chapter} de 6${d != null && d >= 0 ? ` · ${d === 0 ? 'avui és el dia!' : `regals d’aquí a ${d} ${d === 1 ? 'dia' : 'dies'}`}` : ''}</p>` : `<p class="small muted" style="margin:4px 0 0">${esc(g.name)}</p>`}
    </div></div></section>
  ${S.giftee ? `<button class="mini gift" data-tab="regal"><span>Fas el regal a</span><b>${esc(S.giftee.name)}</b></button>` : ''}
  ${n ? `<div class="next ${n.done ? 'done' : ''}"><div class="eyebrow">Què he de fer ara?</div><h2>${n.title}</h2>${n.body}</div>` : ''}
  ${R && g.status === 'drawn' ? `<div class="story">${gripau(g.chapter >= 3, 'xs')}<div><div class="eyebrow">Ronda ${g.chapter}: ${esc(R.title)}</div><p>${esc(R.story)}</p>${listen(R.story)}</div></div>` : ''}
  <button class="btn ghost wide" data-act="tut-open" style="margin-top:12px">Com es juga?</button>
  ${admin && A ? adminCard() : ''}
  ${setupCard()}`;
}

function adminCard() {
  const g = S.game, next = ROUNDS[g.chapter + 1];
  let act = '', help = '';
  if (g.status === 'lobby') { act = `<button class="btn red" data-act="draw">${armed === 'draw' ? 'Segur? Ja no podrà entrar ningú més' : 'Fes el sorteig'}</button>`; help = 'Fes-lo quan hagi entrat tothom. Després ja no podrà entrar ningú.'; }
  else if (g.status === 'drawn' && next) { act = `<button class="btn" data-act="next">${armed === 'next' ? 'Segur? Toca de nou' : `Obre la ronda ${g.chapter + 1}`}</button>`; help = 'Obre una ronda nova cada 4 o 5 dies. Cada ronda porta 2 preguntes noves de l’Esperit.'; }
  else if (g.status === 'drawn') { act = `<button class="btn red" data-act="reveal">${armed === 'reveal' ? 'Segur? Es veurà tot' : 'Fes la revelació'}</button>`; help = 'Fes-la el dia de l’intercanvi, amb tothom junt.'; }
  return `<div class="card admin"><h3>Organitzador</h3><p class="small muted">Codi del joc: <b>${esc(A.code)}</b> · No veus qui regala a qui.</p>
    <ul class="tasks">${A.players.map(p => `<li><span>${esc(p.name)}</span><span class="small muted" style="margin-left:auto">${p.wish ? 'carta ✓' : 'sense carta'}${g.status !== 'lobby' ? ` · ${p.clues} resp.` : ''}</span>${g.status === 'lobby' && p.id !== S.me.id && !DEMO ? `<button class="btn sm ghost" data-act="remove" data-id="${esc(p.id)}">${armed === 'remove' + p.id ? 'Segur?' : 'Treu'}</button>` : ''}</li>`).join('')}</ul>
    <p class="small muted" style="margin-top:10px">${help}</p><div class="row">${act}<button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div></div>`;
}

function pistes() {
  const g = S.game;
  if (g.status === 'lobby') return `<h2>Qui em regala?</h2><div class="card"><p>Aquí aniran apareixent les respostes de la persona que et fa el regal. Primer cal fer el sorteig.</p></div>`;
  const live = g.status === 'drawn';
  const rows = [];
  for (let r = 1; r <= Math.min(6, g.chapter); r++) ROUNDS[r].qs.forEach((Q, q) => {
    const a = S.santaAnswers.find(x => x.round === r && x.qidx === q);
    rows.push(`<li><span class="q">${esc(Q.q)}</span><span class="a ${a ? '' : 'wait'}">${a ? esc(a.answer) : 'encara no ha respost'}</span></li>`);
  });
  const askNow = S.myQuestions.find(q => q.chapter === g.chapter);
  return `<h2>Qui em regala?</h2><p class="muted">Aquestes són les respostes de la persona que et fa el regal. Endevina qui és!</p>
  <div class="notebook"><ul>${rows.join('')}</ul></div>
  <div class="card"><h3>Pregunta-li directament</h3><p class="small muted">Una pregunta de sí o no per ronda. Li arriba sense saber que ets tu.</p>
    ${live && !askNow ? `<form data-form="ask" class="row"><input name="q" maxlength="200" required placeholder="Ex.: Portes ulleres?" aria-label="La teva pregunta" style="flex:1"><button class="btn sm">Pregunta</button></form>` : ''}
    ${S.myQuestions.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : 'esperant…'}</b></div>`).join('')}</div>
  ${live ? `<div class="card"><h3>La meva aposta</h3><p class="small muted">Qui creus que és? La pots canviar fins a la revelació.</p>
    <select data-act="guess" aria-label="Qui creus que et regala"><option value="">Encara no ho sé</option>${S.roster.map(r => `<option value="${esc(r.id)}" ${S.me.guess === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>` : ''}
  ${S.myAnswers.length ? `<details class="card"><summary>El que he respost jo</summary><ul class="mine">${S.myAnswers.map(a => `<li><span class="muted">${esc(ROUNDS[a.round]?.qs[a.qidx]?.q)}</span> ${esc(a.answer)}</li>`).join('')}</ul></details>` : ''}`;
}

function wishView(w) {
  if (!w) return '<p class="small muted">Encara no ha omplert la carta.</p>';
  const it = (k, v) => v ? `<li><span>${k}</span><b>${esc(v)}</b></li>` : '';
  return `<ul class="wishlist">${it('Talla de samarreta', w.size)}${it('Número de peu', w.shoe)}${it('Color preferit', w.color)}${it('Li agrada', (w.likes || []).join(', '))}${it('Li faria il·lusió', w.want)}${it('No li regalis', w.no)}</ul>`;
}
function regal() {
  const d = daysLeft(), w = parseWish(S.me.wish) || {};
  const form = `<form class="card" data-form="wish"><h3>La meva carta de desitjos</h3><p class="small muted">Només la veurà qui et fa el regal.</p>
    <label>Talla de samarreta</label><div class="chips">${WISH.sizes.map(s => `<label class="chip"><input type="radio" name="size" value="${s}" ${w.size === s ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label for="w-shoe">Número de peu</label><input id="w-shoe" name="shoe" inputmode="numeric" maxlength="4" value="${esc(w.shoe)}" placeholder="Ex.: 40">
    <label>Color preferit</label><div class="chips">${WISH.colors.map(s => `<label class="chip"><input type="radio" name="color" value="${s}" ${w.color === s ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label>M'agrada… (marca'n uns quants)</label><div class="chips">${WISH.likes.map(s => `<label class="chip"><input type="checkbox" name="likes" value="${s}" ${(w.likes || []).includes(s) ? 'checked' : ''}>${s}</label>`).join('')}</div>
    <label for="w-want">Una cosa que em faria il·lusió</label><input id="w-want" name="want" maxlength="120" value="${esc(w.want)}" placeholder="Ex.: una tassa gran per al cafè">
    <label for="w-no">Si us plau, no em regaleu…</label><input id="w-no" name="no" maxlength="120" value="${esc(w.no)}" placeholder="Ex.: colònies">
    <button class="btn wide" style="margin-top:14px">Desa la carta</button></form>`;
  return `<h2>El meu regal</h2>
  ${S.giftee ? `<div class="who"><p class="muted" style="margin:0">T'ha tocat fer el regal a</p><div class="name">${esc(S.giftee.name)}</div>
    ${d != null && d >= 0 ? `<p class="small muted">${d === 0 ? 'L’intercanvi és avui!' : `Tens ${d} ${d === 1 ? 'dia' : 'dies'} per comprar-lo.`}</p>` : ''}
    <div class="wishcard"><div class="eyebrow">La seva carta</div>${wishView(parseWish(S.giftee.wish))}</div>
    <p class="small muted" style="margin:10px 0 0">Recorda: les teves respostes a l'Esperit li arriben a ${esc(S.giftee.name)} com a pistes.</p></div>`
    : `<div class="card"><p>Després del sorteig, aquí veuràs a qui has de fer el regal i la seva carta de desitjos.</p></div>`}
  ${S.me.wish && !wishEdit ? `<div class="card"><h3>La meva carta</h3>${wishView(w)}<button class="btn sm ghost" data-act="wish-edit">Canvia-la</button></div>` : form}`;
}

function aliats() {
  const g = S.game;
  const intro = `<h2>Aliats</h2><p class="muted">Fes equip amb un altre jugador per compartir pistes. Només en saps el nom inventat: pot ser qualsevol, fins i tot qui et regala!</p>
    <div class="card"><span class="small muted">El teu nom inventat:</span> ${guard(S.me.guardian, S.me.hue)}</div>`;
  if (g.status !== 'revealed' && g.chapter < 2) return intro + `<div class="card"><p>Els aliats s'obren a la <b>ronda 2</b>.</p></div>`;
  const inc = S.alliances.filter(a => a.status === 'pending' && !a.mine), out = S.alliances.filter(a => a.status === 'pending' && a.mine), acc = S.alliances.filter(a => a.status === 'accepted');
  const taken = new Set(S.alliances.map(a => a.other));
  const live = g.status === 'drawn';
  return intro + `
  ${inc.map(a => `<div class="card"><p>${guard(a.other, a.hue)} vol ser el teu aliat.</p><div class="row"><button class="btn sm" data-act="accept" data-id="${a.id}">Accepta</button><button class="btn sm ghost" data-act="decline" data-id="${a.id}">No, gràcies</button></div></div>`).join('')}
  ${acc.map(a => `<div class="card"><h3>Xat secret amb ${guard(a.other, a.hue)}</h3>
    <div class="chat">${a.msgs.length ? a.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.body)}</div>`).join('') : '<p class="small muted">Encara no us heu dit res.</p>'}</div>
    ${live ? `${S.santaAnswers.length ? `<button class="btn sm ghost" data-act="share" data-id="${a.id}">Envia-li les meves pistes</button>` : ''}
      <form class="row" data-form="say" data-id="${a.id}" style="margin-top:8px"><input name="body" maxlength="600" required aria-label="Missatge" placeholder="Escriu-li" style="flex:1"><button class="btn sm">Envia</button></form>` : ''}</div>`).join('')}
  ${out.length ? `<div class="card"><h3>Esperant que acceptin</h3>${out.map(a => `<p>${guard(a.other, a.hue)}</p>`).join('')}</div>` : ''}
  ${live ? `<div class="card"><h3>Jugadors</h3><ul class="tasks">${S.guardians.map(x => `<li>${guard(x.guardian, x.hue)}${taken.has(x.guardian) ? '' : `<button class="btn sm ghost" data-act="propose" data-id="${esc(x.alias)}">Fes-te aliat</button>`}</li>`).join('')}</ul></div>` : ''}`;
}

// ---------- accions ----------
async function act(fn, args, ok) {
  try { await api(fn, args); if (ok) toast(ok); flush(); await load(true); } catch (e) { toast(e.message); }
}
function arm(key) { if (armed === key) { armed = null; return true; } armed = key; render(); setTimeout(() => { if (armed === key) { armed = null; render(); } }, 4000); return false; }

document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const fd = new FormData(f), v = Object.fromEntries(fd); const b = f.querySelector('button:not([type=button])'); if (b) b.disabled = true;
  try {
    switch (f.dataset.form) {
      case 'join': { const r = await api('nadal_join', { p_code: v.code, p_name: v.name }); token = r.token; LS.set('token', token); LS.del('onboarded'); LS.del('drawSeen'); view = 'tutorial'; step = 0; await load(true); break; }
      case 'create': { const r = await api('nadal_create_game', { p_name: v.gname, p_date: v.date || null, p_admin_name: v.you }); token = r.token; admin = r.admin_token; LS.set('token', token); LS.set('admin', admin); LS.del('onboarded'); LS.del('drawSeen'); view = 'tutorial'; step = 0; await load(true); break; }
      case 'wish': {
        const w = { size: v.size || '', shoe: (v.shoe || '').trim(), color: v.color || '', likes: fd.getAll('likes'), want: (v.want || '').trim(), no: (v.no || '').trim() };
        if (!w.size && !w.color && !w.likes.length && !w.want) { toast('Marca almenys una cosa.'); break; }
        wishEdit = false; await act('nadal_set_wish', { p_token: token, p_wish: JSON.stringify(w) }, 'Carta desada!'); if (!S.game.chapter) { tab = 'home'; LS.set('tab', tab); render(); } break;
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
    case 'onboarded': LS.set('onboarded', true); view = null; tab = S.me.wish ? 'home' : 'regal'; LS.set('tab', tab); render(); scrollTo(0, 0); break;
    case 'ans': t.disabled = true; await act('nadal_answer_spirit', { p_token: token, p_round: +t.dataset.r, p_qidx: +t.dataset.q, p_answer: t.dataset.a }, 'Resposta enviada!'); break;
    case 'draw-seen': LS.set('drawSeen', true); view = null; tab = 'home'; render(); scrollTo(0, 0); break;
    case 'wish-edit': wishEdit = true; render(); break;
    case 'push': enablePush(); break;
    case 'install': installEvt?.prompt(); installEvt = null; break;
    case 'copylink': copy(myLink(), 'Enllaç copiat. Guarda’l bé.'); break;
    case 'copycode': copy(`Us convido a «L'Esperit i els Gripaus», l'amic invisible de ${S.game.name}. Entra a ${location.origin}${location.pathname} i posa el codi ${S.game.code}`, 'Invitació copiada. Enganxa-la al WhatsApp.'); break;
    case 'logout': if (arm('logout')) { LS.del('token'); LS.del('admin'); LS.del('onboarded'); token = admin = S = A = null; view = null; render(); } break;
    case 'answer': act('nadal_answer', { p_token: token, p_qid: +id, p_answer: t.dataset.a }, 'Resposta enviada.'); break;
    case 'propose': act('nadal_propose', { p_token: token, p_alias: id }, 'Proposta enviada.'); break;
    case 'accept': act('nadal_respond', { p_token: token, p_id: +id, p_accept: true }, 'Ara sou aliats!'); break;
    case 'decline': act('nadal_respond', { p_token: token, p_id: +id, p_accept: false }); break;
    case 'share': act('nadal_ally_say', { p_token: token, p_id: +id, p_body: 'Les meves pistes: ' + S.santaAnswers.map(a => `${ROUNDS[a.round].qs[a.qidx].q} ${a.answer}`).join(' · ') }, 'Pistes enviades.'); break;
    case 'draw': if (arm('draw')) act('nadal_admin_draw', { p_admin: admin }, 'Sorteig fet!'); break;
    case 'next': if (arm('next')) act('nadal_admin_next', { p_admin: admin, p_title: ROUNDS[S.game.chapter + 1].title }, 'Ronda nova oberta.'); break;
    case 'reveal': if (arm('reveal')) act('nadal_admin_reveal', { p_admin: admin }, 'Que comenci la revelació!'); break;
    case 'remove': if (arm('remove' + id)) act('nadal_admin_remove', { p_admin: admin, p_player: id }); break;
    case 'sim-next': { const before = S.game.status; sim.advance(); armed = null; tab = 'home'; await load(true); scrollTo(0, 0);
      toast(before === 'lobby' ? 'Sorteig fet! Ja saps a qui regales.' : S.game.status === 'revealed' ? 'Comença la revelació!' : `Ronda ${S.game.chapter}: l'Esperit té preguntes noves.`); break; }
    case 'sim-peek': peek = !peek; render(); break;
    case 'sim-reset': sim.reset(); peek = false; wishEdit = false; LS.del('onboarded'); LS.del('seenA'); LS.del('drawSeen'); tab = 'home'; view = 'tutorial'; step = 0; await load(true); scrollTo(0, 0); break;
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
