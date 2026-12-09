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
  { id: 'ovella', name: 'L’Ovella Negra' },
  { id: 'porro', name: 'El Pagès del Porró' },
  { id: 'ous', name: 'La Pagesa dels Ous Trencats' },
  { id: 'music', name: 'El Músic Desafinat' },
  { id: 'tio', name: 'El Tió Estrenyit' },
  { id: 'gall', name: 'El Gall Afònic' },
];
export const fig = id => FIGURES.find(f => f.id === id) || { id, name: id };
export const figl = id => { const n = fig(id).name; return n[0].toLowerCase() + n.slice(1); }; // a mig frase: «el Pastor»

export const TUTORIAL = [
  { pic: 'caganer', title: 'Ei, sóc el Caganer', text: 'Cada Nadal al racó, amb el cul a l’aire. Doncs prou: aquest any el pessebre el munto jo, i les figures sereu vosaltres.' },
  { pic: 'figures', title: 'Tria la teva figura', text: 'Seràs una figura del pessebre. Ningú sabrà quina, així que muts i a la gàbia.' },
  { pic: 'gift', title: 'Tria a cegues a qui regales', text: 'Després n’agafaràs una altra a cegues. Qui s’hi amagui és a qui li fas el regal… i no en tens ni idea.' },
  { pic: 'pistes', title: 'Pistes, pistes i més pistes', text: 'Aniré fent preguntes: les figures es vesteixen, parlen per la meva ràdio i fan ordres secretes. Ulls oberts i a endevinar.' },
  { pic: 'tron', title: 'I compte amb el meu tron', text: 'Qui respon primer seu al meu tron i pot fotre una putada a qui li doni la gana. Mua-ha-ha.' },
];

// Coses que l'organitzador engega quan vol (al principi totes apagades)
export const FEATURES = {
  pregunta: { e: '❓', title: 'Preguntes personals', text: 'Demanar al Caganer fer una pregunta de sí o no a la figura que vas triar.' },
  aliats: { e: '🤝', title: 'Aliats secrets', text: 'El Caganer et dona un aliat: veus les pistes que investiga i us ajudeu, sense saber qui sou.' },
  carta: { e: '💌', title: 'Carta de desitjos', text: 'La veurà qui et regala quan sàpiga que ets tu.' },
  aposta: { e: '🎯', title: 'L’aposta', text: 'Digues qui creus que s’amaga darrere la teva figura triada.' },
};

// Preguntes d'exemple, en l'ordre que l'organitzador les anirà llançant (les pot canviar).
// kind: opcions (surt dibuixat a la figura) | veu (àudio distorsionat) | text. pose: 'terra' → figura estirada.
export const DEFAULT_QS = [
  { kind: 'opcions', q: 'A quina hora acabes una festa?', opts: [
    { t: 'Abans de les 12', e: '🛏️' }, { t: 'A les 3', e: '🕒' }, { t: 'Quan surt el sol', e: '🌅' }, { t: 'Pels terres', e: '🫠', pose: 'terra' }] },
  { kind: 'opcions', q: 'Qui ets al grup de WhatsApp?', opts: [
    { t: 'El dels àudios de 5 minuts', e: '🎙️' }, { t: 'El que no llegeix mai', e: '🙈' }, { t: 'El dels mems', e: '🤡' }, { t: 'El que només diu «ok»', e: '👌' }] },
  { kind: 'veu', q: 'Explica la teva millor anècdota de festa en 15 segons.', opts: [] },
  { kind: 'opcions', q: 'De què series capaç per un pernil?', opts: [
    { t: 'De vendre la sogra', e: '👵' }, { t: 'De fer el ridícul en públic', e: '💃' }, { t: 'De tatuar-me’l', e: '🍖' }, { t: 'De res, sóc vegà', e: '🥦' }] },
  { kind: 'opcions', q: 'El teu superpoder de festa', opts: [
    { t: 'Ballar fins que tanquen', e: '🕺' }, { t: 'Desaparèixer sense dir adeu', e: '🥷' }, { t: 'Fer amics al lavabo', e: '🚽' }, { t: 'Acabar posant música', e: '🎧' }] },
  { kind: 'veu', q: 'Imita algú del grup (sense dir qui és!).', opts: [] },
  { kind: 'opcions', q: 'Què portes sempre a la butxaca?', opts: [
    { t: 'Clínex', e: '🤧' }, { t: 'Xiclets', e: '🍬' }, { t: 'Tiquets vells', e: '🧾' }, { t: 'Res, ho perdo tot', e: '🕳️' }] },
  { kind: 'opcions', q: 'Si trobessis 1.000 € al carrer…', opts: [
    { t: 'Me’n vaig de viatge', e: '🧳' }, { t: 'Festa per a tothom', e: '🍾' }, { t: 'A la guardiola', e: '🐷' }, { t: 'Els tornaria', e: '😇' }] },
  { kind: 'veu', q: 'Digues una frase que només diries tu.', opts: [] },
];

// La història del Caganer: capítols d'exemple que l'organitzador explica quan vol (els pot canviar)
export const HISTORIA = [
  'Cada Nadal m’amaguen darrere la cova, com si fes vergonya. Doncs s’ha acabat, collons: aquest any el pessebre el munto jo… i les figures sou vosaltres. Mua-ha-ha.',
  'Ahir a la nit el bou i la mula xiuxiuejaven. Diuen que alguna figura d’aquest pessebre no és qui sembla. Jo ja ho sé tot. Vosaltres, ni idea.',
  'He trobat un mitjó desaparellat al costat del riu de paper de plata. Qui coi va descalç pel pessebre? Les pistes són per tot arreu: només cal obrir els ulls.',
  'Els Reis m’han escrit: el camell s’ha perdut i en Melcior està que trina. Si veieu un camell, no m’ho digueu: ja tinc prou feina amb vosaltres.',
  'Última hora: algú ha intentat moure’m del meu racó. Ho pagarà car. El meu tron té memòria, i jo molt mala llet.',
  'Queden quatre dies. Jo ja sé qui s’amaga darrere de cada figura. Vosaltres afineu l’olfacte… però no pel meu cantó, que fa pudor.',
  'Demà s’acaba el misteri. Compreu els regals d’una vegada, que el pessebre està a punt de girar-se.',
];

