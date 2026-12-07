// «El Pessebre dels Secrets» — contingut del joc. Narrador: el Caganer de l'Estelat.
// Textos curts. Tot en català.

export const FIGURES = [
  { id: 'pastor', name: 'El Pastor que Ronca' },
  { id: 'bugadera', name: 'La Bugadera Xafardera' },
  { id: 'angel', name: 'L’Àngel Despistat' },
  { id: 'castanyera', name: 'La Castanyera' },
  { id: 'pescador', name: 'El Pescador Mentider' },
  { id: 'melcior', name: 'El Rei Melcior sense Camell' },
  { id: 'bou', name: 'El Bou que no Mou' },
  { id: 'mula', name: 'La Mula de Gimnàs' },
  { id: 'filadora', name: 'La Filadora Embolicada' },
  { id: 'dimoni', name: 'El Dimoni Bo' },
  { id: 'llenyataire', name: 'El Llenyataire' },
  { id: 'pastora', name: 'La Pastora Influencer' },
  { id: 'forner', name: 'El Forner Enfarinat' },
  { id: 'patge', name: 'El Patge Adormit' },
];
export const fig = id => FIGURES.find(f => f.id === id) || { id, name: id };
export const figl = id => { const n = fig(id).name; return n[0].toLowerCase() + n.slice(1); }; // a mig frase: «el Pastor»

export const TUTORIAL = [
  { pic: 'caganer', title: 'Sóc el Caganer', text: 'Cada Nadal m’amaguen en un racó del pessebre. Aquest any m’he cansat: el pessebre el munto jo, i les figures sereu vosaltres.' },
  { pic: 'figures', title: 'Tria la teva figura', text: 'Seràs una figura del pessebre. Ningú no sabrà quina ets: aquest és el secret.' },
  { pic: 'gift', title: 'Tria a cegues a qui regales', text: 'Després agafaràs una altra figura. La persona que s’hi amaga és a qui faràs el regal… però no saps qui és!' },
  { pic: 'pistes', title: 'Descobreix-ho amb pistes', text: 'Cada ronda les figures es vesteixen, parlen per la meva ràdio i compleixen ordres secretes. Observa i endevina.' },
  { pic: 'tron', title: 'I compte amb el meu tron', text: 'Qui respon primer cada ronda seu al meu tron i pot fer una putada a qui vulgui. Mua-ha-ha.' },
];

// Rondes: tipus de pista + què es desbloqueja
export const ROUNDS = [
  null,
  { kind: 'vesteix', title: 'Vesteix la figura', story: 'Les figures arriben al pessebre despullades. Vestim-les!', unlock: ['tron'] },
  { kind: 'radio', title: 'Ràdio Caganer', story: 'Obro la meva ràdio pirata. Parleu sense por: us canviaré la veu.', unlock: [] },
  { kind: 'vesteix', title: 'Vesteix la figura (versió canalla)', story: 'Ara les preguntes piquen una mica més.', unlock: ['pregunta'] },
  { kind: 'radio', title: 'Ràdio Caganer, segona emissió', story: 'Tornem a l’aire. I ara podeu fer aliances.', unlock: ['aliats'] },
  { kind: 'vesteix', title: 'Els últims detalls', story: 'Les figures ja gairebé estan acabades. I toca la carta de desitjos.', unlock: ['carta'] },
  { kind: 'radio', title: 'L’última emissió', story: 'Últim missatge per la ràdio. Després, aposta!', unlock: ['aposta'] },
];
export const UNLOCK_INFO = {
  tron: { r: 1, title: 'El Tron del Caganer', text: 'Qui respon primer pot fer una putada.' },
  pregunta: { r: 3, title: 'Pregunta-li tu', text: 'Una pregunta de sí o no a la figura que vas triar.' },
  aliats: { r: 4, title: 'Aliats', text: 'Fes equip amb una altra figura per compartir sospites.' },
  carta: { r: 5, title: 'Carta de desitjos', text: 'La veurà qui et regala quan sàpiga que ets tu.' },
  aposta: { r: 6, title: 'L’aposta', text: 'Digues qui creus que s’amaga darrere la teva figura triada.' },
};

