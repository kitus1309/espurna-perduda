import { spirit } from './spirit.js';
import { PROLOGUE, CHAPTERS, REVEAL_LETTER, WRAPS } from './story.js';
import { createSim } from './sim.js';

const DEMO = new URLSearchParams(location.search).has('demo');
const sim = DEMO ? createSim(() => load()) : null;
let peek = false;

const SB = 'https://qzzgtmmvtqctpqhirqqv.supabase.co';
const KEY = 'sb_publishable_MFy0QL_Mjsq6A1fbKMSPNQ_P_M0cz2S';
const VAPID = 'BAbTFFKo0MLRe711DJUZAiGZ6e0FTh2N1u4E40VK4R5cXd3XgRQjoGsAjF3d0Eail2Lm_7i5ufnVn94ZjXIv5d0';

const ERR = {
  NO_PLAYER: 'Aquest dispositiu ja no està vinculat a cap Guardià.', NO_GAME: 'No existeix cap joc amb aquest codi.',
  JA_SORTEJAT: 'El sorteig ja s’ha fet: ja no s’hi pot entrar.', BUIT: 'Falta escriure alguna cosa.', PLE: 'El joc és ple.',
  NOM_REPETIT: 'Ja hi ha algú amb aquest nom. Afegeix-hi una inicial.', ENCARA_NO: 'Encara no és el moment.',
  JA_ENVIADA: 'Ja has enviat la pista d’aquest capítol.', JA_PREGUNTAT: 'Ja has fet la pregunta d’aquest capítol.',
  JA_RESPOST: 'Ja està resposta.', NO_PERMIS: 'Això no es pot fer.', JA_EXISTEIX: 'Ja teniu un pacte (o una proposta) entre vosaltres.',
  MASSA_ALIANCES: 'Com a molt pots tenir 3 aliances.', JA_FETA: 'Ja has fet la missió d’aquest capítol.',
  POCS: 'Calen com a mínim 3 Guardians per fer el sorteig.', ULTIM: 'Ja sou a l’últim capítol. Ara toca la Revelació.', NO_ADMIN: 'No ets Mestre d’aquest joc.',
};

// ---------- estat local ----------
const PFX = DEMO ? 'demo-' : 'esp-';
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(PFX + k); } catch {} },
};
const qs = new URLSearchParams(location.search);
if (DEMO) { ['token', 'admin', 'onboarded', 'seen', 'tab'].forEach(k => LS.del(k)); LS.set('token', 'demo'); LS.set('admin', 'demo-admin'); }
else if (qs.get('t')) { LS.set('token', qs.get('t')); if (qs.get('m')) LS.set('admin', qs.get('m')); history.replaceState(null, '', location.pathname); }
let token = LS.get('token'), admin = LS.get('admin');
let S = null, A = null, tab = LS.get('tab', 'home'), view = null, installEvt = null, armed = null;

// ---------- utilitats ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const badge = (name, hue) => `<span class="badge" style="--h:${+hue || 0}" aria-hidden="true">${esc((name || '?')[0])}</span>`;
const guard = (name, hue) => `<span class="guard">${badge(name, hue)}${esc(name)}</span>`;
const paras = arr => arr.map(p => `<p>${p}</p>`).join('');
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200); }
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function daysLeft() {
  if (!S?.game.date) return null;
  const [y, m, d] = S.game.date.split('-').map(Number); const t = new Date(y, m - 1, d); const n = new Date(); n.setHours(0, 0, 0, 0);
  return Math.round((t - n) / 864e5);
}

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
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && document.activeElement.value;
    if (force || (changed && !typing)) render();
  } catch (e) {
    if (e.code === 'NO_PLAYER') { LS.del('token'); LS.del('admin'); token = admin = null; S = null; render(); }
    else if (!S) $('#app').innerHTML = `<p class="loading">No hi ha connexió amb el Pol Nord. <button class="btn sm" data-act="retry">Torna-ho a provar</button></p>`;
  }
}