// Epíleg: el que diu el Caganer quan es gira el pessebre (el dia del sopar)
export const FINAL = 'Ja està, nanos: el pessebre s’ha girat i els secrets són a la vista. Jo me’n torno al meu racó a fer el de sempre… però aquest Nadal m’ho he passat de collons. Bon profit, bons regals i compte on trepitgeu. Mua-ha-ha!';

// Quan algú demana fer una pregunta personal i l'organitzador diu que no, el Caganer contesta així
export const CAGANER_NO = [
  'Ara no, que estic cagant.',
  'He mirat el teu historial i… ni de conya.',
  'Primer porta’m uns torrons. Després en parlem.',
  'La ràdio pirata està petada. Torna-ho a provar més tard.',
  'El tió diu que aquest any t’has portat com el cul.',
  'Massa curiositat fa mal de panxa. I d’això jo en sé un niu.',
];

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
  { id: 'esquirol', e: '🐿️', title: 'Veu d’esquirol', text: 'Els seus àudios sonaran amb veu d’esquirol durant 24 hores.' },
  { id: 'caca', e: '💩', title: 'Caca al cap', text: 'Perquè sí. Durant 24 hores.' },
];
// Reptes de rescat: fotos que NO delatin qui ets (res de cares, mans ni coses de casa reconeixibles)
export const RESCATS = [
  'Dibuixa el Caganer en un paper i fes-ne una foto.',
  'Disfressa una fruita de Pare Noel i fes-li una foto.',
  'Escriu «VISCA EL CAGANER» amb menjar i fes-ne una foto.',
  'Fes un ninot de neu amb paper de vàter i fes-li una foto.',
  'Fes un pessebre en miniatura amb coses de la nevera i fes-ne una foto.',
  'Posa un barret de Nadal (fet amb el que vulguis) a una tassa i fes-li una foto.',
];

export const WISH = {
  likes: ['Llibres', 'Cuina', 'Esport', 'Música', 'Jocs de taula', 'Videojocs', 'Plantes', 'Cosmètica', 'Roba', 'Viatges', 'Xocolata', 'Cinema i sèries', 'Manualitats', 'Tecnologia', 'Muntanya', 'Mascotes'],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Vermell', 'Blau', 'Verd', 'Groc', 'Negre', 'Blanc', 'Rosa', 'Lila', 'Taronja', 'Marró', 'Gris'],
};

// Avisos que l'organitzador pot enviar (es poden editar abans d'enviar-los).
// Comodins: {nom} figura de qui el rep · {pendents} preguntes que li falten · {pregunta} l'última pregunta
// {respostes} quants l'han contestat · {queden} quants no · {total} quantes figures · {dies} dies pel sopar
export const AVISOS = [
  { g: 'recorda', t: '🔔 Ep, {nom}!', b: 'Tens preguntes sense contestar ({pendents}). Què passa, que t’has quedat encallat a la menjadora?' },
  { g: 'recorda', t: '💩 El Caganer t’està mirant', b: '{nom}, et veig des de darrere la roca i encara no has contestat. No em facis fer força, que ja en faig prou.' },
  { g: 'recorda', t: '📜 Telegrama urgent', b: 'STOP. {nom} NO HA CONTESTAT. STOP. EL CAGANER S’IMPACIENTA. STOP. CONTESTA «{pregunta}». STOP.' },
  { g: 'recorda', t: '🐌 Més lent que el Bou', b: '{nom}, fins i tot el Bou ja ha contestat, i això que rumia amb les quatre potes. Au, espavila!' },
  { g: 'recorda', t: '🌦️ El temps del Caganer', b: 'Previsió per a {nom}: núvols de vergonya i ruixats de caca si avui no contestes.' },
  { g: 'recompte', t: '📊 Recompte del Caganer', b: 'Ja han contestat {respostes} de {total}. Queden {queden} figures fent el gandul. Ja sabeu qui sou.' },
  { g: 'recompte', t: '📰 Última hora al pessebre', b: '{respostes} figures ja han parlat i {queden} encara callen. Fonts properes al Caganer diuen que el tron no s’esperarà gaire.' },
  { g: 'recompte', t: '🏁 Cursa de la pregunta', b: 'Va {respostes} a {queden}! Qui falta, que s’afanyi: «{pregunta}»' },
  { g: 'general', t: '🎄 Bon dia, pessebre!', b: 'El Caganer s’ha llevat amb ganes de marro. Obre l’app, que hi ha novetats.' },
  { g: 'general', t: '🍽️ Falten {dies} dies pel sopar', b: 'I encara no saps qui s’amaga darrere la teva figura? Investiga, que el temps vola.' },
  { g: 'general', t: '🎁 I el regal, què?', b: 'Falten {dies} dies, {nom}. Si penses regalar mitjons, almenys que siguin de Nadal.' },
  { g: 'general', t: '🤫 Corre un rumor', b: 'Diuen que algú ja sap qui s’amaga darrere la seva figura. I tu, {nom}, ho saps o vas més perdut que el Pastor?' },
];
