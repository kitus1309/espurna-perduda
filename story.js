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
// Figures que canvien quan el Caganer explica el capítol que les resol: nou dibuix i nou nom
export const CANVIS = {
  camell: { fig: 'melcior', pic: 'melcior-camell', name: 'El Rei Melcior amb Camell' },
  gall: { fig: 'gall', pic: 'gall-cantaire', name: 'El Gall Cantaire' },
  tio: { fig: 'tio', pic: 'tio-desembussat', name: 'El Tió Desembussat' },
  peix: { fig: 'pescador', pic: 'pescador-sincer', name: 'El Pescador Sincer' },
};
let ACTIUS = {}; // figura → canvi, segons el que ja ha explicat el Caganer en aquesta partida
export const setFeatures = (F = {}) => { ACTIUS = {}; for (const [k, c] of Object.entries(CANVIS)) if (F?.[k]) ACTIUS[c.fig] = c; };
export const figPic = id => ACTIUS[id]?.pic || id;
export const fig = id => (ACTIUS[id] ? { id, name: ACTIUS[id].name } : FIGURES.find(f => f.id === id) || { id, name: id });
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
  aliats: { e: '🤝', title: 'Aliats', text: 'Cadascú tria un aliat (i pot acceptar els que el triïn) i hi parla lliurement, sense saber qui és. Veus les pistes de la figura que investiga el teu aliat. Si hi veus la teva cara, ja saps qui et regala.' },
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

