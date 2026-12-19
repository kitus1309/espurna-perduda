// Simulador local del Pessebre dels Secrets: mateixes regles que el servidor.
// Jugadors 0 (Anna, organitzadora) i 1 (Biel) els controla la persona; 2-5 són robots.
import { FIGURES, fig, ORDRES, RESCATS, DEFAULT_QS, HISTORIA } from './story.js';

const BOTS = {
  Carla: { fig: 'castanyera', prefs: ['Quan surt el sol', 'El dels mems', 'De fer el ridícul en públic', 'Ballar fins que tanquen', 'Xiclets', 'Festa per a tothom'],
    radio: ['Una vegada vaig acabar ballant damunt d’una taula a Sitges', 'Ai, nenes, que jo no he dit res, eh!', 'Qui s’apunta a una altra?'] },
  Dani: { fig: 'forner', prefs: ['Abans de les 12', 'El que només diu «ok»', 'De res, sóc vegà', 'Acabar posant música', 'Clínex', 'A la guardiola'],
    radio: ['La millor festa és la que acaba d’hora', 'Bon dia, bon dia, que ja hi som!', 'Jo ja ho deia'] },
  Elna: { fig: 'pastora', prefs: ['A les 3', 'El dels àudios de 5 minuts', 'De tatuar-me’l', 'Fer amics al lavabo', 'Tiquets vells', 'Me’n vaig de viatge'],
    radio: ['Vaig perdre el mòbil i el vaig trobar a la nevera', 'Literalment, literalment', 'Us envio un àudio, eh'] },
  Fèlix: { fig: 'dimoni', prefs: ['Pels terres', 'El que no llegeix mai', 'De vendre la sogra', 'Desaparèixer sense dir adeu', 'Res, ho perdo tot', 'Els tornaria'],
    radio: ['No me’n recordo de res i és millor així', 'Ostres, quina cagada', 'Ja vindré, ja vindré'] },
};
const HUMANS = [{ name: 'Anna', fig: 'pastor' }, { name: 'Biel', fig: 'bugadera' }];
const pick = a => a[Math.floor(Math.random() * a.length)];
const id = () => Math.random().toString(36).slice(2, 10);