// ---------- tabs ----------
const ICONS = {
  home: '<path d="M12 3c2 3 4 4.5 3.5 7A3.5 3.5 0 0 1 8.5 10C8 7.5 10 6 12 3Z"/><circle cx="12" cy="16" r="5"/>',
  busti: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 7 9 7 9-7"/>',
  regal: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1"/>',
  alia: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5"/>',
  mural: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
};
const TABS = [['home', 'Esperit'], ['busti', 'Bústia'], ['regal', 'Regal'], ['alia', 'Aliances'], ['mural', 'Mural']];
function unread() {
  const seen = LS.get('seen', 0);
  const n = S.letters.filter(l => l.id > seen).length + S.toAnswer.filter(q => !q.a).length;
  const al = S.alliances.filter(a => a.status === 'pending' && !a.mine).length;
  return { busti: n, alia: al };
}
function renderTabs() {
  const nav = $('#tabs');
  if (!S || view) { nav.hidden = true; return; }
  const u = unread();
  nav.hidden = false;
  nav.innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${u[k] ? '<span class="pip"></span>' : ''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join('');
}

// ---------- pantalles ----------
function render() {
  const app = $('#app');
  if (!token) { app.innerHTML = welcome(); renderTabs(); return; }
  if (!S) return;
  if (!LS.get('onboarded')) view = 'onboard';
  if (view === 'onboard') app.innerHTML = onboard();
  else app.innerHTML = ({ home, busti, regal, alia, mural }[tab] || home)();
  if (tab === 'busti' && !view && S.letters.length) LS.set('seen', Math.max(...S.letters.map(l => l.id)));
  renderTabs();
  if (DEMO) renderDirector();
}

function renderDirector() {
  let d = $('#director');
  if (!d) { d = document.createElement('div'); d.id = 'director'; document.body.prepend(d); document.body.classList.add('demo'); }
  const done = S.game.status === 'revealed';
  d.innerHTML = `<div class="dt"><b>Simulació</b> · ${esc(sim.where())} · ets l'Anna, amb 5 amics robot${peek && S.game.status !== 'lobby' ? ` · <span class="peek">qui et protegeix: ${esc(sim.santaName())}</span>` : ''}</div>
    <div class="row">${done ? '' : `<button class="btn sm" data-act="sim-next">Avança: ${esc(sim.label())}</button>`}
    ${S.game.status !== 'lobby' && !done ? `<button class="btn sm ghost" data-act="sim-peek">${peek ? 'Amaga' : 'Fes trampa'}</button>` : ''}
    <button class="btn sm ghost" data-act="sim-reset">Torna a començar</button><a class="btn sm ghost" href="./">Surt</a></div>`;
}

function welcome() {
  const mode = view || 'start';
  return `<section class="hero">
    <div class="float">${spirit(4)}</div>
    <h1>L'Espurna Perduda</h1>
    <p class="muted">Un amic invisible on, entre tots, heu de tornar la màgia a l'Esperit de Nadal.</p>
  </section>
  ${mode === 'start' ? `<div class="letter"><div class="eyebrow">Una carta amb la tinta mig glaçada</div><h3>${PROLOGUE.title}</h3>${paras(PROLOGUE.letter.slice(0, 3))}<p class="sig">L'Esperit de Nadal</p></div>
    <div class="stack"><button class="btn wide" data-view="join">Tinc un codi de joc</button><button class="btn ghost wide" data-view="create">Crear un joc nou</button><a class="btn ghost wide" href="?demo">Prova una partida simulada</a></div>` : ''}
  ${mode === 'join' ? `<form class="card" data-form="join"><h2>Entra al joc</h2>
    <label for="j-code">Codi del joc</label><input id="j-code" name="code" autocomplete="off" autocapitalize="characters" maxlength="5" required placeholder="Ex.: K7MQ2">
    <label for="j-name">El teu nom (el que coneix el grup)</label><input id="j-name" name="name" maxlength="40" required>
    <p class="hint">El teu nom real només el veurà qui et faci el regal. Per a la resta, seràs un Guardià secret.</p>
    <div class="row"><button class="btn">Entra</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}
  ${mode === 'create' ? `<form class="card" data-form="create"><h2>Crea un joc nou</h2>
    <label for="c-name">Nom del grup</label><input id="c-name" name="gname" maxlength="60" required placeholder="Ex.: Els de sempre">
    <label for="c-date">Dia de l'intercanvi de regals</label><input id="c-date" name="date" type="date" value="2027-01-06">
    <label for="c-you">El teu nom</label><input id="c-you" name="you" maxlength="40" required>
    <p class="hint">Seràs el Mestre del joc: faràs el sorteig i obriràs els capítols, però sense veure qui regala a qui. Així també pots jugar.</p>
    <div class="row"><button class="btn">Crea el joc</button><button type="button" class="btn ghost" data-view="start">Enrere</button></div></form>` : ''}`;
}

function myLink() { return `${location.origin}${location.pathname}?t=${token}${admin ? '&m=' + admin : ''}`; }
function setupCard() {
  if (DEMO) return `<div class="card"><h3>El teu racó</h3><p class="small muted">Aquí, al joc de debò, hi ha el botó per activar les notificacions, instal·lar l'app i copiar el teu enllaç secret.</p></div>`;
  const notif = S.push ? '<p>Notificacions activades.</p>'
    : isIOS && !standalone ? '<p class="hint">Per rebre notificacions a l’iPhone, primer instal·la l’app: toca <b>Compartir</b> i després <b>Afegeix a la pantalla d’inici</b>. Obre-la des de la icona i torna aquí.</p>'
    : '<button class="btn sm" data-act="push">Activa les notificacions</button>';
  const inst = standalone ? '' : installEvt ? '<button class="btn sm ghost" data-act="install">Instal·la l’app</button>'
    : !isIOS ? '<p class="hint">Per instal·lar-la: menú del navegador i <b>Afegeix a la pantalla d’inici</b>.</p>' : '';
  return `<div class="card"><h3>El teu racó</h3>${notif}<div class="row" style="margin-top:8px">${inst}</div>
    <details style="margin-top:8px"><summary>El teu enllaç secret</summary>
      <p class="small muted">Si canvies de mòbil, obre aquest enllaç per recuperar el teu Guardià. No el comparteixis: qui el tingui, és tu.</p>
      <div class="linkbox">${esc(myLink())}</div><button class="btn sm ghost" data-act="copylink">Copia l'enllaç</button></details>
    <details><summary>Sortir d'aquest dispositiu</summary><p class="small muted">Si no tens l'enllaç secret guardat, no podràs tornar a entrar.</p><button class="btn sm red" data-act="logout">${armed === 'logout' ? 'Segur? Toca de nou' : 'Surt'}</button></details></div>`;
}