// Preguntes de «Vesteix la figura»: cada opció és un accessori que es veu a la figura.
// pose: 'terra' → la figura surt estirada a terra.
export const VESTEIX = {
  1: [
    { q: 'A quina hora acabes una festa?', opts: [
      { t: 'Abans de les 12', e: '🛏️' }, { t: 'A les 3', e: '🕒' }, { t: 'Quan surt el sol', e: '🌅' }, { t: 'Pels terres', e: '🫠', pose: 'terra' }] },
    { q: 'Qui ets al grup de WhatsApp?', opts: [
      { t: 'El dels àudios de 5 minuts', e: '🎙️' }, { t: 'El que no llegeix mai', e: '🙈' }, { t: 'El dels mems', e: '🤡' }, { t: 'El que només diu «ok»', e: '👌' }] },
  ],
  3: [
    { q: 'De què series capaç per un pernil?', opts: [
      { t: 'De vendre la sogra', e: '👵' }, { t: 'De fer el ridícul en públic', e: '💃' }, { t: 'De tatuar-me’l', e: '🍖' }, { t: 'De res, sóc vegà', e: '🥦' }] },
    { q: 'El teu superpoder de festa', opts: [
      { t: 'Ballar fins que tanquen', e: '🕺' }, { t: 'Desaparèixer sense dir adeu', e: '🥷' }, { t: 'Fer amics al lavabo', e: '🚽' }, { t: 'Acabar posant música', e: '🎧' }] },
  ],
  5: [
    { q: 'Què portes sempre a la butxaca?', opts: [
      { t: 'Clínex', e: '🤧' }, { t: 'Xiclets', e: '🍬' }, { t: 'Tiquets vells', e: '🧾' }, { t: 'Res, ho perdo tot', e: '🕳️' }] },
    { q: 'Si trobessis 1.000 € al carrer…', opts: [
      { t: 'Me’n vaig de viatge', e: '🧳' }, { t: 'Festa per a tothom', e: '🍾' }, { t: 'A la guardiola', e: '🐷' }, { t: 'Els tornaria', e: '😇' }] },
  ],
};

// Preguntes de la ràdio: es respon amb un àudio (veu distorsionada).
export const RADIO = {
  2: 'Explica la teva millor anècdota de festa en 15 segons.',
  4: 'Imita algú del grup (sense dir qui és!).',
  6: 'Digues una frase que només diries tu.',
};

// Preguntes per defecte (l'organitzador les pot canviar). kind: opcions | veu | text
export const DEFAULT_QS = [1, 2, 3, 4, 5, 6].flatMap(r => r % 2 ? VESTEIX[r].map(x => ({ round: r, kind: 'opcions', q: x.q, opts: x.opts })) : [{ round: r, kind: 'veu', q: RADIO[r], opts: [] }]);

// Ordres secretes per a la propera quedada
export const ORDRES = [
  'Toca’t l’orella cada cop que algú digui «Nadal».',
  'Digues «quina cagada» en una conversa, sense venir a tomb.',
  'Fes un brindis per algú sense cap motiu.',
  'Porta alguna cosa vermella al cap.',
  'Parla de Ribes almenys tres vegades.',
  'Canta una nadala fluixet quan hi hagi un silenci.',
  'Demana l’hora a la mateixa persona dues vegades.',
  'Riu molt fort d’un acudit dolent.',
  'Porta mitjons desaparellats i ensenya’ls.',
  'Digues «literalment» cinc vegades.',
  'Pica l’ullet a tres persones diferents.',
  'Seu sempre al costat de la mateixa persona.',
  'Fes veure que reps una trucada important.',
  'Saluda algú amb una reverència.',
  'Recomana una pel·lícula que no has vist.',
  'Aplaudeix quan arribi el menjar.',
];

// Putades del Tron
export const PUTADES = [
  { id: 'bloqueig', e: '🔒', title: 'Bloqueig', text: 'No podrà contestar ni mirar pistes fins que superi un repte de rescat.' },
  { id: 'rumor', e: '🗣️', title: 'Rumor fals', text: 'Escriu un rumor que sortirà al costat de la seva figura.' },
  { id: 'esquirol', e: '🐿️', title: 'Veu d’esquirol', text: 'Els seus àudios sonaran amb veu d’esquirol durant aquesta ronda.' },
  { id: 'caca', e: '💩', title: 'Caca al cap', text: 'Perquè sí. Durant 24 hores.' },
];
export const RESCATS = [
  'Foto amb barba d’espuma d’afaitar, com el Pare Noel.',
  'Foto posant com el Caganer (amb roba, si us plau).',
  'Foto amb un mitjó al cap.',
  'Foto abraçant un electrodomèstic.',
  'Selfie amb la cara que fa el tió quan el piquen.',
  'Foto vestit amb tres jerseis alhora.',
];

export const WISH = {
  likes: ['Llibres', 'Cuina', 'Esport', 'Música', 'Jocs de taula', 'Videojocs', 'Plantes', 'Cosmètica', 'Roba', 'Viatges', 'Xocolata', 'Cinema i sèries', 'Manualitats', 'Tecnologia', 'Muntanya', 'Mascotes'],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Vermell', 'Blau', 'Verd', 'Groc', 'Negre', 'Blanc', 'Rosa', 'Lila', 'Taronja', 'Marró', 'Gris'],
};
