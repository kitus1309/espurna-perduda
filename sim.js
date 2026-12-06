// Simulació local del joc: tu (Anna) + 5 amics robot. No toca la base de dades.
const BOTS = [
  { name: 'Biel', traits: ['ulleres', 'música', 'musica', 'guitarra', 'ukelele', 'platja', 'mar', 'groc', 'noi'],
    clues: ['Tinc un objecte groc que no deixaria mai a casa.', 'De petit muntava concerts a la cuina amb olles i culleres.', 'On millor estic és en un banc davant del mar.', 'Taral·lejo sense adonar-me’n. Sempre.', 'Sense ulleres no et reconeixeria ni a un pam.', 'Sóc qui treu un instrument a totes les festes.'],
    wish: 'Púes de guitarra, un disc de vinil o mitjons amb notes musicals.' },
  { name: 'Carla', traits: ['muntanya', 'escalar', 'verd', 'esport', 'tard', 'noia', 'motxilla'],
    clues: ['El verd és el meu color: el de les fulles i el de la meva motxilla.', 'De petita em vaig enfilar a un arbre i no en volia baixar.', 'Un cim amb boira és el meu lloc al món.', 'Dic «ja arribo» quan encara sóc a casa.', 'Arribo tard a tot. A tot.', 'Sóc qui proposa una excursió a les 7 del matí.'],
    wish: 'Una frontal per a la muntanya, xocolata negra o un mapa bonic.' },
  { name: 'Dani', traits: ['cuina', 'cuinar', 'menjar', 'vermell', 'mercat', 'noi', 'davantal'],
    clues: ['Tinc un davantal vermell amb taques de mil batalles.', 'De petit feia «pocions» amb tot el que trobava a la nevera.', 'El mercat dissabte al matí és casa meva.', 'Dic «brutal» com a mínim deu vegades al dia.', 'Sempre cuino massa. Sempre sobra.', 'Sóc qui arriba amb un tàper que ningú no ha demanat.'],
    wish: 'Espècies rares, un llibre de receptes o un ganivet bo.' },
  { name: 'Elna', traits: ['llibre', 'llegir', 'blau', 'biblioteca', 'claus', 'noia', 'poesia'],
    clues: ['El blau és el meu color, com les tapes del meu llibre preferit.', 'De petita llegia d’amagat amb una llanterna sota el llençol.', 'Una biblioteca silenciosa és el meu refugi.', 'Sempre dic «espera, que ho apunto».', 'Perdo les claus encara que les tingui a la mà.', 'Sóc qui et regala un llibre per a cada estat d’ànim.'],
    wish: 'Un punt de llibre bonic, una llibreta o qualsevol novel·la que t’hagi agradat.' },
  { name: 'Fèlix', traits: ['jocs', 'videojocs', 'negre', 'cinema', 'pel·lícula', 'noi', 'dutxa', 'cantar'],
    clues: ['Vaig sempre de negre. Sempre.', 'De petit em passava hores muntant mons amb peces.', 'La fila 7 del cinema és el meu lloc.', 'Canto a la dutxa i els veïns ho saben.', 'Sóc incapaç de deixar una partida a mitges.', 'Sóc qui cita pel·lícules en converses serioses.'],
    wish: 'Un joc de taula, crispetes gurmet o una samarreta de cinema.' },
];
const GUARDS = ['Neula Daurada', 'Fanal Blau', 'Caganer Discret', 'Bufanda Infinita', 'Castanya Calenta', 'Lluna de Sucre'];
const MURAL = [
  'Li he enviat un missatge bonic a algú i m’ha respost amb tres cors i una foto del seu gat.',
  'He fet una foto a la garlanda del forn del barri: semblava un riu de mel penjat al cel.',
  'Portaré alguna cosa vermella… que fa soroll quan camines.',
  'He cantat «El dimoni escuat» per àudio. Ningú m’ha demanat que pari. Encara.',
  'El millor record: aquell sopar que va acabar a les 4 fent karaoke amb una cullera.',
  'He embolicat el regal amb paper de diari i un mapa dibuixat a mà.',
];
const ALLY_SAYS = [
  'Hola, Guardià. Jo ja tinc una teoria: la meva pista parla d’un lloc amb mar.',
  'T’ho dic perquè ens hem aliat: crec que qui em protegeix cuina molt.',
  'No et refiïs de tothom… però de mi sí. Potser.',
  'He rebut una pista que deia «arribo tard a tot». Et sona?',
];

const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
const pick = a => a[Math.floor(Math.random() * a.length)];

