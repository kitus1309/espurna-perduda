// Simulació local: tu (Anna) + 5 amics robot. No toca la base de dades.
const W = (size, shoe, color, likes, want, no) => JSON.stringify({ size, shoe, color, likes, want, no });
const BOTS = [
  { name: 'Biel', traits: ['ulleres', 'música', 'musica', 'guitarra', 'platja', 'mar', 'groc', 'noi', 'gat', 'home'],
    ans: [['Salat', 'Groc'], ['Platja', 'Sortir amb amics'], ['Gat', 'Entre les 9 i les 11'], ['Una de Manel', 'Teletransportar-me'], ['Muntava concerts amb olles a la cuina', 'Una mica tard'], ['«Quin crack»', 'Treure la guitarra a totes les festes']],
    wish: W('L', '43', 'Groc', ['Música', 'Cinema i sèries'], 'Púes de guitarra o un vinil', 'Colònies') },
  { name: 'Carla', traits: ['muntanya', 'esport', 'verd', 'tard', 'noia', 'dona', 'gos', 'excursió'],
    ans: [['Dolç', 'Verd'], ['Muntanya', 'Fer esport'], ['Gos', 'Abans de les 9'], ['Una de Txarango', 'Volar'], ['Em vaig enfilar a un arbre i no en volia baixar', 'Molt tard, sempre'], ['«Ja arribo»', 'Proposar excursions a les 7 del matí']],
    wish: W('S', '38', 'Verd', ['Muntanya', 'Esport', 'Xocolata'], 'Una frontal per caminar de nit', 'Res de cosmètica') },
  { name: 'Dani', traits: ['cuina', 'cuinar', 'menjar', 'vermell', 'noi', 'home', 'platja', 'matiner'],
    ans: [['Salat', 'Vermell'], ['Platja', 'Dinar familiar'], ['Tots dos', 'Abans de les 9'], ['Una de Rosalía', 'Llegir ments'], ['Feia pocions amb el que trobava a la nevera', 'Puntual'], ['«Brutal»', 'Portar tàpers a totes les festes']],
    wish: W('XL', '44', 'Vermell', ['Cuina', 'Viatges'], 'Espècies rares o un bon ganivet', 'Mitjons') },
  { name: 'Elna', traits: ['llibre', 'llegir', 'blau', 'noia', 'dona', 'gat', 'dormir', 'sèries', 'ulleres'],
    ans: [['Dolç', 'Blau'], ['Sofà', 'Sèries i manta'], ['Gat', 'Després de les 11'], ['Una d’Oques Grasses', 'Ser invisible'], ['Llegia amb una llanterna sota el llençol', 'Sempre arribo abans'], ['«Espera, que ho apunto»', 'Regalar un llibre per a cada estat d’ànim']],
    wish: W('M', '39', 'Blau', ['Llibres', 'Plantes', 'Manualitats'], 'Una llibreta bonica', 'Res de roba') },
  { name: 'Fèlix', traits: ['jocs', 'videojocs', 'negre', 'cinema', 'noi', 'home', 'dutxa', 'tard'],
    ans: [['Tots dos', 'Negre'], ['Sofà', 'Viatjar'], ['Cap dels dos', 'A la tarda'], ['La de Mortadelo', 'No haver de dormir mai'], ['Muntava mons amb peces de construcció', 'Una mica tard'], ['«Literalment»', 'Citar pel·lícules en converses serioses']],
    wish: W('L', '42', 'Negre', ['Videojocs', 'Jocs de taula', 'Cinema i sèries'], 'Un joc de taula de cooperació', 'Llibres') },
];
const GUARDS = ['Neula Daurada', 'Fanal Blau', 'Caganer Discret', 'Bufanda Infinita', 'Castanya Calenta', 'Lluna de Sucre'];
const ALLY_SAYS = [
  'Hola! La meva persona misteriosa diu que és de platja. I la teva?',
  'Si vols, ens passem les pistes. A mi m’ha sortit «Gat» i «Groc».',
  'Crec que la meva persona és matinera. Saps de algú que s’aixequi aviat?',
  'No et refiïs de tothom… però de mi sí. Potser.',
];
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
const pick = a => a[Math.floor(Math.random() * a.length)];