// La història del Caganer: cada capítol fa avançar el joc. Quan l'organitzador l'explica, s'engega el que desbloqueja.
// unlock: carta | pregunta | aliats | aposta (s'engega aquella funció) · ask (una pregunta de sí o no per a tothom)
export const UNLOCKS = {
  carta: { e: '💌', l: 'Engega la carta de desitjos' }, pregunta: { e: '❓', l: 'Obre la finestreta (preguntes personals)' },
  aliats: { e: '🤝', l: 'Obre les aliances' }, aposta: { e: '🎯', l: 'Obre les apostes' }, ask: { e: '🎁', l: 'Regala una pregunta de sí o no a tothom' },
  camell: { e: '🐪', l: 'Torna el camell a en Melcior' },
  dempeus: { e: '🧍', l: 'Aixeca les figures que són per terra' },
  gall: { e: '🐓', l: 'El Gall recupera la veu (es diu el Gall Cantaire)' },
  tio: { e: '🪵', l: 'El Tió caga (es diu el Tió Desembussat)' },
  peix: { e: '🐟', l: 'El Pescador ensenya el peix (es diu el Pescador Sincer)' },
  nevada: { e: '❄️', l: 'Fa una nevada: tot glaçat fins que es desglaci (24 h com a màxim)' },
};
export const HISTORIA = [
  { text: 'Cada Nadal m’amaguen darrere la cova, com si fes vergonya. Doncs s’ha acabat, collons: aquest any el pessebre el munto jo… i les figures sou vosaltres. Mua-ha-ha.' },
  { unlock: 'carta', text: 'Els Reis m’han deixat una saca al costat de la cova amb una nota: «Que cada figura escrigui la seva carta, que no endevinem mai la talla». Ja teniu la carta de desitjos oberta. Qui no l’ompli, mitjons. I desaparellats.' },
  { text: 'Alerta: algú m’ha robat el rotllo de paper de vàter del racó. Al pessebre hi ha un lladre, i jo estic en una postura molt compromesa. Si veieu alguna figura amb paper de més, m’aviseu.' },
  { unlock: 'pregunta', text: 'He fet un forat a la paret de la cova i hi he posat una finestreta. Per aquí em podeu demanar una pregunta de sí o no sobre la figura que vau triar. Jo decideixo si l’obro. Si porteu torrons, l’obro més.' },
  { text: 'He repassat les vostres respostes al meu quadern. Hi ha figures que menteixen més que el Dimoni. Però recordeu: la gent enganya, les pistes no tant. Mireu com va vestida la vostra figura i què diu per la ràdio.' },
  { text: 'El Pescador Mentider diu que ha pescat un peix més gran que la cova. Ningú no se’l creu: l’any passat deia que havia pescat una sirena, i era una bossa del Mercadona.' },
  { unlock: 'aliats', text: 'Fa anys que el bou i la mula es passen pistes d’amagat. Doncs vosaltres també: cadascú pot triar un aliat, i acceptar tots els que el triïn. Veureu les pistes de la figura que investiga el vostre aliat. I si un dia hi veieu la vostra pròpia cara… ja sabeu qui us fa el regal.' },
  { text: 'Drama al pessebre: el camell dels Reis ha desaparegut. En Melcior diu que l’últim cop el van veure prop de la cova, menjant molsa. Jo no he estat. Jo només cago.' },
  { unlock: 'ask', text: 'S’ha glaçat el riu de paper de plata i el Pastor ha caigut de cul. M’he rigut tant que avui estic generós: tothom té una pregunta de sí o no de regal. Feu-la ara o guardeu-la.' },
  { text: 'Parlem del meu tron: tothom s’hi vol asseure i ningú no el vol netejar. Fixeu-vos bé en qui ataca a qui: les putades també són pistes. Ningú no fot una caca al cap a qui li regala… o sí?' },
  { text: 'El Tió Estrenyit fa dies que fa força i no caga res. Li hem donat pell de mandarina, aigua i una manteta, i res. Diu que és l’estrès de Nadal. Jo, que d’això en sé un niu, li he donat quatre consells.' },
  { text: 'Els Reis, sense camell, van a peu i estan que trinen. M’han deixat les seves ordres secretes perquè les reparteixi. Ulls al mòbil abans de la propera trobada: qui compleixi la seva, net; qui no, caca al cap.' },
  { text: 'El Gall Afònic ha intentat cantar a les set del matí i només li ha sortit un esgarip. Diu que va cridar massa al karaoke de la Festa Major. Sense gall, al pessebre no es lleva ningú. Jo encara menys.' },
  { text: 'He trobat petjades de camell al costat del riu… i, al costat, trossos de paper de vàter mig rosegats. Això comença a fer pudor, i per una vegada no sóc jo.' },
  { unlock: 'peix', text: 'Avui el Pescador ha arribat arrossegant un peix enorme pel riu de paper de plata. Era veritat! Des d’ara és el Pescador Sincer… tot i que el peix fa una pudor que ni jo, i mira que tinc nivell.' },
  { text: 'He passat revista al pessebre i sembla l’endemà de la Festa Major: figures estirades a la molsa, una que dorm dins el riu de paper de plata, una altra abraçada al porró… Quanta ressaca, collons! I després diuen que el guarro sóc jo.' },
  { unlock: 'aposta', text: 'Ha arribat el Tió i diu que només caga per a qui s’hi juga alguna cosa. Obro les apostes: digueu qui creieu que s’amaga darrere la figura que vau triar. El dia del sopar, qui falli farà penitència, i qui no aposti, doble!' },
  { unlock: 'nevada', text: 'NEVADA! M’he llevat i el pessebre és blanc: la neu tapa les figures i no se’ls veu ni una pista, el meu tron s’ha glaçat (i jo hi tenia el cul enganxat) i els missatges dels aliats s’han quedat congelats pel camí. Per desglaçar-ho, envieu-me fotos de coses calentes (me les miro una per una, o sigui que res de fer trampa). Mentrestant, a llançar boles de neu! Si no, es fondrà sol en 24 hores.' },
  { unlock: 'gall', text: 'La Castanyera li ha fet al Gall uns caramels de mel i farigola i… QUIQUIRIQUÍ! Ha recuperat la veu. Des d’ara és el Gall Cantaire, i no calla ni amb un mitjó a la boca. Aneu-vos acostumant a llevar-vos d’hora.' },
  { unlock: 'dempeus', text: 'Prou de jeure! Una galleda d’aigua del riu, un raig de colònia i un crit dels meus: tothom dempeus, que ve Nadal i aquest pessebre fa vergonya. Les figures que eren per terra ja tornen a estar ben dretes al seu lloc. Qui torni a caure, el deixo estirat fins al sopar.' },
  { text: 'He posat el Tió al costat del meu racó perquè agafi idees. Res. Ni un torró, ni una neula, ni un trist caramel. Això ja és un cas mèdic. Si algú té prunes seques, que les porti.' },
  { text: 'Nit de Nadal. M’he colat a la Missa del Gall i, mentre tothom cantava, he sentit dues figures que es deien el nom fluixet. No diré quines. Però al pessebre algú ja sap més del que diu.' },
  { unlock: 'tio', text: 'PATAPAM! Després de tot el desembre fent força, el Tió ha cagat per fi: torrons, neules, una bufanda i un mitjó desaparellat. Des d’ara és el Tió Desembussat, i fa un somriure de pau que fa enveja. Jo, orgullós com un pare.' },
  { text: 'Misteri resolt! El camell era darrere el pont de suro, amb la panxa plena del meu paper de vàter. El lladre era ell. En Melcior ja hi torna a pujar i diu que arribaran a temps per al sopar. Els altres misteris del pessebre no seran tan fàcils.', unlock: 'camell' },
  { unlock: 'ask', text: 'Queden pocs dies i fa pena veure-us tan perduts. Última finestreta: una pregunta de sí o no per a tothom. Penseu-la bé, que no n’hi haurà més.' },
  { text: 'Demà giro el pessebre a mitges: cadascú sabrà a qui regala. Qui no hagi endevinat res, que no ploriqui. I qui ho hagi endevinat, que calli fins al sopar.' },
];