export function createSim() {
  let story;
  let contests = [];
  let snow = []; // nevada: boles i fotos calentes
  const snowing = () => !!g.features.nevada && new Date(g.features.nevada.until) > Date.now();
  const snowNeed = () => Math.max(2, Math.ceil(P.filter(p => p.figure).length / 2));
  function thaw(why) {
    if (!g.features.nevada) return; delete g.features.nevada; const hot = snow.filter(x => x.ok); snow = [];
    say({ fotos: 'Entre totes les fotos calentes heu fos la neu! El pessebre torna a estar desglaçat: es tornen a veure les pistes, el meu tron ja no està glaçat i els aliats es poden tornar a escriure.', temps: 'Han passat 24 hores i la neu s’ha fos sola (no gràcies a vosaltres, gandules). Tot torna a la normalitat.' }[why] || 'He encès la xemeneia i s’ha fos tota la neu. Pessebre desglaçat!', null, 'nou', hot.length ? me => hot.map(x => ({ id: x.id, photo: x.photo, mine: x.player === me.id })) : null);
  }
  const waiting = () => snow.filter(x => x.kind === 'foto' && x.ok == null);
  const snowState = me => { if (g.features.nevada && !snowing()) thaw('temps'); if (!snowing()) return null; const n = g.features.nevada, mine = snow.filter(x => x.player === me?.id);
    const balls = {}; snow.filter(x => x.kind === 'bola').forEach(x => { balls[x.target] = (balls[x.target] || 0) + 1; });
    return { id: n.id, until: n.until, need: snowNeed(), photos: snow.filter(x => x.ok).length, mine: (x => !x ? null : x.ok == null ? 'espera' : x.ok ? 'ok' : 'no')(mine.find(x => x.kind === 'foto')), reply: mine.find(x => x.kind === 'foto')?.reply || null, ...(me ? {} : { wait: waiting().length, waitKey: waiting().map(x => x.id).join('-') }), myBalls: mine.filter(x => x.kind === 'bola').length, balls }; };
  // els robots també envien fotos… i algun fa trampa
  const hotPhoto = (e, c) => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${c}"/><text x="200" y="265" font-size="190" text-anchor="middle">${e}</text></svg>`)));
  function botsHot() {
    const nid = g.features.nevada.id;
    [['☕', '#8a4b2a'], ['🦶', '#8fb4c9'], ['🍲', '#c9722e']].forEach(([e, c], i) => later(5000 + i * 2500, () => { const b = P.filter(p => p.bot)[i]; if (!snowing() || g.features.nevada.id !== nid || !b || blocked(b)) return; snow.push({ id: ++seq, player: b.id, kind: 'foto', photo: hotPhoto(e, c), ok: null }); }));
  }
  let g, P, answers, thrones, attacks, votes, orders, questions, alliances, msgs, feed, seq, qdefs, batch, askReqs, betrayals;
  const subs = new Set();
  const DAY = 864e5;
  const changed = () => subs.forEach(f => { try { f(); } catch {} });
  const later = (ms, fn) => setTimeout(() => { fn(); changed(); }, ms);
  const fail = c => { const e = new Error(c); e.sim = c; throw e; };
  const byTok = t => P.find(p => p.token === t) || fail('NO_PLAYER');
  const byId = i => P.find(p => p.id === i);
  const byFig = f => P.find(p => p.figure === f);
  const blocked = p => attacks.some(a => a.target === p.id && a.kind === 'bloqueig' && a.status === 'active');
  const poop = p => p.poop_until && p.poop_until > Date.now();
  const say = (text, attack = null, kind = null, album = null) => feed.push({ id: ++seq, text, attack, kind, album, at: new Date().toISOString() });
  const figl = f => { const n = fig(f).name; return n[0].toLowerCase() + n.slice(1); };

  function reset() {
    qdefs = DEFAULT_QS.map((q, i) => ({ id: i + 1, ...q, opts: q.opts.map(o => ({ ...o })), launchedAt: null, throne: true })); seq = 100; batch = 0;
    story = HISTORIA.map((h, i) => ({ id: 500 + i, text: h.text, unlock: h.unlock || null, told: false }));
    contests = []; snow = [];
    answers = []; thrones = []; attacks = []; votes = []; orders = []; questions = []; alliances = []; msgs = []; feed = []; askReqs = []; betrayals = [];
    g = { name: 'La colla (simulació)', code: 'DEMO1', status: 'lobby', features: {}, date: new Date(Date.now() + 25 * 864e5).toISOString().slice(0, 10) };
    P = [...HUMANS.map((h, i) => ({ id: 'h' + i, token: 'h' + i, name: h.name, figure: null, prefer: h.fig, bot: null })),
      ...Object.entries(BOTS).map(([n, b]) => ({ id: 'b' + n, token: 'b' + n, name: n, figure: b.fig, bot: b }))];
    P.forEach(p => Object.assign(p, { target: null, wish: p.bot ? JSON.stringify({ size: 'M', likes: ['Xocolata', 'Cinema i sèries'], want: 'Una sorpresa', no: 'Colònies' }) : '', guess: null, poop_until: 0, askCredits: 0, allySlots: 1 }));
  }
  reset();

  // una tria és vàlida si no deixa l'última persona amb només la seva figura
  function safePick(me, t) {
    const left = P.filter(p => !p.target && p.id !== me.id);
    if (left.length !== 1) return true;
    const free = P.filter(p => p.id !== t.id && !P.some(x => x.target === p.id));
    return !(free.length === 1 && free[0].id === left[0].id);
  }
  function freeFor(p) { return P.filter(x => x.id !== p.id && x.figure && !P.some(y => y.target === x.id) && safePick(p, x)); }
  // ---- robots ----
  function botsPick() {
    P.filter(p => p.bot).forEach((b, i) => later(1500 + i * 900, () => { if (!b.target) { const t = pick(freeFor(b)); if (t) b.target = t.id; } }));
  }
  // robots: responen cada pregunta que llança l'organitzador (i si guanyen el tron, fan una putada)
  let quiet = false; // escenes: els robots no responen (així el tron és per a en Biel)
  let gentle = false; // escenes guiades: els robots no ataquen l'Anna ni en Biel (si no, un bloqueig talla l'escena)
  function botsAnswer(q) {
    if (quiet) return;
    P.filter(p => p.bot).forEach((b, i) => later(2500 + i * 1700, () => {
      if (!q.launchedAt || blocked(b) || answers.some(a => a.player === b.id && a.qdef === q.id)) return;
      let ans;
      if (q.kind === 'opcions') ans = (q.opts.find(o => b.bot.prefs.includes(o.t)) || pick(q.opts)).t;
      else if (q.kind === 'veu') ans = 'tts:' + (b.bot.radio[qdefs.filter(x => x.kind === 'veu' && x.launchedAt && x.launchedAt < q.launchedAt).length] || 'Ho sento, no diré res més');
      else ans = pick(['Pizza', 'Una truita de la iaia', 'Calçots', 'Sushi', 'Macarrons']);
      doAnswer(b, q.id, ans);
    }));
  }
  function botPutada(b) {
    later(2500, () => {
      if (!thrones.some(t => t.player === b.id && !t.used)) return;
      if (blocked(b)) return botPutada(b); // ja la farà quan surti
      const v = gentle ? pick(P.filter(x => x.bot && x.id !== b.id)) : Math.random() < 0.6 ? P[Math.floor(Math.random() * 2)] : pick(P.filter(x => x.id !== b.id));
      doPutada(b, pick(gentle ? ['caca', 'rumor', 'esquirol'] : ['bloqueig', 'caca', 'rumor', 'esquirol']), v.figure, pick(['Diuen que plora amb els anuncis de torrons', 'Diuen que no es dutxa en vacances', 'Diuen que és fan secreta de Rosalía']));
    });
  }
  // un robot demana fer una pregunta personal (perquè l'organitzador vegi com arriba)
  function botRequest() { later(5000, () => { const b = P.find(p => p.bot); if (!b.askCredits && !askReqs.some(x => x.player === b.id && x.status === 'pending')) askReqs.push({ id: ++seq, player: b.id, status: 'pending', reply: null }); }); }
  function botsAsk() {
    P.filter(p => p.bot && p.askCredits > 0).forEach((b, i) => later(4000 + i * 1200, () => {
      if (b.askCredits < 1 || blocked(b)) return; b.askCredits--;
      questions.push({ id: ++seq, asker: b.id, q: pick(['Portes ulleres?', 'Ets de Ribes de tota la vida?', 'Tens germans?', 'Fas esport?', 'Has viscut fora?']), a: null });
    }));
  }
  // robots responen preguntes, voten i accepten aliances
  setInterval(() => {
    let ch = false;
    questions.filter(q => !q.a && byId(byId(q.asker)?.target)?.bot && !blocked(byId(byId(q.asker).target))).forEach(q => { q.a = pick(['Sí', 'No', 'Potser']); ch = true; });
    if (closeVotes()) ch = true;
    // els robots voten a poc a poc (un cada ~8 s, després de 12 s) perquè es vegi la votació
    attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && a.photo).forEach(a => {
      a.ph0 ||= Date.now(); const age = Date.now() - a.ph0;
      if (age < 12000 || Date.now() - (a.lastBot || 0) < 8000) return;
      P.filter(p => p.bot && !blocked(p) && p.id !== a.target && !votes.some(v => v.attack === a.id && v.player === p.id)).slice(0, 1).forEach(p => { a.lastBot = Date.now(); doVote(p, a.id, Math.random() > 0.15); ch = true; });
    });
    // robots bloquejats envien la foto del repte
    attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && !a.photo && byId(a.target).bot && Date.now() - (a.t0 ||= Date.now()) > 6000).forEach(a => {
      a.photoAt = a.ph0 = Date.now();
      a.photo = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><rect width="400" height="260" fill="#f3efe6"/><circle cx="200" cy="110" r="60" fill="#e8c4a0"/><path d="M140 140 q60 90 120 0 q-10 60 -60 70 q-50 -10 -60 -70z" fill="#fff"/><text x="200" y="240" font-size="18" text-anchor="middle" font-family="sans-serif">Foto del repte (simulació)</text></svg>`)));
      say(`${fig(byId(a.target).figure).name} ha enviat la foto del repte. Voteu si l’allibereu!`, a.id); ch = true;
    });
    alliances.filter(a => a.status === 'pending' && byId(a.b).bot && !blocked(byId(a.b))).forEach(a => { respond(a, true); msgs.push({ al: a.id, from: a.b, at: new Date().toISOString(), body: `Fet! Jo sospito ${['de la Castanyera', 'del Forner', 'de la Pastora', 'del Dimoni Bo'].find(x => !x.includes(fig(byId(a.b).figure).name.split(' ').slice(-1)[0])) || 'de tothom'}, i tu?` }); ch = true; });
    if (ch) changed();
  }, 2500);

  // ---- regles (idèntiques al servidor) ----
  // el primer que respon una pregunta amb tron hi seu, tants cops com el guanyi
  function doAnswer(me, qid, text) {
    const q = qdefs.find(x => x.id === qid);
    answers.push({ player: me.id, qdef: qid, answer: text, at: Date.now() });
    if (!q.throne || snowing() || thrones.some(t => t.qdef === qid)) return false;
    thrones.push({ qdef: qid, player: me.id, used: false });
    say('Algú ja seu al Tron del Caganer… Tremoleu.');
    if (me.bot) botPutada(me);
    return true;
  }
  function doPutada(me, kind, figure, text) {
    const th = thrones.find(t => t.player === me.id && !t.used && t.qdef != null) || thrones.find(t => t.player === me.id && !t.used);
    if (!th || g.status !== 'playing') fail('NO_TRON');
    if (snowing()) fail('GLACAT');
    if (th.only && kind !== th.only) fail('NOMES_ROBAR');
    const t = byFig(figure) || fail('NO_PERMIS');
    if (kind === 'rumor' && !String(text || '').trim()) fail('BUIT');
    if (t.id === me.id || !['bloqueig', 'rumor', 'esquirol', 'caca', 'robar'].includes(kind)) fail('NO_PERMIS');
    if (kind === 'robar' && !th.only && !g.features.pregunta && !g.features.ask) fail('ENCARA_NO');
    if (kind === 'robar') {
      const res = t.askCredits > 0 ? 'ROBADA' : 'BUIDA', a = { id: ++seq, t: Date.now(), from: me.id, target: t.id, kind, text: res, photo: null, status: 'resolved' };
      attacks.push(a); th.used = true;
      if (res === 'ROBADA') { t.askCredits--; me.askCredits++; say(`El Caganer ha atacat ${figl(t.figure)}: li han robat una pregunta de sí o no. Lladres al pessebre!`, a.id); }
      else say(`Algú ha intentat robar una pregunta a ${figl(t.figure)}… però no en tenia cap. Quin ridícul, ha, ha!`, a.id);
      return res;
    }
    const a = { id: ++seq, t: Date.now(), from: me.id, target: t.id, kind, text: kind === 'rumor' ? text.trim().slice(0, 140) : kind === 'bloqueig' ? (qdefs.find(q => q.id === th.qdef)?.rescat || pick(RESCATS)) : null, photo: null, status: kind === 'bloqueig' ? 'active' : 'resolved' };
    attacks.push(a); th.used = true;
    if (kind === 'caca') t.poop_until = Date.now() + 864e5;
    say(`El Caganer ha atacat ${figl(t.figure)}: ${{ bloqueig: 'bloqueig fins que superi un repte!', rumor: `diuen que… «${a.text}»`, esquirol: 'veu d’esquirol durant 24 hores.', caca: 'caca al cap durant 24 hores.' }[kind]}`, a.id);
    return 'FET';
  }
  // passades 24 h guanya l'opció amb més vots; empat o cap vot = lliure (com al servidor)
  function closeVotes() {
    let ch = false;
    attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && a.photo && a.photoAt + DAY < Date.now()).forEach(a => {
      const y = votes.filter(v => v.attack === a.id && v.yes).length, no = votes.filter(v => v.attack === a.id && !v.yes).length, nm = fig(byId(a.target).figure).name;
      if (no > y) { a.photo = null; a.photoAt = null; votes = votes.filter(v => v.attack !== a.id); say(`S’ha acabat el temps de votar: el grup ha rebutjat la foto de ${figl(byId(a.target).figure)} (${y} a favor, ${no} en contra). A repetir!`); }
      else { a.status = 'resolved'; say(y + no ? `S’ha acabat el temps de votar: ${nm} queda lliure (${y} a favor, ${no} en contra)!` : `Ningú s’ha queixat de la foto de ${figl(byId(a.target).figure)}: queda lliure!`); }
      ch = true;
    });
    return ch;
  }
  function doVote(me, aid, yes) {
    const a = attacks.find(x => x.id === aid && x.status === 'active' && x.photo);
    if (!a || a.target === me.id) fail('NO_PERMIS');
    votes = votes.filter(v => !(v.attack === aid && v.player === me.id)); votes.push({ attack: aid, player: me.id, yes });
    const n = P.filter(p => p.id !== a.target && !(g.status === 'playing' && blocked(p))).length, y = votes.filter(v => v.attack === aid && v.yes).length, no = votes.filter(v => v.attack === aid && !v.yes).length;
    if (y * 2 > n) { a.status = 'resolved'; say(`${fig(byId(a.target).figure).name} queda lliure per votació popular!`); }
    else if (no * 2 >= n) { a.photo = null; a.photoAt = null; votes = votes.filter(v => v.attack !== aid); say(`El grup ha rebutjat la foto de ${figl(byId(a.target).figure)}. A repetir!`); }
  }

  // aliats: cadascú en TRIA un (allySlots) i pot acceptar tots els que el triïn; veus les pistes de la figura que investiga cada aliat
  // traïdors: cada temptació acceptada permet enganyar qualsevol (aliat nou o que ja es té), que veu una figura falsa
  const trapOf = (al, who) => betrayals.find(b => b.al === al.id && b.traitor === who && b.status === 'accepted' && !b.announced);
  const allyCount = p => alliances.filter(a => a.a === p.id && a.status !== 'declined' && !betrayals.some(b => b.al === a.id && b.traitor === p.id)).length;
  const allyTarget = (al, me) => { const b = betrayals.find(b => b.al === al.id && b.victim === me.id && !b.announced); return b ? b.decoy : byId(al.a === me.id ? al.b : al.a).target; };
  const allySees = (me, p) => !!g.features.aliats && alliances.some(a => a.status === 'accepted' && [a.a, a.b].includes(me.id) && allyTarget(a, me) === p.id);
  const active = b => b.status === 'accepted' && b.since && !b.announced, hunts = p => betrayals.filter(b => b.traitor === p.id && b.status === 'accepted' && !b.since && !b.al);
  function betrayCheck() {
    if (['confirmed', 'revealed'].includes(g.status)) betrayals.forEach(b => { if (active(b)) b.until ??= Date.now(); else if (!b.since) b.status = 'declined'; });
    betrayals.filter(b => active(b) && b.until != null && b.until <= Date.now()).forEach(b => { b.announced = true;
      if (g.status !== 'revealed') say('🐍 Hi ha hagut una traïció! Algú ha estat mentint al seu aliat: la figura que li ensenyava no era la que investiga de veritat. No diré qui… però mireu els vostres aliats, que la víctima ja ho pot veure.', null, 'aliats'); });
  }
  function propose(me, figure, trap) {
    if (g.status !== 'playing' || !g.features.aliats) fail('ENCARA_NO'); if (trap && !hunts(me).length) fail('NO_PERMIS');
    const o = byFig(figure); if (!o || o === me) fail('NO_PERMIS');
    const old = alliances.find(a => [a.a, a.b].includes(me.id) && [a.a, a.b].includes(o.id) && a.status !== 'declined');
    if (old && (!trap || trapOf(old, me.id))) fail('JA_EXISTEIX');
    if (old) { const b = hunts(me)[0]; // es pot trair qualsevol: també un aliat que ja tens o una proposta pendent
      if (old.status === 'pending' && old.a === me.id) { b.al = old.id; return; }
      if (old.status === 'pending') respond(old, true); b.al = old.id; startTrap(b, me, o); return; }
    if (!trap && allyCount(me) >= me.allySlots) fail('MASSA_ALIATS');
    const al = { id: ++seq, a: me.id, b: o.id, status: 'pending' }, b = trap && hunts(me)[0]; alliances.push(al); if (b) b.al = al.id;
    if (o.bot) later(3000, () => { if (al.status === 'pending') { respond(al, true); msgs.push({ al: al.id, from: o.id, at: new Date().toISOString(), body: 'Fet! Tu què en saps?' }); } });
  }
  function startTrap(b, t, v) {
    const n = p => answers.filter(a => a.player === p.id).length, seen = p => +(p.id === v.target || allySees(v, p) || betrayals.some(x => x.victim === v.id && x.decoy === p.id));
    const d = P.filter(p => ![v.id, t.id, t.target].includes(p.id)).sort((x, y) => seen(x) - seen(y) || n(y) - n(x))[0];
    Object.assign(b, { victim: v.id, decoy: d.id, since: Date.now(), until: null }); t.askCredits++;
  }
  function respond(al, yes) {
    const b = trapOf(al, al.a), v = byId(al.b), t = byId(al.a);
    if (!yes) { al.status = 'declined'; if (b) b.al = null; return; }
    if (b) startTrap(b, t, v);
    al.status = 'accepted';
  }
  function lastOrder(p) { const o = orders.filter(o => o.player === p.id).sort((a, b) => b.batch - a.batch)[0]; return o ? { text: o.text, done: o.done ?? null } : null; }
  // concurs del tron: foto per a un repte, es vota sense saber de qui és, i qui guanya seu al tron només per robar
  const curContest = () => [...contests].reverse().find(c => c.status !== 'anulat');
  const botPhoto = n => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="hsl(${n * 67 % 360},55%,80%)"/><text x="200" y="210" font-size="120" text-anchor="middle">${['🧦', '🎄', '⛄', '🦌', '🎁', '🕯️'][n % 6]}</text><text x="200" y="370" font-size="20" text-anchor="middle" font-family="sans-serif">Foto d’un robot</text></svg>`)));
  function contestPhoto(me, photo) { const c = curContest(); if (!c || c.status !== 'fotos' || !me.figure) fail('ENCARA_NO'); const old = c.photos.find(x => x.player === me.id); if (old) old.photo = photo; else c.photos.push({ id: ++seq, player: me.id, photo }); }
  function contestVote(me, pid) { const c = curContest(); if (!c || c.status !== 'vota') fail('ENCARA_NO'); const ph = c.photos.find(x => x.id === pid) || fail('NO_PERMIS'); if (ph.player === me.id) fail('LA_TEVA_FOTO'); c.votes = c.votes.filter(v => v.voter !== me.id); c.votes.push({ voter: me.id, photo: pid }); }
  function state(me) {
    betrayCheck();
    const tgt = byId(me.target), santa = P.find(p => p.target === me.id), req = askReqs.filter(x => x.player === me.id).at(-1);
    return {
      me: { id: me.id, name: me.name, figure: me.figure, targetFigure: tgt?.figure || null, wish: me.wish, guess: me.guess, poop: poop(me), blocked: blocked(me),
        block: (() => { const a = [...attacks].reverse().find(a => a.target === me.id && a.kind === 'bloqueig' && a.status === 'active'); return a ? { id: a.id, photo: !!a.photo, rescat: a.text } : null; })(),
        throne: (() => { const t = thrones.find(t => t.player === me.id && !t.used); const q = thrones.find(t => t.player === me.id && !t.used && t.qdef != null) || t; return q ? { qdef: q.qdef, used: false, ...(q.only ? { only: q.only } : {}) } : null; })(),
        askCredits: me.askCredits, allySlots: me.allySlots, allyUsed: allyCount(me), notif: { ...(me.notif || {}) }, askReq: req ? { id: req.id, status: req.status, reply: req.reply || null } : null,
        order: lastOrder(me) },
      game: { ...g, features: { ...g.features }, players: P.length, withFigure: P.filter(p => p.figure).length, picked: P.filter(p => p.target).length },
      questions: qdefs.filter(q => q.launchedAt).sort((a, b) => a.launchedAt - b.launchedAt || a.id - b.id).map(q => ({ id: q.id, kind: q.kind, q: q.q, opts: q.opts, throne: q.throne })),
      figures: P.filter(p => p.figure).map(p => { const allyT = allySees(me, p), vis = p.id === me.id || p.id === me.target || g.status === 'revealed' || allyT;
        return { figure: p.figure, mine: p.id === me.id, chosen: P.some(x => x.target === p.id), visible: p.id === me.id || p.id === me.target || g.status === 'revealed', allyTarget: allyT, poop: poop(p), blocked: blocked(p),
        rumor: [...attacks].reverse().find(a => a.target === p.id && a.kind === 'rumor')?.text || null,
        squirrel: attacks.some(a => a.target === p.id && a.kind === 'esquirol' && a.t > Date.now() - DAY),
        answers: vis ? answers.filter(a => a.player === p.id).map(a => ({ qdef: a.qdef, answer: /^(data|tts):/.test(a.answer) ? 'AUDIO' : a.answer })) : [] }; }),
      myAnswers: answers.filter(a => a.player === me.id).map(a => a.qdef),
      investiga: tgt ? { order: lastOrder(tgt),
        questions: questions.filter(q => q.asker === me.id).map(({ id, q, a }) => ({ id, q, a })) } : null,
      toReply: santa ? questions.filter(q => q.asker === santa.id).map(({ id, q, a }) => ({ id, q, a })) : [],
      feed: [...feed].reverse().filter((f, i) => i < 40 || f.album).map(f => {
        const a = attacks.find(x => x.id === f.attack);
        const vote = a && a.kind === 'bloqueig' && a.status === 'active' && a.photo ? { attack: a.id, photo: a.photo, rescat: a.text, yes: votes.filter(v => v.attack === a.id && v.yes).length, no: votes.filter(v => v.attack === a.id && !v.yes).length,
          mine: votes.find(v => v.attack === a.id && v.player === me.id)?.yes ?? null, isMe: a.target === me.id, deadline: a.photoAt ? new Date(a.photoAt + DAY).toISOString() : null, figure: byId(a.target).figure } : null;
        return { id: f.id, text: f.text, at: f.at, kind: f.kind, album: !!f.album, vote };
      }),
      alliances: alliances.filter(a => (a.a === me.id || a.b === me.id) && a.status !== 'declined').map(a => { const o = byId(a.a === me.id ? a.b : a.a);
        const shown = a.status === 'accepted' && g.features.aliats ? allyTarget(a, me) : null, asker = shown && P.find(p => p.target === shown);
        return { id: a.id, status: a.status, mine: a.a === me.id, other: o.figure, muted: !!a.mutes?.has(me.id), mutedMe: !!a.mutes?.has(o.id), order: shown ? lastOrder(byId(shown)) : null, questions: asker ? questions.filter(q => q.asker === asker.id).map(({ id, q, a }) => ({ id, q, a })) : [], targetFigure: a.status === 'accepted' && g.features.aliats ? byId(allyTarget(a, me))?.figure || null : null,
          trap: (b => b ? { id: b.id, since: b.since ? new Date(b.since).toISOString() : null } : null)(trapOf(a, me.id)), lied: (b => b ? byId(b.decoy).figure : null)(betrayals.find(b => b.al === a.id && b.victim === me.id && b.announced)),
          msgs: msgs.filter(m => m.al === a.id && a.status === 'accepted').map(m => ({ me: m.from === me.id, body: m.body, at: m.at || '' })) }; }),
      nevada: snowState(me),
      temptation: (() => { const b = g.status === 'playing' && g.features.aliats && betrayals.find(x => x.traitor === me.id && x.status === 'pending'); return b ? { id: b.id } : null; })(),
      hunting: g.status === 'playing' ? hunts(me).length : 0,
      contest: (() => { const c = curContest(); if (!c || (c.status === 'fet' && c.closed < Date.now() - 2 * DAY)) return null;
        return { id: c.id, text: c.text, status: c.status, sent: c.photos.some(x => x.player === me.id), myVote: c.votes.find(v => v.voter === me.id)?.photo ?? null, photos: c.photos.length, won: c.wins.includes(me.id) }; })(),
      roster: P.filter(p => p.id !== me.id).map(p => ({ id: p.id, name: p.name })).sort((a, b) => a.name.localeCompare(b.name)),
      push: false,
      confirm: ['confirmed', 'revealed'].includes(g.status) && tgt ? { name: tgt.name, wish: tgt.wish, correct: me.guess ? me.guess === tgt.id : null } : null,
      reveal: g.status === 'revealed' ? P.map(p => { const s = P.find(x => x.target === p.id); return { figure: p.figure, name: p.name, santa: s?.name, guessed: s ? s.guess === p.id : null }; }) : null,
    };
  }

  const H = {
    pes_state: a => state(byTok(a.p_token)),
    // el Wrapped del sopar: tot el que ha passat, figura per figura (només amb el pessebre girat)
    pes_wrapped: a => { byTok(a.p_token); if (g.status !== 'revealed') fail('ENCARA_NO');
      const cnt = (l, k) => l.reduce((o, x) => (o[x[k]] = (o[x[k]] || 0) + 1, o), {}), qs = qdefs.filter(q => q.launchedAt).sort((x, y) => x.launchedAt - y.launchedAt || x.id - y.id);
      return { started: new Date(Date.now() - 20 * DAY).toISOString(), questions: qs.map(q => ({ id: q.id, kind: q.kind, q: q.q, opts: q.opts })),
        players: P.filter(p => p.figure).map(p => { const s = P.find(x => x.target === p.id);
          return { id: p.id, figure: p.figure, name: p.name, wish: p.wish, santa: s?.name || null, guessed: !!s && s.guess === p.id, guessedMine: !!p.target && p.guess === p.target, bet: !!p.guess,
            answers: qs.flatMap(q => answers.filter(x => x.player === p.id && x.qdef === q.id).map(x => ({ qdef: x.qdef, answer: /^(data|tts):/.test(x.answer) ? 'AUDIO' : x.answer, secs: Math.max(0, Math.round(((x.at || q.launchedAt) - q.launchedAt) / 1000)) }))),
            asked: s ? questions.filter(q => q.asker === s.id).map(({ q, a }) => ({ q, a })) : [],
            orders: orders.filter(o => o.player === p.id).sort((x, y) => x.batch - y.batch).map(o => ({ text: o.text, done: o.done ?? null })),
            thrones: thrones.filter(t => t.player === p.id).length, made: cnt(attacks.filter(x => x.from === p.id), 'kind'), got: cnt(attacks.filter(x => x.target === p.id), 'kind'),
            wins: contests.filter(c => c.wins.includes(p.id)).length, allies: alliances.filter(l => l.status === 'accepted' && [l.a, l.b].includes(p.id)).length,
            msgs: msgs.filter(m => m.from === p.id).length, betrayals: betrayals.filter(b => b.traitor === p.id && b.status === 'accepted' && b.since).length, balls: 0 }; }),
        totals: { answers: answers.length, audios: answers.filter(x => /^(data|tts):/.test(x.answer)).length, asked: questions.length, attacks: cnt(attacks, 'kind'), msgs: msgs.length,
          photos: contests.reduce((n, c) => n + c.photos.length, 0), contests: contests.filter(c => c.status === 'fet').length, chapters: story.filter(s => s.told).length, feed: feed.length, votes: votes.length, nevades: 0 } }; },
    pes_audio: a => { const me = byTok(a.p_token), p = byFig(a.p_figure); if (!p || !(p.id === me.id || p.id === me.target || g.status === 'revealed' || allySees(me, p))) fail('NO_PERMIS'); return answers.find(x => x.player === p.id && x.qdef === a.p_qdef)?.answer || null; },
    pes_pick_own: a => { const me = byTok(a.p_token); if (g.status !== 'lobby') fail('JA_COMENCAT'); if (P.some(p => p.figure === a.p_figure && p.id !== me.id)) fail('FIGURA_AGAFADA'); me.figure = a.p_figure; },
    pes_pick_target: a => { const me = byTok(a.p_token); if (g.status !== 'picking') fail('ENCARA_NO'); if (me.target) fail('JA_TRIADA'); const t = byFig(a.p_figure) || fail('NO_PERMIS'); if (t.id === me.id) fail('LA_TEVA'); if (P.some(p => p.target === t.id)) fail('FIGURA_AGAFADA'); if (!safePick(me, t)) fail('BLOQUEJA_ALTRE'); me.target = t.id; },
    pes_answer: a => { const me = byTok(a.p_token); if (g.status !== 'playing') fail('ENCARA_NO'); if (blocked(me)) fail('BLOQUEJAT');
      const q = qdefs.find(x => x.id === a.p_qdef); if (!q || !q.launchedAt) fail('NO_PERMIS'); if (!String(a.p_answer || '').trim()) fail('BUIT');
      if (q.kind === 'opcions' && !q.opts.some(o => o.t === a.p_answer)) fail('NO_PERMIS');
      if (answers.some(x => x.player === me.id && x.qdef === q.id)) fail('JA_RESPOST'); return { throne: doAnswer(me, q.id, a.p_answer) }; },
    pes_snowball: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !snowing()) fail('ENCARA_NO'); const t = byFig(a.p_figure) || fail('NO_PERMIS'); if (t.id === me.id) fail('LA_TEVA');
      const first = !snow.some(x => x.player === me.id && x.kind === 'bola' && x.target === a.p_figure); snow.push({ player: me.id, kind: 'bola', target: a.p_figure }); if (first) say(`Algú ha llançat una bola de neu a ${figl(a.p_figure)}. PLAF! ❄️`, null, 'nou'); },
    pes_thaw_photo: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !snowing()) fail('ENCARA_NO');
      if (snow.some(x => x.player === me.id && x.ok)) fail('FOTO_APROVADA');
      snow = snow.filter(x => !(x.player === me.id && x.kind === 'foto')); snow.push({ id: ++seq, player: me.id, kind: 'foto', photo: a.p_photo, ok: null }); return { thawed: false }; },
    pes_admin_thaw_photos: () => snowing() ? waiting().map(x => ({ id: x.id, photo: x.photo })) : [],
    pes_admin_thaw_review: a => { if (!snowing()) fail('ENCARA_NO'); const x = waiting().find(x => x.id === a.p_id) || fail('NO_PERMIS'); x.ok = !!a.p_ok; x.reply = String(a.p_reply || '').trim().slice(0, 120) || null;
      if (snow.filter(x => x.ok).length >= snowNeed()) { thaw('fotos'); return { thawed: true }; } return { thawed: false }; },
    pes_thaw_photos: a => { const me = byTok(a.p_token); return snowing() ? snow.filter(x => x.ok).map(x => ({ id: x.id, photo: x.photo, mine: x.player === me.id })) : []; },
    pes_admin_thaw: () => thaw('admin'),
    pes_putada: a => doPutada(byTok(a.p_token), a.p_kind, a.p_figure, a.p_text),
    pes_rescue: a => { const me = byTok(a.p_token); const at = [...attacks].reverse().find(x => x.target === me.id && x.kind === 'bloqueig' && x.status === 'active') || fail('NO_PERMIS'); at.photo = a.p_photo; at.photoAt = at.ph0 = Date.now(); at.lastBot = 0; votes = votes.filter(v => v.attack !== at.id); say(`${fig(me.figure).name} ha enviat la foto del repte. Voteu si l’allibereu!`, at.id); },
    pes_vote: a => doVote(byTok(a.p_token), a.p_attack, a.p_yes),
    pes_order_done: a => { const me = byTok(a.p_token); const o = orders.filter(o => o.player === me.id).sort((x, y) => y.batch - x.batch)[0] || fail('NO_PERMIS'); if (o.done != null) fail('JA_RESPOST'); o.done = a.p_done; if (!a.p_done) { me.poop_until = Date.now() + 864e5; say(`${fig(me.figure).name} no ha complert l’ordre secreta. Caca al cap!`); } },
    pes_ask: a => { const me = byTok(a.p_token); if (g.status !== 'playing') fail('ENCARA_NO'); if (blocked(me)) fail('BLOQUEJAT'); if (me.askCredits < 1) fail('SENSE_PREGUNTA'); if (!String(a.p_q || '').trim()) fail('BUIT'); me.askCredits--; questions.push({ id: ++seq, asker: me.id, q: a.p_q.trim(), a: null }); },
    pes_ask_request: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !g.features.pregunta) fail('ENCARA_NO'); if (me.askCredits > 0) fail('JA_POTS'); if (askReqs.some(x => x.player === me.id && x.status === 'pending')) fail('JA_DEMANAT'); askReqs.push({ id: ++seq, player: me.id, status: 'pending', reply: null }); },
    pes_reply: a => { const me = byTok(a.p_token); const q = questions.find(x => x.id === a.p_qid); if (!q || byId(q.asker).target !== me.id) fail('NO_PERMIS'); if (q.a) fail('JA_RESPOST'); q.a = a.p_answer; },
    pes_ally_propose: a => propose(byTok(a.p_token), a.p_figure, false),
    pes_ally_respond: a => { const me = byTok(a.p_token); respond(alliances.find(x => x.id === a.p_id && x.b === me.id && x.status === 'pending') || fail('NO_PERMIS'), a.p_accept); },
    pes_betray: a => { const me = byTok(a.p_token), b = betrayals.find(x => x.id === a.p_id && x.traitor === me.id && x.status === 'pending') || fail('NO_PERMIS'); b.status = a.p_yes ? 'accepted' : 'declined'; },
    pes_betray_pick: a => propose(byTok(a.p_token), a.p_figure, true),
    pes_betray_stop: a => { const me = byTok(a.p_token), b = betrayals.find(x => x.id === a.p_id && x.traitor === me.id && active(x)) || fail('NO_PERMIS'); if (b.since > Date.now() - DAY) fail('MASSA_AVIAT'); b.until = Date.now(); betrayCheck(); },
    pes_admin_betray_stop: a => { const b = betrayals.find(x => x.id === a.p_id && active(x)) || fail('NO_PERMIS'); b.until = Date.now(); betrayCheck(); },
    pes_admin_tempt: a => { if (g.status !== 'playing' || !g.features.aliats) fail('ENCARA_NO'); const p = byId(a.p_player) || fail('NO_PERMIS'); if (P.length < 4) fail('POCS_TRAIDOR');
      const b = { id: ++seq, traitor: p.id, status: 'pending' }; betrayals.push(b);
      if (p.bot) later(4000, () => { if (b.status !== 'pending' || g.status !== 'playing') return; const free = P.filter(o => o !== p && !alliances.some(a => [a.a, a.b].includes(p.id) && [a.a, a.b].includes(o.id) && trapOf(a, p.id))); b.status = free.length && Math.random() < 0.8 ? 'accepted' : 'declined'; if (b.status === 'accepted') propose(p, pick(free).figure, true); }); },
    pes_admin_ally_slot: a => { if (g.status !== 'playing' || !g.features.aliats) fail('ENCARA_NO'); (a.p_player ? [byId(a.p_player) || fail('NO_PERMIS')] : P).forEach(p => { p.allySlots++; });
      if (!a.p_player) say('Avui estic generós: tothom pot triar un aliat més. Trieu bé… o trieu malament, que és més divertit.', null, 'aliats'); },
    pes_ally_cancel: a => { const me = byTok(a.p_token); const al = alliances.find(x => x.id === a.p_id && x.a === me.id && x.status === 'pending') || fail('NO_PERMIS'); const b = trapOf(al, me.id); if (b) b.al = null; al.status = 'declined'; },
    // silenciar és com bloquejar: ningú pot escriure fins que qui ho ha fet ho torna a activar
    pes_ally_mute: a => { const me = byTok(a.p_token), al = alliances.find(x => x.id === a.p_id && x.status === 'accepted' && [x.a, x.b].includes(me.id)) || fail('NO_PERMIS'); al.mutes ??= new Set(); al.mutes[a.p_on ? 'add' : 'delete'](me.id); },
    pes_ally_say: a => { const me = byTok(a.p_token); const al = alliances.find(x => x.id === a.p_id && x.status === 'accepted') || fail('NO_PERMIS'); if (al.mutes?.size) fail('SILENCIAT'); if (!String(a.p_body || '').trim()) fail('BUIT'); if (snowing()) fail('GLACAT'); msgs.push({ al: al.id, from: me.id, at: new Date().toISOString(), body: a.p_body.trim().slice(0, 600) });
      const other = byId(al.a === me.id ? al.b : al.a); if (other.bot) later(2500, () => al.mutes?.size || blocked(other) || msgs.push({ al: al.id, from: other.id, at: new Date().toISOString(), body: pick(['Interessant…', 'Jo diria que és en Dani.', 'Apuntat!', 'No et refiïs del Dimoni Bo.']) })); },
    pes_admin_contest_start: a => {
      if (g.status !== 'playing' || !(g.features.pregunta || g.features.ask)) fail('ENCARA_NO'); if (!String(a.p_text || '').trim()) fail('BUIT'); const c0 = curContest(); if (c0 && ['fotos', 'vota'].includes(c0.status)) fail('JA_HI_HA_CONCURS');
      const c = { id: ++seq, text: a.p_text.trim().slice(0, 300), status: 'fotos', photos: [], votes: [], wins: [], closed: 0 }; contests.push(c);
      say(`🏆 Concurs del tron! Qui faci la millor foto seurà al meu tron i podrà robar una pregunta a qui vulgui. El repte: «${c.text}»`, null, 'concurs');
      P.filter(p => p.bot).forEach((b, i) => later(2500 + i * 1500, () => { if (c.status === 'fotos' && !blocked(b)) contestPhoto(b, botPhoto(i)); }));
    },
    pes_contest_photo: a => { const p = String(a.p_photo || ''); if (!p.startsWith('data:image/')) fail('BUIT'); contestPhoto(byTok(a.p_token), p); },
    pes_contest_vote: a => contestVote(byTok(a.p_token), a.p_photo),
    pes_contest_photos: a => { const me = byTok(a.p_token), c = curContest(); if (!c || !['vota', 'fet'].includes(c.status)) return [];
      return [...c.photos].sort((x, y) => (x.id * 7919 % 101) - (y.id * 7919 % 101)).map(p => ({ id: p.id, photo: p.photo, mine: p.player === me.id,
        votes: c.status === 'fet' ? c.votes.filter(v => v.photo === p.id).length : null, figure: c.status === 'fet' && c.wins.includes(p.player) ? byId(p.player).figure : null })); },
    pes_admin_contest_next: () => {
      const c = curContest(); if (!c || !['fotos', 'vota'].includes(c.status)) fail('NO_PERMIS');
      if (c.status === 'fotos') {
        if (c.photos.length < 2) fail('POQUES_FOTOS'); c.status = 'vota';
        say('🏆 Concurs del tron: s’han acabat les fotos. A votar! No sabeu de qui és cada foto, i la vostra no la podeu votar.', null, 'concurs');
        P.filter(p => p.bot).forEach((b, i) => later(3000 + i * 1500, () => { const opts = c.photos.filter(x => x.player !== b.id); if (c.status === 'vota' && opts.length && !blocked(b)) contestVote(b, pick(opts).id); }));
        return;
      }
      c.status = 'fet'; c.closed = Date.now();
      const album = me => c.photos.map(p => ({ id: p.id, photo: p.photo, mine: p.player === me.id, votes: c.votes.filter(v => v.photo === p.id).length, figure: c.wins.includes(p.player) ? byId(p.player).figure : null }));
      const cnt = ph => c.votes.filter(v => v.photo === ph.id).length, mx = Math.max(0, ...c.photos.map(cnt));
      if (!mx) { say('🏆 Concurs del tron: ningú no ha votat, així que el tron es queda buit. Mandrosos!', null, 'concurs', album); return; }
      c.wins = c.photos.filter(ph => cnt(ph) === mx).map(ph => ph.player);
      c.wins.forEach(w => thrones.push({ qdef: null, player: w, used: false, only: 'robar', contest: c.id }));
      const names = c.wins.map(w => figl(byId(w).figure)).join(' i '), one = c.wins.length === 1;
      say(`🏆 Concurs del tron: ${one ? `ha guanyat ${names}` : `empat! Han guanyat ${names}`} amb ${mx} ${mx === 1 ? 'vot' : 'vots'}. ${one ? 'Seu' : 'Seuen'} al meu tron i ${one ? 'pot' : 'poden'} robar una pregunta a qui vulgui. Amagueu-les!`, null, 'concurs', album);
    },
    pes_admin_contest_cancel: () => { const c = curContest(); if (!c || !['fotos', 'vota'].includes(c.status)) fail('NO_PERMIS'); c.status = 'anulat'; say('🏆 El concurs del tron s’ha anul·lat. Ja en farem un altre.', null, 'concurs'); },
    pes_album: a => { const me = byTok(a.p_token), f = feed.find(x => x.id === a.p_feed && x.album) || fail('NO_PERMIS'); return f.album(me); },
    pes_wish: a => { byTok(a.p_token).wish = a.p_wish; },
    pes_guess: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !g.features.aposta) fail('ENCARA_NO'); me.guess = a.p_player; },
    pes_save_push: () => {},
    pes_notif_set: a => { const me = byTok(a.p_token); me.notif = { ...(me.notif || {}), [a.p_key]: !!a.p_on }; },
    pes_push_test: () => fail('SENSE_AVISOS'),
    pes_admin_state: () => {
      const last = orders.filter(o => o.batch === batch), launched = qdefs.filter(q => q.launchedAt);
      return { status: g.status, code: g.code, date: g.date, features: { ...g.features }, story: [...story].sort((a, b) => (a.told || Infinity) - (b.told || Infinity) || a.id - b.id).map(s => ({ id: s.id, text: s.text, told: !!s.told, unlock: s.unlock })), launched: launched.length,
        // un cop triades les figures, l'organitzador només veu figures (en ordre alfabètic), mai noms
        players: (g.status === 'lobby' ? P : [...P].sort((x, y) => fig(x.figure).name.localeCompare(fig(y.figure).name))).map(p => ({ id: p.id, name: g.status === 'lobby' ? p.name : null, figure: g.status === 'lobby' ? null : p.figure, hasFigure: !!p.figure, picked: !!p.target, answered: answers.filter(a => a.player === p.id && launched.some(q => q.id === a.qdef)).length, asked: questions.filter(q => q.asker === p.id).length, askAnswered: questions.filter(q => q.asker === p.id && q.a).length, push: !!p.bot, credits: p.askCredits, tempted: betrayals.filter(b => b.traitor === p.id && b.status === 'pending').length, hunting: betrayals.filter(b => b.traitor === p.id && b.status === 'accepted' && !b.since).length, guessed: !!p.guess, allySlots: p.allySlots, allyUsed: allyCount(p), allyWait: alliances.filter(a => a.a === p.id && a.status === 'pending' && !trapOf(a)).length })),
        qdefs: [...qdefs].sort((a, b) => (a.launchedAt || Infinity) - (b.launchedAt || Infinity) || a.id - b.id).map(q => ({ id: q.id, kind: q.kind, q: q.q, opts: q.opts, launched: !!q.launchedAt, throne: q.throne, rescat: q.rescat || null, throneTaken: thrones.some(t => t.qdef === q.id), answers: answers.filter(a => a.qdef === q.id).length })),
        personal: [...questions].reverse().map(q => ({ id: q.id, figure: byId(q.asker).figure, q: q.q, a: q.a || null })),
        betrayals: betrayals.filter(active).map(b => ({ id: b.id, figure: byId(b.traitor).figure, since: new Date(b.since).toISOString() })),
        nevada: snowState(null),
        contest: (() => { const c = curContest(); return c ? { id: c.id, text: c.text, status: c.status, photos: c.photos.length, votes: c.votes.length, winners: c.wins.map(w => byId(w).figure) } : null; })(),
        askReqs: askReqs.filter(r => r.status === 'pending').map(r => ({ id: r.id, figure: byId(r.player).figure })),
        orders: batch ? { batch, done: last.filter(o => o.done === true).length, fail: last.filter(o => o.done === false).length, total: last.length } : { batch: null, total: 0 } };
    },
    pes_admin_q_save: a => {
      if (!['opcions', 'veu', 'text'].includes(a.p_kind)) fail('NO_PERMIS');
      if (!String(a.p_q || '').trim()) fail('BUIT');
      if (['confirmed', 'revealed'].includes(g.status)) fail('JA_ACABAT');
      if (a.p_kind === 'opcions' && (!a.p_opts || a.p_opts.length < 2)) fail('CALEN_OPCIONS');
      const data = { kind: a.p_kind, q: a.p_q.trim(), opts: a.p_kind === 'opcions' ? a.p_opts : [] };
      if (a.p_id == null) qdefs.push({ id: ++seq, ...data, launchedAt: null, throne: true });
      else { const q = qdefs.find(x => x.id === a.p_id) || fail('NO_PERMIS'); if (answers.some(x => x.qdef === q.id)) fail('JA_TE_RESPOSTES'); Object.assign(q, data); }
    },
    pes_admin_q_launch: a => {
      if (g.status !== 'playing') fail('ENCARA_NO');
      const q = qdefs.find(x => x.id === a.p_id) || fail('NO_PERMIS'); if (q.launchedAt) fail('JA_LLANCADA');
      q.launchedAt = Date.now();
      say(`${q.kind === 'veu' ? 'Ràdio Caganer en directe!' : 'Pregunta nova del Caganer!'} «${q.q}»${q.throne ? ' Qui respongui primer seurà al tron…' : ''}`);
      botsAnswer(q);
    },
    pes_admin_q_rescat: a => { (qdefs.find(x => x.id === a.p_id) || fail('NO_PERMIS')).rescat = String(a.p_text || '').trim().slice(0, 200) || null; },
    pes_admin_q_throne: a => { if (thrones.some(t => t.qdef === a.p_id)) fail('JA_TE_TRON'); (qdefs.find(x => x.id === a.p_id) || fail('NO_PERMIS')).throne = !!a.p_on; },
    pes_admin_feature: a => {
      if (!['pregunta', 'aliats', 'carta', 'aposta'].includes(a.p_key)) fail('NO_PERMIS'); if (!['playing', 'confirmed'].includes(g.status)) fail('ENCARA_NO');
      const was = !!g.features[a.p_key]; g.features[a.p_key] = !!a.p_on; if (!a.p_on || was) return;
      say({ pregunta: 'Nou! Ja podeu demanar al Caganer fer una pregunta de sí o no a la figura que vau triar.', aliats: 'Nou! Cadascú pot triar un aliat, i acceptar tots els que el triïn. Veureu les pistes de la figura que investiga… si hi veieu la vostra cara, ja sabeu qui us fa el regal!', carta: 'Nou! Ja podeu omplir la carta de desitjos.', aposta: 'Nou! Toca apostar: qui s’amaga darrere la figura que vas triar? El dia del sopar, qui falli farà una penitència. Qui no aposti, dues!' }[a.p_key]);
      const bots = P.filter(p => p.bot);
      if (a.p_key === 'aposta') bots.forEach(b => { b.guess = Math.random() < 0.6 ? b.target : pick(P.filter(x => x.id !== b.id)).id; });
      if (a.p_key === 'pregunta') botRequest();
    },
    pes_admin_story_save: a => { if (!String(a.p_text || '').trim()) fail('BUIT'); if (a.p_id == null) story.push({ id: Math.max(499, ...story.map(s => s.id)) + 1, text: a.p_text.trim().slice(0, 600), unlock: a.p_unlock || null, told: false }); else { const s = story.find(x => x.id === a.p_id && !x.told) || fail('JA_EXPLICAT'); s.text = a.p_text.trim().slice(0, 600); s.unlock = a.p_unlock || null; } },
    pes_admin_story_del: a => { const s = story.find(x => x.id === a.p_id && !x.told) || fail('JA_EXPLICAT'); story = story.filter(x => x !== s); },
    pes_admin_story_tell: a => { if (g.status === 'revealed') fail('JA_ACABAT'); const s = story.find(x => x.id === a.p_id && !x.told) || fail('JA_EXPLICAT'); if (s.unlock && g.status !== 'playing' && !(g.status === 'confirmed' && ['carta', 'camell', 'dempeus', 'gall', 'tio', 'peix'].includes(s.unlock))) fail('ENCARA_NO'); s.told = Date.now(); say(s.text, null, 'historia');
      if (s.unlock === 'ask') { g.features.ask = true; P.forEach(p => { p.askCredits++; }); askReqs.filter(r => r.status === 'pending').forEach(r => { r.status = 'accepted'; }); botsAsk(); }
      else if (s.unlock === 'dempeus') g.features.dempeus = qdefs.filter(q => q.launchedAt).length;
      else if (s.unlock === 'nevada') { snow = []; g.features.nevada = { id: Date.now(), until: new Date(Date.now() + DAY).toISOString() }; botsHot(); }
      else if (s.unlock) { const was = !!g.features[s.unlock]; g.features[s.unlock] = true; if (s.unlock === 'pregunta' && !was) botRequest(); } },
    pes_admin_notify: a => { if (g.status === 'revealed') fail('JA_ACABAT'); const m = a.p_msgs || []; if (!m.length) fail('BUIT'); if (m.some(x => !P.some(p => p.id === x.p))) fail('NO_PERMIS'); if (m.some(x => !String(x.b || '').trim())) fail('BUIT'); if (a.p_feed) say(String(a.p_feed).slice(0, 600)); return { queued: m.length, reach: 0 }; },
    pes_admin_ask_all: () => {
      if (g.status !== 'playing') fail('ENCARA_NO'); g.features.ask = true;
      P.forEach(p => { p.askCredits++; }); askReqs.filter(r => r.status === 'pending').forEach(r => { r.status = 'accepted'; });
      say('El Caganer obre la finestreta: tothom guanya una pregunta de sí o no per fer a la seva figura. Feu-la ara o guardeu-la!'); botsAsk();
    },
    pes_admin_ask_answer: a => {
      const r = askReqs.find(x => x.id === a.p_id && x.status === 'pending') || fail('NO_PERMIS'), p = byId(r.player);
      if (a.p_accept) { r.status = 'accepted'; p.askCredits++; if (p.bot) botsAsk(); }
      else { if (!String(a.p_reply || '').trim()) fail('BUIT'); r.status = 'denied'; r.reply = a.p_reply.trim().slice(0, 200); }
    },
    pes_admin_q_del: a => { if (answers.some(x => x.qdef === a.p_id)) fail('JA_TE_RESPOSTES'); qdefs = qdefs.filter(q => q.id !== a.p_id); },
    pes_admin_orders: a => {
      if (g.status !== 'playing') fail('ENCARA_NO');
      const list = (a.p_list || []).map(x => x.trim()).filter(Boolean); if (!list.length) fail('BUIT');
      batch++; const pool = [...list].sort(() => Math.random() - 0.5);
      [...P].sort(() => Math.random() - 0.5).forEach((p, i) => orders.push({ player: p.id, batch, text: pool[i % pool.length], done: null }));
      say('El Caganer ha repartit ordres secretes. Ull viu a la propera quedada!');
      P.filter(p => p.bot).forEach((b, i) => later(7000 + i * 900, () => { const o = orders.find(o => o.player === b.id && o.batch === batch); if (o && o.done == null) { o.done = Math.random() > 0.25; if (!o.done) { b.poop_until = Date.now() + 864e5; say(`${fig(b.figure).name} no ha complert l’ordre secreta. Caca al cap!`); } } }));
    },
    pes_admin_orders_assign: a => {
      if (g.status !== 'playing') fail('ENCARA_NO');
      const pick = P.filter(p => p.figure && String(a.p_assign?.[p.figure] || '').trim()); if (!pick.length) fail('BUIT');
      batch++; pick.forEach(p => orders.push({ player: p.id, batch, text: a.p_assign[p.figure].trim().slice(0, 200), done: null }));
      say('El Caganer ha repartit ordres secretes. Ull viu a la propera quedada!');
      pick.filter(p => p.bot).forEach((b, i) => later(7000 + i * 900, () => { const o = orders.find(o => o.player === b.id && o.batch === batch); if (o && o.done == null) { o.done = Math.random() > 0.25; if (!o.done) { b.poop_until = Date.now() + 864e5; say(`${fig(b.figure).name} no ha complert l’ordre secreta. Caca al cap!`); } } }));
      return pick.length;
    },
    pes_admin_date: a => { g.date = a.p_date; },
    pes_admin_remove: () => fail('NO_PERMIS'),
    pes_admin_picking: () => { if (g.status !== 'lobby') fail('JA_COMENCAT'); if (P.some(p => !p.figure)) fail('FALTEN_FIGURES'); g.status = 'picking'; botsPick(); },
    pes_admin_next: () => {
      if (g.status !== 'picking') fail('ENCARA_NO'); if (P.some(p => !p.target)) fail('FALTEN_TRIES');
      g.status = 'playing'; say('Comença el joc! Estigueu atents: el Caganer anirà fent preguntes.'); return 0;
    },
    pes_admin_confirm: () => { if (g.status !== 'playing') fail('ENCARA_NO'); g.status = 'confirmed'; },
    pes_admin_reveal: () => { if (g.status !== 'confirmed') fail('ENCARA_NO'); g.status = 'revealed'; },
  };

  // a la garjola no es pot fer res d'això (pes_answer i pes_ask ja ho miren; la carta, els avisos i el repte de rescat sí que es poden)
  const NO_JAIL = ['pes_putada', 'pes_snowball', 'pes_thaw_photo', 'pes_vote', 'pes_order_done', 'pes_ask_request', 'pes_reply', 'pes_guess', 'pes_ally_propose', 'pes_ally_respond', 'pes_ally_cancel', 'pes_ally_mute', 'pes_ally_say', 'pes_betray', 'pes_betray_pick', 'pes_betray_stop', 'pes_contest_photo', 'pes_contest_vote'];

  return {
    token: i => P[i].token, name: i => P[i].name, preferFig: i => HUMANS[i]?.fig,
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    reset() { reset(); changed(); },
    async api(fn, args) {
      await new Promise(r => setTimeout(r, 60)); if (!H[fn]) fail('NO_PERMIS');
      if (NO_JAIL.includes(fn) && g.status === 'playing' && blocked(byTok(args.p_token))) fail('BLOQUEJAT');
      const out = H[fn](args || {});
      if (!['pes_state', 'pes_audio', 'pes_admin_state', 'pes_contest_photos', 'pes_thaw_photos', 'pes_admin_thaw_photos', 'pes_album', 'pes_wrapped'].includes(fn)) setTimeout(changed, 0); // només avisa quan canvia alguna cosa
      return out;
    },
    phase() { return g.status === 'lobby' ? 'Sala d’espera' : g.status === 'picking' ? 'Triant a cegues' : g.status === 'playing' ? 'En joc' : g.status === 'confirmed' ? 'Setmana de comprar regals' : 'Revelació'; },
    // dreceres del director de la simulació
    auto(i) { // fa per la persona i el pas obligatori (triar figura / triar a cegues)
      const p = P[i];
      if (g.status === 'lobby' && !p.figure) { const free = FIGURES.find(f => f.id === p.prefer && !byFig(f.id)) || FIGURES.find(f => !byFig(f.id)); p.figure = free.id; }
      if (g.status === 'picking' && !p.target) { const free = freeFor(p); if (free.length) p.target = pick(free).id; }
      changed();
    },
    // per a la simulació: bloqueja la persona i perquè es vegi tot el procés de votació
    demoBlock(i) {
      if (g.status !== 'playing') return 'Primer comença el joc (a la pestanya Organitza de l’Anna).';
      const p = P[i]; if (blocked(p)) return 'Ja està bloquejat.';
      const from = P.find(x => x.bot);
      const a = { id: ++seq, t: Date.now(), from: from.id, target: p.id, kind: 'bloqueig', text: pick(RESCATS), photo: null, status: 'active' };
      attacks.push(a); say(`El Caganer ha atacat ${figl(p.figure)}: bloqueig fins que superi un repte!`, a.id); changed(); return null;
    },
    // per a la simulació: fa passar 24 hores a les votacions obertes
    skipDay() { const open = attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && a.photo); open.forEach(a => { a.photoAt -= DAY; a.ph0 -= DAY; }); const tr = betrayals.filter(active); tr.forEach(b => { b.since -= DAY; }); closeVotes(); changed(); return open.length + tr.length; },
    secret(i) { const t = byId(P[i].target); return t ? `${fig(t.figure).name} = ${t.name}` : '—'; },
    // per veure el Wrapped: munta d'un cop una partida sencera, ben plena, i gira el pessebre
    demoWrapped() {
      reset(); quiet = true; gentle = true;
      const now = Date.now(), t0 = now - 21 * DAY, people = [...P];
      people.forEach(p => { if (!p.figure) p.figure = p.prefer; });
      const ring = [...people].sort(() => Math.random() - 0.5); ring.forEach((p, i) => { p.target = ring[(i + 1) % ring.length].id; });
      const speed = { h0: 0.7, h1: 1.6, bCarla: 0.3, bDani: 1, bElna: 5, bFèlix: 9 }; // com de ràpid contesta cadascú
      const qs = qdefs.filter(q => q.kind !== 'text').slice(0, 9);
      qs.forEach((q, i) => { q.launchedAt = t0 + (i + 1) * 2 * DAY; });
      const RADIO = { h0: 'Una vegada em vaig adormir dins d’un taxi i em vaig despertar a Girona', h1: 'Jo no he estat, eh! Jo no he estat!' };
      qs.forEach(q => {
        const order = [...people].sort((x, y) => (speed[x.id] || 1) * Math.random() - (speed[y.id] || 1) * Math.random());
        order.forEach((p, k) => {
          if (p.id === 'bFèlix' && Math.random() < 0.25) return; // el Fèlix se’n salta alguna
          let ans;
          if (q.kind === 'opcions') ans = (p.bot && Math.random() < 0.7 && q.opts.find(o => p.bot.prefs.includes(o.t)) || (Math.random() < 0.45 ? q.opts[0] : pick(q.opts))).t;
          else ans = 'tts:' + (p.bot ? pick(p.bot.radio) : RADIO[p.id]);
          answers.push({ player: p.id, qdef: q.id, answer: ans, at: q.launchedAt + Math.round(Math.exp(Math.random() * 7) * 8 * (speed[p.id] || 1) * 1000) });
        });
        const first = answers.filter(x => x.qdef === q.id).sort((x, y) => x.at - y.at)[0];
        if (first) { thrones.push({ qdef: q.id, player: first.player, used: true });
          const from = byId(first.player), victim = pick(people.filter(x => x.id !== from.id && (x.id === 'h1' || Math.random() < 0.6))) || pick(people.filter(x => x.id !== from.id));
          const kind = pick(['bloqueig', 'caca', 'rumor', 'esquirol', 'caca', 'robar']);
          attacks.push({ id: ++seq, t: first.at, from: from.id, target: victim.id, kind, text: kind === 'rumor' ? pick(['Diuen que plora amb els anuncis de torrons', 'Diuen que no es dutxa en vacances', 'Diuen que és fan secreta de Rosalía']) : kind === 'bloqueig' ? pick(RESCATS) : null, photo: null, status: 'resolved' }); }
      });
      people.forEach((p, i) => { orders.push({ player: p.id, batch: 1, text: ORDRES[i % ORDRES.length], done: i % 3 !== 2 }); });
      [['h1', 'bCarla', 14], ['h0', 'bDani', 6], ['bElna', 'bFèlix', 3], ['h1', 'bElna', 9]].forEach(([a, b, n]) => {
        const al = { id: ++seq, a, b, status: 'accepted' }; alliances.push(al);
        for (let k = 0; k < n; k++) msgs.push({ al: al.id, from: k % 3 ? a : b, at: new Date(t0 + k * 3600e3).toISOString(), body: pick(['Jo sospito de la Pastora', 'Has vist què ha contestat?', 'Segur que és en Dani', 'Shhh, que ens llegeixen', 'Doncs jo diria que és noia']) });
      });
      const ASK = [['Portes ulleres?', 'No'], ['Tens germans?', 'Sí'], ['Ets de Ribes de tota la vida?', 'Sí'], ['Has plorat aquest any amb una pel·lícula?', 'Sí'], ['Fas esport?', 'Potser'], ['Has viscut fora?', 'No']];
      people.forEach((p, i) => { const [q, a] = ASK[i % ASK.length]; questions.push({ id: ++seq, asker: p.id, q, a }); });
      contests.push({ id: ++seq, text: 'Foto amb el jersei més lleig de Nadal', status: 'fet', photos: people.map(p => ({ id: ++seq, player: p.id, photo: botPhoto(seq) })), votes: [], wins: ['bElna'], closed: now - 5 * DAY });
      people.forEach((p, i) => { if (i % 2 === 0) p.guess = p.target; else p.guess = pick(people.filter(x => x.id !== p.id)).id; });
      people.forEach(p => { p.wish = JSON.stringify({ size: pick(['S', 'M', 'L']), shoe: String(38 + Math.floor(Math.random() * 7)), color: pick(['Vermell', 'Negre', 'Verd']), likes: ['Xocolata', 'Cinema i sèries'], want: pick(['Una sorpresa', 'Un llibre de misteri', 'Mitjons divertits']), no: 'Colònies' }); });
      story.slice(0, 7).forEach((st, i) => { st.told = t0 + i * DAY; });
      say('El pessebre s’ha girat!', null, 'historia');
      g.status = 'revealed'; changed();
    },
    status: () => g.status,
    figOf: i => P[i].figure, quiet(v) { quiet = !!v; }, gentle(v) { gentle = !!v; }, targetIs: (i, j) => P[i].target === P[j].id, santaOf: i => P.findIndex(x => x.target === P[i].id),
    // per a les escenes: els robots voten la foto de la persona i (perquè guanyi el concurs)
    contestFavor(i) { const c = curContest(), ph = c?.photos.find(x => x.player === P[i].id); if (!ph || c.status !== 'vota') return; P.filter(b => b.bot).forEach(b => { c.votes = c.votes.filter(v => v.voter !== b.id); c.votes.push({ voter: b.id, photo: ph.id }); }); changed(); },
    // per a les escenes: un robot proposa aliança a la persona i
    botPropose(i) { const b = P.find(x => x.bot && !alliances.some(a => [a.a, a.b].includes(x.id) && [a.a, a.b].includes(P[i].id))); if (!b) return; alliances.push({ id: ++seq, a: b.id, b: P[i].id, status: 'pending' }); changed(); },
  };
}