function onboard() {
  return `<section class="hero"><div class="float">${spirit(15)}</div></section>
  <div class="who"><p class="muted">L'Esperit t'ha donat un nom secret. A partir d'ara, per als altres seràs:</p>
    <div class="name">${esc(S.me.guardian)}</div><p class="small muted">No el diguis a ningú. Ni tan sols a qui creus que és el teu aliat.</p></div>
  ${admin ? `<div class="card"><h3>Codi del joc</h3><p class="small muted">Passa'l al grup perquè hi entrin.</p><div class="code">${esc(S.game.code)}</div><button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div>` : ''}
  ${setupCard()}
  <button class="btn wide" data-act="onboarded">Som-hi</button>`;
}

function chapterBar() { const c = S.game.status === 'revealed' ? 7 : S.game.chapter; return `<div class="chapters" aria-label="Capítol ${c} de 6">${[1, 2, 3, 4, 5, 6].map(i => `<span class="${i <= c ? 'on' : ''}"></span>`).join('')}</div>`; }

function home() {
  const g = S.game, ch = CHAPTERS[g.chapter], d = daysLeft();
  let body = '';
  if (g.status === 'revealed') {
    const right = S.reveal.filter(r => r.guessed).length;
    body = `<div class="letter"><div class="eyebrow">La Cerimònia de la Revelació</div><h3>Les espurnes tornen a casa</h3>${paras(REVEAL_LETTER)}<p class="sig">L'Esperit de Nadal</p></div>
      <div class="reveal">${S.reveal.map((r, i) => `<div class="rv" style="animation-delay:${0.4 + i * 0.6}s">${badge(r.guardian, r.hue)}<div><b>${esc(r.giver)}</b> era <b>${esc(r.guardian)}</b></div><div class="arrow">protegia ${esc(r.receiver)}${r.guessed ? ' · ho va endevinar!' : ''}</div></div>`).join('')}</div>
      <p class="muted" style="margin-top:12px">${right} de ${S.reveal.length} van endevinar qui els protegia.</p>`;
  } else if (g.status === 'lobby') {
    body = `<div class="letter"><div class="eyebrow">Pròleg</div><h3>${PROLOGUE.title}</h3>${paras(PROLOGUE.letter)}<p class="sig">L'Esperit de Nadal</p></div>
      <div class="card"><h3>Sala d'espera</h3><p>${g.players} ${g.players === 1 ? 'Guardià ha arribat' : 'Guardians han arribat'}. Quan hi sigueu tots, el Mestre farà el sorteig.</p>
      <ul class="tasks"><li><span class="dot ${S.me.wish ? 'ok' : ''}">${S.me.wish ? '✓' : ''}</span>Escriu la teva carta de desitjos<button class="btn sm ghost" data-tab="regal">Escriu</button></li>
      <li><span class="dot ${S.push ? 'ok' : ''}">${S.push ? '✓' : ''}</span>Activa les notificacions</li></ul></div>`;
  } else {
    const t = (ok, txt, to) => `<li><span class="dot ${ok ? 'ok' : ''}">${ok ? '✓' : ''}</span><span>${txt}</span>${ok ? '' : `<button class="btn sm ghost" data-tab="${to}">Fes-ho</button>`}</li>`;
    const sent = S.sentClues.some(c => c.chapter === g.chapter), asked = S.myQuestions.some(q => q.chapter === g.chapter), mis = S.missions.includes(g.chapter);
    body = `<div class="letter"><div class="eyebrow">Capítol ${g.chapter} de 6</div><h3>${ch.title}</h3>${paras(ch.letter)}<p class="sig">L'Esperit de Nadal</p></div>
      <div class="card"><h3>Les teves tasques d'aquest capítol</h3><ul class="tasks">
        ${t(sent, 'Envia una pista al teu protegit (+3 de màgia)', 'busti')}
        ${t(asked, 'Fes una pregunta a qui et protegeix (+1)', 'busti')}
        ${t(mis, 'Missió: ' + esc(ch.mission) + ' (+5)', 'mural')}
        ${g.chapter >= 2 ? t(S.alliances.some(a => a.status === 'accepted'), 'Segella una aliança (+2)', 'alia') : ''}
        ${g.chapter >= 5 ? t(!!S.me.guess, 'Fes la teva aposta: qui et protegeix? (+2)', 'busti') : ''}
      </ul></div>
      ${g.chapter > 1 ? `<details class="card"><summary>Rellegeix els capítols anteriors</summary>${CHAPTERS.slice(1, g.chapter).map((c, i) => `<div class="letter"><div class="eyebrow">Capítol ${i + 1}</div><h3>${c.title}</h3>${paras(c.letter)}</div>`).join('')}</details>` : ''}`;
  }
  return `<section class="hero"><div class="float">${spirit(g.status === 'revealed' ? 100 : g.pct)}</div>
    <div class="meter"><div class="bar"><b style="width:${g.status === 'revealed' ? 100 : g.pct}%"></b></div><div class="lbl"><span>Màgia de l'Esperit</span><strong>${g.status === 'revealed' ? 100 : g.pct}%</strong></div></div>
    ${chapterBar()}
    <p class="small muted" style="margin-top:8px">${esc(g.name)}${d != null && d >= 0 && g.status !== 'revealed' ? ` · ${d === 0 ? 'avui és el dia!' : `queden ${d} ${d === 1 ? 'dia' : 'dies'} per a l'intercanvi`}` : ''}</p></section>
  ${body}
  <div class="card"><p class="small muted" style="margin:0">Ets</p>${guard(S.me.guardian, S.me.hue)}</div>
  ${admin && A ? adminCard() : ''}
  ${setupCard()}`;
}

function adminCard() {
  const g = S.game, next = CHAPTERS[g.chapter + 1];
  let act = '';
  if (g.status === 'lobby') act = `<button class="btn red" data-act="draw">${armed === 'draw' ? 'Segur? Ja no podrà entrar ningú més' : 'Fes el sorteig'}</button>`;
  else if (g.status === 'drawn' && next) act = `<button class="btn" data-act="next">${armed === 'next' ? 'Segur? Toca de nou' : `Obre el capítol ${g.chapter + 1}: ${next.title}`}</button>`;
  else if (g.status === 'drawn') act = `<button class="btn red" data-act="reveal">${armed === 'reveal' ? 'Segur? Es veurà tot' : 'Comença la Revelació'}</button>`;
  return `<div class="card"><h3>Mestre del joc</h3><p class="small muted">Codi: <b>${esc(A.code)}</b>. No veus qui regala a qui: tu també jugues.</p>
    <ul class="tasks">${A.players.map(p => `<li><span>${esc(p.name)}</span><span class="small muted" style="margin-left:auto">${p.wish ? 'carta' : 'sense carta'} · ${p.push ? 'avisos' : 'sense avisos'}${g.status !== 'lobby' ? ` · ${p.clues} pistes` : ''}</span>${g.status === 'lobby' && p.id !== S.me.id ? `<button class="btn sm ghost" data-act="remove" data-id="${esc(p.id)}" aria-label="Treu ${esc(p.name)}">${armed === 'remove' + p.id ? 'Segur?' : 'Treu'}</button>` : ''}</li>`).join('')}</ul>
    <div class="row" style="margin-top:12px">${act}<button class="btn sm ghost" data-act="copycode">Copia la invitació</button></div>
    ${g.status === 'drawn' ? '<p class="small muted" style="margin-top:10px">Consell: obre un capítol nou cada 4 o 5 dies. El 6è hauria de coincidir amb la nit abans de l’intercanvi.</p>' : ''}</div>`;
}

function busti() {
  const g = S.game, ch = CHAPTERS[g.chapter];
  if (g.status === 'lobby') return `<h2>Bústia de l'Esperit</h2><p class="muted">Encara és buida. Quan es faci el sorteig, aquí arribaran les pistes de qui et protegeix.</p>`;
  const sentNow = S.sentClues.find(c => c.chapter === g.chapter), askNow = S.myQuestions.find(q => q.chapter === g.chapter);
  const clues = S.letters.filter(l => l.kind === 'clue');
  const pend = S.toAnswer.filter(q => !q.a);
  const live = g.status === 'drawn';
  return `<h2>Bústia de l'Esperit</h2>
  ${pend.map(q => `<div class="card"><h3>El teu protegit et pregunta</h3><p><b>«${esc(q.q)}»</b></p><div class="row">${['Sí', 'No', 'Potser', 'No ho puc dir'].map(a => `<button class="btn sm ${a === 'Sí' ? '' : 'ghost'}" data-act="answer" data-id="${q.id}" data-a="${a}">${a}</button>`).join('')}</div></div>`).join('')}
  ${live ? (sentNow ? `<div class="card"><h3>Pista enviada</h3><p class="small muted">Aquest capítol ja has enviat:</p><div class="clue"><div class="t">${esc(sentNow.body)}</div></div></div>`
    : `<form class="card" data-form="clue"><h3>Envia una pista al teu protegit</h3><p>${esc(ch.clue)}</p><p class="small muted">${esc(ch.clueEx)}</p>
      <label for="cl">La teva pista</label><textarea id="cl" name="body" maxlength="600" required></textarea><button class="btn" style="margin-top:10px">Envia-la amb l'Esperit</button></form>`) : ''}
  <h3 style="margin-top:22px">Pistes sobre qui et protegeix</h3>
  ${clues.length ? clues.map(l => `<div class="clue"><div class="w">${WRAPS[l.id % WRAPS.length]}</div><div class="t">${esc(l.body)}</div><div class="meta">Capítol ${l.chapter} · ${CHAPTERS[l.chapter]?.title || ''}</div></div>`).join('') : '<p class="muted">Encara no t’ha arribat cap pista. Paciència: les espurnes viatgen lentes quan neva.</p>'}
  <div class="card"><h3>Pregunta a l'Esperit</h3><p class="small muted">Una pregunta de sí o no per capítol. L'Esperit la portarà a qui et protegeix.</p>
    ${live && !askNow ? `<form data-form="ask"><label for="qq">La teva pregunta</label><input id="qq" name="q" maxlength="200" required placeholder="Ex.: Portes ulleres?"><button class="btn sm" style="margin-top:10px">Pregunta</button></form>` : ''}
    ${S.myQuestions.map(q => `<div class="qa"><span>${esc(q.q)}</span><b>${q.a ? esc(q.a) : '…'}</b></div>`).join('')}</div>
  ${live ? `<div class="card"><h3>La teva aposta</h3><p class="small muted">Qui creus que és la persona que et protegeix? Pots canviar-la fins a la Revelació.</p>
    <label for="gs" class="small">Crec que és</label><select id="gs" data-act="guess"><option value="">Encara no ho sé</option>${S.roster.map(r => `<option value="${esc(r.id)}" ${S.me.guess === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>` : ''}`;
}

function regal() {
  const d = daysLeft();
  return `<h2>El teu regal</h2>
  ${S.giftee ? `<div class="who"><p class="muted" style="margin:0">L'espurna que has de tornar és la de</p><div class="name">${esc(S.giftee.name)}</div>
    ${d != null && d >= 0 ? `<p class="small muted">${d === 0 ? 'L’intercanvi és avui!' : `Tens ${d} ${d === 1 ? 'dia' : 'dies'} per preparar-ho.`}</p>` : ''}
    ${S.giftee.wish ? `<div class="wish">${esc(S.giftee.wish)}</div>` : '<p class="small muted">Encara no ha escrit la seva carta. Les pistes que rebis d’aliats et poden ajudar…</p>'}</div>`
    : `<div class="card"><p>Quan es faci el sorteig, aquí veuràs a qui has de fer el regal i la seva carta de desitjos.</p></div>`}
  <form class="card" data-form="wish"><h3>La teva carta de desitjos</h3><p class="small muted">Només la llegirà qui et protegeix. Dona idees, talles, gustos, coses que no vols…</p>
    <label for="ws" class="small">Benvolgut Guardià secret:</label><textarea id="ws" name="wish" maxlength="1500" rows="6">${esc(S.me.wish)}</textarea>
    <button class="btn" style="margin-top:10px">Desa la carta</button></form>`;
}

function alia() {
  const g = S.game;
  if (g.status !== 'revealed' && g.chapter < 2) return `<h2>Aliances</h2><div class="card"><p>Les aliances s'obren al capítol 2, <b>El rastre de neu</b>. Fins aleshores, observa…</p></div>`;
  const inc = S.alliances.filter(a => a.status === 'pending' && !a.mine), out = S.alliances.filter(a => a.status === 'pending' && a.mine), acc = S.alliances.filter(a => a.status === 'accepted');
  const taken = new Set(S.alliances.map(a => a.other));
  const live = g.status === 'drawn';
  return `<h2>Aliances</h2><p class="muted">Fes un pacte amb un altre Guardià. Només en saps el nom secret: pot ser qualsevol persona. Fins i tot qui et protegeix.</p>
  ${inc.map(a => `<div class="card"><p>${guard(a.other, a.hue)} et proposa un pacte secret.</p><div class="row"><button class="btn sm" data-act="accept" data-id="${a.id}">Accepta</button><button class="btn sm ghost" data-act="decline" data-id="${a.id}">Rebutja</button></div></div>`).join('')}
  ${acc.map(a => `<div class="card"><h3>Consell secret amb ${guard(a.other, a.hue)}</h3>
    <div class="chat">${a.msgs.length ? a.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.body)}</div>`).join('') : '<p class="small muted">Encara no us heu dit res. Comenceu compartint una pista… o una mentida.</p>'}</div>
    ${live ? `<form class="row" data-form="say" data-id="${a.id}"><input name="body" maxlength="600" required aria-label="Missatge" placeholder="Escriu al consell"><button class="btn sm">Envia</button></form>` : ''}</div>`).join('')}
  ${out.length ? `<div class="card"><h3>Esperant resposta</h3>${out.map(a => `<p>${guard(a.other, a.hue)}</p>`).join('')}</div>` : ''}
  ${live ? `<div class="card"><h3>Guardians</h3><ul class="tasks">${S.guardians.map(x => `<li>${guard(x.guardian, x.hue)}${taken.has(x.guardian) ? '' : `<button class="btn sm ghost" data-act="propose" data-id="${esc(x.alias)}">Proposa pacte</button>`}</li>`).join('')}</ul></div>` : ''}`;
}

function mural() {
  const g = S.game, ch = CHAPTERS[g.chapter], done = S.missions.includes(g.chapter);
  return `<h2>El Mural de Llum</h2><p class="muted">Cada missió feta torna una mica de llum a l'Esperit. Tothom pot llegir el Mural, però només hi surten els noms de Guardià.</p>
  ${g.status === 'drawn' ? (done ? `<div class="card"><p>Ja has fet la missió del capítol ${g.chapter}. Torna quan s'obri el següent.</p></div>`
    : `<form class="card" data-form="mission"><h3>Missió del capítol ${g.chapter}</h3><p>${esc(ch.mission)}</p><label for="ms">Explica com ha anat</label><textarea id="ms" name="body" maxlength="400" required></textarea><button class="btn" style="margin-top:10px">Penja-ho al Mural (+5)</button></form>`)
    : g.status === 'lobby' ? '<div class="card"><p>Les missions comencen amb el capítol 1.</p></div>' : ''}
  <div class="card">${S.mural.length ? S.mural.map(m => `<div class="post">${guard(m.guardian, m.hue)} <span class="small muted">· capítol ${m.chapter}</span><div class="b">${esc(m.body)}</div></div>`).join('') : '<p class="muted" style="margin:0">El Mural encara és fosc.</p>'}</div>`;
}

// ---------- accions ----------
async function act(fn, args, ok) {
  try { await api(fn, args); if (ok) toast(ok); flush(); await load(true); }
  catch (e) { toast(e.message); }
}
function arm(key) { if (armed === key) { armed = null; return true; } armed = key; render(); setTimeout(() => { if (armed === key) { armed = null; render(); } }, 4000); return false; }

document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(f)); const b = f.querySelector('button:not([type=button])'); if (b) b.disabled = true;
  try {
    switch (f.dataset.form) {
      case 'join': { const r = await api('nadal_join', { p_code: v.code, p_name: v.name }); token = r.token; LS.set('token', token); view = null; LS.del('onboarded'); await load(true); break; }
      case 'create': { const r = await api('nadal_create_game', { p_name: v.gname, p_date: v.date || null, p_admin_name: v.you }); token = r.token; admin = r.admin_token; LS.set('token', token); LS.set('admin', admin); view = null; LS.del('onboarded'); await load(true); break; }
      case 'wish': await act('nadal_set_wish', { p_token: token, p_wish: v.wish }, 'Carta desada. L’Esperit la guardarà.'); break;
      case 'clue': await act('nadal_send_clue', { p_token: token, p_body: v.body }, 'L’Esperit ja vola amb la teva pista.'); break;
      case 'ask': await act('nadal_ask', { p_token: token, p_q: v.q }, 'Pregunta enviada.'); break;
      case 'mission': await act('nadal_mission', { p_token: token, p_body: v.body }, 'Missió complerta! +5 de màgia'); break;
      case 'say': await act('nadal_ally_say', { p_token: token, p_id: +f.dataset.id, p_body: v.body }); break;
    }
  } catch (err) { toast(err.message); }
  if (b) b.disabled = false;
});

document.addEventListener('change', e => {
  if (e.target.dataset.act === 'guess' && e.target.value) act('nadal_guess', { p_token: token, p_player: e.target.value }, 'Aposta guardada. Pots canviar-la fins a la Revelació.');
});

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-view],[data-act]'); if (!t || t.tagName === 'SELECT') return;
  if (t.dataset.tab) { tab = t.dataset.tab; LS.set('tab', tab); view = null; render(); scrollTo(0, 0); return; }
  if (t.dataset.view) { view = t.dataset.view === 'start' ? null : t.dataset.view; render(); return; }
  const id = t.dataset.id;
  switch (t.dataset.act) {
    case 'retry': load(true); break;
    case 'sim-next': { const before = S.game.status; sim.advance(); armed = null; tab = 'home'; await load(true); scrollTo(0, 0);
      toast(before === 'lobby' ? 'Sorteig fet! Mira la pestanya Regal.' : S.game.status === 'revealed' ? 'Comença la Revelació!' : `Capítol ${S.game.chapter} obert. Els robots ja hi treballen…`); break; }
    case 'sim-peek': peek = !peek; render(); break;
    case 'sim-reset': sim.reset(); peek = false; LS.del('onboarded'); LS.del('seen'); tab = 'home'; view = null; await load(true); scrollTo(0, 0); break;
    case 'onboarded': LS.set('onboarded', true); view = null; tab = 'home'; render(); break;
    case 'push': enablePush(); break;
    case 'install': installEvt?.prompt(); installEvt = null; break;
    case 'copylink': copy(myLink(), 'Enllaç copiat. Guarda’l en un lloc segur.'); break;
    case 'copycode': copy(`Us convido a «L'Espurna Perduda», l'amic invisible de ${S.game.name}. Entra a ${location.origin}${location.pathname} i posa el codi ${S.game.code}`, 'Invitació copiada.'); break;
    case 'logout': if (arm('logout')) { LS.del('token'); LS.del('admin'); LS.del('onboarded'); token = admin = S = A = null; view = null; render(); } break;
    case 'answer': act('nadal_answer', { p_token: token, p_qid: +id, p_answer: t.dataset.a }, 'Resposta enviada. +2 de màgia'); break;
    case 'propose': act('nadal_propose', { p_token: token, p_alias: id }, 'Proposta enviada.'); break;
    case 'accept': act('nadal_respond', { p_token: token, p_id: +id, p_accept: true }, 'Pacte segellat!'); break;
    case 'decline': act('nadal_respond', { p_token: token, p_id: +id, p_accept: false }); break;
    case 'draw': if (arm('draw')) act('nadal_admin_draw', { p_admin: admin }, 'Sorteig fet. Les espurnes ja tenen camí!'); break;
    case 'next': if (arm('next')) act('nadal_admin_next', { p_admin: admin, p_title: CHAPTERS[S.game.chapter + 1].title }, 'Capítol nou obert.'); break;
    case 'reveal': if (arm('reveal')) act('nadal_admin_reveal', { p_admin: admin }, 'Que comenci la Revelació!'); break;
    case 'remove': if (arm('remove' + id)) act('nadal_admin_remove', { p_admin: admin, p_player: id }); break;
  }
});

async function copy(text, msg) { try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast('No s’ha pogut copiar. Selecciona el text i copia’l a mà.'); } }

function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast(isIOS ? 'Primer instal·la l’app a la pantalla d’inici.' : 'Aquest navegador no permet notificacions.'); return; }
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Sense permís no et podré avisar.'); return; }
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
    const j = sub.toJSON();
    await api('nadal_save_push', { p_token: token, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    toast('Fet! L’Esperit t’avisarà.'); await load(true);
  } catch (err) { toast('No s’han pogut activar les notificacions.'); console.error(err); }
}

// ---------- engegada ----------
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S) render(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
(function snow() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('#snow').innerHTML = Array.from({ length: 40 }, () => { const s = 2 + Math.random() * 5; return `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${0.3 + Math.random() * 0.6};--dx:${(Math.random() - 0.5) * 80}px;animation-duration:${8 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s"></i>`; }).join('');
})();
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
setInterval(() => { if (!document.hidden) load(); }, 40000);
token ? load(true) : render();
