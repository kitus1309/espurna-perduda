// «L'Esperit i els Gripaus» — amic invisible on has de DESCOBRIR a qui fas el regal.
// Textos curts: com a màxim 2 frases per pantalla.

export const TUTORIAL = [
  { pic: 'toad', title: 'Els gripaus han tornat a Ribes', text: 'Han robat la màgia de l’Esperit de Nadal. Només la recuperarà si feu l’amic invisible més misteriós de la història.' },
  { pic: 'gift', title: 'Has de fer un regal a algú…', text: '…però no saps a qui! L’Esperit ha fet el sorteig en secret i no t’ho dirà.' },
  { pic: 'ask', title: 'L’Esperit fa preguntes', text: 'Cada pocs dies fa preguntes a tothom. Tu reps les respostes de la persona a qui regales: la teva persona misteriosa.' },
  { pic: 'think', title: 'Descobreix qui és', text: 'Amb les pistes, endevina qui és. A cada ronda es desbloquegen coses noves per ajudar-te… o per fer la guitza.' },
  { pic: 'spirit', title: 'Una setmana abans, la veritat', text: 'Fas la teva aposta i l’Esperit et diu si l’has encertat i a qui regales de veritat. Tindràs temps de comprar el regal.' },
];

// Què es desbloqueja a cada ronda
export const UNLOCKS = [
  { round: 1, title: 'Preguntes de l’Esperit', text: 'Respon i rep les respostes de la teva persona misteriosa.' },
  { round: 3, title: 'Pregunta-li tu', text: 'Una pregunta de sí o no a la teva persona misteriosa a cada ronda.' },
  { round: 4, title: 'Aliats', text: 'Fes equip amb algú per compartir pistes.' },
  { round: 5, title: 'Carta de desitjos', text: 'Omple-la: la veurà qui et regala quan sàpiga que ets tu.' },
  { round: 5, title: 'Trampes dels gripaus', text: 'Pistes falses i altres maldats.', soon: true },
  { round: 6, title: 'La teva aposta', text: 'Digues qui creus que és la teva persona misteriosa.' },
];

export const ROUNDS = [
  null,
  { title: 'Els gripaus arriben', story: 'Han entrat per les clavegueres de Ribes i ho han deixat tot ple de bava. Comencem fàcil, per escalfar.',
    qs: [{ q: 'Dolç o salat?', opts: ['Dolç', 'Salat', 'Tots dos'] },
         { q: 'Quin és el teu color preferit?', opts: ['Vermell', 'Blau', 'Verd', 'Groc', 'Negre', 'Blanc', 'Rosa', 'Lila', 'Taronja'] }] },
  { title: 'El rastre de bava', story: 'Hem trobat un rastre de bava fins a la plaça. Seguim-lo amb més preguntes.',
    qs: [{ q: 'Platja o muntanya?', opts: ['Platja', 'Muntanya', 'Sofà'] },
         { q: 'El teu diumenge perfecte és…', opts: ['Dormir fins tard', 'Fer esport', 'Sortir amb amics', 'Sèries i manta', 'Dinar familiar', 'Viatjar'] }] },
  { title: 'El Rei Gripau', story: 'Té una corona de llauna i diu que mai no endevinareu a qui regaleu. Des d’ara, podeu preguntar directament.',
    qs: [{ q: 'Gos o gat?', opts: ['Gos', 'Gat', 'Cap dels dos', 'Tots dos'] },
         { q: 'A quina hora t’aixeques el cap de setmana?', opts: ['Abans de les 9', 'Entre les 9 i les 11', 'Després de les 11', 'A la tarda'] }] },
  { title: 'La cançó que espanta gripaus', story: 'Els gripaus odien les nadales i fugen dels grups. Des d’ara, podeu fer aliats.',
    qs: [{ q: 'Quina cançó cantes a la dutxa?', text: 'Ex.: una de Txarango' },
         { q: 'Quin superpoder voldries?', opts: ['Volar', 'Ser invisible', 'Teletransportar-me', 'Llegir ments', 'No haver de dormir mai'] }] },
  { title: 'El pou dels secrets', story: 'Els gripaus guarden secrets al fons d’un pou. Avui l’Esperit en vol un de vostre, i la vostra carta de desitjos.',
    qs: [{ q: 'Un record de quan eres petit o petita', text: 'Ex.: em vaig perdre en un supermercat' },
         { q: 'Ets puntual?', opts: ['Sempre arribo abans', 'Puntual', 'Una mica tard', 'Molt tard, sempre'] }] },
  { title: 'L’última nit', story: 'Demà l’Esperit revelarà la veritat. Última pista i fes la teva aposta.',
    qs: [{ q: 'Una paraula o expressió que dius massa', text: 'Ex.: «brutal»' },
         { q: 'Una cosa que només faries tu', text: 'Ex.: portar tàpers a totes les festes' }] },
];

export const CONFIRM_TEXT = 'Els gripaus tremolen: l’Esperit ja pot dir-vos la veritat. Ara teniu una setmana per comprar el regal.';
export const REVEAL_TEXT = 'La màgia torna a l’Esperit i els gripaus salten cap al riu. Mireu qui regalava a qui!';

// Carta de desitjos: un formulari ràpid en lloc d'escriure.
export const WISH = {
  likes: ['Llibres', 'Cuina', 'Esport', 'Música', 'Jocs de taula', 'Videojocs', 'Plantes', 'Cosmètica', 'Roba', 'Viatges', 'Xocolata', 'Cinema i sèries', 'Manualitats', 'Tecnologia', 'Muntanya', 'Mascotes'],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Vermell', 'Blau', 'Verd', 'Groc', 'Negre', 'Blanc', 'Rosa', 'Lila', 'Taronja', 'Marró', 'Gris'],
};