// Epíleg: el que diu el Caganer quan es gira el pessebre (el dia del sopar)
export const FINAL = 'Ja està, nanos: el pessebre s’ha girat. El camell torna a ser a l’estable, jo tinc paper de vàter nou i els Reis han arribat just a temps per al sopar. Ara mireu-vos a la cara: darrere de cada figura hi havia algú, i darrere de cada regal, algú que us ha espiat durant setmanes. Jo me’n torno al meu racó a fer el de sempre… però aquest Nadal m’ho he passat de collons. Bon profit, bons regals i compte on trepitgeu. Mua-ha-ha!';

// Quan algú demana fer una pregunta personal i l'organitzador diu que no, el Caganer contesta així
export const CAGANER_NO = [
  'Ara no, que estic cagant.',
  'He mirat el teu historial i… ni de conya.',
  'Primer porta’m uns torrons. Després en parlem.',
  'La ràdio pirata està petada. Torna-ho a provar més tard.',
  'El tió diu que aquest any t’has portat com el cul.',
  'Massa curiositat fa mal de panxa. I d’això jo en sé un niu.',
  'La finestreta està tancada per inventari. De paper de vàter.',
  'Torna demà. O l’any que ve. O mai.',
  'El bou i la mula diuen que no. I ells manen més que jo.',
  'Aquesta pregunta fa més pudor que jo. Denegada.',
  'Primer fes deu flexions. Després ja veurem.',
  'Estic de vacances fins a Reis. Bé, fins que em vingui de gust.',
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
  'Fes un compliment exagerat a algú per una cosa que no ho mereix.',
  'Digues «això ho deia la meva iaia» després de qualsevol frase.',
  'Imita el Caganer (ajupit) almenys un cop durant la nit.',
  'Fes una foto a algú sense que se n’adoni i ensenya-li al final.',
  'Explica una anècdota inventada com si fos veritat.',
  'Respon «ho haurem de consultar amb el tió» a una pregunta.',
  'Porta un objecte estrany a la butxaca i treu-lo a la taula.',
  'Proposa un brindis «per les figures del pessebre».',
  'Pregunta a algú si ja ha comprat el regal, amb cara de sospita.',
  'Canvia de cadira tres vegades durant el sopar.',
  'Fes servir la paraula «extraordinari» sempre que puguis.',
  'Digues el nom d’algú malament (i fes veure que no te n’adones).',
  'Cada cop que algú beu, beu tu també (aigua val).',
  'Xiula la melodia d’una nadala mentre esperes.',
  'Fes que algú et passi la sal tres vegades.',
  'Comença una frase amb «Com diu el Caganer…».',
];

