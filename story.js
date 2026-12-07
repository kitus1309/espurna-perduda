// «Els Gripaus de Ribes» — l'amic invisible de l'Esperit de Nadal.
// Textos curts: com a màxim 2 frases per pantalla.

export const TUTORIAL = [
  { pic: 'toad', title: 'Els gripaus han tornat a Ribes', text: 'Aquesta nit han robat la màgia de l’Esperit de Nadal i l’han amagada dins de cadascun de vosaltres.' },
  { pic: 'gift', title: 'Feu l’amic invisible', text: 'L’Esperit farà un sorteig: a cadascú li tocarà algú a qui fer un regal. Ningú sabrà qui li fa el regal a ell.' },
  { pic: 'ask', title: 'L’Esperit fa preguntes', text: 'Cada pocs dies, l’Esperit farà 2 preguntes ràpides a tothom. Tu rebràs les respostes de qui et fa el regal.' },
  { pic: 'think', title: 'Endevina qui és', text: 'Amb les respostes, ves descobrint qui et fa el regal. Pots fer-te aliat d’algú per compartir pistes.' },
  { pic: 'spirit', title: 'El dia de Reis, la revelació', text: 'Cadascú diu qui creu que és. Si ho encerteu, la màgia torna a l’Esperit i els gripaus marxen de Ribes.' },
];

// Cada ronda: una frase d'història + 2 preguntes de l'Esperit (de més general a més personal).
export const ROUNDS = [
  null,
  { title: 'Els gripaus arriben', story: 'Han entrat per les clavegueres de Ribes i ho han deixat tot ple de bava. Comencem fàcil, per escalfar.',
    qs: [{ q: 'Dolç o salat?', opts: ['Dolç', 'Salat', 'Tots dos'] },
         { q: 'Quin és el teu color preferit?', opts: ['Vermell', 'Blau', 'Verd', 'Groc', 'Negre', 'Blanc', 'Rosa', 'Lila', 'Taronja'] }] },
  { title: 'El rastre de bava', story: 'Hem trobat un rastre de bava fins a la plaça. Algú us espia: potser us cal un aliat.',
    qs: [{ q: 'Platja o muntanya?', opts: ['Platja', 'Muntanya', 'Sofà'] },
         { q: 'El teu diumenge perfecte és…', opts: ['Dormir fins tard', 'Fer esport', 'Sortir amb amics', 'Sèries i manta', 'Dinar familiar', 'Viatjar'] }] },
  { title: 'El Rei Gripau', story: 'Té una corona de llauna i diu que mai no endevinareu qui us regala. Demostreu-li que s’equivoca.',
    qs: [{ q: 'Gos o gat?', opts: ['Gos', 'Gat', 'Cap dels dos', 'Tots dos'] },
         { q: 'A quina hora t’aixeques el cap de setmana?', opts: ['Abans de les 9', 'Entre les 9 i les 11', 'Després de les 11', 'A la tarda'] }] },
  { title: 'La cançó que espanta gripaus', story: 'Els gripaus odien les nadales. Com més canteu, més petits es fan.',
    qs: [{ q: 'Quina cançó cantes a la dutxa?', text: 'Ex.: una de Txarango' },
         { q: 'Quin superpoder voldries?', opts: ['Volar', 'Ser invisible', 'Teletransportar-me', 'Llegir ments', 'No haver de dormir mai'] }] },
  { title: 'El pou dels secrets', story: 'Els gripaus guarden secrets al fons d’un pou. Avui l’Esperit en vol un de vostre.',
    qs: [{ q: 'Un record de quan eres petit o petita', text: 'Ex.: em vaig perdre en un supermercat' },
         { q: 'Ets puntual?', opts: ['Sempre arribo abans', 'Puntual', 'Una mica tard', 'Molt tard, sempre'] }] },
  { title: 'L’última nit', story: 'Demà marxen els gripaus o es queden per sempre. Última pista, la més clara.',
    qs: [{ q: 'Una paraula o expressió que dius massa', text: 'Ex.: «brutal»' },
         { q: 'Una cosa que només faries tu', text: 'Ex.: portar tàpers a totes les festes' }] },
];

export const REVEAL_TEXT = 'Ho heu aconseguit: la màgia torna a l’Esperit i els gripaus salten cap al riu. Ara, mireu qui regalava a qui.';

// Carta de desitjos: un formulari ràpid en lloc d'escriure.
export const WISH = {
  likes: ['Llibres', 'Cuina', 'Esport', 'Música', 'Jocs de taula', 'Videojocs', 'Plantes', 'Cosmètica', 'Roba', 'Viatges', 'Xocolata', 'Cinema i sèries', 'Manualitats', 'Tecnologia', 'Muntanya', 'Mascotes'],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Vermell', 'Blau', 'Verd', 'Groc', 'Negre', 'Blanc', 'Rosa', 'Lila', 'Taronja', 'Marró', 'Gris'],
};
