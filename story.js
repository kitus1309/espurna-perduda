// La història de «L'Espurna Perduda». Cada capítol: carta de l'Esperit, pista, missió.
export const PROLOGUE = {
  title: 'La nit que es va apagar',
  letter: [
    'Hola. Sóc l’Esperit de Nadal. Bé… el que en queda.',
    'La nit de la primera neu, mentre penjava l’última estrella del cel, vaig relliscar d’una teulada glaçada. Vaig caure de cap a una xemeneia i la meva flama, la que encén els aparadors, les nadales i les ganes d’abraçar-se, es va trencar en mil espurnes.',
    'Les vaig perseguir amb el nas glaçat per carrers i places, i sabeu on van anar a parar? Dins vostre. Una espurna a cada un.',
    'Només hi ha una manera de tornar-les a casa: <b>regalar en secret</b>. Cada regal fet amb cura torna una espurna. Però compte: si se sap qui regala a qui abans d’hora, l’espurna s’apaga per sempre.',
    'Per això, des d’ara, cadascú de vosaltres serà un <b>Guardià</b> amb un nom secret. Quan tothom hagi arribat, faré el sorteig. Mentrestant, escriviu la vostra carta de desitjos.',
  ],
};

export const CHAPTERS = [
  null,
  {
    title: 'La carta perduda',
    letter: [
      'Ja està. He llançat les espurnes enlaire i cadascuna ha triat el seu camí: ara tens un <b>protegit</b>, la persona a qui hauràs de fer un regal en secret.',
      'Però algú, en algun lloc, també et protegeix a tu. No sé qui és (de debò, tinc la memòria feta miques). Ell o ella et deixarà pistes a la teva Bústia.',
      'La teva primera feina: envia una pista al teu protegit. Jo me l’emportaré embolicada en neu perquè ningú no reconegui la teva lletra.',
    ],
    clue: 'Pista del color: explica una cosa teva relacionada amb un color, sense dir qui ets.',
    clueEx: 'Ex.: «Tinc un objecte groc que no deixaria mai a casa.»',
    mission: 'Envia un missatge bonic a algú del grup sense cap motiu. Explica al Mural com ha reaccionat (sense dir qui és).',
  },
  {
    title: 'El rastre de neu',
    letter: [
      'Aquesta nit he seguit un rastre de petjades a la neu. Eren de dos Guardians que caminaven junts… i això m’ha donat una idea.',
      'Des d’ara podeu <b>fer aliances</b>. Proposa un pacte a un altre Guardià (només en coneixeràs el nom secret) i, si accepta, tindreu un consell secret per compartir pistes.',
      'Però vigila: un aliat pot dir la veritat… o no. Fins i tot un aliat pot ser qui et protegeix.',
    ],
    clue: 'Pista d’infantesa: una cosa que feies quan eres petit o petita.',
    clueEx: 'Ex.: «De petit em vaig amagar a l’armari durant una festa sencera.»',
    mission: 'Fes una foto d’una llum de Nadal del teu barri i descriu-la al Mural en una sola frase, com si fos un poema.',
  },
  {
    title: 'El mercat de les ombres',
    letter: [
      'Al mercat de Nadal hi ha una parada que només obre de nit. La porta una ombra que ven secrets a canvi de rialles.',
      'Li he preguntat on eren les espurnes que em falten. M’ha dit: «Són a prop d’on cadascú se sent a casa».',
      'Per això, aquesta vegada, la pista va de llocs.',
    ],
    clue: 'Pista del lloc: un lloc on t’agrada estar.',
    clueEx: 'Ex.: «Hi ha un banc des d’on es veu el mar on sempre acabo els diumenges.»',
    mission: 'La pròxima vegada que us vegeu, porta alguna peça vermella. Deixa al Mural una pista de què serà.',
  },
  {
    title: 'La cançó glaçada',
    letter: [
      'Ahir vaig intentar cantar una nadala i em va sortir un glaçó. Literalment: un glaçó petit i trist.',
      'Les cançons de Nadal es van congelar quan em vaig apagar. Per desglaçar-les, necessito que cantem una mica, encara que sigui fluix.',
    ],
    clue: 'Pista del so: una cançó, un so o una paraula que dius massa sovint.',
    clueEx: 'Ex.: «Hi ha una expressió que dic tant que ja és meva.»',
    mission: 'Canta o taral·leja una nadala a algú del grup, en persona o en un àudio. Explica al Mural quina has triat.',
  },
  {
    title: 'El mirall de gel',
    letter: [
      'He trobat un mirall de gel enmig del bosc. No et mostra com ets, sinó com et veuen els altres.',
      'M’hi he mirat i hi he vist un esperit una mica despistat… però amb molta més llum que fa unes setmanes. Gràcies a vosaltres.',
      'Ja queda poc. Ara toca dir alguna cosa més personal.',
    ],
    clue: 'Pista del mirall: un petit defecte teu, d’aquells que fan gràcia.',
    clueEx: 'Ex.: «Mai no trobo les claus, encara que les tingui a la mà.»',
    mission: 'Escriu al Mural el millor record de Nadal que tens amb aquest grup.',
  },
  {
    title: 'La nit dels Reis',
    letter: [
      'Ja els sento arribar: camells, fanals, i aquell soroll de paper d’embolicar que m’encanta.',
      'És l’última nit abans de la Revelació. Envia la teva última pista, la més clara, i fes la teva <b>aposta</b>: qui creus que és la persona que et protegeix?',
      'Quan totes les espurnes tornin, us explicaré un secret. Ja ho veureu.',
    ],
    clue: 'Pista definitiva: una cosa que només tu faries.',
    clueEx: 'Ex.: «Sóc qui sempre arriba amb menjar que ningú no ha demanat.»',
    mission: 'Embolica el regal amb un detall que digui alguna cosa de tu i explica’l al Mural (sense revelar a qui va!).',
  },
];

export const REVEAL_LETTER = [
  'Ho heu aconseguit. Una a una, les espurnes han tornat a casa i torno a brillar.',
  'El secret que us havia promès: la meva flama mai no va ser meva. És la que feu vosaltres quan us preocupeu els uns pels altres sense que ningú us ho demani. Jo només la guardo durant l’any.',
  'Ara, mireu qui protegia qui.',
];

export const WRAPS = [
  'He trobat aquesta espurna enganxada a una bufanda. Deia:',
  'Una espurna m’ha xiuxiuejat això a cau d’orella:',
  'Ho he llegit escrit amb vapor en un vidre entelat:',
  'Un floc de neu ha caigut amb aquest missatge:',
  'Ho he trobat dins d’una closca de nou daurada:',
  'Ho portava un pardal amb una bufanda minúscula:',
];