// Putades del Tron
export const PUTADES = [
  { id: 'bloqueig', e: '🔒', title: 'Bloqueig', text: 'No podrà fer res (ni contestar, ni investigar, ni parlar amb els aliats) fins que superi un repte de rescat.' },
  { id: 'rumor', e: '🗣️', title: 'Rumor fals', text: 'Escriu un rumor que sortirà al costat de la seva figura.' },
  { id: 'esquirol', e: '🐿️', title: 'Veu d’esquirol', text: 'Els seus àudios sonaran amb veu d’esquirol durant 24 hores.' },
  { id: 'caca', e: '💩', title: 'Caca al cap', text: 'Perquè sí. Durant 24 hores.' },
  { id: 'robar', e: '🦹', title: 'Roba una pregunta', text: 'Li prens una pregunta de sí o no… si en té. Si no en té cap, et quedes amb les mans buides.' },
];
// Reptes per al concurs del tron (també es poden fer servir els de rescat). Fotos que no delatin qui ets.
export const CONCURSOS = [
  'El mitjó més lleig de casa teva, ben posat.',
  'El teu Caganer casolà: fes-ne un amb el que trobis.',
  'Un pessebre fet només amb coses de la cuina.',
  'La decoració de Nadal més cutre que tinguis.',
  'Un tió fet amb el que vulguis (i amb manta).',
  'La mascota (o el peluix) més nadalenca possible.',
  'El ninot de neu més original sense neu.',
  'Una nadala representada amb objectes (els altres l’han d’endevinar).',
  'El caganer més petit que siguis capaç de fer.',
  'La sabata més vella que tinguis, decorada de Nadal.',
  'Un àngel fet amb paper de vàter.',
  'L’esmorzar més nadalenc del món.',
  'Un estel de Nadal fet amb el que tinguis a mà.',
  'El jersei (o mitjó) més horrorós, posat a una cadira.',
  'La teva nevera convertida en pessebre.',
  'Un ninot amb cara de «m’han fotut caca al cap».',
  'El racó més cutre del teu pis, decorat de Nadal en 5 minuts.',
  'Una escultura feta només amb torrons, neules o galetes.',
];
// Reptes de rescat: fotos que NO delatin qui ets (res de cares, mans ni coses de casa reconeixibles)
// Penitències del sopar: en surt una per a qui falla l'aposta, i dues per a qui no n'ha feta cap
export const PENITENCIES = [
  'Canta una nadala dret i amb sentiment.', 'Serveix el cava a tothom.', 'Fes cagar el tió amb els ulls tapats.', 'Recita un poema de Nadal dalt d’una cadira.',
  'Fes la postura del Caganer fins que algú et faci una foto.', 'Fes un brindis per qui tens a la dreta.', 'Porta un barret de tovalló fins als postres.', 'Parla com un dels Reis fins al proper plat.',
  'Desembolica el teu regal amb una sola mà.', 'Imita algú de la taula fins que endevinin qui és.', 'Fes el so de tres animals del pessebre.', 'Reparteix els torrons a tothom.',
  'Fes un compliment a cada persona de la taula.', 'Explica un acudit. Si ningú no riu, un altre.', 'Balla una nadala sense música.', 'Recull els plats de tothom.',
];
export const RESCATS = [
  'Dibuixa el Caganer en un paper i fes-ne una foto.',
  'Disfressa una fruita de Pare Noel i fes-li una foto.',
  'Escriu «VISCA EL CAGANER» amb menjar i fes-ne una foto.',
  'Fes un ninot de neu amb paper de vàter i fes-li una foto.',
  'Fes un pessebre en miniatura amb coses de la nevera i fes-ne una foto.',
  'Posa un barret de Nadal (fet amb el que vulguis) a una tassa i fes-li una foto.',
  'Fes una corona de rei amb paper d’alumini i posa-la a una ampolla.',
  'Fes un camell amb una pinça, un mitjó o el que vulguis.',
  'Escriu «PERDÓ, CAGANER» amb monedes o botons.',
  'Fes un tió amb un rotllo de paper de vàter i una manta.',
  'Dibuixa a qui creus que et regala (sense nom!) i fes-ne una foto.',
  'Fes una estrella de Nadal amb coberts.',
  'Posa ulls a una fruita i fes-la plorar perquè la deixin sortir.',
  'Fes un pessebre dins d’una tassa.',
  'Escriu una carta als Reis de 3 línies demanant perdó.',
  'Fes un ninot amb taps d’ampolla.',
  'Fes un Caganer amb plastilina, pa de motlle o el que tinguis i fes-li una foto.',
  'Escriu «SÓC INNOCENT» amb pasta seca.',
  'Fes un mini Caganer amb un tap de suro.',
  'Construeix una presó amb llapis o coberts i posa-hi una fruita a dins.',
  'Fes una torre de 10 coses que no siguin iguals.',
  'Dibuixa el pessebre en 30 segons i fes-ne una foto (es nota si n’has trigat més).',
  'Fes una cara trista amb el que hi hagi al plat.',
  'Fes la bandera del Caganer: inventa-la i dibuixa-la.',
  'Fes un rei mag amb una ampolla, una tovallola i una corona.',
  'Escriu el nom de la teva figura amb sal o sucre.',
  'Fes una cova del pessebre amb una capsa de sabates (o de galetes).',
  'Fes un àngel amb un tovalló de paper.',
  'Fes un ninot de neu amb tres taronges, mandarines o pomes.',
  'Dibuixa un mapa per escapar de la garjola.',
  'Fes una ovella amb cotó, coixins o mitjons blancs.',
  'Fes el bou i la mula amb el que trobis per la cuina.',
  'Fes un arbre de Nadal amb llibres.',
  'Escriu «DEIXEU-ME SORTIR» amb cables, cordons o espaguetis.',
  'Fes un ninot amb pinces d’estendre.',
  'Fes un Tió amb un carbassó, una patata o un pa de barra.',
  'Dibuixa el Caganer fent la seva feina, amb tot el detall que gosis.',
  'Posa una sabata amb un got d’aigua i unes galetes per als camells dels Reis.',
  'Fes una estrella de Nadal amb escuradents.',
  'Fes un retrat robot de qui creus que t’ha bloquejat (sense nom!).',
  'Fes un somriure gegant amb fruita sobre un plat.',
  'Fes una figura del pessebre amb paper d’alumini.',
  'Escriu una disculpa al Caganer en un paper de vàter.',
  'Munta un escenari de presó per a un ninot o un peluix.',
  'Fes un pastor amb una cullera de fusta.',
  'Fes una muntanya del pessebre amb paper de diari, bosses o capses.',
  'Escriu la teva nadala preferida amb emojis en un paper.',
  'Fes un pastís de Nadal (de mentida) amb el que tinguis i fes-li una foto.',
  'Decora un plàtan com si fos un rei mag.',
  'Fes un camí de pessebre amb monedes que acabi a la cova.',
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
  { g: 'aposta', t: '🎯 Encara no has apostat!', b: '{nom}, mulla’t d’una vegada: qui s’amaga darrere la figura que vas triar? Fes l’aposta a Investiga, que callar no és una estratègia.' },
  { g: 'aposta', t: '🎰 Es busquen valents', b: '{nom}, les apostes són obertes i la teva no hi és. Digues un nom, encara que sigui a la babalà!' },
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
  { g: 'recorda', t: '🧻 Se m’acaba el paper', b: '{nom}, tinc el rotllo a les últimes i tu encara no has contestat. Fes-ho abans que hagi d’improvisar.' },
  { g: 'recorda', t: '🐫 Ni el camell va tan lent', b: '{nom}, el camell va trigar dies a tornar i ho entenc. Tu, que tens mòbil, no tens excusa: «{pregunta}».' },
  { g: 'recompte', t: '🎰 La quiniela del Caganer', b: 'Apostes obertes: qui serà l’últim a contestar? De moment queden {queden} candidats.' },
  { g: 'general', t: '❄️ Fa fred al pessebre', b: 'I tu aquí sense obrir l’app. Escalfa’t una mica i mira què passa, {nom}.' },
  { g: 'general', t: '👀 T’estic vigilant', b: 'Des del meu racó ho veig tot, {nom}. Tot. Fins i tot el que no vols que vegi.' },
  { g: 'general', t: '🍷 Recompte de sopar', b: 'Falten {dies} dies. Aneu escalfant: ja hi ha qui sap qui s’amaga darrere la seva figura…' },
  { g: 'general', t: '🤫 Corre un rumor', b: 'Diuen que algú ja sap qui s’amaga darrere la seva figura. I tu, {nom}, ho saps o vas més perdut que el Pastor?' },
];