export function createSim(onChange) {
  let g, P, letters, questions, alliances, msgs, mural, nid;
  const later = (ms, fn) => setTimeout(() => { fn(); onChange(); }, ms);

  function reset() {
    nid = 1;
    const names = [...GUARDS].sort(() => Math.random() - 0.5);
    g = { name: 'La colla (simulació)', code: 'DEMO1', status: 'lobby', chapter: 0, magic: 0, date: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10) };
    P = [{ id: uid(), alias: uid(), name: 'Anna', guardian: names[0], hue: 340, wish: '', bot: null, giftee: null, guess: null },
      ...BOTS.map((b, i) => ({ id: uid(), alias: uid(), name: b.name, guardian: names[i + 1], hue: (i * 67 + 30) % 360, wish: b.wish, bot: b, giftee: null, guess: null }))];
    letters = []; questions = []; alliances = []; msgs = []; mural = [];
  }
  reset();
  const me = () => P[0];
  const byId = id => P.find(p => p.id === id);
  const santaOf = p => P.find(x => x.giftee === p.id);
  const fail = code => { const e = new Error(code); e.sim = code; throw e; };

  function botsPlayChapter() {
    const ch = g.chapter;
    P.filter(p => p.bot).forEach((b, i) => {
      later(1500 + i * 1200, () => {
        letters.push({ id: nid++, to: b.giftee, from: b.id, kind: 'clue', chapter: ch, body: b.bot.clues[ch - 1], at: new Date().toISOString() });
        g.magic += 3;
      });
      if (Math.random() < 0.7) later(3000 + i * 1500, () => {
        if (!mural.some(m => m.player === b.id && m.chapter === ch)) { mural.push({ player: b.id, chapter: ch, body: MURAL[(ch - 1 + i) % MURAL.length], at: new Date().toISOString() }); g.magic += 5; }
      });
    });
    // el teu protegit (robot) et fa una pregunta
    const gift = byId(me().giftee);
    if (gift?.bot) later(4000, () => {
      if (!questions.some(q => q.asker === gift.id && q.chapter === ch))
        questions.push({ id: nid++, asker: gift.id, chapter: ch, q: pick(['Ens hem conegut fa més de 5 anys?', 'Ets de muntanya?', 'Cuines bé?', 'Portes ulleres?', 'Llegeixes abans de dormir?', 'T’agrada cantar?']), a: null });
    });
    if (ch === 2) later(5000, () => {
      const b = P.find(p => p.bot && p.id !== me().giftee) || P[1];
      if (!alliances.some(a => a.a === b.id)) alliances.push({ id: nid++, a: b.id, b: me().id, status: 'pending' });
    });
    if (ch === 6) P.filter(p => p.bot).forEach(b => { b.guess = Math.random() < 0.5 ? santaOf(b)?.id : pick(P.filter(x => x.id !== b.id)).id; });
  }

  function state() {
    const m = me(), n = P.length;
    const other = a => byId(a.a === m.id ? a.b : a.a);
    return {
      me: { id: m.id, alias: m.alias, name: m.name, guardian: m.guardian, hue: m.hue, wish: m.wish, guess: m.guess },
      game: { ...g, pct: Math.min(100, Math.round(g.magic * 100 / (n * 55))), players: n },
      giftee: m.giftee ? { name: byId(m.giftee).name, wish: byId(m.giftee).wish } : null,
      roster: P.slice(1).map(p => ({ id: p.id, name: p.name })),
      guardians: P.slice(1).map(p => ({ alias: p.alias, guardian: p.guardian, hue: p.hue })).sort((a, b) => a.guardian.localeCompare(b.guardian)),
      letters: letters.filter(l => l.to === m.id).map(l => ({ id: l.id, kind: l.kind, chapter: l.chapter, body: l.body, at: l.at })).reverse(),
      sentClues: letters.filter(l => l.from === m.id).map(l => ({ chapter: l.chapter, body: l.body })),
      myQuestions: questions.filter(q => q.asker === m.id),
      toAnswer: questions.filter(q => q.asker === m.giftee),
      alliances: alliances.filter(a => (a.a === m.id || a.b === m.id) && a.status !== 'declined').map(a => ({ id: a.id, status: a.status, mine: a.a === m.id, other: other(a).guardian, hue: other(a).hue,
        msgs: msgs.filter(x => x.al === a.id).map(x => ({ me: x.from === m.id, body: x.body })) })),
      mural: mural.map(x => ({ guardian: byId(x.player).guardian, hue: byId(x.player).hue, chapter: x.chapter, body: x.body, mine: x.player === m.id })).reverse(),
      missions: mural.filter(x => x.player === m.id).map(x => x.chapter),
      push: false,
      reveal: g.status === 'revealed' ? P.map(p => ({ giver: p.name, guardian: p.guardian, hue: p.hue, receiver: byId(p.giftee).name, guessed: byId(p.giftee).guess === p.id })).sort((a, b) => a.giver.localeCompare(b.giver)) : null,
    };
  }

  const H = {
    nadal_state: () => state(),
    nadal_admin_state: () => ({ status: g.status, chapter: g.chapter, code: g.code, name: g.name,
      players: P.map(p => ({ id: p.id, name: p.name, push: !!p.bot, clues: letters.filter(l => l.from === p.id).length, wish: !!p.wish, guessed: !!p.guess })) }),
    nadal_set_wish: a => { me().wish = a.p_wish; },
    nadal_send_clue: a => {
      if (g.status !== 'drawn') fail('ENCARA_NO');
      if (letters.some(l => l.from === me().id && l.chapter === g.chapter)) fail('JA_ENVIADA');
      letters.push({ id: nid++, to: me().giftee, from: me().id, kind: 'clue', chapter: g.chapter, body: a.p_body, at: new Date().toISOString() }); g.magic += 3;
    },
    nadal_ask: a => {
      if (g.status !== 'drawn') fail('ENCARA_NO');
      if (questions.some(q => q.asker === me().id && q.chapter === g.chapter)) fail('JA_PREGUNTAT');
      const q = { id: nid++, asker: me().id, chapter: g.chapter, q: a.p_q, a: null }; questions.push(q); g.magic += 1;
      const s = santaOf(me());
      later(3500, () => { const t = a.p_q.toLowerCase(); q.a = s.bot.traits.some(w => t.includes(w)) ? 'Sí' : Math.random() < 0.2 ? 'Potser' : 'No'; g.magic += 2; });
    },
    nadal_answer: a => { const q = questions.find(x => x.id === a.p_qid); if (!q || q.a) fail('JA_RESPOST'); q.a = a.p_answer; g.magic += 2; },
    nadal_propose: a => {
      if (g.chapter < 2) fail('ENCARA_NO');
      const o = P.find(p => p.alias === a.p_alias); if (alliances.some(x => (x.a === o.id || x.b === o.id) && (x.a === me().id || x.b === me().id) && x.status !== 'declined')) fail('JA_EXISTEIX');
      const al = { id: nid++, a: me().id, b: o.id, status: 'pending' }; alliances.push(al);
      later(3000, () => { al.status = 'accepted'; g.magic += 2; later(2500, () => msgs.push({ al: al.id, from: o.id, body: pick(ALLY_SAYS) })); });
    },
    nadal_respond: a => { const al = alliances.find(x => x.id === a.p_id); al.status = a.p_accept ? 'accepted' : 'declined';
      if (a.p_accept) { g.magic += 2; later(2500, () => msgs.push({ al: al.id, from: al.a, body: pick(ALLY_SAYS) })); } },
    nadal_ally_say: a => { const al = alliances.find(x => x.id === a.p_id); msgs.push({ al: al.id, from: me().id, body: a.p_body });
      later(3000, () => msgs.push({ al: al.id, from: al.a === me().id ? al.b : al.a, body: pick(['Interessant… no et diré si és veritat.', 'Jo també ho sospitava!', 'Mmm. Jo diria que no.', 'Apunta-ho. Ens anirà bé.']) })); },
    nadal_mission: a => { if (mural.some(x => x.player === me().id && x.chapter === g.chapter)) fail('JA_FETA'); mural.push({ player: me().id, chapter: g.chapter, body: a.p_body, at: new Date().toISOString() }); g.magic += 5; },
    nadal_guess: a => { if (!me().guess) g.magic += 2; me().guess = a.p_player; },
    nadal_save_push: () => {},
    nadal_admin_remove: () => fail('NO_PERMIS'),
    nadal_admin_draw: () => {
      const s = [...P].sort(() => Math.random() - 0.5); s.forEach((p, i) => { p.giftee = s[(i + 1) % s.length].id; });
      g.status = 'drawn'; g.chapter = 1; botsPlayChapter();
    },
    nadal_admin_next: () => { if (g.chapter >= 6) fail('ULTIM'); g.chapter++; botsPlayChapter(); return g.chapter; },
    nadal_admin_reveal: () => { g.status = 'revealed'; },
  };

  return {
    reset,
    async api(fn, args) { await new Promise(r => setTimeout(r, 120)); if (!H[fn]) fail('NO_PERMIS'); return H[fn](args); },
    // Avança la història: sorteig → capítols → revelació
    advance() { if (g.status === 'lobby') return H.nadal_admin_draw(); if (g.status === 'drawn' && g.chapter < 6) return H.nadal_admin_next(); if (g.status === 'drawn') return H.nadal_admin_reveal(); },
    label() { return g.status === 'lobby' ? 'Fes el sorteig' : g.status === 'revealed' ? 'Final' : g.chapter < 6 ? `Capítol ${g.chapter + 1}` : 'Revelació'; },
    where() { return g.status === 'lobby' ? 'Sala d’espera' : g.status === 'revealed' ? 'Revelació' : `Capítol ${g.chapter}`; },
    santaName() { return santaOf(me())?.name; },
  };
}
