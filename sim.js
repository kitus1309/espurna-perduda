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
  let allyChat = [];
  let g, P, answers, thrones, attacks, votes, orders, questions, alliances, msgs, feed, seq, qdefs, batch, askReqs;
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
  const say = (text, attack = null, kind = null) => feed.push({ id: ++seq, text, attack, kind, at: new Date().toISOString() });
  const figl = f => { const n = fig(f).name; return n[0].toLowerCase() + n.slice(1); };

  function reset() {
    qdefs = DEFAULT_QS.map((q, i) => ({ id: i + 1, ...q, opts: q.opts.map(o => ({ ...o })), launchedAt: null, throne: true })); seq = 100; batch = 0;
    story = HISTORIA.map((h, i) => ({ id: 500 + i, text: h.text, unlock: h.unlock || null, told: false }));
    allyChat = [];
    answers = []; thrones = []; attacks = []; votes = []; orders = []; questions = []; alliances = []; msgs = []; feed = []; askReqs = [];
    g = { name: 'La colla (simulació)', code: 'DEMO1', status: 'lobby', features: {}, date: new Date(Date.now() + 25 * 864e5).toISOString().slice(0, 10) };
    P = [...HUMANS.map((h, i) => ({ id: 'h' + i, token: 'h' + i, name: h.name, figure: null, prefer: h.fig, bot: null })),
      ...Object.entries(BOTS).map(([n, b]) => ({ id: 'b' + n, token: 'b' + n, name: n, figure: b.fig, bot: b }))];
    P.forEach(p => Object.assign(p, { target: null, wish: p.bot ? JSON.stringify({ size: 'M', likes: ['Xocolata', 'Cinema i sèries'], want: 'Una sorpresa', no: 'Colònies' }) : '', guess: null, poop_until: 0, askCredits: 0 }));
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
      const v = gentle ? pick(P.filter(x => x.bot && x.id !== b.id)) : Math.random() < 0.6 ? P[Math.floor(Math.random() * 2)] : pick(P.filter(x => x.id !== b.id));
      doPutada(b, pick(gentle ? ['caca', 'rumor', 'esquirol'] : ['bloqueig', 'caca', 'rumor', 'esquirol']), v.figure, pick(['Diuen que plora amb els anuncis de torrons', 'Diuen que no es dutxa en vacances', 'Diuen que és fan secreta de Rosalía']));
    });
  }
  // un robot demana fer una pregunta personal (perquè l'organitzador vegi com arriba)
  function botRequest() { later(5000, () => { const b = P.find(p => p.bot); if (!b.askCredits && !askReqs.some(x => x.player === b.id && x.status === 'pending')) askReqs.push({ id: ++seq, player: b.id, status: 'pending', reply: null }); }); }
  function botsAsk() {
    P.filter(p => p.bot && p.askCredits > 0).forEach((b, i) => later(4000 + i * 1200, () => {
      if (b.askCredits < 1) return; b.askCredits--;
      questions.push({ id: ++seq, asker: b.id, q: pick(['Portes ulleres?', 'Ets de Ribes de tota la vida?', 'Tens germans?', 'Fas esport?', 'Has viscut fora?']), a: null });
    }));
  }
  // robots responen preguntes, voten i accepten aliances
  setInterval(() => {
    let ch = false;
    questions.filter(q => !q.a && byId(byId(q.asker)?.target)?.bot).forEach(q => { q.a = pick(['Sí', 'No', 'Potser']); ch = true; });
    if (closeVotes()) ch = true;
    // els robots voten a poc a poc (un cada ~8 s, després de 12 s) perquè es vegi la votació
    attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && a.photo).forEach(a => {
      a.ph0 ||= Date.now(); const age = Date.now() - a.ph0;
      if (age < 12000 || Date.now() - (a.lastBot || 0) < 8000) return;
      P.filter(p => p.bot && p.id !== a.target && !votes.some(v => v.attack === a.id && v.player === p.id)).slice(0, 1).forEach(p => { a.lastBot = Date.now(); doVote(p, a.id, Math.random() > 0.15); ch = true; });
    });
    // robots bloquejats envien la foto del repte
    attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && !a.photo && byId(a.target).bot && Date.now() - (a.t0 ||= Date.now()) > 6000).forEach(a => {
      a.photoAt = a.ph0 = Date.now();
      a.photo = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><rect width="400" height="260" fill="#f3efe6"/><circle cx="200" cy="110" r="60" fill="#e8c4a0"/><path d="M140 140 q60 90 120 0 q-10 60 -60 70 q-50 -10 -60 -70z" fill="#fff"/><text x="200" y="240" font-size="18" text-anchor="middle" font-family="sans-serif">Foto del repte (simulació)</text></svg>`)));
      say(`${fig(byId(a.target).figure).name} ha enviat la foto del repte. Voteu si l’allibereu!`, a.id); ch = true;
    });
    alliances.filter(a => a.status === 'pending' && byId(a.b).bot).forEach(a => { a.status = 'accepted'; msgs.push({ al: a.id, from: a.b, body: `Fet! Jo sospito ${['de la Castanyera', 'del Forner', 'de la Pastora', 'del Dimoni Bo'].find(x => !x.includes(fig(byId(a.b).figure).name.split(' ').slice(-1)[0])) || 'de tothom'}, i tu?` }); ch = true; });
    if (ch) changed();
  }, 2500);

  // ---- regles (idèntiques al servidor) ----
  // el primer que respon una pregunta amb tron hi seu (però ningú no el guanya tres cops seguits)
  function doAnswer(me, qid, text) {
    const q = qdefs.find(x => x.id === qid);
    answers.push({ player: me.id, qdef: qid, answer: text });
    if (!q.throne || thrones.some(t => t.qdef === qid) || thrones.slice(-2).filter(t => t.player === me.id).length >= 2) return false;
    thrones.push({ qdef: qid, player: me.id, used: false });
    say('Algú ja seu al Tron del Caganer… Tremoleu.');
    if (me.bot) botPutada(me);
    return true;
  }
  function doPutada(me, kind, figure, text) {
    const th = thrones.find(t => t.player === me.id && !t.used);
    if (!th || g.status !== 'playing') fail('NO_TRON');
    const t = byFig(figure) || fail('NO_PERMIS');
    if (kind === 'rumor' && !String(text || '').trim()) fail('BUIT');
    const a = { id: ++seq, t: Date.now(), from: me.id, target: t.id, kind, text: kind === 'rumor' ? text.trim().slice(0, 140) : kind === 'bloqueig' ? (qdefs.find(q => q.id === th.qdef)?.rescat || pick(RESCATS)) : null, photo: null, status: kind === 'bloqueig' ? 'active' : 'resolved' };
    attacks.push(a); th.used = true;
    if (kind === 'caca') t.poop_until = Date.now() + 864e5;
    say(`El Caganer ha atacat ${figl(t.figure)}: ${{ bloqueig: 'bloqueig fins que superi un repte!', rumor: `diuen que… «${a.text}»`, esquirol: 'veu d’esquirol durant 24 hores.', caca: 'caca al cap durant 24 hores.' }[kind]}`, a.id);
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
    const n = P.length - 1, y = votes.filter(v => v.attack === aid && v.yes).length, no = votes.filter(v => v.attack === aid && !v.yes).length;
    if (y * 2 > n) { a.status = 'resolved'; say(`${fig(byId(a.target).figure).name} queda lliure per votació popular!`); }
    else if (no * 2 >= n) { a.photo = null; a.photoAt = null; votes = votes.filter(v => v.attack !== aid); say(`El grup ha rebutjat la foto de ${figl(byId(a.target).figure)}. A repetir!`); }
  }

  // aliats: parelles (trio si sou senars) amb les mínimes relacions de regal possibles
  function makeAllies() {
    if (P.some(p => p.grp)) return;
    const ps = P.filter(p => p.figure), n = ps.length, grp = ps.map((_, i) => Math.min(Math.floor(i / 2) + 1, Math.floor(n / 2)));
    let best = null, bestBad = 1e9;
    for (let t = 0; t < 400 && bestBad > 0; t++) {
      const c = [...ps].sort(() => Math.random() - 0.5);
      let bad = 0; c.forEach((a, i) => c.forEach((b, j) => { if (i !== j && grp[i] === grp[j] && a.target === b.id) bad++; }));
      if (bad < bestBad) { bestBad = bad; best = c; }
    }
    best.forEach((p, i) => { p.grp = grp[i]; });
  }
  const ALLY_BOT = ['bona', 'nidea', 'gairebe', 'gracies', 'crec', 'fixa'];
  function allyText(kind, f, nm) {
    const l = f && figl(f);
    return { crec: f && nm && `Crec que ${l} és ${nm}.`, nocrec: f && nm && `No crec que ${l} sigui ${nm}.`, fixa: f && `Fixa’t en ${l}.`, pista: f && `Les pistes de ${l} em sonen d’algú.`,
      bona: 'Bona pista! 👍', nidea: 'Ni idea 🤷', gairebe: 'Ja ho tinc gairebé! 🔍', ajuda: 'Ajuda’m, estic perdut 😵', gracies: 'Gràcies, aliat! 🤝' }[kind] || null;
  }
  function lastOrder(p) { const o = orders.filter(o => o.player === p.id).sort((a, b) => b.batch - a.batch)[0]; return o ? { text: o.text, done: o.done ?? null } : null; }
  function state(me) {
    const tgt = byId(me.target), santa = P.find(p => p.target === me.id), req = askReqs.filter(x => x.player === me.id).at(-1);
    return {
      me: { id: me.id, name: me.name, figure: me.figure, targetFigure: tgt?.figure || null, wish: me.wish, guess: me.guess, poop: poop(me), blocked: blocked(me),
        block: (() => { const a = [...attacks].reverse().find(a => a.target === me.id && a.kind === 'bloqueig' && a.status === 'active'); return a ? { id: a.id, photo: !!a.photo, rescat: a.text } : null; })(),
        throne: (() => { const t = thrones.find(t => t.player === me.id && !t.used); return t ? { qdef: t.qdef, used: false } : null; })(),
        askCredits: me.askCredits, notif: { ...(me.notif || {}) }, askReq: req ? { id: req.id, status: req.status, reply: req.reply || null } : null,
        order: lastOrder(me) },
      game: { ...g, players: P.length, withFigure: P.filter(p => p.figure).length, picked: P.filter(p => p.target).length },
      questions: qdefs.filter(q => q.launchedAt).sort((a, b) => a.launchedAt - b.launchedAt || a.id - b.id).map(q => ({ id: q.id, kind: q.kind, q: q.q, opts: q.opts, throne: q.throne })),
      figures: P.filter(p => p.figure).map(p => { const allyT = !!(g.features.aliats && me.grp && P.some(x => x.grp === me.grp && x.id !== me.id && x.target === p.id)), vis = p.id === me.id || p.id === me.target || g.status === 'revealed' || allyT;
        return { figure: p.figure, mine: p.id === me.id, chosen: P.some(x => x.target === p.id), visible: p.id === me.id || p.id === me.target || g.status === 'revealed', allyTarget: allyT, poop: poop(p), blocked: blocked(p),
        rumor: [...attacks].reverse().find(a => a.target === p.id && a.kind === 'rumor')?.text || null,
        squirrel: attacks.some(a => a.target === p.id && a.kind === 'esquirol' && a.t > Date.now() - DAY),
        answers: vis ? answers.filter(a => a.player === p.id).map(a => ({ qdef: a.qdef, answer: /^(data|tts):/.test(a.answer) ? 'AUDIO' : a.answer })) : [] }; }),
      myAnswers: answers.filter(a => a.player === me.id).map(a => a.qdef),
      investiga: tgt ? { order: lastOrder(tgt),
        questions: questions.filter(q => q.asker === me.id).map(({ id, q, a }) => ({ id, q, a })) } : null,
      toReply: santa ? questions.filter(q => q.asker === santa.id).map(({ id, q, a }) => ({ id, q, a })) : [],
      feed: [...feed].reverse().slice(0, 40).map(f => {
        const a = attacks.find(x => x.id === f.attack);
        const vote = a && a.kind === 'bloqueig' && a.status === 'active' && a.photo ? { attack: a.id, photo: a.photo, rescat: a.text, yes: votes.filter(v => v.attack === a.id && v.yes).length, no: votes.filter(v => v.attack === a.id && !v.yes).length,
          mine: votes.find(v => v.attack === a.id && v.player === me.id)?.yes ?? null, isMe: a.target === me.id, deadline: a.photoAt ? new Date(a.photoAt + DAY).toISOString() : null, figure: byId(a.target).figure } : null;
        return { id: f.id, text: f.text, at: f.at, kind: f.kind, vote };
      }),
      alliances: alliances.filter(a => (a.a === me.id || a.b === me.id) && a.status !== 'declined').map(a => ({ id: a.id, status: a.status, mine: a.a === me.id, other: byId(a.a === me.id ? a.b : a.a).figure,
        msgs: msgs.filter(m => m.al === a.id && a.status === 'accepted').map(m => ({ me: m.from === me.id, body: m.body })) })),
      allies: g.features.aliats && me.grp ? { members: P.filter(x => x.grp === me.grp && x.id !== me.id).map(x => ({ figure: x.figure, targetFigure: byId(x.target)?.figure || null })),
        msgs: allyChat.filter(c => c.grp === me.grp).map(c => ({ me: c.from === me.id, figure: byId(c.from).figure, body: c.body, at: c.at })) } : null,
      roster: P.filter(p => p.id !== me.id).map(p => ({ id: p.id, name: p.name })).sort((a, b) => a.name.localeCompare(b.name)),
      push: false,
      confirm: ['confirmed', 'revealed'].includes(g.status) && tgt ? { name: tgt.name, wish: tgt.wish, correct: me.guess === tgt.id } : null,
      reveal: g.status === 'revealed' ? P.map(p => { const s = P.find(x => x.target === p.id); return { figure: p.figure, name: p.name, santa: s?.name, guessed: s ? s.guess === p.id : null }; }) : null,
    };
  }

  const H = {
    pes_state: a => state(byTok(a.p_token)),
    pes_audio: a => { const me = byTok(a.p_token), p = byFig(a.p_figure); if (!p || !(p.id === me.id || p.id === me.target || g.status === 'revealed' || (g.features.aliats && me.grp && P.some(x => x.grp === me.grp && x.id !== me.id && x.target === p.id)))) fail('NO_PERMIS'); return answers.find(x => x.player === p.id && x.qdef === a.p_qdef)?.answer || null; },
    pes_pick_own: a => { const me = byTok(a.p_token); if (g.status !== 'lobby') fail('JA_COMENCAT'); if (P.some(p => p.figure === a.p_figure && p.id !== me.id)) fail('FIGURA_AGAFADA'); me.figure = a.p_figure; },
    pes_pick_target: a => { const me = byTok(a.p_token); if (g.status !== 'picking') fail('ENCARA_NO'); if (me.target) fail('JA_TRIADA'); const t = byFig(a.p_figure) || fail('NO_PERMIS'); if (t.id === me.id) fail('LA_TEVA'); if (P.some(p => p.target === t.id)) fail('FIGURA_AGAFADA'); if (!safePick(me, t)) fail('BLOQUEJA_ALTRE'); me.target = t.id; },
    pes_answer: a => { const me = byTok(a.p_token); if (g.status !== 'playing') fail('ENCARA_NO'); if (blocked(me)) fail('BLOQUEJAT');
      const q = qdefs.find(x => x.id === a.p_qdef); if (!q || !q.launchedAt) fail('NO_PERMIS'); if (!String(a.p_answer || '').trim()) fail('BUIT');
      if (q.kind === 'opcions' && !q.opts.some(o => o.t === a.p_answer)) fail('NO_PERMIS');
      if (answers.some(x => x.player === me.id && x.qdef === q.id)) fail('JA_RESPOST'); return { throne: doAnswer(me, q.id, a.p_answer) }; },
    pes_putada: a => doPutada(byTok(a.p_token), a.p_kind, a.p_figure, a.p_text),
    pes_rescue: a => { const me = byTok(a.p_token); const at = [...attacks].reverse().find(x => x.target === me.id && x.kind === 'bloqueig' && x.status === 'active') || fail('NO_PERMIS'); at.photo = a.p_photo; at.photoAt = at.ph0 = Date.now(); at.lastBot = 0; votes = votes.filter(v => v.attack !== at.id); say(`${fig(me.figure).name} ha enviat la foto del repte. Voteu si l’allibereu!`, at.id); },
    pes_vote: a => doVote(byTok(a.p_token), a.p_attack, a.p_yes),
    pes_order_done: a => { const me = byTok(a.p_token); const o = orders.filter(o => o.player === me.id).sort((x, y) => y.batch - x.batch)[0] || fail('NO_PERMIS'); if (o.done != null) fail('JA_RESPOST'); o.done = a.p_done; if (!a.p_done) { me.poop_until = Date.now() + 864e5; say(`${fig(me.figure).name} no ha complert l’ordre secreta. Caca al cap!`); } },
    pes_ask: a => { const me = byTok(a.p_token); if (g.status !== 'playing') fail('ENCARA_NO'); if (blocked(me)) fail('BLOQUEJAT'); if (me.askCredits < 1) fail('SENSE_PREGUNTA'); if (!String(a.p_q || '').trim()) fail('BUIT'); me.askCredits--; questions.push({ id: ++seq, asker: me.id, q: a.p_q.trim(), a: null }); },
    pes_ask_request: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !g.features.pregunta) fail('ENCARA_NO'); if (me.askCredits > 0) fail('JA_POTS'); if (askReqs.some(x => x.player === me.id && x.status === 'pending')) fail('JA_DEMANAT'); askReqs.push({ id: ++seq, player: me.id, status: 'pending', reply: null }); },
    pes_reply: a => { const me = byTok(a.p_token); const q = questions.find(x => x.id === a.p_qid); if (!q || byId(q.asker).target !== me.id) fail('NO_PERMIS'); if (q.a) fail('JA_RESPOST'); q.a = a.p_answer; },
    pes_ally_propose: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !g.features.aliats) fail('ENCARA_NO'); const o = byFig(a.p_figure) || fail('NO_PERMIS'); if (alliances.some(x => [x.a, x.b].includes(me.id) && [x.a, x.b].includes(o.id) && x.status !== 'declined')) fail('JA_EXISTEIX'); const al = { id: ++seq, a: me.id, b: o.id, status: 'pending' }; alliances.push(al);
      if (o.bot) later(3000, () => { if (al.status === 'pending') { al.status = 'accepted'; msgs.push({ al: al.id, from: o.id, body: 'Fet! Tu què en saps?' }); } }); },
    pes_ally_respond: a => { const me = byTok(a.p_token); const al = alliances.find(x => x.id === a.p_id && x.b === me.id && x.status === 'pending') || fail('NO_PERMIS'); al.status = a.p_accept ? 'accepted' : 'declined'; },
    pes_ally_say: a => { const me = byTok(a.p_token); const al = alliances.find(x => x.id === a.p_id && x.status === 'accepted') || fail('NO_PERMIS'); msgs.push({ al: al.id, from: me.id, body: a.p_body.trim() });
      const other = byId(al.a === me.id ? al.b : al.a); if (other.bot) later(2500, () => msgs.push({ al: al.id, from: other.id, body: pick(['Interessant…', 'Jo diria que és en Dani.', 'Apuntat!', 'No et refiïs del Dimoni Bo.']) })); },
    pes_ally_msg: a => {
      const me = byTok(a.p_token); if (g.status !== 'playing' || !g.features.aliats || !me.grp) fail('ENCARA_NO');
      const nm = a.p_person ? (byId(a.p_person) || fail('NO_PERMIS')).name : null, body = allyText(a.p_kind, a.p_figure, nm) || fail('BUIT');
      allyChat.push({ grp: me.grp, from: me.id, body, at: new Date().toISOString() });
      P.filter(x => x.bot && x.grp === me.grp && x.id !== me.id).forEach((b, i) => later(2500 + i * 1500, () => {
        const k = pick(ALLY_BOT), f = pick(P.filter(x => x.figure && x.id !== b.id)), who = pick(P.filter(x => x.id !== b.id));
        allyChat.push({ grp: b.grp, from: b.id, body: allyText(k, f.figure, who.name), at: new Date().toISOString() });
      }));
    },
    pes_wish: a => { byTok(a.p_token).wish = a.p_wish; },
    pes_guess: a => { const me = byTok(a.p_token); if (g.status !== 'playing' || !g.features.aposta) fail('ENCARA_NO'); me.guess = a.p_player; },
    pes_save_push: () => {},
    pes_notif_set: a => { const me = byTok(a.p_token); me.notif = { ...(me.notif || {}), [a.p_key]: !!a.p_on }; },
    pes_push_test: () => fail('SENSE_AVISOS'),
    pes_admin_state: () => {
      const last = orders.filter(o => o.batch === batch), launched = qdefs.filter(q => q.launchedAt);
      return { status: g.status, code: g.code, date: g.date, features: { ...g.features }, story: [...story].sort((a, b) => (a.told || Infinity) - (b.told || Infinity) || a.id - b.id).map(s => ({ id: s.id, text: s.text, told: !!s.told, unlock: s.unlock })), launched: launched.length,
        // un cop triades les figures, l'organitzador només veu figures (en ordre alfabètic), mai noms
        players: (g.status === 'lobby' ? P : [...P].sort((x, y) => fig(x.figure).name.localeCompare(fig(y.figure).name))).map(p => ({ id: p.id, name: g.status === 'lobby' ? p.name : null, figure: g.status === 'lobby' ? null : p.figure, hasFigure: !!p.figure, picked: !!p.target, answered: answers.filter(a => a.player === p.id && launched.some(q => q.id === a.qdef)).length, push: !!p.bot, credits: p.askCredits })),
        qdefs: [...qdefs].sort((a, b) => (a.launchedAt || Infinity) - (b.launchedAt || Infinity) || a.id - b.id).map(q => ({ id: q.id, kind: q.kind, q: q.q, opts: q.opts, launched: !!q.launchedAt, throne: q.throne, rescat: q.rescat || null, throneTaken: thrones.some(t => t.qdef === q.id), answers: answers.filter(a => a.qdef === q.id).length })),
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
      say({ pregunta: 'Nou! Ja podeu demanar al Caganer fer una pregunta de sí o no a la figura que vau triar.', aliats: 'Nou! El Caganer us ha donat un aliat secret. Mireu la pestanya Aliats: veureu les pistes que investiga i us podreu ajudar.', carta: 'Nou! Ja podeu omplir la carta de desitjos.', aposta: 'Nou! Toca apostar: qui s’amaga darrere la figura que vas triar?' }[a.p_key]);
      const bots = P.filter(p => p.bot);
      if (a.p_key === 'aliats') makeAllies();
      if (a.p_key === 'aposta') bots.forEach(b => { b.guess = Math.random() < 0.6 ? b.target : pick(P.filter(x => x.id !== b.id)).id; });
      if (a.p_key === 'pregunta') botRequest();
    },
    pes_admin_story_save: a => { if (!String(a.p_text || '').trim()) fail('BUIT'); if (a.p_id == null) story.push({ id: Math.max(499, ...story.map(s => s.id)) + 1, text: a.p_text.trim().slice(0, 600), unlock: a.p_unlock || null, told: false }); else { const s = story.find(x => x.id === a.p_id && !x.told) || fail('JA_EXPLICAT'); s.text = a.p_text.trim().slice(0, 600); s.unlock = a.p_unlock || null; } },
    pes_admin_story_del: a => { const s = story.find(x => x.id === a.p_id && !x.told) || fail('JA_EXPLICAT'); story = story.filter(x => x !== s); },
    pes_admin_story_tell: a => { if (g.status === 'revealed') fail('JA_ACABAT'); const s = story.find(x => x.id === a.p_id && !x.told) || fail('JA_EXPLICAT'); if (s.unlock && g.status !== 'playing') fail('ENCARA_NO'); s.told = Date.now(); say(s.text, null, 'historia');
      if (s.unlock === 'ask') { P.forEach(p => { p.askCredits++; }); askReqs.filter(r => r.status === 'pending').forEach(r => { r.status = 'accepted'; }); botsAsk(); }
      else if (s.unlock) { const was = !!g.features[s.unlock]; g.features[s.unlock] = true; if (s.unlock === 'aliats' && !was) makeAllies(); if (s.unlock === 'pregunta' && !was) botRequest(); } },
    pes_admin_notify: a => { if (g.status === 'revealed') fail('JA_ACABAT'); const m = a.p_msgs || []; if (!m.length) fail('BUIT'); if (m.some(x => !P.some(p => p.id === x.p))) fail('NO_PERMIS'); if (m.some(x => !String(x.b || '').trim())) fail('BUIT'); if (a.p_feed) say(String(a.p_feed).slice(0, 600)); return { queued: m.length, reach: 0 }; },
    pes_admin_ask_all: () => {
      if (g.status !== 'playing') fail('ENCARA_NO');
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

  return {
    token: i => P[i].token, name: i => P[i].name, preferFig: i => HUMANS[i]?.fig,
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    reset() { reset(); changed(); },
    async api(fn, args) {
      await new Promise(r => setTimeout(r, 60)); if (!H[fn]) fail('NO_PERMIS');
      const out = H[fn](args || {});
      if (!['pes_state', 'pes_audio', 'pes_admin_state'].includes(fn)) setTimeout(changed, 0); // només avisa quan canvia alguna cosa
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
    skipDay() { const open = attacks.filter(a => a.kind === 'bloqueig' && a.status === 'active' && a.photo); open.forEach(a => { a.photoAt -= DAY; a.ph0 -= DAY; }); closeVotes(); changed(); return open.length; },
    secret(i) { const t = byId(P[i].target); return t ? `${fig(t.figure).name} = ${t.name}` : '—'; },
    status: () => g.status,
    figOf: i => P[i].figure, quiet(v) { quiet = !!v; }, gentle(v) { gentle = !!v; }, targetIs: (i, j) => P[i].target === P[j].id,
    // per a les escenes: un robot proposa aliança a la persona i
    botPropose(i) { const b = P.find(x => x.bot && !alliances.some(a => [a.a, a.b].includes(x.id) && [a.a, a.b].includes(P[i].id))); if (!b) return; alliances.push({ id: ++seq, a: b.id, b: P[i].id, status: 'pending' }); changed(); },
  };
}