export function createSim(onChange) {
  let g, P, answers, questions, alliances, msgs, nid;
  const later = (ms, fn) => setTimeout(() => { fn(); onChange(); }, ms);
  function reset() {
    nid = 1;
    const names = [...GUARDS].sort(() => Math.random() - 0.5);
    g = { name: 'La colla (simulació)', code: 'DEMO1', status: 'lobby', chapter: 0, magic: 0, date: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10) };
    P = [{ id: uid(), alias: uid(), name: 'Anna', guardian: names[0], hue: 340, wish: '', bot: null, giftee: null, guess: null },
      ...BOTS.map((b, i) => ({ id: uid(), alias: uid(), name: b.name, guardian: names[i + 1], hue: (i * 67 + 30) % 360, wish: b.wish, bot: b, giftee: null, guess: null }))];
    answers = []; questions = []; alliances = []; msgs = [];
  }
  reset();
  const me = () => P[0];
  const byId = id => P.find(p => p.id === id);
  const santaOf = p => P.find(x => x.giftee === p.id);
  const fail = code => { const e = new Error(code); e.sim = code; throw e; };

  function botsPlayRound() {
    const r = g.chapter;
    P.filter(p => p.bot).forEach((b, i) => {
      [0, 1].forEach(q => later(1200 + i * 900 + q * 500, () => { answers.push({ id: nid++, player: b.id, round: r, qidx: q, answer: b.bot.ans[r - 1][q] }); g.magic += 3; }));
    });
    // qui et regala (robot) et fa una pregunta a partir de la ronda 3
    const santa = santaOf(me());
    if (santa?.bot && r >= 3) later(4500, () => {
      if (!questions.some(q => q.asker === santa.id && q.round === r))
        questions.push({ id: nid++, asker: santa.id, round: r, q: ['', '', '', 'Ets de Ribes de tota la vida?', 'Portes ulleres?', 'Treballes amb ordinador?'][r - 1] || 'Ets noia?', a: null });
    });
    if (r === 4) later(5500, () => {
      const b = P.find(p => p.bot && p.id !== me().giftee);
      if (!alliances.some(a => a.a === b.id)) alliances.push({ id: nid++, a: b.id, b: me().id, status: 'pending' });
    });
    if (r === 6) P.filter(p => p.bot).forEach(b => { b.guess = Math.random() < 0.65 ? b.giftee : pick(P.filter(x => x.id !== b.id)).id; });
  }

  function state() {
    const m = me(), n = P.length, s = santaOf(m), known = g.status === 'confirmed' || g.status === 'revealed';
    const other = a => byId(a.a === m.id ? a.b : a.a);
    return {
      me: { id: m.id, alias: m.alias, name: m.name, guardian: m.guardian, hue: m.hue, wish: m.wish, guess: m.guess },
      game: { ...g, pct: Math.min(100, Math.round(g.magic * 100 / (n * 55))), players: n },
      giftee: known ? { name: byId(m.giftee).name, wish: byId(m.giftee).wish, correct: m.guess === m.giftee } : null,
      roster: P.slice(1).map(p => ({ id: p.id, name: p.name })),
      guardians: P.slice(1).map(p => ({ alias: p.alias, guardian: p.guardian, hue: p.hue })).sort((a, b) => a.guardian.localeCompare(b.guardian)),
      myAnswers: answers.filter(a => a.player === m.id).map(({ round, qidx, answer }) => ({ round, qidx, answer })),
      clues: m.giftee ? answers.filter(a => a.player === m.giftee).map(({ id, round, qidx, answer }) => ({ id, round, qidx, answer })) : [],
      myQuestions: questions.filter(q => q.asker === m.id).map(q => ({ id: q.id, chapter: q.round, q: q.q, a: q.a })),
      toAnswer: s ? questions.filter(q => q.asker === s.id).map(q => ({ id: q.id, chapter: q.round, q: q.q, a: q.a })) : [],
      alliances: alliances.filter(a => (a.a === m.id || a.b === m.id) && a.status !== 'declined').map(a => ({ id: a.id, status: a.status, mine: a.a === m.id, other: other(a).guardian, hue: other(a).hue,
        msgs: msgs.filter(x => x.al === a.id).map(x => ({ me: x.from === m.id, body: x.body })) })),
      push: false,
      reveal: g.status === 'revealed' ? P.map(p => ({ giver: p.name, guardian: p.guardian, hue: p.hue, receiver: byId(p.giftee).name, guessed: p.guess === p.giftee })).sort((a, b) => a.giver.localeCompare(b.giver)) : null,
    };
  }

  const H = {
    nadal_state: () => state(),
    nadal_admin_state: () => ({ status: g.status, chapter: g.chapter, code: g.code, name: g.name,
      players: P.map(p => ({ id: p.id, name: p.name, push: !!p.bot, clues: answers.filter(a => a.player === p.id).length, wish: !!p.wish, guessed: !!p.guess })) }),
    nadal_set_wish: a => { me().wish = a.p_wish; },
    nadal_answer_spirit: a => {
      if (g.status !== 'drawn' || a.p_round > g.chapter) fail('ENCARA_NO');
      if (answers.some(x => x.player === me().id && x.round === a.p_round && x.qidx === a.p_qidx)) fail('JA_RESPOST');
      answers.push({ id: nid++, player: me().id, round: a.p_round, qidx: a.p_qidx, answer: a.p_answer }); g.magic += 3;
    },
    nadal_ask: a => {
      if (g.status !== 'drawn' || g.chapter < 3) fail('ENCARA_NO');
      if (questions.some(q => q.asker === me().id && q.round === g.chapter)) fail('JA_PREGUNTAT');
      const q = { id: nid++, asker: me().id, round: g.chapter, q: a.p_q, a: null }; questions.push(q); g.magic += 1;
      const gf = byId(me().giftee);
      later(3000, () => { const t = a.p_q.toLowerCase(); q.a = gf.bot.traits.some(w => t.includes(w)) ? 'Sí' : Math.random() < 0.15 ? 'Potser' : 'No'; g.magic += 2; });
    },
    nadal_answer: a => { const q = questions.find(x => x.id === a.p_qid); if (!q || q.a) fail('JA_RESPOST'); q.a = a.p_answer; g.magic += 2; },
    nadal_propose: a => {
      if (g.chapter < 4) fail('ENCARA_NO');
      const o = P.find(p => p.alias === a.p_alias);
      if (alliances.some(x => (x.a === o.id || x.b === o.id) && (x.a === me().id || x.b === me().id) && x.status !== 'declined')) fail('JA_EXISTEIX');
      const al = { id: nid++, a: me().id, b: o.id, status: 'pending' }; alliances.push(al);
      later(3000, () => { al.status = 'accepted'; g.magic += 2; later(2500, () => msgs.push({ al: al.id, from: o.id, body: pick(ALLY_SAYS) })); });
    },
    nadal_respond: a => { const al = alliances.find(x => x.id === a.p_id); al.status = a.p_accept ? 'accepted' : 'declined';
      if (a.p_accept) { g.magic += 2; later(2500, () => msgs.push({ al: al.id, from: al.a, body: pick(ALLY_SAYS) })); } },
    nadal_ally_say: a => { const al = alliances.find(x => x.id === a.p_id); msgs.push({ al: al.id, from: me().id, body: a.p_body });
      later(3000, () => msgs.push({ al: al.id, from: al.a === me().id ? al.b : al.a, body: pick(['Interessant… Això em fa pensar en la Carla.', 'Mmm. Doncs jo diria que és en Dani.', 'Apunta-ho. Ens anirà bé.', 'Gràcies! Et passo les meves a la pròxima ronda.']) })); },
    nadal_guess: a => { if (!me().guess) g.magic += 2; me().guess = a.p_player; },
    nadal_save_push: () => {},
    nadal_admin_remove: () => fail('NO_PERMIS'),
    nadal_admin_draw: () => { const s = [...P].sort(() => Math.random() - 0.5); s.forEach((p, i) => { p.giftee = s[(i + 1) % s.length].id; }); g.status = 'drawn'; g.chapter = 1; botsPlayRound(); },
    nadal_admin_next: () => { if (g.chapter >= 6) fail('ULTIM'); g.chapter++; botsPlayRound(); return g.chapter; },
    nadal_admin_confirm: () => { g.status = 'confirmed'; },
    nadal_admin_reveal: () => { g.status = 'revealed'; },
  };

  return {
    reset,
    async api(fn, args) { await new Promise(r => setTimeout(r, 120)); if (!H[fn]) fail('NO_PERMIS'); return H[fn](args); },
    advance() {
      if (g.status === 'lobby') return H.nadal_admin_draw();
      if (g.status === 'drawn' && g.chapter < 6) return H.nadal_admin_next();
      if (g.status === 'drawn') return H.nadal_admin_confirm();
      if (g.status === 'confirmed') return H.nadal_admin_reveal();
    },
    label() { return g.status === 'lobby' ? 'Fes el sorteig' : g.status === 'drawn' ? (g.chapter < 6 ? `Ronda ${g.chapter + 1}` : 'L’Esperit diu la veritat') : g.status === 'confirmed' ? 'Dia dels regals' : 'Final'; },
    where() { return g.status === 'lobby' ? 'Sala d’espera' : g.status === 'drawn' ? `Ronda ${g.chapter} de 6` : g.status === 'confirmed' ? 'Setmana de comprar regals' : 'Revelació'; },
    secret() { return byId(me().giftee)?.name; },
  };
}