// Banc de preguntes: l'organitzador en tria les que vulgui (i les pot editar abans d'afegir-les).
// Com més diguin de cadascú, millor: són les pistes per endevinar qui s'amaga darrere cada figura.
const o = (...xs) => xs.map(x => { const [e, t, pose] = x.split('|'); return { e, t, ...(pose ? { pose } : {}) }; });
export const QBANK = [
  ...DEFAULT_QS,
  { kind: 'opcions', q: 'Què fas el dia de Nadal després de dinar?', opts: o('🛋️|Migdiada al sofà', '🃏|Partida de cartes', '🍾|Continuo la festa', '🏃|Fujo de la família') },
  { kind: 'opcions', q: 'El teu tió caga…', opts: o('🍬|Torrons', '🧦|Mitjons', '🪨|Carbó, que m’ho mereixo', '💸|Bitllets') },
  { kind: 'opcions', q: 'Com et lleves el 1 de gener?', opts: o('🏃|Fent esport, any nou vida nova', '🤕|Amb ressaca de campionat', '🍽️|Ja pensant en el dinar', '🫠|No em llevo|terra') },
  { kind: 'opcions', q: 'Quin és el teu paper a la cuina?', opts: o('👨‍🍳|Xef de veritat', '🍷|El que obre el vi', '🧽|El que renta plats', '🥡|El que demana a domicili') },
  { kind: 'opcions', q: 'On series a les 4 de la matinada d’un dissabte?', opts: o('🛏️|Dormint com un tronc', '💃|A la pista', '🥙|Al kebab', '📺|Mirant sèries al llit') },
  { kind: 'opcions', q: 'Quin vici no confessaries mai?', opts: o('🍫|Xocolata a les fosques', '📱|TikTok fins a les 3', '🛍️|Comprar coses que no necessito', '🎤|Cantar a la dutxa') },
  { kind: 'opcions', q: 'Si fossis un plat de Nadal…', opts: o('🍲|Escudella', '🥟|Canelons', '🍗|Pollastre farcit', '🍰|Les postres') },
  { kind: 'opcions', q: 'Com arribes als sopars?', opts: o('⏰|Puntual com un rellotge', '🐢|Mitja hora tard', '🍾|Amb una ampolla', '🫥|Amb les mans buides') },
  { kind: 'opcions', q: 'Les teves vacances ideals', opts: o('🏖️|Platja i gandulejar', '🏔️|Muntanya i caminar', '🏙️|Ciutat i museus', '🛋️|A casa, que s’hi està bé') },
  { kind: 'opcions', q: 'Quin animal del pessebre series?', opts: o('🐂|El bou, tranquil', '🫏|La mula, tossut', '🐑|L’ovella, segueixo el grup', '🐓|El gall, faig soroll') },
  { kind: 'opcions', q: 'Si et fes famós/famosa, seria per…', opts: o('📺|Un reality', '⚽|L’esport', '🎵|Cantar', '🤦|Un vídeo viral fent el ridícul') },
  { kind: 'opcions', q: 'Què et treu de polleguera?', opts: o('🐌|Que la gent camini lent', '📢|Els àudios llargs', '🍽️|Que mengin del meu plat', '⏰|La impuntualitat') },
  { kind: 'opcions', q: 'Com et fan una foto de grup?', opts: o('😁|Somriure perfecte', '🙈|Sempre amb els ulls tancats', '🤪|Fent el burro', '📸|Jo sóc qui la fa') },
  { kind: 'opcions', q: 'Torrons o neules?', opts: o('🍫|Torró de xocolata', '🥜|Torró dur', '🍦|Torró de Xixona', '🥢|Neules, i que no en quedin') },
  { kind: 'veu', q: 'Canta un tros de nadala com si fossis a un càsting.', opts: [] },
  { kind: 'veu', q: 'Fes el soroll que fas quan et despertes.', opts: [] },
  { kind: 'veu', q: 'Explica la teva pitjor cagada de l’any (sense noms!).', opts: [] },
  { kind: 'veu', q: 'Fes un brindis per l’any nou en 15 segons.', opts: [] },
  { kind: 'veu', q: 'Imita un animal del pessebre.', opts: [] },
  { kind: 'veu', q: 'Digues «bon Nadal» amb l’accent més estrany que sàpigues.', opts: [] },
  { kind: 'veu', q: 'Explica la teva recepta estrella com si fossis a la tele.', opts: [] },
  { kind: 'veu', q: 'Riu tan fort com puguis.', opts: [] },
  { kind: 'text', q: 'El pitjor regal que t’han fet mai (sense dir de qui).', opts: [] },
  { kind: 'text', q: 'Una cançó que et posa a ballar sí o sí.', opts: [] },
  { kind: 'text', q: 'L’última cosa que vas buscar al mòbil.', opts: [] },
  { kind: 'text', q: 'Un propòsit d’any nou que no compliràs.', opts: [] },
  { kind: 'text', q: 'La teva pel·li o sèrie de Nadal preferida.', opts: [] },
  { kind: 'text', q: 'Una paraula que dius massa.', opts: [] },
  { kind: 'text', q: 'Quin emoji fas servir més?', opts: [] },
  { kind: 'text', q: 'Què demanaries als Reis si no hi hagués límit?', opts: [] },
  { kind: 'text', q: 'El teu plat preferit de la iaia.', opts: [] },
  { kind: 'opcions', q: 'Quina mena de conductor ets?', opts: o('🐢|Prudent fins a l’exasperació', '🏎️|Pilot de Fórmula 1', '🗺️|Sempre perdut', '🚌|No condueixo, em porten') },
  { kind: 'opcions', q: 'El teu esmorzar de diumenge', opts: o('🥐|Croissant i cafè', '🍳|Ous i bacon', '🥪|Entrepà de pernil', '🛏️|No esmorzo, dormo') },
  { kind: 'opcions', q: 'A la discoteca, on et trobem?', opts: o('🕺|Al mig de la pista', '🍸|A la barra', '🚬|A fora xerrant', '🧥|Al guarda-roba, volent marxar') },
  { kind: 'opcions', q: 'La teva relació amb el mòbil', opts: o('🔋|Sempre al 100%', '🪫|Sempre a l’1%', '📵|El perdo cada dia', '📱|Me’l menjo de tant mirar-lo') },
  { kind: 'opcions', q: 'Quin superpoder voldries?', opts: o('🫥|Ser invisible', '✈️|Volar', '🧠|Llegir la ment', '⏸️|Aturar el temps') },
  { kind: 'opcions', q: 'Com celebres un gol?', opts: o('🙌|Cridant com un boig', '🍺|Brindant', '😐|Ni me n’adono', '📺|Què és el futbol?') },
  { kind: 'opcions', q: 'Què et posa més nerviós?', opts: o('🎤|Parlar en públic', '🕷️|Les aranyes', '✈️|Els avions', '📞|Trucar per telèfon') },
  { kind: 'opcions', q: 'La teva habitació ara mateix', opts: o('✨|Impecable', '🧺|Muntanya de roba a la cadira', '🌪️|Ha passat un huracà', '🙈|Millor no parlar-ne') },
  { kind: 'opcions', q: 'Quina mena de turista ets?', opts: o('📸|Mil fotos', '🗺️|Tot planificat al minut', '🍝|Vaig a menjar', '🛌|Hotel i piscina') },
  { kind: 'opcions', q: 'Si guanyessis la loteria de Nadal…', opts: o('🏝️|Me’n vaig a una illa', '🏠|Pago la hipoteca', '🎉|Festa per a tothom', '🤐|No ho diria a ningú') },
  { kind: 'opcions', q: 'A quina hora et lleves en vacances?', opts: o('🌅|A les 7, com sempre', '☀️|Cap a les 10', '🍽️|A l’hora de dinar', '🌙|Quan es fa fosc|terra') },
  { kind: 'opcions', q: 'Al karaoke cantes…', opts: o('🎸|Rock català', '💃|Reggaeton', '🎭|Una balada dramàtica', '🙅|No canto ni mort') },
  { kind: 'opcions', q: 'La teva tècnica al Trivial', opts: o('🧠|Ho sé tot', '🎲|Ho endevino tot', '🙄|M’enfado quan perdo', '🍪|Jo només vinc a menjar') },
  { kind: 'opcions', q: 'Com et prens el cafè?', opts: o('☕|Sol, ben fort', '🥛|Amb llet', '🧊|Amb gel', '🍵|No en prenc, sóc de te') },
  { kind: 'opcions', q: 'Si fossis una figura del pessebre…', opts: o('👑|Un Rei, és clar', '🐑|Un pastor tranquil', '💩|El Caganer, sense vergonya', '⭐|L’estrella, que brilla') },
  { kind: 'opcions', q: 'Què fas quan no pots dormir?', opts: o('📱|Mòbil fins que caic', '🐑|Compto ovelles', '🍪|Vaig a la nevera', '📚|Llegeixo') },
  { kind: 'opcions', q: 'Com reacciones a un regal que no t’agrada?', opts: o('😍|Actuació d’Oscar', '😐|Cara de pòquer', '🙃|«Ai, que original»', '🔁|El regalo a un altre') },
  { kind: 'opcions', q: 'L’últim que surt d’una festa…', opts: o('🙋|Sóc jo, sempre', '🧹|Ajudo a recollir', '👋|Jo ja fa hores que dormo', '🫠|Em troben al sofà|terra') },
  { kind: 'veu', q: 'Fes el teu millor «Mua-ha-ha» de dolent de pel·lícula.', opts: [] },
  { kind: 'veu', q: 'Narra un gol com si fossis a la ràdio.', opts: [] },
  { kind: 'veu', q: 'Demana un cafè com si fossis una persona molt pija.', opts: [] },
  { kind: 'veu', q: 'Explica què vas fer ahir com si fos un tràiler de pel·lícula.', opts: [] },
  { kind: 'veu', q: 'Fes el so del Tió quan caga.', opts: [] },
  { kind: 'veu', q: 'Digues un embarbussament tan ràpid com puguis.', opts: [] },
  { kind: 'text', q: 'El teu plan perfecte de diumenge, en tres paraules.', opts: [] },
  { kind: 'text', q: 'Un menjar que no suportes.', opts: [] },
  { kind: 'text', q: 'L’última sèrie que has vist sencera.', opts: [] },
  { kind: 'text', q: 'Un lloc on tornaries demà mateix.', opts: [] },
  { kind: 'text', q: 'El teu primer concert.', opts: [] },
  { kind: 'text', q: 'Un talent inútil que tens.', opts: [] },
  { kind: 'text', q: 'L’app que més fas servir (a part del WhatsApp).', opts: [] },
  { kind: 'text', q: 'La teva paraula catalana preferida.', opts: [] },
];
