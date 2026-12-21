/* ================= données ================= */
// Impacts par kg : Poore & Nemecek (2018), via Our World in Data (ordres de grandeur).
// coquillage : null = pas de source, non compté dans CO₂, eau, terres (décision du 22/11).
// Poisson : « poisson » = élevage (saumon, truite ; Poore & Nemecek « Fish (farmed) ») ; « peche » = pêché en mer :
// eau douce 0 et terres 0, CO₂ non compté faute de source fiable (docs/sources.md, décision du 23/11).
const KG = {
  volaille: [9.87, 660, 12.2],
  porc: [12.31, 1796, 17.4],
  boeuf: [99.48, 1451, 326],
  agneau: [39.72, 1803, 370],
  poisson: [13.63, 3691, 8.4],
  peche: [0, 0, 0],
  crevette: [26.87, 3515, 3],
  coquillage: null,
  oeuf: [4.67, 578, 6.3],
  lait: [3.15, 628, 9],
  fromage: [23.88, 5605, 88]
};
// Ordre des catégories, partout (jauges, bilan, stats, soirée) : œufs, laitiers, viande, poisson (règles §2).
// subs : les lignes de l'inscription (specs/01) ; sp : les espèces où mène la ligne (une espèce sortie de la ligne, au
// hasard ; une espèce pas encore sortie, COLLECTION, y entre d'elle-même à sa sortie) ; w : part de la ligne dans un
// total simple (repère des habitudes moyennes en France compris) ; f : chiffres réels (KG ; null = pas de source, pas de
// chiffre) ; rare : ligne « Plus rares » (toutes les espèces du catalogue), sans part dans un total simple, montrée avec
// le nouvel écran des habitudes (fiche 01, partie B).
const CATS = [
  {
    k: 'oeufs',
    jt: ['Œufs évités', 'animal'],
    ev: ['œuf évité', 'œufs évités'],
    jg: 'poule',
    unit: 1.5,
    s: 'Œufs',
    ico: 'oeuf',
    l: 'Œufs',
    u: 'œufs par semaine',
    uu: 'œufs',
    def: 6,
    subs: [
      { k: 'oeufs', l: 'Œufs', kg: 0.06, f: 'oeuf', sp: ['poule'], w: 1 },
      { k: 'oeufcaille', l: 'Œufs de caille', kg: 0.06, f: null, sp: ['caille'], w: 0, rare: 1 },
      { k: 'oeufcane', l: 'Œufs de cane ou d\'oie', kg: 0.06, f: null, sp: ['canard', 'oie'], w: 0, rare: 1 },
      { k: 'oeufautruche', l: 'Œufs d\'autruche', kg: 0.06, f: null, sp: ['autruche'], w: 0, rare: 1 }
    ]
  },
  {
    k: 'laitiers',
    jt: ['Laitiers évités', 'animal'],
    ev: ['portion de laitiers évitée', 'portions de laitiers évitées'],
    jg: 'vache',
    unit: 1.5,
    s: 'Laitiers',
    l: 'Produits laitiers',
    u: 'portions par semaine',
    uu: 'portions',
    def: 10,
    subs: [
      {
        k: 'laitvache',
        l: 'Lait, yaourt, beurre, crème (vache)',
        kg: 0.15,
        f: 'lait',
        sp: ['vache'],
        w: 0.4,
        milk: 0.15
      },
      { k: 'fromvache', l: 'Fromage de vache', kg: 0.03, f: 'fromage', sp: ['vache'], w: 0.45, milk: 0.27 },
      { k: 'chevre', l: 'Lait et fromage de chèvre', kg: 0.03, f: 'fromage', sp: ['chevre'], w: 0.1, milk: 0.12 },
      { k: 'brebis', l: 'Lait et fromage de brebis', kg: 0.03, f: 'fromage', sp: ['mouton'], w: 0.05 },
      { k: 'bufflonne', l: 'Lait et fromage de bufflonne', kg: 0.03, f: null, sp: ['buffle'], w: 0, rare: 1 }
    ]
  },
  {
    k: 'viande',
    jt: ['Carnés évités', 'animal'],
    ev: ['repas carné évité', 'repas carnés évités'],
    jg: 'cochon',
    unit: 1.5,
    s: 'Carnés',
    l: 'Produits carnés',
    u: 'repas par semaine',
    uu: 'repas',
    def: 5,
    subs: [
      { k: 'poulet', l: 'Poulet', kg: 0.12, f: 'volaille', sp: ['poule'], w: 0.4 },
      { k: 'dinde', l: 'Dinde', kg: 0.12, f: 'volaille', sp: ['dinde'], w: 0.08 },
      { k: 'canard', l: 'Canard, foie gras', kg: 0.12, f: 'volaille', sp: ['canard'], w: 0.04 },
      { k: 'porc', l: 'Porc, jambon, charcuterie', kg: 0.12, f: 'porc', sp: ['cochon'], w: 0.28 },
      { k: 'boeuf', l: 'Bœuf', kg: 0.12, f: 'boeuf', sp: ['vache'], w: 0.15 },
      { k: 'veau', l: 'Veau', kg: 0.12, f: 'boeuf', sp: ['vache'], w: 0.02 },
      { k: 'agneau', l: 'Agneau', kg: 0.12, f: 'agneau', sp: ['mouton'], w: 0.02 },
      { k: 'mouton', l: 'Mouton', kg: 0.12, f: 'agneau', sp: ['mouton'], w: 0.01 },
      { k: 'lapin', l: 'Lapin', kg: 0.12, f: null, sp: ['lapin'], w: 0, rare: 1 },
      { k: 'petitevolaille', l: 'Caille, pintade, pigeon', kg: 0.12, f: null, sp: ['caille', 'pintade', 'pigeon'], w: 0, rare: 1 },
      { k: 'oie', l: 'Oie', kg: 0.12, f: null, sp: ['oie'], w: 0, rare: 1 },
      { k: 'chevreau', l: 'Chevreau', kg: 0.12, f: null, sp: ['chevre'], w: 0, rare: 1 },
      { k: 'cheval', l: 'Cheval, âne', kg: 0.12, f: null, sp: ['cheval', 'ane'], w: 0, rare: 1 },
      { k: 'gibierplume', l: 'Gibier à plume (faisan, perdrix)', kg: 0.12, f: null, sp: ['faisan', 'perdrix'], w: 0, rare: 1 },
      { k: 'gibierpoil', l: 'Gibier à poil (cerf, daim, chevreuil, sanglier, lièvre, renne)', kg: 0.12, f: null, sp: ['cerf', 'daim', 'chevreuil', 'sanglier', 'lievre', 'renne'], w: 0, rare: 1 },
      { k: 'grenouilles', l: 'Grenouilles, escargots', kg: 0.12, f: null, sp: ['grenouille', 'escargot'], w: 0, rare: 1 },
      { k: 'autruche', l: 'Autruche', kg: 0.12, f: null, sp: ['autruche'], w: 0, rare: 1 }
    ]
  },
  {
    k: 'poisson',
    jt: ['Poissons évités', 'animal marin'],
    ev: ['repas de poisson évité', 'repas de poisson évités'],
    jg: 'saumon',
    unit: 1,
    s: 'Poissons',
    l: 'Poisson et fruits de mer',
    u: 'repas par semaine',
    uu: 'repas',
    def: 2,
    subs: [
      { k: 'saumon', l: 'Saumon', kg: 0.12, f: 'poisson', sp: ['saumon'], w: 0.25 },
      { k: 'thon', l: 'Thon', kg: 0.12, f: 'peche', sp: ['thon'], w: 0.2 },
      { k: 'sardine', l: 'Sardines, maquereau', kg: 0.12, f: 'peche', sp: ['sardine', 'maquereau'], w: 0.1 },
      { k: 'blanc', l: 'Cabillaud, colin, sole', kg: 0.12, f: 'peche', sp: ['cabillaud', 'colin', 'sole'], w: 0.25 },
      { k: 'truite', l: 'Truite', kg: 0.12, f: 'poisson', sp: ['truite'], w: 0.05 },
      { k: 'crevettes', l: 'Crevettes', kg: 0.12, f: 'crevette', sp: ['crevette'], w: 0.08 },
      { k: 'coquillages', l: 'Moules, huîtres', kg: 0.12, f: 'coquillage', sp: ['moule', 'huitre'], w: 0.04 },
      { k: 'crabe', l: 'Crabe, poulpe, calamar', kg: 0.12, f: 'peche', sp: ['crabe', 'poulpe', 'calamar'], w: 0.03 },
      { k: 'hareng', l: 'Hareng, anchois', kg: 0.12, f: null, sp: ['hareng', 'anchois'], w: 0, rare: 1 },
      { k: 'lieu', l: 'Lieu, merlan, églefin', kg: 0.12, f: null, sp: ['lieu', 'merlan', 'eglefin'], w: 0, rare: 1 },
      { k: 'bar', l: 'Bar, dorade', kg: 0.12, f: null, sp: ['bar', 'dorade'], w: 0, rare: 1 },
      { k: 'lotte', l: 'Lotte, raie, rouget, turbot', kg: 0.12, f: null, sp: ['lotte', 'raie', 'rouget', 'turbot'], w: 0, rare: 1 },
      { k: 'panga', l: 'Panga, tilapia', kg: 0.12, f: null, sp: ['panga', 'tilapia'], w: 0, rare: 1 },
      { k: 'carpe', l: 'Carpe', kg: 0.12, f: null, sp: ['carpe'], w: 0, rare: 1 },
      { k: 'caviar', l: 'Caviar, œufs de poisson', kg: 0.12, f: null, sp: ['esturgeon'], w: 0, rare: 1 },
      { k: 'homard', l: 'Homard, langouste, langoustine', kg: 0.12, f: null, sp: ['homard', 'langouste', 'langoustine'], w: 0, rare: 1 },
      { k: 'ecrevisses', l: 'Écrevisses', kg: 0.12, f: null, sp: ['ecrevisse'], w: 0, rare: 1 },
      { k: 'stjacques', l: 'Saint-Jacques, coques, palourdes, bulots', kg: 0.12, f: null, sp: ['stjacques', 'coque', 'palourde', 'bulot'], w: 0, rare: 1 },
      { k: 'oursins', l: 'Oursins', kg: 0.12, f: null, sp: ['oursin'], w: 0, rare: 1 },
      { k: 'seiche', l: 'Seiche', kg: 0.12, f: null, sp: ['seiche'], w: 0, rare: 1 }
    ]
  }
];
const SUBS = {};
CATS.forEach(c =>
  c.subs.forEach(s => {
    s.cat = c.k;
    SUBS[s.k] = s;
  })
);
// Espèces : monde, féminin, aliment préféré, déplacement, groupe de réactions (re : REACTIONS, fiche 13), équivalent réel (kg de chair, ou litres de lait / œufs par
// an)
const SPEC = {
  poule: { n: 'Poule', w: 'ferme', fe: 1, food: 'graines', mv: 'walk', re: 'volaille' },
  dinde: { n: 'Dinde', w: 'ferme', fe: 1, food: 'graines', mv: 'walk', re: 'volaille' },
  canard: { n: 'Canard', w: 'ferme', food: 'graines', mv: 'walk', re: 'volaille' },
  cochon: { n: 'Cochon', w: 'ferme', food: 'pommes', mv: 'walk', re: 'cochon' },
  vache: { n: 'Vache', w: 'ferme', fe: 1, food: 'trefle', mv: 'walk', re: 'ruminant' },
  // Veau, agneau, brebis : espèces d'avant la collection, devenues des membres de leur famille (vache, mouton ; MEMBRES) ;
  // gardées pour les animaux déjà accueillis (et une soirée en cours), qui ne changent jamais. Aucune ligne n'y mène plus.
  veau: { n: 'Veau', w: 'ferme', food: 'trefle', mv: 'walk', re: 'ruminant' },
  agneau: { n: 'Agneau', w: 'ferme', food: 'foin', mv: 'walk', re: 'ruminant' },
  mouton: { n: 'Mouton', w: 'ferme', food: 'foin', mv: 'walk', re: 'ruminant' },
  chevre: { n: 'Chèvre', w: 'ferme', fe: 1, food: 'foin', mv: 'walk', re: 'ruminant' },
  brebis: { n: 'Brebis', w: 'ferme', fe: 1, food: 'foin', mv: 'walk', re: 'ruminant' },
  saumon: { n: 'Saumon', w: 'lagon', food: 'flocons', mv: 'swim', re: 'poisson' },
  thon: { n: 'Thon', w: 'lagon', food: 'flocons', mv: 'swim', re: 'poisson' },
  sardine: { n: 'Sardine', w: 'lagon', fe: 1, food: 'spiruline', mv: 'swim', re: 'poisson' },
  maquereau: { n: 'Maquereau', w: 'lagon', food: 'spiruline', mv: 'swim', re: 'poisson' },
  cabillaud: { n: 'Cabillaud', w: 'lagon', food: 'flocons', mv: 'swim', re: 'poisson' },
  colin: { n: 'Colin', w: 'lagon', food: 'flocons', mv: 'swim', re: 'poisson' },
  sole: { n: 'Sole', w: 'lagon', fe: 1, food: 'flocons', mv: 'floor', re: 'poisson' },
  truite: { n: 'Truite', w: 'lagon', fe: 1, food: 'flocons', mv: 'swim', re: 'poisson' },
  crevette: { n: 'Crevette', w: 'lagon', fe: 1, food: 'laitue', mv: 'floor', re: 'crustace' },
  crabe: { n: 'Crabe', w: 'lagon', food: 'algues', mv: 'floor', re: 'crustace' },
  moule: { n: 'Moule', w: 'lagon', fe: 1, food: 'microalgues', mv: 'still', re: 'coquillage' },
  huitre: { n: 'Huître', w: 'lagon', fe: 1, food: 'microalgues', mv: 'still', re: 'coquillage' },
  poulpe: { n: 'Poulpe', w: 'lagon', food: 'flocons', mv: 'swim', re: 'poulpe' },
  lapin: { n: 'Lapin', w: 'ferme', food: 'carottes', mv: 'walk', re: 'lapin' },
  // vis : visiteur (jamais « sauvage » dans les textes, fiche 14), jamais vendu ; vient comme surprise du soir et reste jusqu'au lendemain (fiche 04).
  renard: { n: 'Gentil renard', w: 'ferme', food: 'baies', mv: 'walk', vis: 1 },
  oiseau: { n: 'Oiseau', w: 'ferme', food: 'graines', mv: 'fly', vis: 1 },
  abeille: { n: 'Abeille', w: 'ferme', fe: 1, food: 'pollen', mv: 'fly', vis: 1 },
  tortue: { n: 'Tortue de mer', w: 'lagon', fe: 1, food: 'algues', mv: 'swim', vis: 1 },
  hippo: { n: 'Hippocampe', w: 'lagon', food: 'microalgues', mv: 'swim', vis: 1 },
  etoile: { n: 'Étoile de mer', w: 'lagon', fe: 1, food: 'laitue', mv: 'still', vis: 1 }
};
// Équivalents réels (docs/sources.md) : kg mangés par animal. Sous-catégorie absente = pas de chiffre réel.
// Viande : carcasse × part vendue quand connue (porc 95,5 kg × 86 %, bovin 308 × 66 %, ovin 20 × 76 %).
const EQ = {
  poulet: [['poule', 1.4, 'poulet', 'poulets']],
  dinde: [['dinde', 7.4, 'dinde', 'dindes']],
  canard: [['canard', 2, 'canard', 'canards']],
  porc: [['cochon', 82, 'cochon', 'cochons']],
  boeuf: [['vache', 203, 'bovin', 'bovins']],
  agneau: [['agneau', 15, 'agneau', 'agneaux']],
  mouton: [['mouton', 15, 'mouton', 'moutons']],
  saumon: [['saumon', 3, 'saumon', 'saumons']],
  thon: [['thon', 3.4, 'thon', 'thons']],
  sardine: [
    ['sardine', 0.012, 'sardine', 'sardines'],
    ['maquereau', 0.25, 'maquereau', 'maquereaux']
  ],
  blanc: [
    ['cabillaud', 1.1, 'cabillaud', 'cabillauds'],
    ['colin', 0.42, 'colin', 'colins'],
    ['sole', 0.15, 'sole', 'soles']
  ],
  truite: [['truite', 0.165, 'truite', 'truites']],
  crevettes: [['crevette', 0.01, 'crevette', 'crevettes']],
  coquillages: [
    ['moule', 0.005, 'moule', 'moules'],
    ['huitre', 0.0075, 'huître', 'huîtres']
  ],
  crabe: [
    ['crabe', 0.175, 'tourteau', 'tourteaux'],
    ['poulpe', 0.8, 'poulpe', 'poulpes']
  ]
};
// Sous-catégories sans chiffre réel fiable : affichées sans nombre d'animaux dans Statistiques.
const NOFIG = { veau: 'Veau' };
const LAIT_VACHE = [8993 / 365, "jour de lait d'une vache", "jours de lait d'une vache"];
const YEAR = {
  oeufs: [300 / 365, "jour de ponte d'une poule", "jours de ponte d'une poule"],
  laitvache: LAIT_VACHE,
  fromvache: LAIT_VACHE,
  chevre: [1027 / 365, "jour de lait d'une chèvre", "jours de lait d'une chèvre"],
  brebis: [301 / 365, "jour de lait d'une brebis", "jours de lait d'une brebis"]
};
// Nourritures : leur nom (prix : PRIX_FRIANDISE) ; leur picto est dans dessin.js (PICTO.nourriture), boutique et fiche d'un animal.
const FOOD = {
  graines: 'graines',
  pommes: 'pommes',
  trefle: 'trèfle',
  foin: 'foin',
  carottes: 'carottes',
  baies: 'baies',
  pollen: 'pollen',
  flocons: 'flocons',
  microalgues: 'micro-algues',
  spiruline: 'spiruline',
  laitue: 'laitue de mer',
  algues: 'algues'
};
const FIRST = {
  graines: 'ses premières graines',
  pommes: 'ses premières pommes',
  trefle: 'son premier trèfle',
  foin: 'son premier foin',
  carottes: 'ses premières carottes',
  baies: 'ses premières baies',
  pollen: 'son premier pollen',
  flocons: 'ses premiers flocons',
  microalgues: 'ses premières micro-algues',
  spiruline: 'sa première spiruline',
  laitue: 'sa première laitue de mer',
  algues: 'ses premières algues'
};
// Prix des décors selon leur taille, le même pour chaque couleur, et d'une friandise (fiche 22), en pièces.
const PRIX_TAILLE = { petit: 12, moyen: 25, grand: 45 };
const PRIX_FRIANDISE = 2;
// Décors de la Boutique : [type, nom, taille, rayon, options] ; la taille donne le prix (PRIX_TAILLE) ; leurs couleurs :
// COULEURS_DECOR ; leur rayon : RAYONS ; options, facultatives : { kit } pour un objet vendu seulement pendant ce kit (KITS),
// { lot } pour un objet vendu à partir de la sortie de ce lot (LOTS), aDessiner tant que son dessin n'existe pas (jamais en
// vente d'ici là : decorsEnVente, regles.js).
const DECOR = {
  ferme: [
    ['fleurs', 'Fleurs', 'petit', 'plantes'],
    ['clot', 'Clôture', 'moyen', 'constructions'],
    ['champi', 'Champignons', 'petit', 'plantes'],
    ['buisson', 'Buisson', 'moyen', 'plantes'],
    ['banc', 'Banc', 'moyen', 'douillet'],
    ['arbre', 'Arbre', 'grand', 'plantes'],
    ['mare', 'Mare', 'grand', 'eau'],
    ['trefle', 'Touffe de trèfle', 'petit', 'plantes'],
    ['coussin', 'Coussin moelleux', 'petit', 'douillet'],
    ['balle', 'Balle de jeu', 'petit', 'jeux'],
    ['cadeaux', 'Paquets cadeaux', 'petit', 'noel', { kit: 'noel' }],
    ['couronne', 'Couronne de Noël', 'petit', 'noel', { kit: 'noel' }],
    ['hortensia', 'Hortensia', 'moyen', 'plantes'],
    ['rochers', 'Rochers moussus', 'moyen', 'eau'],
    ['table', 'Table de pique-nique', 'moyen', 'douillet'],
    ['guirlande', 'Guirlande lumineuse', 'moyen', 'douillet'],
    ['traineau', 'Traîneau en bois', 'moyen', 'noel', { kit: 'noel' }],
    ['pommier', 'Pommier', 'grand', 'plantes'],
    ['cabane', 'Cabane-abri', 'grand', 'constructions'],
    ['mareNen', 'Mare aux nénuphars', 'grand', 'eau'],
    ['pont', 'Petit pont', 'grand', 'constructions'],
    ['sapinNoel', 'Sapin de Noël', 'grand', 'noel', { kit: 'noel' }],
    // Lot du lancement (20/12), en vente à sa sortie (LOTS).
    ['rondChampi', 'Rond de champignons', 'petit', 'plantes', { lot: 'lancement' }],
    ['arrosoir', 'Arrosoir', 'petit', 'jeux', { lot: 'lancement' }],
    // Le chemin de pierres en six morceaux qui se raccordent (CHEMINS).
    ['cheminPierres', 'Chemin horizontal', 'petit', 'eau', { lot: 'lancement' }],
    ['cheminVertical', 'Chemin vertical', 'petit', 'eau', { lot: 'lancement' }],
    ['cheminCoinGH', 'Coin gauche-haut', 'petit', 'eau', { lot: 'lancement' }],
    ['cheminCoinDH', 'Coin droite-haut', 'petit', 'eau', { lot: 'lancement' }],
    ['cheminCoinDB', 'Coin droite-bas', 'petit', 'eau', { lot: 'lancement' }],
    ['cheminCoinGB', 'Coin gauche-bas', 'petit', 'eau', { lot: 'lancement' }],
    ['lavande', 'Massif de lavande', 'moyen', 'plantes', { lot: 'lancement' }],
    ['fauteuilOsier', 'Fauteuil en osier', 'moyen', 'douillet', { lot: 'lancement' }],
    ['tipi', 'Tipi', 'grand', 'douillet', { lot: 'lancement' }],
    ['bainOiseaux', "Bain d'oiseaux", 'moyen', 'eau', { lot: 'lancement' }],
    ['sapin', 'Sapin', 'grand', 'plantes', { lot: 'lancement' }],
    ['saule', 'Saule pleureur', 'grand', 'plantes', { lot: 'lancement' }],
    ['roulotte', 'Roulotte', 'grand', 'constructions', { lot: 'lancement' }]
  ],
  lagon: [
    ['algue', 'Algue', 'petit', 'algues'],
    ['coquille', 'Coquillage', 'petit', 'sable'],
    ['rocher', 'Rocher', 'moyen', 'sable'],
    ['corail', 'Corail', 'moyen', 'algues'],
    ['ancre', 'Ancre', 'moyen', 'tresors'],
    ['coffre', 'Coffre au trésor', 'moyen', 'tresors'],
    ['algueRouge', 'Algue rouge', 'petit', 'algues'],
    ['galets', 'Galets colorés', 'petit', 'sable'],
    ['perle', 'Perle géante', 'petit', 'tresors'],
    ['bulles', 'Source de bulles', 'petit', 'sable'],
    ['coffreCadeau', 'Coffre-cadeau', 'petit', 'noel', { kit: 'noel' }],
    ['herbier', 'Herbier', 'moyen', 'algues'],
    ['coquilleGeante', 'Coquillage géant', 'moyen', 'douillet'],
    ['chateauSable', 'Château de sable', 'moyen', 'sable'],
    ['fauteuilCoq', 'Fauteuil-coquille', 'moyen', 'douillet'],
    ['lanterneMer', 'Lanterne sous-marine', 'moyen', 'douillet'],
    ['arche', 'Arche de rocher', 'grand', 'sable'],
    ['epave', 'Épave fleurie', 'grand', 'tresors'],
    ['colonne', 'Colonne engloutie', 'grand', 'tresors'],
    ['maisonCoq', 'Maison-coquille', 'grand', 'douillet'],
    ['sapinAlgues', "Sapin d'algues", 'grand', 'noel', { kit: 'noel' }],
    // Lot du lancement (20/12), en vente à sa sortie (LOTS).
    ['lanterneEtoile', 'Lanterne-étoile', 'petit', 'douillet', { lot: 'lancement' }],
    ['pierresEmpilees', 'Pierres empilées', 'petit', 'sable', { lot: 'lancement' }],
    ['conque', 'Conque', 'petit', 'sable', { lot: 'lancement' }],
    ['ballon', 'Ballon flottant', 'petit', 'jeux', { lot: 'lancement' }],
    ['geyser', 'Geyser de bulles', 'moyen', 'sable', { lot: 'lancement' }],
    ['hamac', "Hamac d'algues", 'moyen', 'douillet', { lot: 'lancement' }],
    ['statueTortue', 'Statue de tortue', 'moyen', 'tresors', { lot: 'lancement' }],
    ['laminaire', 'Laminaire géante', 'grand', 'algues', { lot: 'lancement' }],
    ['grotte', 'Grotte douillette', 'grand', 'sable', { lot: 'lancement' }],
    ['chateauEngl', 'Château englouti', 'grand', 'tresors', { lot: 'lancement' }]
  ]
};
// Rayons de la Boutique (fiche 22), par monde, dans leur ordre : le filtre « Tous les rayons » et les titres de la liste ne
// montrent que ceux qui ont des objets en vente (le rayon Noël, seulement pendant le kit).
const RAYONS = {
  ferme: [
    ['plantes', 'Plantes'],
    ['eau', 'Eau et pierres'],
    ['douillet', 'Coin douillet'],
    ['constructions', 'Constructions'],
    ['jeux', 'Jeux et jardin'],
    ['noel', 'Noël']
  ],
  lagon: [
    ['algues', 'Algues et coraux'],
    ['sable', 'Sable et rochers'],
    ['tresors', 'Trésors'],
    ['douillet', 'Coin douillet'],
    ['jeux', 'Jeux'],
    ['noel', 'Noël']
  ]
};
// Couleurs des décors de la Boutique (fiche 22), comme les robes des animaux : un seul dessin par décor (ART, dessin.js),
// ses teintes ici. Dans l'ordre : les 3 couleurs de base (la première est celle d'un décor dont la sauvegarde ne dit rien :
// champ facultatif c, indice dans cette liste ; ordre gardé), puis les 2 couleurs « Plus » (plus, cachées tant que
// l'offre n'existe pas : OFFRE_PLUS), puis une couleur de kit (kit, vendue seulement pendant son kit : KITS). n : son nom
// (Mon sac) ; v : la couleur de sa pastille (Boutique) ; les autres champs : les couleurs des parties du dessin, et ses
// détails en plus (fleurs, mousse, guirlande…). Teintes de la charte « Potager doux », version F (docs/charte/).
const COULEURS_DECOR = {
  fleurs: [
    { n: 'roses', v: '#ff8fa3', p: ['#ff8fa3', '#ffb8c6', '#f2a57c', '#ffd6e0'], coeur: '#f6bc34', tige: '#5fae55' },
    { n: 'jaunes', v: '#f6bc34', p: ['#f6bc34', '#ffd34d', '#ffe58a', '#fffdf9'], coeur: '#e0892a', tige: '#5fae55' },
    { n: 'blanches', v: '#fffdf9', p: ['#fffdf9', '#ffffff', '#f6f3ee', '#ffeef2'], coeur: '#f6bc34', tige: '#5fae55' },
    { n: 'lavande', v: '#b59cff', p: ['#b59cff', '#cbb8ff', '#9b86e8', '#e3d8ff'], coeur: '#f6bc34', tige: '#5fae55', plus: 1 },
    { n: 'arc-en-ciel', v: '#7ab8e8', p: ['#ff7a6b', '#ffd34d', '#7ab8e8', '#b59cff'], coeur: '#f6bc34', tige: '#5fae55', plus: 1 }
  ],
  clot: [
    { n: 'bois naturel', v: '#d9ad7c', barre: '#c99a6a', piquet: '#e2b887' },
    { n: 'blanche', v: '#fffdf9', barre: '#e8e2d8', piquet: '#fffdf9' },
    { n: 'sauge', v: '#4f9a5f', barre: '#2c6a3a', piquet: '#4f9a5f' },
    { n: 'lavande', v: '#b9a6e6', barre: '#a592d8', piquet: '#cfc2f0', plus: 1 },
    { n: 'fleurie', v: '#ff8fa3', barre: '#c99a6a', piquet: '#e2b887', fleurs: '#ff8fa3', plus: 1 },
    { n: 'de Noël', v: '#e0564f', barre: '#e8e2d8', piquet: '#fffdf9', guirlande: '#e0564f', kit: 'noel' }
  ],
  champi: [
    { n: 'rouges à pois', v: '#ff6b5e', pied: '#fff4e6', chapeau: '#ff6b5e', pois: '#fff' },
    { n: 'bruns', v: '#a8703f', pied: '#f3e2c6', chapeau: '#a8703f', pois: '#c99a6a' },
    { n: 'crème', v: '#f3e2c6', pied: '#fffdf9', chapeau: '#f3dcb8', pois: '#e2c79c' },
    { n: 'bleus lumineux', v: '#7ab8e8', pied: '#eaf6ff', chapeau: '#7ab8e8', pois: '#dff3ff', lueur: '#bfefe1', plus: 1 },
    { n: 'dorés', v: '#f6bc34', pied: '#fff4e6', chapeau: '#f6bc34', pois: '#ffe58a', plus: 1 }
  ],
  buisson: [
    { n: 'vert', v: '#64925b', f: '#77a56b', f2: '#527f4b', f3: '#64925b', fleur: '#e7b99b' },
    { n: 'fleuri rose', v: '#ff8fa3', f: '#77a56b', f2: '#527f4b', f3: '#64925b', fleur: '#ff8fa3', fleuri: 1 },
    { n: 'fleuri blanc', v: '#fffdf9', f: '#77a56b', f2: '#527f4b', f3: '#64925b', fleur: '#fffdf9', fleuri: 1 },
    { n: 'fleuri lavande', v: '#b59cff', f: '#77a56b', f2: '#527f4b', f3: '#64925b', fleur: '#b59cff', fleuri: 1, plus: 1 },
    { n: 'baies dorées', v: '#f6bc34', f: '#77a56b', f2: '#527f4b', f3: '#64925b', fleur: '#f6bc34', fleuri: 1, plus: 1 }
  ],
  banc: [
    { n: 'bois naturel', v: '#c4875a', assise: '#c4875a', dossier: '#d6996a', pied: '#9a6a45' },
    { n: 'sauge', v: '#6fae7c', assise: '#5c9a6a', dossier: '#6fae7c', pied: '#2c6a3a' },
    { n: 'blanc', v: '#fffdf9', assise: '#f3ece0', dossier: '#fffdf9', pied: '#b8ad9c' },
    { n: 'pêche pastel', v: '#f2a57c', assise: '#e8946a', dossier: '#f2a57c', pied: '#b8714c', plus: 1 },
    { n: 'miel doré', v: '#f6bc34', assise: '#e0a52a', dossier: '#f6bc34', pied: '#a8781f', plus: 1 },
    { n: 'de Noël', v: '#e0564f', assise: '#c9443e', dossier: '#e0564f', pied: '#8a3530', coussin: '#e0564f', kit: 'noel' }
  ],
  arbre: [
    { n: 'vert', v: '#5f9157', tronc: '#8a6a4a', f: '#5f9157', f2: '#4f7f49', f3: '#6e9f63', reflet: '#93bd86' },
    { n: "roux d'automne", v: '#e0894a', tronc: '#8a6a4a', f: '#e0894a', f2: '#c96f35', f3: '#eba25e', reflet: '#f6c27a' },
    { n: 'fleuri rose', v: '#ffb8c6', tronc: '#8a6a4a', f: '#5f9157', f2: '#4f7f49', f3: '#6e9f63', reflet: '#93bd86', fleurs: '#ffb8c6' },
    { n: 'doré', v: '#f6bc34', tronc: '#8a6a4a', f: '#f6bc34', f2: '#e0a52a', f3: '#f8cf6a', reflet: '#ffe58a', plus: 1 },
    { n: 'givré', v: '#cfe9ef', tronc: '#8a7a6a', f: '#cfe9ef', f2: '#b5d9e3', f3: '#e2f3f6', reflet: '#ffffff', plus: 1 }
  ],
  mare: [
    { n: 'bleue', v: '#6dbfe0', bord: '#8fd0e8', eau: '#6dbfe0', feuille: '#7cc46a' },
    { n: 'aux nénuphars', v: '#ff8fa3', bord: '#8fd0e8', eau: '#6dbfe0', feuille: '#7cc46a', nenuphars: '#ff8fa3' },
    { n: 'aux joncs', v: '#5fae55', bord: '#8fd0e8', eau: '#6dbfe0', feuille: '#7cc46a', joncs: '#5fae55' },
    { n: 'rose lagon', v: '#f2a5b8', bord: '#f6c9d4', eau: '#f2a5b8', feuille: '#7cc46a', plus: 1 },
    { n: 'étoilée', v: '#5a6fb8', bord: '#8fa0d8', eau: '#5a6fb8', feuille: '#7cc46a', etoiles: '#ffe58a', plus: 1 }
  ],
  algue: [
    { n: 'verte', v: '#3fa66b', c: '#3fa66b' },
    { n: 'brune', v: '#9a7a3f', c: '#9a7a3f' },
    { n: 'rouge', v: '#d9534a', c: '#d9534a' },
    { n: 'violette', v: '#9b6fd0', c: '#9b6fd0', plus: 1 },
    { n: 'lumineuse', v: '#4fd8b8', c: '#4fd8b8', lueur: '#bfefe1', plus: 1 }
  ],
  coquille: [
    { n: 'crème', v: '#fbeedd', fond: '#fbeedd', strie: '#e3cdb0' },
    { n: 'rose', v: '#ffd6c2', fond: '#ffd6c2', strie: '#f0b39a' },
    { n: 'ocre', v: '#e8b56a', fond: '#e8b56a', strie: '#c99145' },
    { n: 'nacré', v: '#ece4f4', fond: '#ece4f4', strie: '#c9bfe0', plus: 1 },
    { n: 'bleu irisé', v: '#bfe3f2', fond: '#bfe3f2', strie: '#8fc3dc', plus: 1 }
  ],
  rocher: [
    { n: 'gris', v: '#8e98a3', pierre: '#8e98a3', reflet: '#b3bcc5' },
    { n: 'ocre', v: '#c99a62', pierre: '#c99a62', reflet: '#e0b884' },
    { n: 'moussu', v: '#7cc46a', pierre: '#8e98a3', reflet: '#b3bcc5', mousse: '#7cc46a' },
    { n: 'quartz rose', v: '#e8b4c0', pierre: '#e8b4c0', reflet: '#f6d3dc', plus: 1 },
    { n: 'scintillant', v: '#ffe58a', pierre: '#8e98a3', reflet: '#b3bcc5', paillettes: '#ffe58a', plus: 1 }
  ],
  corail: [
    { n: 'rose', v: '#ff8fa3', c: '#ff8fa3' },
    { n: 'orange', v: '#ff9a5c', c: '#ff9a5c' },
    { n: 'jaune', v: '#f6bc34', c: '#f6bc34' },
    { n: 'violet', v: '#a77be0', c: '#a77be0', plus: 1 },
    { n: 'lumineux', v: '#4fd8c8', c: '#4fd8c8', lueur: '#bfefe1', plus: 1 }
  ],
  ancre: [
    { n: 'grise', v: '#6f7a85', c: '#6f7a85' },
    { n: 'bleu marine', v: '#3f5a8a', c: '#3f5a8a' },
    { n: 'sauge', v: '#348446', c: '#348446' },
    { n: 'dorée', v: '#d9a52a', c: '#d9a52a', plus: 1 },
    { n: 'nacrée', v: '#d8d0e8', c: '#d8d0e8', plus: 1 }
  ],
  coffre: [
    { n: 'bois', v: '#a8703f', bois: '#a8703f', couvercle: '#c4874f', metal: '#7a5236', eclat: '#c99a6a' },
    { n: 'bois et laiton', v: '#e0b84a', bois: '#a8703f', couvercle: '#c4874f', metal: '#e0b84a', eclat: '#ffe58a' },
    { n: 'peint bleu', v: '#4f7fb8', bois: '#4f7fb8', couvercle: '#6a98cc', metal: '#e0b84a', eclat: '#ffe58a' },
    { n: 'doré', v: '#f6bc34', bois: '#e0a52a', couvercle: '#f6cf5a', metal: '#fff1b0', eclat: '#fffdf9', plus: 1 },
    { n: 'nacré', v: '#e8e0f0', bois: '#ddd3ea', couvercle: '#f2ecf8', metal: '#bfb3d8', eclat: '#fffdf9', plus: 1 }
  ],
trefle: [
    { n: 'vert', v: '#5fae55', f: '#5fae55', f2: '#3f8a3f', tige: '#4f9a4a' },
    { n: 'fleurs blanches', v: '#fffdf9', f: '#5fae55', f2: '#3f8a3f', tige: '#4f9a4a', fleur: '#fffdf9' },
    { n: 'fleurs roses', v: '#ff8fa3', f: '#5fae55', f2: '#3f8a3f', tige: '#4f9a4a', fleur: '#ff9fb8' },
    { n: 'porte-bonheur doré', v: '#f6bc34', f: '#f6bc34', f2: '#d9951f', tige: '#4f9a4a', plus: 1 },
    { n: 'lumineux', v: '#4fd8b8', f: '#6fe0b0', f2: '#3fb88a', tige: '#4f9a4a', lueur: '#bfefe1', plus: 1 }
  ],
  coussin: [
    { n: 'sauge', v: '#6fae7c', tissu: '#7cbb88', ombre: '#4f9a5f' },
    { n: 'pêche', v: '#f2a57c', tissu: '#f6b893', ombre: '#e08a5e' },
    { n: 'crème', v: '#f3e2c6', tissu: '#fbf0dc', ombre: '#e2c9a2' },
    { n: 'lavande', v: '#b59cff', tissu: '#c7b4ff', ombre: '#9b86e8', plus: 1 },
    { n: 'étoilé', v: '#5a6fb8', tissu: '#6a7fc8', ombre: '#4a5ea8', etoiles: '#ffe58a', plus: 1 },
    { n: 'rouge à flocons', v: '#e0564f', tissu: '#e8655e', ombre: '#c9443e', flocons: '#fffdf9', kit: 'noel' }
  ],
  balle: [
    { n: 'rouge', v: '#ff6b5e', b: '#ff6b5e', bande: '#fffdf9' },
    { n: 'bleue', v: '#5aa0e0', b: '#5aa0e0', bande: '#fffdf9' },
    { n: 'jaune', v: '#f6bc34', b: '#f6bc34', bande: '#fffdf9' },
    { n: 'arc-en-ciel', v: '#7ab8e8', arc: ['#ff6b5e', '#ffd34d', '#5fae55', '#5aa0e0'], plus: 1 },
    { n: 'pailletée', v: '#b59cff', b: '#b59cff', bande: '#fffdf9', paillettes: '#ffe58a', plus: 1 }
  ],
  cadeaux: [
    { n: 'rouge et or', v: '#e0564f', a: '#e0564f', b: '#ec7a6f', ruban: '#f6bc34' },
    { n: 'sauge et blanc', v: '#4f9a5f', a: '#4f9a5f', b: '#6fae7c', ruban: '#fffdf9' },
    { n: 'bleu et argent', v: '#4f7fb8', a: '#4f7fb8', b: '#6a98cc', ruban: '#d8dee6' },
    { n: 'pailletés', v: '#b59cff', a: '#9b86e8', b: '#b59cff', ruban: '#f6bc34', paillettes: '#fff1b0', plus: 1 },
    { n: 'arc-en-ciel', v: '#7ab8e8', a: '#ff8fa3', b: '#7ab8e8', ruban: '#f6bc34', arc: 1, plus: 1 }
  ],
  couronne: [
    { n: 'nœud rouge', v: '#e0564f', vert: '#3f8a4a', vert2: '#5fae55', baies: '#e0564f', noeud: '#e0564f' },
    { n: 'nœud sauge', v: '#6fae7c', vert: '#3f8a4a', vert2: '#5fae55', baies: '#e0564f', noeud: '#7cbb88' },
    { n: 'nœud blanc', v: '#fffdf9', vert: '#3f8a4a', vert2: '#5fae55', baies: '#e0564f', noeud: '#fffdf9' },
    { n: 'dorée', v: '#f6bc34', vert: '#d9a52a', vert2: '#f6cf5a', baies: '#fffdf9', noeud: '#e0564f', plus: 1 },
    { n: 'givrée', v: '#cfe9ef', vert: '#9fc9d4', vert2: '#e2f3f6', baies: '#fffdf9', noeud: '#7ab8e8', plus: 1 }
  ],
  hortensia: [
    { n: 'bleu', v: '#7ab0e8', fl: '#7ab0e8', fl2: '#b5d4f4', feuille: '#5f9157', feuille2: '#4f7f49' },
    { n: 'rose', v: '#ff9fb8', fl: '#ff9fb8', fl2: '#ffd0dc', feuille: '#5f9157', feuille2: '#4f7f49' },
    { n: 'blanc', v: '#fffdf9', fl: '#f6f3ee', fl2: '#ffffff', feuille: '#5f9157', feuille2: '#4f7f49' },
    { n: 'violet', v: '#a77be0', fl: '#a77be0', fl2: '#cfb4f2', feuille: '#5f9157', feuille2: '#4f7f49', plus: 1 },
    { n: 'vert tendre', v: '#bfe3a0', fl: '#bfe3a0', fl2: '#e2f4cf', feuille: '#5f9157', feuille2: '#4f7f49', plus: 1 }
  ],
  rochers: [
    { n: 'gris', v: '#9aa3ad', pierre: '#8e98a3', pierre2: '#a8b1ba', mousse: '#6fb85f' },
    { n: 'ocre', v: '#c99a62', pierre: '#c99a62', pierre2: '#dcb27e', mousse: '#6fb85f' },
    { n: 'ardoise', v: '#5f6b7a', pierre: '#5f6b7a', pierre2: '#76828f', mousse: '#6fb85f' },
    { n: 'quartz rose', v: '#e8b4c0', pierre: '#e8b4c0', pierre2: '#f3cbd4', mousse: '#6fb85f', plus: 1 },
    { n: 'scintillants', v: '#ffe58a', pierre: '#8e98a3', pierre2: '#a8b1ba', mousse: '#6fb85f', paillettes: '#ffe58a', plus: 1 }
  ],
  table: [
    { n: 'bois naturel', v: '#c4875a', bois: '#d6996a', bois2: '#a8703f' },
    { n: 'blanc', v: '#fffdf9', bois: '#fffdf9', bois2: '#cfc5b5' },
    { n: 'sauge', v: '#6fae7c', bois: '#6fae7c', bois2: '#2c6a3a' },
    { n: 'pêche', v: '#f2a57c', bois: '#f2a57c', bois2: '#b8714c', plus: 1 },
    { n: 'lavande', v: '#b59cff', bois: '#c7b4ff', bois2: '#8a76d0', plus: 1 }
  ],
  guirlande: [
    { n: 'blanc chaud', v: '#fff4d6', piquet: '#8a6a4a', fil: '#5a4a3a', lumieres: ['#fff4d6'] },
    { n: 'miel', v: '#f6bc34', piquet: '#8a6a4a', fil: '#5a4a3a', lumieres: ['#f6bc34'] },
    { n: 'multicolore', v: '#7ab8e8', piquet: '#8a6a4a', fil: '#5a4a3a', lumieres: ['#ff6b5e', '#f6bc34', '#5fae55', '#5aa0e0'] },
    { n: 'lavande', v: '#b59cff', piquet: '#8a6a4a', fil: '#5a4a3a', lumieres: ['#c7b4ff'], plus: 1 },
    { n: 'étoiles', v: '#ffe58a', piquet: '#8a6a4a', fil: '#5a4a3a', lumieres: ['#fff4d6'], etoiles: '#ffe58a', plus: 1 },
    { n: 'rouge, vert et or', v: '#e0564f', piquet: '#8a6a4a', fil: '#2f6a3a', lumieres: ['#e0564f', '#4f9a5f', '#f6bc34'], kit: 'noel' }
  ],
  traineau: [
    { n: 'rouge', v: '#e0564f', corps: '#e0564f', corps2: '#c9443e', patin: '#d9a52a' },
    { n: 'bois', v: '#c4875a', corps: '#c4875a', corps2: '#a8703f', patin: '#6b4a2e' },
    { n: 'vert', v: '#4f9a5f', corps: '#4f9a5f', corps2: '#2c6a3a', patin: '#d9a52a' },
    { n: 'doré', v: '#f6bc34', corps: '#f6bc34', corps2: '#d9951f', patin: '#a8781f', plus: 1 },
    { n: 'givré', v: '#cfe9ef', corps: '#cfe9ef', corps2: '#9fc9d4', patin: '#8fa9b8', plus: 1 }
  ],
  pommier: [
    { n: 'pommes rouges', v: '#e0564f', tronc: '#8a6a4a', f: '#6f9f63', f2: '#64935a', f3: '#7eab70', reflet: '#93bd86', pomme: '#e0564f' },
    { n: 'pommes vertes', v: '#a8d65a', tronc: '#8a6a4a', f: '#6f9f63', f2: '#64935a', f3: '#7eab70', reflet: '#93bd86', pomme: '#b8e06a' },
    { n: 'pommes jaunes', v: '#ffd34d', tronc: '#8a6a4a', f: '#6f9f63', f2: '#64935a', f3: '#7eab70', reflet: '#93bd86', pomme: '#ffd34d' },
    { n: 'pommes dorées', v: '#f6bc34', tronc: '#8a6a4a', f: '#6f9f63', f2: '#64935a', f3: '#7eab70', reflet: '#93bd86', pomme: '#f6bc34', plus: 1 },
    { n: 'fleuri', v: '#ffb8c6', tronc: '#8a6a4a', f: '#6f9f63', f2: '#64935a', f3: '#7eab70', reflet: '#93bd86', pomme: '#e0564f', fleurs: '#ffd6e0', plus: 1 }
  ],
  cabane: [
    { n: 'bois naturel', v: '#c4875a', mur: '#d6996a', mur2: '#a8703f', toit: '#a8703f', toit2: '#7a5236', porte: '#8a5a36' },
    { n: 'toit rouge', v: '#e0564f', mur: '#d6996a', mur2: '#a8703f', toit: '#e0564f', toit2: '#b8403a', porte: '#8a5a36' },
    { n: 'toit sauge', v: '#4f9a5f', mur: '#d6996a', mur2: '#a8703f', toit: '#4f9a5f', toit2: '#2c6a3a', porte: '#8a5a36' },
    { n: 'toit fleuri', v: '#ff8fa3', mur: '#d6996a', mur2: '#a8703f', toit: '#5fae55', toit2: '#3f8a3f', porte: '#8a5a36', fleurs: '#ff8fa3', plus: 1 },
    { n: 'toit lavande', v: '#b59cff', mur: '#d6996a', mur2: '#a8703f', toit: '#b59cff', toit2: '#8a76d0', porte: '#8a5a36', plus: 1 },
    { n: 'enneigée', v: '#e8f4f8', mur: '#d6996a', mur2: '#a8703f', toit: '#e0564f', toit2: '#b8403a', porte: '#8a5a36', neige: 1, couronne: 1, kit: 'noel' }
  ],
  mareNen: [
    { n: 'nénuphars roses', v: '#ff8fa3', fleur: '#ff9fb8', fleur2: '#ffc4d2', coeur: '#f6bc34' },
    { n: 'nénuphars blancs', v: '#fffdf9', fleur: '#f6f3ee', fleur2: '#ffffff', coeur: '#f6bc34' },
    { n: 'nénuphars jaunes', v: '#ffd34d', fleur: '#ffd34d', fleur2: '#ffe58a', coeur: '#e0892a' },
    { n: 'lumineux', v: '#4fd8b8', fleur: '#8fe8d0', fleur2: '#d0f6ec', coeur: '#fffdf9', lueur: '#bfefe1', plus: 1 },
    { n: 'dorés', v: '#f6bc34', fleur: '#f6bc34', fleur2: '#ffe58a', coeur: '#fffdf9', plus: 1 }
  ],
  pont: [
    { n: 'bois naturel', v: '#c4875a', bois: '#d6996a', bois2: '#a8703f', rampe: '#a8703f' },
    { n: 'blanc', v: '#fffdf9', bois: '#fffdf9', bois2: '#cfc5b5', rampe: '#e8e2d8' },
    { n: 'rouge', v: '#e0564f', bois: '#e0564f', bois2: '#b8403a', rampe: '#c9443e' },
    { n: 'fleuri', v: '#ff8fa3', bois: '#d6996a', bois2: '#a8703f', rampe: '#a8703f', fleurs: '#ff8fa3', plus: 1 },
    { n: 'doré', v: '#f6bc34', bois: '#f6bc34', bois2: '#d9951f', rampe: '#d9951f', plus: 1 }
  ],
  sapinNoel: [
    { n: 'boules rouges', v: '#e0564f', vert: '#2f7a3e', vert2: '#3f8a4a', boules: '#e0564f', boules2: '#f6bc34', guirlande: '#f6bc34', etoile: '#f6bc34' },
    { n: 'boules sauge', v: '#7cbb88', vert: '#2f7a3e', vert2: '#3f8a4a', boules: '#a9e0a3', boules2: '#fffdf9', guirlande: '#fffdf9', etoile: '#f6bc34' },
    { n: 'boules blanches', v: '#fffdf9', vert: '#2f7a3e', vert2: '#3f8a4a', boules: '#fffdf9', boules2: '#bfe3f2', guirlande: '#fffdf9', etoile: '#f6bc34' },
    { n: 'doré', v: '#f6bc34', vert: '#2f7a3e', vert2: '#3f8a4a', boules: '#f6bc34', boules2: '#ffe58a', guirlande: '#f6bc34', etoile: '#fff1b0', plus: 1 },
    { n: 'givré lumineux', v: '#cfe9ef', vert: '#9fc9d4', vert2: '#bfe0e8', boules: '#fffdf9', boules2: '#7ab8e8', guirlande: '#fffdf9', etoile: '#f6bc34', lueur: '#fff4d6', plus: 1 }
  ],
  algueRouge: [
    { n: 'rouge', v: '#d9534a', c: '#e0564f', c2: '#b8403a' },
    { n: 'rose', v: '#ff8fa3', c: '#ff8fa3', c2: '#e0708a' },
    { n: 'bordeaux', v: '#8a2f3f', c: '#9a3a4a', c2: '#7a2a38' },
    { n: 'violette', v: '#9b6fd0', c: '#9b6fd0', c2: '#7a52b0', plus: 1 },
    { n: 'lumineuse', v: '#4fd8b8', c: '#4fd8b8', c2: '#2fb898', lueur: '#bfefe1', plus: 1 }
  ],
  galets: [
    { n: 'gris et blancs', v: '#b3bcc5', g1: '#9aa3ad', g2: '#f6f3ee', g3: '#c5ccd3' },
    { n: 'ocres', v: '#d9a862', g1: '#c99a62', g2: '#e8c48a', g3: '#b8844a' },
    { n: 'verts', v: '#6fae7c', g1: '#5f9a6a', g2: '#8fc49a', g3: '#4f8a5a' },
    { n: 'pastel', v: '#f2c4d4', g1: '#f2c4d4', g2: '#bfe3f2', g3: '#e2d4ff', plus: 1 },
    { n: 'scintillants', v: '#ffe58a', g1: '#9aa3ad', g2: '#f6f3ee', g3: '#c5ccd3', paillettes: '#ffe58a', plus: 1 }
  ],
  perle: [
    { n: 'blanche', v: '#fffdf9', perle: '#fbf8f2', ombre: '#c9c2d8' },
    { n: 'rose', v: '#ffd6e0', perle: '#ffe0e8', ombre: '#e0a8b8' },
    { n: 'crème', v: '#f6e6c8', perle: '#f8ead0', ombre: '#d8bf94' },
    { n: 'noire irisée', v: '#3f4a5a', perle: '#4a5566', ombre: '#1f2733', irise: '#8fd0e8', plus: 1 },
    { n: 'dorée', v: '#f6bc34', perle: '#f6cf5a', ombre: '#c9951f', plus: 1 }
  ],
  bulles: [
    { n: 'bulles claires', v: '#eaf6ff', bulle: '#ffffff', bord: '#9fd8e8', fond: '#9a7a4a' },
    { n: 'bleues', v: '#7ab8e8', bulle: '#7ab8e8', bord: '#4f8fc8', fond: '#9a7a4a' },
    { n: 'vertes', v: '#6fd0a0', bulle: '#6fd0a0', bord: '#3fa67a', fond: '#9a7a4a' },
    { n: 'irisées', v: '#e2d4ff', bulle: '#e2d4ff', bord: '#b59cff', fond: '#9a7a4a', plus: 1 },
    { n: 'dorées', v: '#f6bc34', bulle: '#ffe58a', bord: '#d9a52a', fond: '#9a7a4a', plus: 1 }
  ],
  coffreCadeau: [
    { n: 'ruban rouge', v: '#e0564f', bois: '#c4874f', couvercle: '#d6996a', ruban: '#e0564f' },
    { n: 'ruban sauge', v: '#6fae7c', bois: '#c4874f', couvercle: '#d6996a', ruban: '#4f9a5f' },
    { n: 'ruban doré', v: '#f6bc34', bois: '#c4874f', couvercle: '#d6996a', ruban: '#f6bc34' },
    { n: 'pailleté', v: '#b59cff', bois: '#9b86e8', couvercle: '#b59cff', ruban: '#f6bc34', paillettes: '#fff1b0', plus: 1 },
    { n: 'nacré', v: '#e8e0f0', bois: '#ddd3ea', couvercle: '#f2ecf8', ruban: '#bfb3d8', plus: 1 }
  ],
  herbier: [
    { n: 'vert', v: '#3fa66b', c: '#3fa66b', c2: '#2f8a55' },
    { n: 'vert clair', v: '#8fd08a', c: '#8fd08a', c2: '#6fb86a' },
    { n: 'brun doré', v: '#c9a24a', c: '#c9a24a', c2: '#a8843a' },
    { n: 'violet', v: '#9b6fd0', c: '#9b6fd0', c2: '#7a52b0', plus: 1 },
    { n: 'lumineux', v: '#4fd8b8', c: '#4fd8b8', c2: '#2fb898', lueur: '#bfefe1', plus: 1 }
  ],
  coquilleGeante: [
    { n: 'crème', v: '#fbeedd', fond: '#fbeedd', strie: '#e3cdb0', interieur: '#ffc6cf' },
    { n: 'rose', v: '#ffd6c2', fond: '#ffd6c2', strie: '#f0b39a', interieur: '#ff9fb8' },
    { n: 'ocre', v: '#e8b56a', fond: '#e8b56a', strie: '#c99145', interieur: '#ffd6c2' },
    { n: 'nacré', v: '#ece4f4', fond: '#ece4f4', strie: '#c9bfe0', interieur: '#bfe3f2', plus: 1 },
    { n: 'bleu irisé', v: '#bfe3f2', fond: '#bfe3f2', strie: '#8fc3dc', interieur: '#e2d4ff', plus: 1 },
    { n: 'nœud rouge', v: '#e0564f', fond: '#fbeedd', strie: '#e3cdb0', interieur: '#ffc6cf', noeud: '#e0564f', kit: 'noel' }
  ],
  chateauSable: [
    { n: 'sable blond', v: '#f0d49a', sable: '#f0d49a', sable2: '#e2c07e', porte: '#b8945a' },
    { n: 'rose', v: '#f6c4c0', sable: '#f6c9c4', sable2: '#e8aea8', porte: '#c48a84' },
    { n: 'gris', v: '#c5ccd3', sable: '#ccd3d9', sable2: '#b3bcc5', porte: '#7f8a95' },
    { n: 'nacré', v: '#ece4f4', sable: '#ece4f4', sable2: '#d8cce8', porte: '#a898c8', plus: 1 },
    { n: 'doré', v: '#f6bc34', sable: '#f6cf5a', sable2: '#e0b13a', porte: '#a8781f', plus: 1 }
  ],
  fauteuilCoq: [
    { n: 'crème', v: '#fbeedd', fond: '#fbeedd', strie: '#e3cdb0', coussin: '#bfefe1' },
    { n: 'rose', v: '#ffd6c2', fond: '#ffd6c2', strie: '#f0b39a', coussin: '#fffdf9' },
    { n: 'ocre', v: '#e8b56a', fond: '#e8b56a', strie: '#c99145', coussin: '#fbeedd' },
    { n: 'nacré', v: '#ece4f4', fond: '#ece4f4', strie: '#c9bfe0', coussin: '#bfe3f2', plus: 1 },
    { n: 'doré', v: '#f6bc34', fond: '#f6cf5a', strie: '#d9a52a', coussin: '#fffdf9', plus: 1 },
    { n: 'coussin rouge', v: '#e0564f', fond: '#fbeedd', strie: '#e3cdb0', coussin: '#e0564f', kit: 'noel' }
  ],
  lanterneMer: [
    { n: 'miel', v: '#f6bc34', verre: '#ffd34d', cadre: '#7a5a3a' },
    { n: 'bleue', v: '#7ab8e8', verre: '#9fd0f4', cadre: '#3f5a8a' },
    { n: "vert d'eau", v: '#8fe0c8', verre: '#a8ecd8', cadre: '#2f7a6a' },
    { n: 'lavande', v: '#b59cff', verre: '#d0c0ff', cadre: '#6a58a8', plus: 1 },
    { n: 'étoilée', v: '#ffe58a', verre: '#fff1b0', cadre: '#3f4a7a', etoiles: '#ffe58a', plus: 1 },
    { n: 'rouge et or', v: '#e0564f', verre: '#ffd34d', cadre: '#c9443e', kit: 'noel' }
  ],
  arche: [
    { n: 'gris', v: '#8e98a3', pierre: '#8e98a3', pierre2: '#b3bcc5' },
    { n: 'ocre', v: '#c99a62', pierre: '#c99a62', pierre2: '#e0b884' },
    { n: 'moussu', v: '#7cc46a', pierre: '#8e98a3', pierre2: '#b3bcc5', mousse: '#7cc46a' },
    { n: 'quartz rose', v: '#e8b4c0', pierre: '#e8b4c0', pierre2: '#f6d3dc', plus: 1 },
    { n: 'nacré', v: '#ece4f4', pierre: '#ddd3ea', pierre2: '#f2ecf8', paillettes: '#fffdf9', plus: 1 }
  ],
  epave: [
    { n: 'bois', v: '#a8703f', coque: '#b8804f', coque2: '#8a5a36' },
    { n: 'bleue', v: '#4f7fb8', coque: '#5a8ac4', coque2: '#3f6a9a' },
    { n: 'rouge', v: '#e0564f', coque: '#d9605a', coque2: '#a8403a' },
    { n: 'dorée', v: '#f6bc34', coque: '#f6cf5a', coque2: '#c9951f', eclat: '#fff1b0', plus: 1 },
    { n: 'nacrée', v: '#ece4f4', coque: '#e2d8ee', coque2: '#bfb3d8', eclat: '#fffdf9', plus: 1 }
  ],
  colonne: [
    { n: 'marbre blanc', v: '#f6f3ee', pierre: '#f6f3ee', pierre2: '#d8d0c4' },
    { n: 'pierre ocre', v: '#d9b07a', pierre: '#e0b884', pierre2: '#c4955c' },
    { n: 'pierre grise', v: '#a8b1ba', pierre: '#b3bcc5', pierre2: '#8e98a3' },
    { n: 'nacrée', v: '#ece4f4', pierre: '#ece4f4', pierre2: '#c9bfe0', eclat: '#fffdf9', plus: 1 },
    { n: 'dorée', v: '#f6bc34', pierre: '#f6cf5a', pierre2: '#d9a52a', eclat: '#fff1b0', plus: 1 }
  ],
  maisonCoq: [
    { n: 'crème', v: '#fbeedd', fond: '#fbeedd', strie: '#e3cdb0', porte: '#c99a6a' },
    { n: 'rose', v: '#ffd6c2', fond: '#ffd6c2', strie: '#f0b39a', porte: '#d98a7a' },
    { n: 'bleue', v: '#bfe3f2', fond: '#bfe3f2', strie: '#8fc3dc', porte: '#4f7fb8' },
    { n: 'nacrée', v: '#ece4f4', fond: '#ece4f4', strie: '#c9bfe0', porte: '#a898c8', eclat: '#fffdf9', plus: 1 },
    { n: 'dorée', v: '#f6bc34', fond: '#f6cf5a', strie: '#d9a52a', porte: '#a8781f', eclat: '#fff1b0', plus: 1 },
    { n: "de Noël", v: '#e0564f', fond: '#fbeedd', strie: '#e3cdb0', porte: '#c99a6a', couronne: 1, lumiere: '#e0564f', kit: 'noel' }
  ],
  sapinAlgues: [
    { n: 'perles rouges', v: '#e0564f', algue: '#3fa66b', algue2: '#2f8a55', perles: '#e0564f' },
    { n: 'perles blanches', v: '#fffdf9', algue: '#3fa66b', algue2: '#2f8a55', perles: '#fffdf9' },
    { n: 'perles dorées', v: '#f6bc34', algue: '#3fa66b', algue2: '#2f8a55', perles: '#f6bc34' },
    { n: 'lumineux', v: '#4fd8b8', algue: '#4fd8b8', algue2: '#2fb898', perles: '#fffdf9', lueur: '#bfefe1', plus: 1 },
    { n: 'givré', v: '#cfe9ef', algue: '#9fc9d4', algue2: '#7fb0c0', perles: '#fffdf9', plus: 1 }
  ],
  // Lot du lancement (20/12) ; le rond de champignons a les couleurs des champignons (plus bas).
  arrosoir: [
    { n: 'zinc', v: '#a9b4bd', corps: '#a9b4bd', corps2: '#7f8b95' },
    { n: 'vert', v: '#4f9a5f', corps: '#4f9a5f', corps2: '#2c6a3a' },
    { n: 'rouge', v: '#e0564f', corps: '#e0564f', corps2: '#a8403a' },
    { n: 'pêche à pois', v: '#f2a57c', corps: '#f2a57c', corps2: '#c97a52', pois: '#fffdf9', plus: 1 },
    { n: 'doré', v: '#f6bc34', corps: '#f6bc34', corps2: '#c9921f', paillettes: '#fffdf9', plus: 1 }
  ],
  cheminPierres: [
    { n: 'grises', v: '#a8a29c', pierre: '#c4beb6', pierre2: '#a8a29c' },
    { n: 'ocres', v: '#c99a62', pierre: '#e0b884', pierre2: '#c99a62' },
    { n: 'moussues', v: '#9cc24a', pierre: '#c4beb6', pierre2: '#a8a29c', mousse: '#9cc24a', mousse2: '#5e8a2e' },
    { n: 'roses', v: '#e8b4c0', pierre: '#f0c8d2', pierre2: '#d9a0b0', plus: 1 },
    { n: 'scintillantes', v: '#ffe58a', pierre: '#c4beb6', pierre2: '#a8a29c', paillettes: '#ffe58a', plus: 1 }
  ],
  lavande: [
    { n: 'lavande', v: '#9b86e8', feuille: '#8fb08a', tige: '#6f9a6a', fl: '#9b86e8', fl2: '#c2b2ff' },
    { n: 'blanche', v: '#fffdf9', feuille: '#8fb08a', tige: '#6f9a6a', fl: '#f3eef8', fl2: '#fffdf9' },
    { n: 'rose', v: '#ff8fa3', feuille: '#8fb08a', tige: '#6f9a6a', fl: '#ff8fa3', fl2: '#ffc2cf' },
    { n: 'bleu nuit', v: '#3f5a8a', feuille: '#8fb08a', tige: '#6f9a6a', fl: '#3f5a8a', fl2: '#6f8ac0', plus: 1 },
    { n: 'dorée', v: '#f6bc34', feuille: '#8fb08a', tige: '#6f9a6a', fl: '#f6bc34', fl2: '#ffe58a', plus: 1 }
  ],
  fauteuilOsier: [
    { n: 'osier naturel', v: '#d9ad7c', osier: '#d9ad7c', osier2: '#b0834f', coussin: '#fffdf9' },
    { n: 'blanc', v: '#fffdf9', osier: '#fffdf9', osier2: '#cfc5b4', coussin: '#f3e2c6' },
    { n: 'coussin sauge', v: '#4f9a5f', osier: '#d9ad7c', osier2: '#b0834f', coussin: '#6fae7c' },
    { n: 'coussin lavande', v: '#b59cff', osier: '#d9ad7c', osier2: '#b0834f', coussin: '#b59cff', plus: 1 },
    { n: 'coussin doré', v: '#f6bc34', osier: '#d9ad7c', osier2: '#b0834f', coussin: '#f6bc34', plus: 1 },
    { n: 'coussin rouge à flocons', v: '#e0564f', osier: '#d9ad7c', osier2: '#b0834f', coussin: '#e0564f', flocons: '#fffdf9', kit: 'noel' }
  ],
  tipi: [
    { n: 'écru', v: '#f3e2c6', toile: '#f3e2c6', porte: '#a8703f', perche: '#8a6a4a' },
    { n: 'rayé sauge', v: '#6fae7c', toile: '#fffdf9', porte: '#2c6a3a', perche: '#8a6a4a', rayure: '#6fae7c' },
    { n: 'rayé pêche', v: '#f2a57c', toile: '#fffdf9', porte: '#c97a52', perche: '#8a6a4a', rayure: '#f2a57c' },
    { n: 'étoilé', v: '#5a6fb8', toile: '#5a6fb8', porte: '#3a4a80', perche: '#8a6a4a', etoiles: '#ffe58a', plus: 1 },
    { n: 'arc-en-ciel', v: '#7ab8e8', toile: '#fffdf9', porte: '#3a4a80', perche: '#8a6a4a', arc: ['#ff7a6b', '#f6bc34', '#7cc46a', '#7ab8e8', '#b59cff'], plus: 1 },
    { n: 'rouge à étoiles blanches', v: '#e0564f', toile: '#e0564f', porte: '#a8403a', perche: '#8a6a4a', etoiles: '#fffdf9', kit: 'noel' }
  ],
  bainOiseaux: [
    { n: 'pierre', v: '#a8a29c', pierre: '#c4beb6', pierre2: '#a8a29c' },
    { n: 'blanc', v: '#fffdf9', pierre: '#fffdf9', pierre2: '#ddd5c8' },
    { n: 'moussu', v: '#7cc46a', pierre: '#c4beb6', pierre2: '#a8a29c', mousse: '#7cc46a', mousse2: '#4f9a4a' },
    { n: 'nacré', v: '#ece4f4', pierre: '#ece4f4', pierre2: '#cfc3e0', paillettes: '#fffdf9', plus: 1 },
    { n: 'doré', v: '#f6bc34', pierre: '#f6bc34', pierre2: '#d9951f', paillettes: '#fffdf9', plus: 1 }
  ],
  sapin: [
    { n: 'vert', v: '#3f7a4a', vert: '#3f8a4f', vert2: '#2f6e3e' },
    { n: 'bleuté', v: '#5f8f8a', vert: '#5f8f8a', vert2: '#4a7570' },
    { n: 'enneigé', v: '#e2f3f6', vert: '#3f8a4f', vert2: '#2f6e3e', neige: '#fffdf9' },
    { n: 'doré', v: '#f6bc34', vert: '#f6bc34', vert2: '#d9951f', paillettes: '#fffdf9', plus: 1 },
    { n: 'givré', v: '#cfe9ef', vert: '#9fc9d4', vert2: '#7fb0c0', neige: '#e2f3f6', paillettes: '#fffdf9', plus: 1 },
    { n: 'petites boules rouges', v: '#e0564f', vert: '#3f8a4f', vert2: '#2f6e3e', boules: '#e0564f', kit: 'noel' }
  ],
  saule: [
    { n: 'vert', v: '#5f9157', tronc: '#8a6a4a', f: '#6fa063', f2: '#4f7f49' },
    { n: 'vert tendre', v: '#9bd995', tronc: '#8a6a4a', f: '#a9e0a3', f2: '#7cc46a' },
    { n: 'doré', v: '#e0b84a', tronc: '#8a6a4a', f: '#e8c45a', f2: '#c99a35' },
    { n: 'argenté', v: '#c9d4d8', tronc: '#8a7a6a', f: '#dbe4e8', f2: '#aab8bd', plus: 1 },
    { n: 'fleuri rose', v: '#ffb8c6', tronc: '#8a6a4a', f: '#6fa063', f2: '#4f7f49', fleurs: '#ffb8c6', plus: 1 }
  ],
  roulotte: [
    { n: 'rouge', v: '#e0564f', corps: '#e0564f', corps2: '#a8403a', toit: '#f3e2c6', roue: '#f6bc34' },
    { n: 'bleue', v: '#4f7fb8', corps: '#4f7fb8', corps2: '#33598a', toit: '#f3e2c6', roue: '#f6bc34' },
    { n: 'verte', v: '#4f9a5f', corps: '#4f9a5f', corps2: '#2c6a3a', toit: '#f3e2c6', roue: '#f6bc34' },
    { n: 'lavande', v: '#b9a6e6', corps: '#b9a6e6', corps2: '#8a74c4', toit: '#fffdf9', roue: '#f6bc34', plus: 1 },
    { n: 'dorée', v: '#f6bc34', corps: '#f6bc34', corps2: '#b8801c', toit: '#fffdf9', roue: '#e0564f', plus: 1 }
  ],
  lanterneEtoile: [
    { n: 'miel', v: '#f6bc34', etoile: '#f6bc34', etoile2: '#d9951f', coeur: '#ffe58a', cadre: '#8a7a6a' },
    { n: 'blanche', v: '#fffdf9', etoile: '#fffdf9', etoile2: '#d8cfc0', coeur: '#ffffff', cadre: '#8a7a6a' },
    { n: 'bleue', v: '#7ab8e8', etoile: '#7ab8e8', etoile2: '#4f8fc8', coeur: '#dff3ff', cadre: '#8a7a6a' },
    { n: 'lavande', v: '#b59cff', etoile: '#b59cff', etoile2: '#8a74d8', coeur: '#e3d8ff', cadre: '#8a7a6a', plus: 1 },
    { n: 'dorée', v: '#e0b84a', etoile: '#e0b84a', etoile2: '#b8901f', coeur: '#fff1b0', cadre: '#8a7a6a', plus: 1 }
  ],
  pierresEmpilees: [
    { n: 'grises', v: '#8e98a3', p1: '#8e98a3', p2: '#a6aeb8', p3: '#7a848f' },
    { n: 'ocres', v: '#c99a62', p1: '#c99a62', p2: '#e0b884', p3: '#b0844f' },
    { n: 'blanches', v: '#f3ece0', p1: '#ece4d6', p2: '#fffdf9', p3: '#ddd5c8' },
    { n: 'pastel', v: '#e8b4c0', p1: '#e8b4c0', p2: '#bfe3f2', p3: '#d8cff0', plus: 1 },
    { n: 'nacrées', v: '#ece4f4', p1: '#ece4f4', p2: '#fffdf9', p3: '#d8d0e8', paillettes: '#fffdf9', plus: 1 }
  ],
  conque: [
    { n: 'rose', v: '#ffd6c2', fond: '#ffd6c2', strie: '#e8a88c', interieur: '#ff9fb0' },
    { n: 'crème', v: '#fbeedd', fond: '#fbeedd', strie: '#dcc4a4', interieur: '#ffc2b2' },
    { n: 'ocre', v: '#e8b56a', fond: '#e8b56a', strie: '#c08a3f', interieur: '#ffd6c2' },
    { n: 'nacrée', v: '#ece4f4', fond: '#ece4f4', strie: '#c9bfe0', interieur: '#fffdf9', paillettes: '#fffdf9', plus: 1 },
    { n: 'dorée', v: '#f6bc34', fond: '#f6bc34', strie: '#c9921f', interieur: '#ffe58a', paillettes: '#fffdf9', plus: 1 }
  ],
  ballon: [
    { n: 'rayé rouge', v: '#e0564f', b: '#e0564f', bande: '#fffdf9' },
    { n: 'rayé bleu', v: '#4f7fb8', b: '#4f7fb8', bande: '#fffdf9' },
    { n: 'rayé jaune', v: '#f6bc34', b: '#f6bc34', bande: '#fffdf9' },
    { n: 'arc-en-ciel', v: '#7ab8e8', b: '#7ab8e8', bande: '#fffdf9', arc: ['#ff7a6b', '#f6bc34', '#7ab8e8', '#b59cff'], plus: 1 },
    { n: 'pailleté', v: '#ffe58a', b: '#f6bc34', bande: '#fff1b0', paillettes: '#fffdf9', plus: 1 }
  ],
  geyser: [
    { n: 'clair', v: '#dff3ff', bulle: '#eaf8ff', bord: '#8fc3dc' },
    { n: 'bleu', v: '#7ab8e8', bulle: '#a9d4f2', bord: '#4f8fc8' },
    { n: 'vert', v: '#4fd8b8', bulle: '#9ff0dc', bord: '#2fb898' },
    { n: 'irisé', v: '#ece4f4', bulle: '#f3eefa', bord: '#b59cff', irise: '#7ab8e8', plus: 1 },
    { n: 'doré', v: '#f6bc34', bulle: '#ffe58a', bord: '#d9a52a', plus: 1 }
  ],
  hamac: [
    { n: 'vert', v: '#3fa66b', c: '#3fa66b', c2: '#2a7a4c' },
    { n: 'brun', v: '#9a7a3f', c: '#9a7a3f', c2: '#6f5528' },
    { n: 'rouge', v: '#d9534a', c: '#d9534a', c2: '#a83a33' },
    { n: 'violet', v: '#9b6fd0', c: '#9b6fd0', c2: '#7350a8', plus: 1 },
    { n: 'lumineux', v: '#4fd8b8', c: '#4fd8b8', c2: '#2fb898', lueur: '#bfefe1', plus: 1 }
  ],
  statueTortue: [
    { n: 'pierre grise', v: '#8e98a3', pierre: '#9aa3ad', pierre2: '#77828d' },
    { n: 'pierre ocre', v: '#c99a62', pierre: '#c99a62', pierre2: '#a07440' },
    { n: 'moussue', v: '#7cc46a', pierre: '#9aa3ad', pierre2: '#77828d', mousse: '#7cc46a', mousse2: '#4f9a4a' },
    { n: 'jade', v: '#4fae78', pierre: '#5fbf88', pierre2: '#3a9064', plus: 1 },
    { n: 'dorée', v: '#f6bc34', pierre: '#f6bc34', pierre2: '#c9921f', paillettes: '#fffdf9', plus: 1 }
  ],
  laminaire: [
    { n: 'brune', v: '#9a7a3f', c: '#a8843f', c2: '#7a5f2f' },
    { n: 'verte', v: '#3fa66b', c: '#3fa66b', c2: '#2a7a4c' },
    { n: 'dorée', v: '#e0b84a', c: '#e0b84a', c2: '#b08a2a' },
    { n: 'violette', v: '#9b6fd0', c: '#9b6fd0', c2: '#7350a8', plus: 1 },
    { n: 'lumineuse', v: '#4fd8b8', c: '#4fd8b8', c2: '#2fb898', lueur: '#bfefe1', plus: 1 }
  ],
  grotte: [
    { n: 'grise', v: '#8e98a3', pierre: '#8e98a3', pierre2: '#b3bcc5' },
    { n: 'ocre', v: '#c99a62', pierre: '#c99a62', pierre2: '#e0b884' },
    { n: 'moussue', v: '#7cc46a', pierre: '#8e98a3', pierre2: '#b3bcc5', mousse: '#7cc46a', mousse2: '#4f9a4a' },
    { n: 'améthyste', v: '#9b6fd0', pierre: '#9b6fd0', pierre2: '#c2a6ec', plus: 1 },
    { n: 'scintillante', v: '#ffe58a', pierre: '#8e98a3', pierre2: '#b3bcc5', paillettes: '#ffe58a', plus: 1 }
  ],
  chateauEngl: [
    { n: 'pierre', v: '#c9c2b6', pierre: '#d9d2c6', pierre2: '#a8a29c', toit: '#5a8fc8' },
    { n: 'rose', v: '#e8b4c0', pierre: '#f0c8d2', pierre2: '#c995a5', toit: '#9b6fd0' },
    { n: 'bleu', v: '#7ab8e8', pierre: '#a9d4f2', pierre2: '#6f9ec8', toit: '#f6bc34' },
    { n: 'nacré', v: '#ece4f4', pierre: '#ece4f4', pierre2: '#c9bfe0', toit: '#ff9fb8', paillettes: '#fffdf9', plus: 1 },
    { n: 'doré', v: '#f6bc34', pierre: '#f6bc34', pierre2: '#c9921f', toit: '#e0564f', paillettes: '#fffdf9', plus: 1 }
  ]
};
// Le rond de champignons : les mêmes couleurs que les champignons.
COULEURS_DECOR.rondChampi = COULEURS_DECOR.champi;
// Chemin de pierres (fiche 22, choisi le 20/12) : six morceaux qui se raccordent bout à bout, mêmes couleurs. Pour
// chacun, sur le sol : direction de départ (cap, en radians : 0,5727 horizontal, −1,1903 vertical), virage, et
// retournement (sx, sy) qui donne les trois autres coins.
const CHEMINS = {
  cheminPierres: { cap: 0.5727 },
  cheminVertical: { cap: -1.1903 },
  cheminCoinGH: { cap: 0.5727, virage: -1.763 },
  cheminCoinDH: { cap: 0.5727, virage: -1.763, sx: -1 },
  cheminCoinDB: { cap: 0.5727, virage: -1.763, sx: -1, sy: -1 },
  cheminCoinGB: { cap: 0.5727, virage: -1.763, sy: -1 }
};
Object.keys(CHEMINS).forEach(t => (COULEURS_DECOR[t] = COULEURS_DECOR.cheminPierres));
// Offre « Plus » (plus tard) : tant qu'elle n'existe pas, ses couleurs ne sont jamais montrées.
const OFFRE_PLUS = false;
// Kits à thème : { nom: { du: 'MM-JJ', au: 'MM-JJ' } }, dates incluses, chaque année ; leurs objets (DECOR : { kit }) et
// leurs couleurs (COULEURS_DECOR : kit) ne sont vendus que pendant le kit ; ce qui est acheté reste pour toujours. Les
// seules dates de chaque kit.
const KITS = { noel: { du: '12-09', au: '01-06' } };
// Lots d'objets mis en vente à une date (DECOR : { lot }), « AAAA-MM-JJ » ; cachés dans la Boutique jusque-là.
const LOTS = { lancement: '2026-12-20' };
// Caractère et humeur : des noms, rien ne s'accorde au genre (règles §1 et §7). Ordre gardé (sauvegarde : indice du
// caractère).
// Fiche 13 : chaque caractère se voit sur la carte (envie(), regles.js ; dessin dans monde.js) et change tout le rythme
// de l'animal (retour du 25/11). but : où l'animal va quand il suit son caractère (plante : il la grignote ; decor ;
// reste : sur place ; bord ; ami : le compagnon ou un ami ; voisin : un autre animal) ; signe : ce qui flotte au-dessus
// de lui à l'arrivée, duree : combien de secondes (sinon CALME.signe) ; pose (dessins de la fiche 14) : dort (couché, yeux
// au repos), sourit (rêverie), geste (gourmandise : il broute, picore, grignote…), bond (farces). Rythme, en multiples de CALME : rythme.pause (chaque pause), rythme.pas (chaque
// flânerie), vit (vitesse), pause (en plus, quand il a suivi son caractère : il s'attarde).
// info : ce que fait ce caractère, dans la bulle de la carte « Caractère » de sa fiche (fiche 23, textes du 2/12).
const TRAITS = [
  { n: 'gourmandise', info: 'Va grignoter près des plantes, miam !', but: 'plante', signe: 'miam', pose: 'geste', pause: 2 },
  { n: 'curiosité', info: 'Va voir chaque décor de près.', but: 'decor', signe: '?', rythme: { pause: 0.7, pas: 1.2 } },
  { n: 'grande sieste', info: 'Fait de longues siestes, zzz…', but: 'reste', signe: 'zzz', duree: [10, 15], pose: 'dort', pause: 1.5, rythme: { pause: 1.8 } },
  { n: 'aventure', info: 'Trotte jusqu’aux bords du sanctuaire.', but: 'bord', vit: 1.7, rythme: { pause: 0.45, pas: 2 } },
  { n: 'câlins', info: 'Rejoint ses amis pour un câlin.', but: 'ami', signe: 'coeur', pause: 2.5 },
  { n: 'rêverie', info: 'Rêvasse en souriant aux étoiles.', but: 'reste', signe: 'etoile', duree: [6, 9], pose: 'sourit', pause: 1.5, rythme: { pause: 1.6 } },
  { n: 'farces', info: 'Fait des bonds près de ses voisins.', but: 'voisin', pose: 'bond', rythme: { pause: 0.7, pas: 1.2 } }
];
// Part des promenades où l'animal suit son caractère (les autres : une flânerie ou vers un ami) : de temps en temps.
const TRAIT_P = 0.3;
// Une carte paisible (retours du 25/11, règles §7) : tous les réglages du mouvement des animaux, au même endroit.
// vitesse : vitesse de base « Calme », en points de carte par image (≈ 60 images par seconde) ; pas : longueur au plus
// d'une flânerie ; ecart : distance visée entre deux animaux ; proche : jusqu'où un câlin va chercher un ami ou un voisin ; enMarcheMin : animaux en mouvement permis au moins ;
// signes : signes de caractère visibles à la fois, au plus, chacun signe secondes ; montre : chaque animal montre son
// caractère au moins une fois par montre secondes ; poses : ce que fait un animal posé, au hasard (dessins de la fiche 14 :
// couche, sourit, geste ; regarde : il se tourne d'un côté puis de l'autre ; null : debout) ; posesCompagnon : de même pour
// le compagnon, qui a ses poses à lui (assis, en boule, s'étire).
// Pauses et part d'animaux en mouvement : selon la vivacité (VIVACITE).
const CALME = {
  vitesse: { walk: 0.13, floor: 0.09, swim: 0.2, fly: 0.35 },
  pas: 80,
  ecart: 40,
  proche: 110,
  enMarcheMin: 2,
  signes: 3,
  signe: 5,
  montre: 60,
  poses: ['couche', 'geste', 'geste', 'sourit', 'regarde', 'regarde', null],
  posesCompagnon: ['assis', 'assis', 'boule', 'etire', 'sourit', 'regarde', null]
};
// Vivacité de la carte (Réglages → Test, retour du 25/11 ; choix gardé dans la sauvegarde) : chaque niveau règle d'un coup
// la vitesse de base (vit : multiple de CALME.vitesse), les pauses de base en secondes (pause sur terre, nage dans l'eau)
// et la part d'animaux en mouvement au même moment (enMarche). Les écarts entre caractères (TRAITS) s'y ajoutent.
// « Calme » : l'état du 25/11 après le 2e tour ; « Vif » : proche de l'état d'avant le 1er tour.
const VIVACITE = {
  tresCalme: { n: 'Très calme', vit: 0.7, pause: [9, 24], nage: [5, 12], enMarche: 0.12 },
  calme: { n: 'Calme', vit: 1, pause: [6, 18], nage: [3, 9], enMarche: 0.2 },
  moyen: { n: 'Moyen', vit: 1.55, pause: [3, 8], nage: [2, 5], enMarche: 0.34 },
  vif: { n: 'Vif', vit: 2.1, pause: [1, 4], nage: [0.5, 3], enMarche: 0.6 }
};
// Niveau par défaut : « Calme », choisi le 25/11 (fiche 14).
const VIVACITE_DEF = 'calme';
// Charte de couleurs (version F, choisie le 29/11) : les couleurs de l'interface sont dans style.css (:root) ; celles de
// la carte (ciel, prairie, collines, lagon, sable, décors) sont avivées de CARTE_SAT (1 : telles quelles) ; les animaux
// gardent leur robe. Prairie et collines verdies : un vert franc, ni jaune ni bleu (ZONES ; une fois avivées, repères
// #5FB866 et #9BD995) ; ciel du jour et lagon : #BFEFE1 une fois avivés.
const CARTE_SAT = 1.35;
// Ce qu'un gourmand grignote : les plantes (décors qui poussent et ceux de la boutique), sur terre et sous la mer.
const PLANTES = ['fleurs', 'buisson', 'arbre', 'algue', 'corail'];
// Humeurs, de la plus calme à la plus haute (« Aux anges » remplacé le 25/11 : l'expression peut évoquer la mort).
const MOODS = ['sérénité', 'bonne humeur', 'joie', 'grand bonheur'];
// Cœurs et soins (fiche 20) : un cœur par humeur ; un cœur des soins (câlin, friandise) se perd perte heures après le
// dernier cœur gagné ou perdu.
const COEURS = { perte: 6 };

// Espèces du jeu dont le nom n'est pas celui d'un membre dessiné (dessin.js, FAMILLES) : leur membre par défaut. Le
// cochon est la truie, le mouton le bélier ; l'espèce « Colin » du jeu est le merlu, le colin du commerce (décision du
// 26/11 ; le lieu noir est l'espèce Lieu).
// Le chat et le chien d'une partie commencée avant la fiche 26 dessinent le chat à poil court et le chien moyen.
const ALIAS = { cochon: 'truie', mouton: 'belier', colin: 'merlu', chat: 'chatCourt', chien: 'chienTombant' };
// Silhouettes du compagnon (fiche 26) : [dessin (dessin.js, FAMILLES), nom affiché], dans l'ordre de leur page ; elles
// portent toutes les robes de leur espèce (ROBES.chat, ROBES.chien). Celle d'office : ALIAS.
const SILHOUETTES = {
  chat: [['chatCourt', 'Poil court'], ['chatLong', 'Poil long']],
  chien: [['chienPetit', 'Petit'], ['chienTombant', 'Moyen'], ['chienBerger', 'Grand']]
};
// Nom de chaque membre dessiné (dessin.js, FAMILLES), avec son article : le nom affiché est celui du membre dessiné
// (« C'est une truie ! » ; fiche de l'animal : « Truie · Large White », avec le nom de la robe). Le tirage du membre :
// fiche 01, temps 2 (une espèce du jeu dessine aujourd'hui un seul membre : ALIAS).
const NOM_MEMBRE = {
  coq: 'un coq', poule: 'une poule', poussin: 'un poussin', cailleM: 'une caille mâle', caille: 'une caille', cailleteau: 'un cailleteau',
  dindon: 'un dindon', dinde: 'une dinde', dindonneau: 'un dindonneau', canard: 'un canard', cane: 'une cane', caneton: 'un caneton',
  autrucheM: 'une autruche mâle', autruche: 'une autruche', autruchon: 'un autruchon', jars: 'un jars', oie: 'une oie', oison: 'un oison',
  pintadeM: 'une pintade mâle', pintade: 'une pintade', pintadeau: 'un pintadeau', taureau: 'un taureau', vache: 'une vache', veau: 'un veau',
  buffle: 'un buffle', bufflonne: 'une bufflonne', bufflon: 'un bufflon', bouc: 'un bouc', chevre: 'une chèvre', chevreau: 'un chevreau',
  belier: 'un bélier', brebis: 'une brebis', agneau: 'un agneau', verrat: 'un verrat', truie: 'une truie', porcelet: 'un porcelet',
  lapin: 'un lapin', lapine: 'une lapine', lapereau: 'un lapereau', etalon: 'un étalon', jument: 'une jument', poulain: 'un poulain',
  ane: 'un âne', anesse: 'une ânesse', anon: 'un ânon', grenouilleM: 'une grenouille mâle', grenouille: 'une grenouille', tetard: 'un têtard',
  escargot: 'un escargot', escargotP: 'un petit escargot', cerf: 'un cerf', biche: 'une biche', faonCerf: 'un faon', daim: 'un daim',
  daine: 'une daine', faonDaim: 'un faon', chevreuil: 'un chevreuil', chevrette: 'une chevrette', faonChevreuil: 'un faon', renne: 'un renne mâle',
  renneF: 'un renne femelle', faonRenne: 'un faon', sanglier: 'un sanglier', laie: 'une laie', marcassin: 'un marcassin', lievre: 'un lièvre',
  hase: 'une hase', levraut: 'un levraut', faisan: 'un coq faisan', faisane: 'une poule faisane', faisandeau: 'un faisandeau',
  perdrixM: 'une perdrix mâle', perdrix: 'une perdrix', perdreau: 'un perdreau', pigeonM: 'un pigeon ramier mâle', pigeon: 'un pigeon ramier',
  pigeonneau: 'un pigeonneau', saumon: 'un saumon', truite: 'une truite', thon: 'un thon', sardine: 'une sardine', maquereau: 'un maquereau',
  hareng: 'un hareng', anchois: 'un anchois', cabillaud: 'un cabillaud', lieu: 'un lieu', merlu: 'un merlu', sole: 'une sole', turbot: 'un turbot',
  raie: 'une raie', raieP: 'une petite raie', merlan: 'un merlan', lotte: 'une lotte', eglefin: 'un églefin', rouget: 'un rouget', panga: 'un panga',
  tilapia: 'un tilapia', carpe: 'une carpe', bar: 'un bar', dorade: 'une dorade', crevette: 'une crevette', crevetteP: 'une petite crevette',
  crabe: 'un crabe', crabeP: 'un petit crabe', homard: 'un homard', homardP: 'un petit homard', langoustine: 'une langoustine',
  langoustineP: 'une petite langoustine', langouste: 'une langouste', langousteP: 'une petite langouste', ecrevisse: 'une écrevisse',
  ecrevisseP: 'une petite écrevisse', palourde: 'une palourde', palourdeP: 'une petite palourde', moule: 'une moule', mouleP: 'une petite moule',
  huitre: 'une huître', huitreP: 'une petite huître', stjacques: 'une coquille Saint-Jacques', stjacquesP: 'une petite coquille Saint-Jacques',
  coque: 'une coque', coqueP: 'une petite coque', bulot: 'un bulot', bulotP: 'un petit bulot', oursin: 'un oursin', oursinP: 'un petit oursin',
  poulpe: 'un poulpe', poulpeP: 'un petit poulpe', calamar: 'un calamar', calamarP: 'un petit calamar', seiche: 'une seiche', seicheP: 'une petite seiche',
  renard: 'un gentil renard', oiseau: 'un oiseau', abeille: 'une abeille', tortue: 'une tortue de mer', hippo: 'un hippocampe',
  etoile: 'une étoile de mer', chat: 'un chat', chien: 'un chien'
};
Object.entries(SILHOUETTES).forEach(([e, L]) => L.forEach(([m]) => (NOM_MEMBRE[m] = NOM_MEMBRE[e])));

/* ================= progression v3 (fiche 01, temps 1) ================= */
// Règle des repas évités (règles §2, sim/sim5.py et sim6.py). Unité : le repas, 2 par jour, 14 par semaine.
// Crédits pour 1 animal : CATS[].unit (1,5 = 3 repas ; poisson et fruits de mer : 1 = 2 repas).
// Repère : habitudes moyennes en France, portions par semaine (plafond 14).
const FAVG = { oeufs: 4.4, viande: 9.3, poisson: 2.5, laitiers: 14 };
// Consommations rares (specs/01) : sous « 1 par semaine », le compteur continue en fréquences par mois, puis par an
// (x par mois = x × 12 ÷ 52 par semaine ; x par an = x ÷ 52) ; « 0 » seulement après la dernière. Tout se calcule en
// portions par semaine.
const PAR_SEMAINE = { mois: 12 / 52, an: 1 / 52 };
const FREQUENCES_RARES = [[3, 'mois'], [2, 'mois'], [1, 'mois'], [5, 'an'], [3, 'an'], [1, 'an']];
// Une fréquence écrite : dans le compteur (« 3/mois »), puis dans « Vos choix » (« 2 fois par mois à vos débuts »).
const FREQUENCE_MOT = { mois: ['/mois', 'fois par mois'], an: ['/an', 'fois par an'] };
const MEALS = 2,
  WEEK = 14,
  DEBT = -3; // dette plafonnée
// Jauges terrestres qui ralentissent en douceur (fiche 18, sim/sim9.py) : le prochain animal d'une jauge terrestre
// demande unit × (1 + pente × max(0, n − seuil)) crédits, n = animaux terrestres arrivés ces `fenetre` derniers jours.
const RALENTI = { fenetre: 14, seuil: 4, pente: 0.75 };
// Calendrier réel (fiche 06) : le jour change à 4 h du matin (heure du téléphone). Tous les jours enregistrés sont gardés
// (s.jours, et s.joursVeg pour les journées 100 % végétales), pour le futur calendrier des soirs (BACKLOG, 19/12).
const JOUR_H = 4;
// Pièces du soir
const COINS = { soir: 10, vege: 5, mission: 5, libre: 15, sanct: 150, anniv: 2, jour: 3 };
// Paliers « soirs passés ensemble » : [soirs, pièces, décor exclusif]
const PALIERS = [
  [3, 20, 'lanterne'],
  [7, 50, 'nichoir'],
  [14, 100, 'balancoire'],
  [30, 200, 'moulin'],
  [60, 300, 'puits'],
  [90, 500, 'fontaine']
];
// Après 90 : un palier tous les 30 soirs (pièces + décor d'une collection qui tourne), spéciaux à 180 et 365.
const PAL_EVERY = 30,
  PAL_COINS = 200,
  PAL_COLL = ['tournesol', 'citrouille', 'bonhomme', 'tulipes'],
  PAL_SPECIAL = { 180: ['arcenciel', 200], 365: ['kiosque', 500] };
const EXCL = {
  lanterne: 'Lanterne',
  nichoir: 'Nichoir',
  balancoire: 'Balançoire',
  moulin: 'Petit moulin',
  puits: 'Puits',
  fontaine: 'Fontaine',
  arcenciel: 'Arc-en-ciel',
  kiosque: 'Kiosque',
  tournesol: 'Tournesol',
  citrouille: 'Citrouille',
  bonhomme: 'Bonhomme de neige',
  tulipes: 'Tulipes',
  epouvantail: 'Épouvantail',
  meule: 'Meule de foin',
  ruche: 'Ruche',
  bouee: 'Bouée',
  eventail: 'Éventail de mer',
  phare: 'Petit phare'
};
// Compagnon (ne compte pas comme sauvé ; suit dans les deux mondes)
SPEC.chat = { n: 'Chat', w: 'ferme', food: 'flocons', mv: 'walk', comp: 1, re: 'chat' };
SPEC.chien = { n: 'Chien', w: 'ferme', food: 'carottes', mv: 'walk', comp: 1, re: 'chien' };
// Robes (fiche 14, guide docs/style.md) : par famille de dessin (FAMILLES, dessin.js), les couleurs, les taches et le dessin
// du visage, jamais la forme. La première robe est la robe par défaut (la plus courante) ; chaque animal la porte tant que
// sa sauvegarde ne dit rien d'autre (champ facultatif robe : indice dans cette liste). p : retouches du petit, m : du mâle.
// Champs : b corps, l contour (plus foncé, jamais noir), sp taches, pat motif du corps, head (et head2) motif du visage,
// face ombre du visage, muz museau rose ou noir, ear oreilles, tail bout de queue, dark robe sombre (yeux cerclés de clair),
// sn groin, crin crinière, laine, chaussette, sp2 plastron ou museau clair ; oiseaux : wing aile, tail queue, neck camail,
// tete, face peau nue, col collier, poitrine, bec, patte, barb barbillons, soie ; poissons : belly ventre, fin nageoires,
// head tête, band bande, front trait doré, pin pinnules.
// Les 8 robes de la vache, du cochon, de la poule et du saumon sont celles des planches validées le 25/11 (docs/style/).
// L'arrivée des robes en jeu, leur rareté et leurs cases de collection : fiche 01, temps 2.
const ROBES = {
  vache: [
    { n: 'Holstein', b: '#fffaf3', l: '#c9b8a8', sp: '#3f3540', pat: 'taches', head: 'tache', muz: 'rose', ear: '#fffaf3', tail: '#3f3540' },
    { n: 'Normande', b: '#fffaf3', l: '#c9b2a0', sp: '#94603e', pat: 'taches', head: 'lunettes', muz: 'rose', ear: '#94603e', tail: '#94603e' },
    { n: 'Montbéliarde', b: '#fffaf3', l: '#cfb3a0', sp: '#b8592f', pat: 'grandes', muz: 'rose', ear: '#b8592f', tail: '#b8592f' },
    { n: 'Jersey', b: '#c99056', l: '#9a663a', head: 'ombre', muz: 'noir', ear: '#c99056', tail: '#4a3a32', face: '#9a6338' },
    { n: 'Aubrac', b: '#dcae74', l: '#a97a48', head: 'cernes', muz: 'noir', ear: '#dcae74', tail: '#4a3a32', face: '#6e4a30' },
    { n: 'Brune', b: '#bdb0a3', l: '#8b7c70', head: 'ombre', muz: 'noir', ear: '#bdb0a3', tail: '#4a3a32', face: '#8f8073' },
    { n: 'Charolaise', b: '#fbf3e3', l: '#d3c4ae', muz: 'rose', ear: '#fbf3e3', tail: '#e7d6bb' },
    { n: 'Highland', b: '#cf7f3f', l: '#a35a27', head: 'meche', muz: 'rose', ear: '#cf7f3f', tail: '#a35a27' },
    { n: 'Pastel', b: '#fffaf3', l: '#cfc0b0', pat: 'pastel', muz: 'rose', ear: '#b9d8f2', tail: '#f7b7c8' }
  ],
  cochon: [
    { n: 'Large White', b: '#ffd9d6', l: '#d9a3a0', sn: '#ffb7b8', ear: '#ffd9d6' },
    { n: 'Bayeux', b: '#ffe6e2', l: '#d9aaa6', sp: '#3f3540', pat: 'taches', head: 'front', sn: '#ffb7b8', ear: '#ffe6e2' },
    { n: 'Cul noir du Limousin', b: '#fff0ec', l: '#d6b0aa', sp: '#3a3238', pat: 'arriere', head: 'noire', sn: '#ffc0c0', ear: '#3a3238', dark: true },
    { n: 'Gascon', b: '#4a4148', l: '#2e282d', sn: '#7a6670', ear: '#4a4148', dark: true },
    { n: 'Berkshire', b: '#4a4148', l: '#2e282d', sp: '#fff4ee', head: 'liste', chaussette: '#fff4ee', sn: '#f3c9c4', ear: '#4a4148', dark: true },
    { n: 'Tamworth', b: '#d98c55', l: '#a7612f', sn: '#f0b39a', ear: '#d98c55' },
    { n: 'Duroc', b: '#b5653c', l: '#83431f', sn: '#e3a08b', ear: '#b5653c' },
    { n: 'Kunekune', b: '#f3dfbe', l: '#c9ab82', sp: '#c99a62', pat: 'taches', sn: '#f5c4b4', ear: '#f3dfbe' },
    { n: 'Fleuri', b: '#fffaf2', l: '#9fb3d3', sn: '#ffd0cc', ear: '#fffaf2', pat: 'faience', head: 'fleurFaience' }
  ],
  poule: [
    { n: 'Rousse', b: '#c9783f', l: '#9a5426', wing: '#b0632f', tail: '#8d4a22', p: { b: '#ffe08a', l: '#d9a945', wing: '#ffd36a', tail: '#ffd36a' }, m: { tail: '#3a4a3a', tail2: '#2f6b5a', neck: '#e0a050' } },
    { n: 'Blanche', b: '#fffaf3', l: '#d3c3b2', wing: '#f1e8dc', tail: '#f1e8dc' },
    { n: 'Noire', b: '#3f3a45', l: '#26222b', wing: '#4c5a55', tail: '#2f4a45', dark: true },
    { n: 'Coucou', b: '#c9c5c4', l: '#8f8a8a', wing: '#b5b0b0', tail: '#9d9898', pat: 'barres', sp: '#8f8a8a' },
    { n: 'Sussex', b: '#fffaf3', l: '#d3c3b2', wing: '#f1e8dc', tail: '#3a3438', neck: '#3a3438' },
    { n: 'Marans', b: '#4a3a36', l: '#2b211f', wing: '#5b4038', tail: '#2b2424', neck: '#b8743a', dark: true },
    { n: 'Gauloise dorée', b: '#e3a24a', l: '#a8691f', wing: '#c9842e', tail: '#3a3438', neck: '#f0bf62' },
    { n: 'Soie', b: '#fbf6ee', l: '#d8c9b6', wing: '#f1e8dc', tail: '#f1e8dc', soie: true },
    { n: 'Myrtille', b: '#7a5ac2', l: '#4e3690', wing: '#c8b4f2', tail: '#8fd0ff', tail2: '#fffdf9', tete: '#8c6ed0', pat: 'pois', dark: true, creteC: '#ff8fc0', creteL: '#d0609a', p: { pat: null, b: '#b9a2ea', wing: '#e2d6fa', tail: '#c4e6ff', tete: '#c4b0f0', dark: false }, m: { neck: '#c8b4f2' } }
  ],
  caille: [{ n: 'Sauvage (brune)', b: '#c09a6a', l: '#8a6a44', sp: '#7a5a3a', pat: 'mouchetes', wing: '#a8845a', tail: '#8f6e48', huppe: '#8a6a44', p: { b: '#e8cf9a', l: '#b8955a', sp: '#a07a4a', pat: 'rayures', wing: '#dcc08a', tail: '#dcc08a' }, m: { face: '#a8623a' } }],
  dinde: [
    { n: 'Blanche', b: '#fffaf3', l: '#d3c3b2', wing: '#f1e8dc', tail: '#f6efe4', tail2: '#e8dccb', tete: '#f2c6cc', face: '#ffd6dc', p: { b: '#fff1c4', l: '#d8c38a', wing: '#f5e6b0', tail: '#f5e6b0', tete: '#fff1c4', face: null } },
    { n: 'Bronzée', b: '#7d5c46', l: '#55392a', wing: '#5f4434', tail: '#6b4a36', tail2: '#f3e3c8', tete: '#d9b3b8', face: '#ccd8ea', dark: true, p: { b: '#e9d3a6', l: '#b99a6a', wing: '#dcc493', tail: '#dcc493', tete: '#e9d3a6', face: null, dark: false } }
  ],
  canard: [
    { n: 'Pékin', b: '#fffaf3', l: '#d3c3b2', wing: '#f3ebe0', tail: '#f3ebe0', tail2: '#c9b8a4', bec: '#f2a23d', patte: '#f2a23d', p: { b: '#ffe08a', l: '#d9a945', wing: '#ffd36a', tail: '#ffd36a' } },
    { n: 'Rouen', b: '#b98a5a', l: '#8a6038', sp: '#6e4a2c', pat: 'mouchetes', wing: '#a77a4c', tail: '#8a6038', bec: '#e8a23b', patte: '#f0a23a', p: { b: '#ffe08a', l: '#d9a945', pat: null, wing: '#ffd36a', tail: '#ffd36a' }, m: { b: '#d8d2ca', l: '#9e978e', pat: null, wing: '#b8b0a6', tail: '#3a3438', tete: '#3f8a5a', col: '#fffaf3', poitrine: '#9a5a44', bec: '#f2c94c', tail2: '#3a3438' } }
  ],
  oie: [{ n: 'Blanche', b: '#fffaf3', l: '#d3c3b2', wing: '#f1e8dc', tail: '#f1e8dc', bec: '#f2a23d', patte: '#f2a23d', p: { b: '#efe3a6', l: '#c4b47a', wing: '#e3d595', tail: '#e3d595' } }],
  pintade: [{ n: 'Grise perlée', b: '#5e6170', l: '#3c3e4a', sp: '#fffaf3', pat: 'perles', wing: '#6b6e7e', tail: '#4c4e5c', tete: '#ccd8ea', face: '#f3f0ea', barb: '#e8574d', dark: true, p: { b: '#b9946a', l: '#84653f', sp: '#e8d3b0', pat: 'rayures', wing: '#a8845a', tail: '#a8845a', tete: '#b9946a', face: null, dark: false } }],
  buffle: [{ n: 'Méditerranéenne (noire)', b: '#4d4650', l: '#2f2a31', muz: 'noir', ear: '#4d4650', tail: '#2f2a31', dark: true, sabot: '#2a2427' }],
  chevre: [{ n: 'Alpine', b: '#c8925c', l: '#93643a', sp: '#4a3a32', head: 'liste', chaussette: '#4a3a32', ear: '#c8925c', queue: '#4a3a32', barbe: '#93643a', muzC: '#f0d2c0' }],
  mouton: [{ n: 'Lacaune', b: '#f4e6dc', laine: '#fbf6ec', l: '#cdbfae', ear: '#f4e6dc', queue: '#fbf6ec', muzC: '#f6cfcf' }],
  cheval: [{ n: 'Bai', b: '#a8693e', l: '#7a4625', sp: '#fffaf3', head: 'liste', crin: '#3a2c28', chaussette: '#3a2c28', ear: '#a8693e', earIn: '#d79a8a', muzC: '#c99a78' }],
  ane: [{ n: 'Gris de Provence', b: '#aca39d', l: '#7b726c', crin: '#5e5550', ear: '#aca39d', earIn: '#e9d9cf', bout: '#4e4642', muzC: '#f3ece4' }],
  lapin: [{ n: 'Fauve de Bourgogne', b: '#e8b47a', l: '#b47e48', ear: '#e8b47a', earIn: '#f7bfc0', queue: '#fffaf3', sp2: '#fff6ea', pat: 'plastron' }],
  grenouille: [{ n: 'Verte', b: '#8cc068', l: '#5e8f44', belly: '#e9f2c8', gorge: '#f6f0c8' }],
  escargot: [{ n: 'Petit-gris', b: '#d9c3a3', l: '#a48a68', sp: '#c39260' }],
  cerf: [{ n: 'Élaphe', b: '#a8703f', l: '#7a4d28', ear: '#a8703f', queue: '#fffaf3', muzC: '#5a4238', p: { pat: 'points', sp: '#fff6e6' } }],
  renne: [{ n: 'Brun', b: '#9a8070', l: '#6c5446', sp2: '#f6efe4', ear: '#9a8070', queue: '#f6efe4', muzC: '#5a4238', chaussette: '#f1e8dc' }],
  daim: [{ n: 'Tacheté', b: '#c08048', l: '#8c5a2e', sp: '#fff6e6', pat: 'points', ear: '#c08048', queue: '#3a2c28', muzC: '#5a4238' }],
  chevreuil: [{ n: 'Roux', b: '#bf7440', l: '#8c5028', ear: '#bf7440', queue: '#fffaf3', muzC: '#5a4238', p: { pat: 'points', sp: '#fff6e6' } }],
  sanglier: [{ n: 'Brun', b: '#6e5c4e', l: '#463a30', sn: '#8f7868', crin: '#463a30', ear: '#6e5c4e', dark: true, sabot: '#2e2620', p: { b: '#a77d58', l: '#7a5636', sp: '#e8d3b0', pat: 'rayures', sn: '#c9a888', crin: '#7a5636', ear: '#a77d58', dark: false } }],
  lievre: [{ n: 'Brun', b: '#c49a6a', l: '#8c6640', ear: '#c49a6a', earIn: '#f0c0b8', bout: '#4a3a30', queue: '#fffaf3', sp2: '#f6ead8', pat: 'plastron' }],
  faisan: [{ n: 'Commun', b: '#c4a172', l: '#8f6e44', sp: '#7d5a36', pat: 'mouchetes', wing: '#b08d5e', tail: '#a8865a', m: { b: '#bb6a34', l: '#84461c', sp: '#3a2c28', pat: 'mouchetes', wing: '#c99a5a', tail: '#a8763f', tete: '#2f6b5a', face: '#e0564f', col: '#fffaf3' }, p: { b: '#e3cc98', l: '#b39a66', sp: '#a07a4a', pat: 'rayures', wing: '#d9c08a', tail: '#d9c08a' } }],
  perdrix: [{ n: 'Grise', b: '#aaa49b', l: '#76706a', sp: '#8a5a3a', pat: 'barres', wing: '#9a8a76', tail: '#a8643a', face: '#e8935a', m: { fer: '#8a4a2a' }, p: { b: '#d9c49a', l: '#a8905e', pat: 'rayures', sp: '#a07a4a', wing: '#cdb88a', tail: '#cdb88a', face: null } }],
  pigeon: [{ n: 'Ramier', b: '#a3a8b8', l: '#6e7384', wing: '#9198aa', tail: '#8a90a2', tail2: '#4e5262', poitrine: '#c8a2b0', neck: '#fffaf3', bec: '#f0b8a8', patte: '#e88a8a', m: { poitrine: '#c9909f', jabot: true }, p: { b: '#c9ccd6', l: '#8d91a0', neck: null, poitrine: null, wing: '#b8bccb', tail: '#b8bccb' } }],
  saumon: [
    { n: 'Atlantique', b: '#9fb3bd', belly: '#fbe1d6', l: '#6f8590', sp: '#4f5d66', pat: 'points', fin: '#8fa3ad' },
    { n: 'Argenté', b: '#8fb0cf', belly: '#f3f6f8', l: '#5f7f9c', fin: '#7f9fbe' },
    { n: 'Rouge', b: '#e0644f', belly: '#f6a58f', l: '#a8402f', fin: '#c9503e', head: '#7fa36a' },
    { n: 'Rose', b: '#a7b4ab', belly: '#f7c3c4', l: '#76857b', sp: '#55635a', pat: 'points', fin: '#97a59b' },
    { n: 'Arc-en-ciel', b: '#9aae8a', belly: '#fbf2e4', l: '#6c805e', sp: '#56664a', pat: 'points', band: '#ec8f93', fin: '#8fa37f' },
    { n: 'Fario', b: '#b49564', belly: '#f7e7c4', l: '#80653b', sp: '#c9503e', pat: 'rouges', fin: '#a3855a' },
    { n: 'Omble', b: '#6f7f74', belly: '#f4a46a', l: '#4b5950', sp: '#e9e2c8', pat: 'points', fin: '#e48a50' },
    { n: 'Doré', b: '#e6b546', belly: '#fbe7a8', l: '#b0832a', band: '#f08b6a', fin: '#e09a3a' },
    { n: 'Nacré', b: 'url(#leg-nacre)', belly: 'url(#leg-nacreVentre)', l: '#a99bc6', pat: 'opale', fin: 'url(#leg-opaleFin)' }
  ],
  truite: [{ n: 'Arc-en-ciel', b: '#9aae8a', belly: '#fbf2e4', l: '#6c805e', sp: '#56664a', pat: 'points', band: '#ec8f93', fin: '#8fa37f' }],
  thon: [{ n: 'Listao', b: '#5e7fa6', belly: '#e6edf4', l: '#3f5f86', sp: '#3f5f86', fin: '#4f6f96', pin: '#f2c94c' }],
  sardine: [{ n: 'Européenne', b: '#7fa6c4', belly: '#f0f4f7', l: '#56809e', band: '#c9d9e6', fin: '#9fb6c8' }],
  maquereau: [{ n: 'Commun', b: '#5f9ab0', belly: '#eef4f4', l: '#3e7486', sp: '#2a4e60', pat: 'vagues', fin: '#7aa6b6', pin: '#9ec3cf' }],
  hareng: [{ n: 'Atlantique', b: '#7f9fc0', belly: '#f2f5f8', l: '#58789a', fin: '#9ab0c8' }],
  anchois: [{ n: 'Européen', b: '#8fb6c0', belly: '#f2f6f6', l: '#5f8a96', band: '#dfe9ec', fin: '#a3c2ca' }],
  cabillaud: [{ n: 'Atlantique', b: '#b9a978', belly: '#f3ecd6', l: '#86784c', sp: '#7d6f45', pat: 'marbre', fin: '#a39462' }],
  lieu: [{ n: 'Lieu noir', b: '#7e8b84', belly: '#eef0ec', l: '#56625c', fin: '#6f7c75' }],
  merlan: [{ n: 'Commun', b: '#c4bdae', belly: '#f6f3ec', l: '#8f887a', sp: '#7a7366', pat: 'tache', fin: '#b3ab9b' }],
  lotte: [{ n: 'Baudroie', b: '#a8896a', belly: '#efe2cc', l: '#76593f', sp: '#6e5238', fin: '#98795a' }],
  eglefin: [{ n: 'Commun', b: '#a9aeb4', belly: '#f2f3f4', l: '#757b82', sp: '#3e3a40', pat: 'tache', fin: '#979ca3' }],
  raie: [{ n: 'Bouclée', b: '#c4a27c', l: '#8f6f4c', sp: '#8f6f4c', pat: 'marbre' }],
  rouget: [{ n: 'Barbet', b: '#ec8a7a', belly: '#fbe1d6', l: '#b85a4a', band: '#f2c45a', fin: '#e07a6a', barb: '#f2c45a' }],
  turbot: [{ n: 'Commun', b: '#a99878', l: '#77684c', sp: '#6e6046', pat: 'marbre', fin: '#9a896a' }],
  panga: [{ n: 'Commun', b: '#b4bcc4', belly: '#f4f6f7', l: '#7e8892', fin: '#a2acb6' }],
  tilapia: [{ n: 'Gris', b: '#9ea8a2', belly: '#eef0ec', l: '#6c7670', sp: '#7e8a84', pat: 'vagues', fin: '#8e9a94' }],
  carpe: [{ n: 'Commune', b: '#c9a45a', belly: '#f6e6c0', l: '#8f7032', sp: '#9a7a3c', pat: 'ecailles', fin: '#b8924a' }],
  merlu: [{ n: 'Européen', b: '#a3adb4', belly: '#f1f3f4', l: '#737e86', fin: '#93a0a8' }],
  sole: [{ n: 'Commune', b: '#c7a77d', l: '#94764e', sp: '#94764e', fin: '#b8966a' }],
  bar: [{ n: 'Européen', b: '#9eadb6', belly: '#f2f4f5', l: '#6d7d87', fin: '#8b9aa4' }],
  dorade: [{ n: 'Royale', b: '#b9c3c8', belly: '#f4f6f6', l: '#86939a', front: '#f2c45a', fin: '#a7b2b8' }],
  crevette: [{ n: 'Rose', b: '#ffad9a', l: '#d9786a' }],
  crabe: [{ n: 'Tourteau', b: '#ec8a5a', l: '#b85e38' }],
  homard: [{ n: 'Européen', b: '#5f7fb0', l: '#3e5a86' }],
  langoustine: [{ n: 'Commune', b: '#f6a88f', l: '#c97862' }],
  langouste: [{ n: 'Rouge', b: '#e8846a', l: '#b25640' }],
  ecrevisse: [{ n: 'de Louisiane', b: '#e0614f', l: '#a83e30' }],
  moule: [{ n: 'Bleue', b: '#3f4f72', l: '#2a3652', sp: '#6a7fa6', dark: true }],
  huitre: [{ n: 'Creuse', b: '#c4bcae', l: '#8f877a', sp: '#e8e2d6' }],
  stjacques: [{ n: 'Atlantique', b: '#f2c49a', l: '#c48e62', sp: '#e8a878' }],
  palourde: [{ n: 'Japonaise', b: '#d9c7a8', l: '#a08a66', sp: '#8f7656' }],
  coque: [{ n: 'Commune', b: '#efe2c8', l: '#b8a682', sp: '#c9b48a' }],
  bulot: [{ n: 'Commun', b: '#d9c7a8', l: '#a48e6a', sp: '#b89e76' }],
  oursin: [{ n: 'Violet', b: '#9a74b8', l: '#6e4e8c', sp: '#7d5a9e' }],
  poulpe: [{ n: 'Commun', b: '#e79a86', l: '#b86a58', sp: '#c4705e' }],
  calamar: [{ n: 'Commun', b: '#f2c4c4', l: '#c48f90', sp: '#e8a9aa' }],
  seiche: [{ n: 'Commune', b: '#d9c2a6', l: '#a68c6e', sp: '#efe2d0' }],
  autruche: [{ n: 'Noire', b: '#a0907e', l: '#6e6052', wing: '#8e7e6c', tail: '#8e7e6c', tete: '#e3c9b8', patte: '#e3b8a8', bec: '#e8c39a', m: { b: '#3e3a40', l: '#28252a', wing: '#fffaf3', tail: '#fffaf3', dark: true }, p: { b: '#c9b48e', l: '#94805c', sp: '#8a7652', pat: 'rayures', wing: '#bca67e', tail: '#bca67e', tete: '#d9c4a0' } }],
  renard: [{ n: 'Roux', b: '#ee8f48', l: '#b86226', ear: '#ee8f48', earIn: '#3a2c28', sp2: '#fffaf3', head: 'masque', chaussette: '#3a2c28' }],
  oiseau: [{ n: 'Mésange bleue', b: '#f2d36a', l: '#b89a3a', wing: '#6fa3d9', tail: '#5b8fc9', tete: '#fffaf3', face: '#5b93d6' }],
  abeille: [{ n: 'Abeille', b: '#ffd34d', l: '#c99a2e', sp: '#a8743a' }],
  tortue: [{ n: 'Verte', b: '#9fd1a8', l: '#5f9a6c', sp: '#6fae7f' }],
  hippo: [{ n: 'Doré', b: '#ffbd6a', l: '#d08a3a', sp: '#f6a24a' }],
  etoile: [{ n: 'Corail', b: '#ff9a6a', l: '#d9683c', sp: '#fff2e0' }],
  // Robes du compagnon (fiche 26, planches validées le 3/12 : docs/style/compagnons.html) : les mêmes pour toutes les
  // silhouettes d'une espèce (SILHOUETTES) ; des couleurs et des motifs, jamais une forme ; toutes gratuites. La première :
  // celle des parties commencées avant (Roux tigré, Sable).
  chat: [
    { n: 'Roux tigré', b: '#f4a85e', l: '#c4783a', sp: '#d9823a', pat: 'tigre', head: 'tigre', head2: 'masque', pat2: 'plastron', sp2: '#fffaf3', ear: '#f4a85e', chaussette: '#fffaf3' },
    { n: 'Tigré brun', b: '#b98b5e', l: '#7d5a3a', sp: '#6b4a30', pat: 'tigre', head: 'tigre', head2: 'masque', pat2: 'plastron', sp2: '#fff3e2', ear: '#b98b5e', chaussette: '#fff3e2' },
    { n: 'Tigré gris', b: '#a9a39b', l: '#6f675e', sp: '#5c544c', pat: 'tigre', head: 'tigre', head2: 'masque', pat2: 'plastron', sp2: '#f7f2ea', ear: '#a9a39b', chaussette: '#f7f2ea' },
    { n: 'Noir', b: '#3a3438', l: '#221e21', ear: '#3a3438', earIn: '#7a5a63', nez: '#6a5a60', sp2: '#4a4347', dark: true },
    { n: 'Blanc', b: '#fffdf8', l: '#c7b9aa', ear: '#fffdf8', sp2: '#fffdf8' },
    { n: 'Gris bleu', b: '#a7b1bd', l: '#77828f', ear: '#a7b1bd', earIn: '#c9a9b2', nez: '#8b95a3', sp2: '#c4ccd5' },
    { n: 'Crème', b: '#f6e3c4', l: '#c9a97e', sp: '#ecce9f', pat: 'tigre', head: 'tigre', sp2: '#fff6e6', ear: '#f6e3c4' },
    { n: 'Noir et blanc', b: '#fffdf8', l: '#b8aba0', sp: '#3a3438', sp2: '#fffdf8', pat: 'grandes', head: 'noire', ear: '#3a3438', queueC: '#3a3438', patteLoin: '#f1ebe3' },
    { n: 'Tricolore', b: '#fffdf8', l: '#c0a690', sp: '#f0a35a', sp3: '#3a3438', sp2: '#fffdf8', pat: 'calico', head: 'tache', ear: '#f0a35a', queueC: '#f0a35a' },
    { n: 'Écaille de tortue', b: '#3f3236', l: '#241b1e', sp: '#d98a45', sp3: '#9a5a32', sp2: '#4e3f43', pat: 'ecaille', head: 'ecaille', ear: '#3f3236', earIn: '#8a5a52', queueC: '#4a3a3e', nez: '#7a5a50', dark: true },
    { n: 'Siamois', b: '#f3e6d3', l: '#b39b80', pt: '#5f4537', ear: '#5f4537', earIn: '#8a6a58', head: 'points', queueC: '#5f4537', chaussette: '#6e5242', nez: '#7a5a4a', sp2: '#fbf3e8' }
  ],
  chien: [
    { n: 'Sable', b: '#e3b17f', l: '#a8744a', ear: '#a86c3c', sp2: '#fffaf3', pat: 'plastron', head: 'masque', chaussette: '#fffaf3' },
    { n: 'Doré', b: '#e2a65a', l: '#a26c30', ear: '#cf8c3f', sp2: '#fff0d6', pat: 'plastron', head: 'masque', plumes: '#eebc78' },
    { n: 'Crème', b: '#f5e2c4', l: '#c4a47c', ear: '#ecd2ab', sp2: '#fff8ec', pat: 'plastron', head: 'masque' },
    { n: 'Chocolat', b: '#8a5a3c', l: '#5a3824', ear: '#76492f', earTip: '#76492f', sp2: '#e3c3a3', pat: 'plastron', head: 'masque', earIn: '#c98b7f', dark: true },
    { n: 'Noir', b: '#3a3438', l: '#221e21', ear: '#2c272a', earTip: '#2c272a', sp2: '#4d4549', head: 'masque', earIn: '#7a5a63', dark: true },
    { n: 'Blanc', b: '#fffdf8', l: '#c7b9aa', ear: '#fffdf8', sp2: '#f6efe6' },
    { n: 'Noir et feu', b: '#3a3438', l: '#221e21', sp2: '#d99a5b', pat: 'plastron', head: 'masque', head2: 'sourcils', chaussette: '#d99a5b', ear: '#3a3438', earTip: '#3a3438', earIn: '#8a5a52', bout: '#d99a5b', dark: true },
    { n: 'Noir et blanc', b: '#2f2a2d', l: '#1d191b', sp2: '#fffdf8', pat: 'plastron', head: 'masque', head2: 'listeB', ear: '#2f2a2d', earTip: '#2f2a2d', earIn: '#6b4a52', chaussette: '#fffdf8', bout: '#fffdf8', dark: true },
    { n: 'Blanc taché', b: '#fffdf8', l: '#b9a796', sp: '#c9874a', sp2: '#fffdf8', pat: 'taches', head: 'tache', ear: '#c9874a', earTip: '#c9874a' },
    { n: 'Caille', b: '#fffdf8', l: '#b4a596', sp: '#3a3438', sp2: '#f1e8de', head: 'tache', pat: 'grandes', ear: '#3a3438', earTip: '#3a3438', earIn: '#c98b8f' },
    { n: 'Tricolore', b: '#d9a066', l: '#9c6a3a', sp3: '#3a3438', pat: 'selle', pat2: 'plastron', sp2: '#fffdf8', head: 'masque', head2: 'listeB', chaussette: '#fffdf8', ear: '#c48a4f', earTip: '#c48a4f', bout: '#fffdf8' },
    { n: 'Bleu merle', b: '#b8bfc8', l: '#6f7782', sp: '#3b3e46', sp2: '#fffdf8', pat: 'taches', pat2: 'plastron', head: 'tache', head2: 'listeB', ear: '#3b3e46', earTip: '#3b3e46', chaussette: '#fffdf8', bout: '#3b3e46' },
    { n: 'Rouge merle', b: '#e6c8ad', l: '#a77a58', sp: '#a8603c', sp2: '#fffdf8', pat: 'taches', pat2: 'plastron', head: 'tache', head2: 'listeB', ear: '#a8603c', earTip: '#a8603c', chaussette: '#fffdf8', bout: '#a8603c' },
    { n: 'Fauve et blanc', b: '#d79a5c', l: '#9a6634', sp2: '#fffdf8', pat: 'plastron', head: 'masque', head2: 'listeB', chaussette: '#fffdf8', ear: '#c4864a', earTip: '#c4864a', bout: '#fffdf8' },
    { n: 'Gris', b: '#a5a8ae', l: '#6c7076', sp2: '#eceef0', pat: 'plastron', head: 'masque', ear: '#8d9197', earTip: '#8d9197', chaussette: '#eceef0', bout: '#eceef0' }
  ]
};
/* ================= collection (fiche 01, temps 2 ; specs/01) ================= */
// Membres de chaque espèce de la collection, dans l'ordre de ses vignettes : femelle, mâle, petit ; adulte, bébé en mer
// (clés des dessins, FAMILLES dans dessin.js ; leur nom : NOM_MEMBRE). Une espèce = une famille : le veau est un membre
// de la famille de la vache, l'agneau et la brebis de celle du mouton. Chaque arrivée reçoit un membre au hasard, à
// chances égales ; un animal garde son membre pour toujours.
const MEMBRES = {
  poule: ['poule', 'coq', 'poussin'],
  vache: ['vache', 'taureau', 'veau'],
  cochon: ['truie', 'verrat', 'porcelet'],
  saumon: ['saumon', 'alevinSaumon'],
  dinde: ['dinde', 'dindon', 'dindonneau'],
  canard: ['cane', 'canard', 'caneton'],
  mouton: ['brebis', 'belier', 'agneau'],
  chevre: ['chevre', 'bouc', 'chevreau'],
  thon: ['thon', 'alevinThon'],
  sardine: ['sardine', 'alevinSardine'],
  maquereau: ['maquereau', 'alevinMaquereau'],
  cabillaud: ['cabillaud', 'alevinCabillaud'],
  colin: ['merlu', 'alevinMerlu'],
  sole: ['sole', 'alevinSole'],
  truite: ['truite', 'alevinTruite'],
  crevette: ['crevette', 'crevetteP'],
  crabe: ['crabe', 'crabeP'],
  moule: ['moule', 'mouleP'],
  huitre: ['huitre', 'huitreP'],
  poulpe: ['poulpe', 'poulpeP']
};
// Niveaux des robes et leurs chances (specs/01, « Rareté et tirage ») : courante, peu courante, rare, légendaire.
const NIVEAUX = { c: 0.6, p: 0.27, r: 0.1, l: 0.03 };
// Nom de chaque niveau, sur sa pastille (la même partout : fiche d'un animal, album, découverte, ⓘ des robes ; couleurs
// et symbole dans style.css, .niv-c… : courante verte avec un point, peu courante bleu lagon avec un losange, rare miel
// avec une étoile, légendaire nacrée avec des étoiles ; maquettes validées le 3/12).
const NIVEAU_NOM = { c: 'Courante', p: 'Peu courante', r: 'Rare', l: 'Légendaire' };
// Garanties discrètes, jamais annoncées : après 24 arrivées de suite sans robe rare ni légendaire, la suivante est rare ;
// après 29 animaux d'une espèce sans légendaire (compteur lancé à la sortie de sa légendaire), le 30e l'est. Coup de
// pouce : une robe sortie après l'inscription et jamais trouvée a une chance sur quatre à chaque arrivée de son espèce.
const GARANTIE = { rare: 24, legendaire: 29, pouce: 0.25 };
// La collection : ses robes dans l'ordre des numéros de l'album, chacune avec tous ses membres (MEMBRES), numéros qui se
// suivent. e : espèce ; n : nom de la robe dans ROBES (famille de dessin de l'espèce) ; niv : niveau (NIVEAUX) ;
// sortie : true = au lancement, 'AAAA-MM-JJ' = sortie plus tard (coup de pouce pour qui s'est inscrit avant), false =
// déclarée, pas encore sortie (pas encore dessinée : les légendaires arrivent avec la partie B). Une sortie s'ajoute
// toujours à la fin : on ne renumérote jamais, on ne retire rien. Contenu du lancement : 20 espèces, 80 vignettes.
// d : descriptif de la robe (docs/robes.md, textes validés, recopiés tels quels), lu sur la fiche de la robe (« Sa robe »,
// le petit livre) ; sans d, pas de livre. vie : durée de vie de la robe quand elle diffère de son espèce (VIE).
// surnom : facultatif, tiré de son histoire (docs/robes.md, recopié tel quel, article compris), sous le nom de la robe sur sa
// fiche ; sans surnom, rien à sa place.
const COLLECTION = [
  {
    e: 'poule',
    n: 'Rousse',
    niv: 'c',
    sortie: true,
    surnom: 'La chercheuse de trésors',
    d: "La poule Rousse est née en France en 1978, à l'Institut de Sélection Animale, d'un croisement entre plusieurs poules, dont la Rhode Island Red et la Leghorn blanche. Sa lointaine ancêtre, la poule sauvage des forêts d'Asie, pond une ou deux couvées par an ; l'humain a fait évoluer la Rousse pour qu'elle ponde presque chaque jour. Calme et facile à approcher, elle passe ses journées à gratter la terre à la recherche de sa nourriture. C'est aussi une mère attentive : en 2011, l'équipe de Joanne Edgar à l'université de Bristol a observé que lorsque ses poussins prennent peur, son cœur s'accélère et elle les appelle davantage."
  },
  {
    e: 'poule',
    n: 'Gauloise dorée',
    niv: 'p',
    sortie: true,
    surnom: "L'aventurière des airs",
    d: "La Gauloise dorée serait la plus ancienne poule de France, et ses plumes d'or, de roux et de noir ressemblent à celles du coq doré, l'ancêtre sauvage de toutes les poules. Elle a gardé de lui un goût de liberté : elle s'envole sans peine. Presque disparue après la Seconde Guerre mondiale, elle a été sauvée par des éleveurs passionnés. On dit que son coq est devenu le symbole de la France grâce au latin, où « gallus » voulait dire « coq » et « Gaulois ». Et ce coq sait partager : en 1994, Christopher Evans et Peter Marler ont montré qu'il lance un appel bien à lui en trouvant à manger, plus encore si une poule est là."
  },
  {
    e: 'poule',
    n: 'Soie',
    niv: 'r',
    sortie: true,
    surnom: "La conteuse de l'œuf",
    d: "La poule Soie vient d'Asie, sans doute de Chine ; on raconte que Marco Polo, de retour de voyage, parlait déjà de poules qui avaient « des poils comme les chats ». Ses plumes ne s'accrochent pas entre elles et lui font un doux pelage de duvet, sous lequel elle cache une peau noire ; elle a aussi des oreilles bleues et cinq doigts à chaque patte. L'humain l'a surtout gardée pour sa beauté. C'est une couveuse si dévouée qu'elle accepte de couver les œufs des autres. Avant même l'éclosion, la mère et ses petits se parlent : en 1983, Razvan Tuculescu et son équipe, à New York, ont entendu la poule et ses poussins encore dans l'œuf se répondre."
  },
  {
    e: 'poule',
    n: 'Myrtille',
    niv: 'l',
    sortie: true,
    surnom: 'La gourmande des bois',
    d: "On raconte que la poule Myrtille passa tout un été dans un bois de myrtilles, à picorer les baies les plus mûres. À l'automne, ses plumes avaient pris la couleur des fruits : un violet profond, semé de petits pois blancs comme des gouttes de rosée. Ses ailes sont restées lavande, sa queue bleu ciel, et sa crête a pris un joli rose bonbon ; le coq, lui, porte une collerette lavande. Ses poussins naissent tout lilas, et leurs pois n'apparaissent qu'en grandissant. Elle n'existe que dans les légendes de Tölli, mais chaque baie qui mûrit au soleil garde un peu d'elle."
  },
  {
    e: 'vache',
    n: 'Holstein',
    niv: 'c',
    sortie: true,
    surnom: 'La petite génie au cœur battant',
    d: "La Holstein vient du nord de l'Europe, entre la Frise, aux Pays-Bas, et le Holstein, en Allemagne. On la reconnaît à sa grande silhouette et à sa robe pie noire, aux taches bien dessinées. Au fil des générations, l'humain l'a fait évoluer pour le lait, puis l'a croisée en France avec des Holstein venues d'Amérique. Là-bas, tout avait commencé en 1852 avec une seule vache, arrivée à Boston avec un capitaine hollandais. Et elle aime apprendre : en 2004, Kristin Hagen et Donald Broom, de l'université de Cambridge, ont vu le cœur de jeunes Holstein s'accélérer quand elles comprenaient enfin comment ouvrir une barrière."
  },
  {
    e: 'vache',
    n: 'Aubrac',
    niv: 'p',
    sortie: true,
    surnom: 'La belle des estives',
    d: "L'Aubrac vient du plateau du même nom, au cœur du Massif central. On la reconnaît à sa robe couleur de blé, à ses cornes en lyre et à ses yeux cerclés de noir, comme maquillés. Après avoir reculé face aux croisements dans les années 1960, elle a été relancée par des passionnés. Chaque fin mai, sa montée vers les pâturages d'été est une fête : les troupeaux traversent les villages parés de fleurs et de cloches. Comme toutes les vaches, elle reconnaît les siens à la voix : en 2015, Mónica Padilla de la Torre, de l'université de Nottingham, a montré que chaque vache et chaque veau ont un appel bien à eux."
  },
  {
    e: 'vache',
    n: 'Highland',
    niv: 'r',
    sortie: true,
    surnom: 'La câline à frange',
    d: "La Highland vient des montagnes et des îles de l'ouest de l'Écosse. On la reconnaît à ses longues cornes, à son épais manteau de poils et à la frange qui lui couvre les yeux, que les Écossais appellent le « dossan ». Une petite lignée noire des îles et une grande lignée rousse des montagnes ont été réunies en une seule en 1885. Là-bas, un troupeau de Highland s'appelle une « fold », du nom des abris de pierre où elles passaient les nuits d'hiver. Comme toutes les vaches, elle aime les caresses sous le cou : en 2008, Claudia Schmied et Susanne Waiblinger, à Vienne, ont vu des vaches ainsi caressées tendre le cou et laisser pendre leurs oreilles."
  },
  {
    e: 'vache',
    n: 'Pastel',
    niv: 'l',
    sortie: true,
    surnom: "La fille de l'arc-en-ciel",
    d: "On raconte qu'une nuit d'été, une vache s'endormit dans un pré, au pied d'un arc-en-ciel. Au matin, sa robe blanc crème était semée de taches aux couleurs d'une boîte de peinture, rose tendre, bleu ciel, jaune doux et vert pâle ; ses oreilles avaient pris le bleu, et sa queue le rose. Depuis, dit la légende, une vache Pastel apparaît de temps en temps, là où l'on prend soin des animaux avec tendresse. Elle aime les fleurs des champs et les longues siestes au soleil. Personne n'en a jamais vu dans la réalité : elle ne vit que dans les sanctuaires de Tölli, et peut-être dans vos rêves."
  },
  {
    e: 'cochon',
    n: 'Large White',
    niv: 'c',
    sortie: true,
    surnom: 'La futée au miroir',
    d: "La Large White vient du Yorkshire, en Angleterre, où l'humain a croisé les grands cochons blancs du pays avec de petits cochons de Chine. On la reconnaît à sa robe toute blanche, à sa peau rose, à ses oreilles droites. L'humain l'a fait évoluer pour qu'elle grandisse vite, et elle est devenue l'un des cochons les plus répandus au monde. En 1852, des cochons du tisserand Joseph Tuley furent jugés trop petits pour être des Large White : les juges créèrent pour eux une nouvelle lignée, la Middle White. Elle apprend vite : en 2009, Donald Broom, de l'université de Cambridge, a vu des cochons apprendre en quelques heures à se servir d'un miroir pour trouver de la nourriture cachée."
  },
  {
    e: 'cochon',
    n: 'Duroc',
    niv: 'p',
    sortie: true,
    surnom: 'La reine du flair',
    d: "La Duroc est née aux États-Unis vers 1850, de deux lignées de cochons roux. On la reconnaît à sa robe rousse, du blond doré à l'acajou, et à ses oreilles qui retombent vers l'avant. C'est l'un des cochons les plus calmes, et son nom vient, dit-on, d'un célèbre cheval de course. En 2012, la truie Duroc T. J. Tabasco est devenue le premier cochon dont on a lu tous les gènes, et l'on y a trouvé plus de gènes de l'odorat que chez aucun autre mammifère étudié. Sa voix dit ce qu'elle ressent : en 2022, Elodie Briefer, de l'université de Copenhague, a montré que les grognements courts des cochons sont des grognements heureux."
  },
  {
    e: 'cochon',
    n: 'Cul noir du Limousin',
    niv: 'r',
    sortie: true,
    surnom: 'La chanteuse de la tétée',
    d: "La Cul noir vient du Limousin, autour de Saint-Yrieix-la-Perche, où on la connaît depuis le XVIe siècle. On la reconnaît à son corps blanc et trapu, et aux deux grandes plaques noires qui couvrent sa tête et sa croupe, d'où son nom. Robuste et douce, elle a été délaissée pour des cochons qui grandissent plus vite, au point de presque disparaître. On raconte qu'en 1973, quand l'humain voulut s'en passer, des éleveurs continuèrent en secret à faire naître des petits Cul noir, et la sauvèrent. C'est une mère attentive : en 1993, Bo Algers, de l'université suédoise des sciences agricoles, a décrit comment la truie appelle ses petits à la tétée par des grognements rythmés, de plus en plus rapides."
  },
  {
    e: 'cochon',
    n: 'Fleuri',
    niv: 'l',
    sortie: true,
    surnom: 'Le bouquet vivant',
    d: "On raconte que le cochon Fleuri aimait faire la sieste dans un champ de bleuets, au cœur de l'été. Un matin, il se réveilla tout couvert de fleurs bleues : des corolles, des volutes et de petits points semés sur sa peau blanc crème, comme si les bleuets l'avaient dessiné pendant son sommeil. Deux fins traits bleus soulignent son ventre, et une petite fleur s'est posée pour toujours sur son front. Depuis, les papillons le prennent parfois pour un bouquet et viennent se poser sur son dos. Il n'existe que dans les légendes de Tölli, mais chaque champ de bleuets garde un peu de lui."
  },
  {
    e: 'saumon',
    n: 'Atlantique',
    niv: 'c',
    sortie: true, vie: 13,
    surnom: 'Le sauteur de cascades',
    d: "Le saumon Atlantique naît dans les rivières d'Europe et d'Amérique du Nord, puis part grandir en mer, parfois jusqu'au large du Groenland. On le reconnaît à sa robe d'argent, semée de petites taches noires. Depuis les années 1970, il est aussi élevé, et l'humain l'a fait évoluer en Norvège pour qu'il grandisse vite, à partir de saumons de nombreuses rivières sauvages. Son nom viendrait, dit-on, du latin « salire », sauter, pour ses bonds par-dessus les cascades. Et il sait rentrer chez lui : en 2022, Tormod Haraldstad et son équipe, en Norvège, ont confirmé que les jeunes saumons retiennent l'odeur de chaque étape de leur descente vers la mer, pour retrouver leur rivière une fois adultes."
  },
  {
    e: 'saumon',
    n: 'Rose',
    niv: 'p',
    sortie: true, vie: 2,
    surnom: 'Le bossu du Pacifique',
    d: "Le saumon Rose vit dans le nord du Pacifique, où il est le plus petit et le plus nombreux des saumons. Argenté en mer, le mâle se pare d'une bosse sur le dos quand il remonte sa rivière, d'où son surnom de « saumon à bosse ». Sa vie est réglée comme une horloge : les saumons Roses des années paires ne rencontrent jamais ceux des années impaires. Dans les années 1950, l'humain l'a fait venir en Russie, sur la péninsule de Kola, et il remonte jusqu'en Norvège. Il naît avec une boussole : en 2020, Nathan Putman et son équipe ont montré que les jeunes saumons Roses, avant d'avoir vu la mer, s'orientent grâce au champ magnétique de la Terre."
  },
  {
    e: 'saumon',
    n: 'Rouge',
    niv: 'r',
    sortie: true, vie: 8,
    surnom: 'Le voyageur en habit rouge',
    d: "Le saumon Rouge vit dans le nord du Pacifique et naît près des lacs, où les jeunes grandissent parfois plusieurs années avant de gagner la mer. Bleu argenté dans l'océan, il devient rouge vif, la tête verte, quand il remonte vers sa rivière. Son nom anglais, « sockeye », vient de « suk-kegh », « poisson rouge » dans une langue des peuples du fleuve Fraser, au Canada. Certains ne voient jamais la mer : ces kokanees passent toute leur vie dans un lac. Et il ne voyage pas seul : en 2015, Nolan Bett et Scott Hinch, au Canada, ont montré que quand il ne sent plus l'odeur de sa rivière, il se laisse guider par celle des autres saumons Rouges."
  },
  {
    e: 'saumon',
    n: 'Nacré',
    niv: 'l',
    sortie: true,
    surnom: 'Le guide de pleine lune',
    d: "On raconte que, loin au large, vit un saumon dont les écailles brillent comme l'intérieur d'un coquillage, du rose tendre au bleu pâle. Sur ses flancs ondulent des rubans de couleurs douces, rose, pêche, vert d'eau, bleu et lilas, et ses nageoires ont les teintes d'un arc-en-ciel. La légende dit qu'il remonte les rivières les nuits de pleine lune, et que les autres saumons le suivent, guidés par sa lueur. Là où il passe, les galets s'illuminent un instant, puis tout redevient calme. Il n'existe que dans les légendes de Tölli, mais quand la rivière scintille sous la lune, on aime croire qu'il n'est pas loin."
  },
  {
    e: 'dinde',
    n: 'Blanche',
    niv: 'c',
    sortie: true,
    surnom: 'La dormeuse des branches',
    d: "La dinde descend d'un grand oiseau sauvage d'Amérique du Nord, apprivoisé au Mexique bien avant l'arrivée des Européens, d'abord pour ses plumes. En Europe, on la croyait venue des Indes : on l'appela « poule d'Inde », puis « dinde ». Au siècle dernier, l'humain a fait évoluer la dinde Blanche pour qu'elle grandisse vite, avec un plumage tout blanc. Son ancêtre sauvage, aux plumes cuivrées, s'envole chaque soir jusqu'aux branches des arbres pour y dormir à l'abri. Elle connaît ses compagnons : en 2003, T. Buchwalder et B. Huber-Eicher, en Suisse, ont montré que les dindes savent distinguer les membres de leur groupe des inconnus."
  },
  {
    e: 'canard',
    n: 'Pékin',
    niv: 'c',
    sortie: true,
    surnom: 'Le petit philosophe',
    d: "Le canard Pékin vient de Chine, où l'humain apprivoise le canard colvert depuis des millénaires. On le reconnaît à son plumage blanc crème et à son bec orange vif. L'humain l'a fait évoluer pour qu'il grandisse vite ; il est arrivé à New York en 1873 : une poignée de canards, rescapés d'un long voyage, dont descendent presque tous ceux d'Amérique. À sa naissance, un caneton suit la première chose qu'il voit bouger, d'ordinaire sa mère. En 2016, à Oxford, Antone Martinho et Alex Kacelnik ont fait suivre à des canetons deux objets identiques, puis leur ont proposé deux nouveaux objets identiques ou deux objets différents : ils ont choisi les identiques, signe qu'ils avaient compris l'idée de « pareil »."
  },
  {
    e: 'mouton',
    n: 'Lacaune',
    niv: 'c',
    sortie: true,
    surnom: 'La physionomiste',
    d: "La Lacaune vient du sud du Massif central, sur des plateaux de calcaire froids l'hiver et brûlants l'été. On la reconnaît à sa toison blanche, à sa tête fine sans cornes, et à son cou et ses pattes couverts de fins poils blancs plutôt que de laine. L'humain l'a créée en réunissant plusieurs lignées locales, puis l'a fait évoluer pour le lait ; c'est aujourd'hui la brebis la plus nombreuse de France. En 2017, à Cambridge, Jenny Morton et son équipe ont appris à des brebis à reconnaître sur des photos le visage de personnes célèbres, comme Barack Obama. Elles les reconnaissaient même vus de biais, et ont reconnu du premier coup la photo de la personne qui s'occupait d'elles."
  },
  {
    e: 'chevre',
    n: 'Alpine',
    niv: 'c',
    sortie: true,
    surnom: 'La créative des Alpes',
    d: "L'Alpine vient des montagnes des Alpes, entre la Suisse et la France. On la reconnaît à sa robe chamoisée, couleur du chamois : un pelage fauve, une raie noire le long du dos et des marques noires sur la tête et les pattes. Au début du XXe siècle, l'humain l'a répandue dans toute la France et l'a fait évoluer pour le lait. Le chercheur Christian Nawroth décrit les chèvres comme « créatives » et « attentives ». En 2018, dans un refuge pour chèvres en Angleterre, avec Alan McElligott, il leur a montré deux photos du même inconnu, l'une souriante, l'autre en colère : les chèvres sont allées plus volontiers vers le visage souriant."
  },
  {
    e: 'thon',
    n: 'Listao',
    niv: 'c',
    sortie: true,
    surnom: 'Le nageur infatigable',
    d: "Le thon Listao parcourt en bancs immenses les mers chaudes du monde entier. On le reconnaît à son dos bleu sombre et aux rayures foncées qui courent sous son ventre, d'où son nom officiel en français, la bonite à ventre rayé. Il ne s'arrête jamais de nager : c'est en avançant qu'il fait passer dans ses branchies l'eau qui le fait respirer. En pleine mer, des foules de thons Listao se rassemblent sous tout ce qui flotte, un tronc d'arbre ou même un requin-baleine. En 2000, les chercheurs Pierre Fréon et Laurent Dagorn ont proposé une explication : dans l'immensité de l'océan, ces objets leur serviraient de lieu de rendez-vous pour se retrouver et former de plus grands bancs."
  },
  {
    e: 'sardine',
    n: 'Européenne',
    niv: 'c',
    sortie: true,
    surnom: 'La danseuse de nuit',
    d: "La sardine Européenne vit en bancs serrés en Méditerranée et dans l'Atlantique. On la reconnaît à son dos vert-bleu, à ses flancs argentés et à la rangée de petites taches sombres qui les décore. Le jour, elle reste en profondeur ; la nuit, elle remonte vers la surface pour se nourrir. Son nom viendrait de la Sardaigne, dont les Grecs de l'Antiquité avaient remarqué les eaux pleines de sardines. Le long de ses flancs court une « ligne latérale », un sens qui perçoit les moindres mouvements de l'eau : en 1980, Brian Partridge et Tony Pitcher ont montré que c'est grâce à elle que chaque poisson d'un banc suit la vitesse et la direction de ses voisins."
  },
  {
    e: 'maquereau',
    n: 'Commun',
    niv: 'c',
    sortie: true,
    surnom: 'Le marathonien des mers',
    d: "Le maquereau Commun parcourt l'Atlantique Nord, la Méditerranée et la mer Noire en bancs rapides et serrés. On le reconnaît à son dos bleu acier, rayé de lignes noires ondulées, et à son ventre d'argent. Contrairement à la plupart des poissons, il n'a pas de poche d'air pour flotter : il nage donc sans arrêt, de jour comme de nuit. Pour se nourrir, son banc avance bouches grandes ouvertes, comme un grand tamis vivant. En 2015, Culum Brown, de l'université Macquarie, en Australie, a relu des centaines d'études sur les poissons : elles montrent qu'ils ont une très bonne mémoire, qu'ils se reconnaissent entre eux et qu'ils apprennent les uns des autres."
  },
  {
    e: 'cabillaud',
    n: 'Atlantique',
    niv: 'c',
    sortie: true,
    surnom: 'Le chanteur des profondeurs',
    d: "Le cabillaud Atlantique vit près du fond, dans les eaux froides de l'Atlantique Nord. On le reconnaît à sa robe tachetée de brun, qui se fond dans le sable, et à la ligne pâle qui court le long de ses flancs. Sous son menton pend un petit barbillon couvert de papilles du goût : en nageant au ras du fond, il goûte le sol pour trouver sa nourriture. Il sait aussi se faire entendre : en faisant vibrer sa poche d'air avec des muscles, il pousse de petits grognements. En 1961, Vivien Brawn a écouté des cabillauds dans un grand aquarium : pendant sa parade, le mâle grogne, et ces sons aident la femelle à lui répondre et à monter le rejoindre."
  },
  {
    e: 'colin',
    n: 'Européen',
    niv: 'c',
    sortie: true,
    surnom: 'Le noctambule',
    d: "Le merlu Européen vit dans l'Atlantique, de la Norvège à la Mauritanie, ainsi qu'en Méditerranée. Son corps est élancé et sa grande bouche est garnie de longues dents recourbées ; l'intérieur de sa bouche est tout noir. Le jour, il reste près du fond ; la nuit, il le quitte et monte en pleine eau. Son nom vient du latin et veut dire « brochet de mer ». En 2016, pour savoir si un poisson peut reconnaître un visage, Cait Newport a appris à des poissons-archers, qui montrent leur choix en crachant un jet d'eau, à choisir la photo d'une même personne : ensuite, parmi des dizaines de visages inconnus, ils retrouvaient le plus souvent celui qu'ils connaissaient."
  },
  {
    e: 'sole',
    n: 'Commune',
    niv: 'c',
    sortie: true,
    surnom: 'La petite camouflée',
    d: "La sole Commune vit sur les fonds sableux de l'Atlantique et de la Méditerranée. Comme tous les poissons plats, elle naît avec un œil de chaque côté de la tête ; puis, quand elle mesure à peine plus d'un centimètre, l'un de ses yeux glisse pour rejoindre l'autre sur le côté droit. Le jour, elle reste enfouie dans le sable, les yeux dehors, et sa face brune change de teinte pour se fondre dans le fond. Son nom vient du latin et veut dire « sandale ». En 1995, Robert Batty et son équipe ont filmé de jeunes soles dans le noir : elles trouvaient leur nourriture à l'odeur et au toucher, là où les jeunes plies avaient surtout besoin de voir."
  },
  {
    e: 'truite',
    n: 'Arc-en-ciel',
    niv: 'c',
    sortie: true,
    surnom: 'La hardie au cœur prudent',
    d: "La truite Arc-en-ciel est née dans les rivières froides de la côte Pacifique de l'Amérique du Nord. Elle doit son nom à la bande rose qui court le long de ses flancs, sur un corps vert-bleu semé de petits points noirs. L'humain l'a emmenée loin de chez elle : elle vit aujourd'hui sur tous les continents, sauf l'Antarctique. Certaines partent grandir en mer, où elles deviennent argentées et perdent leur bande rose. En 2006, Lynne Sneddon et son équipe ont posé des briques de Lego près de truites : les hardies venaient les voir en quelques minutes, les timides en plus de dix, et les hardies qui avaient regardé des timides devenaient plus prudentes à leur tour."
  },
  {
    e: 'crevette',
    n: 'Rose',
    niv: 'c',
    sortie: true,
    surnom: 'La petite oreille fine',
    d: "La crevette Rose, qu'on appelle aussi « bouquet », vit sur les côtes rocheuses de l'Atlantique et de la Méditerranée, parmi les algues et les herbiers. Son corps presque transparent est rayé de fines lignes rouge-brun, et ses pattes sont cerclées de jaune vif. Elle entend les sons de l'eau aussi bien que bien des poissons, grâce à de minuscules grains de sable logés à la base de ses antennes. La femelle porte ses œufs accrochés sous son ventre, jusqu'à plusieurs milliers à la fois. En 1996, Guillermo Guerao et son collègue ont filmé des crevettes bouquet en laboratoire : même loin de la mer, elles restaient calmes le jour et s'animaient la nuit, au rythme de leur horloge intérieure."
  },
  {
    e: 'crabe',
    n: 'Tourteau',
    niv: 'c',
    sortie: true,
    surnom: 'Le veilleur des rochers',
    d: "Le crabe Tourteau vit sur les fonds rocheux de l'Atlantique, de la Norvège au Portugal. Sa carapace ovale, brun-rouge, est bordée de petits festons arrondis, et ses grosses pinces se terminent par des pointes noires. Le jour, il reste caché sous les rochers ou enfoui dans le sable ; la nuit, il sort chercher sa nourriture. Jeune, il grandit près du rivage, puis gagne le large au bout de quelques années. En 2013, Ewan Hunter et son équipe ont collé de petits enregistreurs sur la carapace de femelles, puis les ont relâchées : beaucoup ont voyagé vers l'ouest de la Manche, puis sont restées presque immobiles pendant environ six mois, à couver leurs œufs."
  },
  {
    e: 'moule',
    n: 'Bleue',
    niv: 'c',
    sortie: true,
    surnom: 'La petite tisserande',
    d: "La moule Bleue vit en grandes colonies sur les côtes de l'Atlantique Nord, là où la marée va et vient. Sa coquille bleu-noir cache un intérieur nacré, bordé de bleu. Après avoir dérivé au gré des courants quand elle était toute petite, elle s'accroche aux rochers, et parfois aux autres moules, par de fins fils très solides qu'elle fabrique elle-même. Pour se nourrir, elle filtre l'eau de mer, ce qui aide à la garder plus propre. En 2011, Monique de Jager et son équipe ont filmé de jeunes moules dans un bassin : elles avançaient à petits pas, avec de temps en temps un plus long trajet, et dessinaient ensemble de petits groupes réguliers où chacune vivait mieux."
  },
  {
    e: 'huitre',
    n: 'Creuse',
    niv: 'c',
    sortie: true,
    surnom: "L'oreille des marées",
    d: "L'huître Creuse est née sur les côtes du Japon ; au début des années 1970, l'humain l'a fait venir en France. Sa coquille épaisse et rugueuse, feuilletée comme des vagues, est souvent blanchâtre, rayée de violet. Toute petite, elle choisit un rocher et s'y colle pour toujours grâce à une sorte de ciment qu'elle fabrique elle-même. Elle commence le plus souvent sa vie en mâle, devient femelle plus tard, et peut redevenir mâle quand la nourriture se fait rare. En 2017, Jean-Charles Massabuau et son équipe, à Bordeaux, ont fait écouter des sons sous l'eau à des huîtres : elles refermaient leur coquille aux sons graves, comme ceux des vagues, qui pourraient les aider à sentir la marée monter."
  },
  {
    e: 'poulpe',
    n: 'Commun',
    niv: 'c',
    sortie: true,
    surnom: 'Le magicien aux trois cœurs',
    d: "Le poulpe Commun vit dans les mers tempérées, parmi les rochers du fond, et sort surtout la nuit. Il a trois cœurs et un sang bleu, et ses huit bras portent chacun deux rangées de ventouses, qui lui servent à toucher et à goûter. En un instant, il change la couleur et même la texture de sa peau, pour se fondre dans le décor ou selon son humeur. La femelle veille seule sur ses œufs : elle les nettoie du bout des bras et leur envoie des jets d'eau fraîche. En 2006, Michael Kuba et son équipe ont donné deux jouets en plastique à des poulpes : après les avoir explorés quelques jours, beaucoup se sont mis à jouer avec."
  }
];
// Durée de vie naturelle de chaque espèce, en années (docs/sources.md, « Durées de vie » ; seul chiffre de la fiche de la
// robe, sans aucune comparaison) ; une robe peut avoir la sienne (vie, COLLECTION : les trois saumons). Une robe
// légendaire est immortelle (« Immortel », décision de la porteuse du 4/12). Sans chiffre, pas de ligne.
const VIE = {
  vache: 20, poule: 20, cochon: 20, saumon: 13, dinde: 13, canard: 29, mouton: 22, chevre: 20, thon: 12, sardine: 15,
  maquereau: 17, cabillaud: 25, colin: 20, sole: 27, truite: 11, crevette: 5, crabe: 30, moule: 24, huitre: 7, poulpe: 2
};
const COMP_HI = [
  'Bonsoir ! Quel plaisir de te voir.',
  'Te voilà ! Tout le monde t\'attendait.',
  'Bonsoir ! Tout est calme ce soir.',
  'Coucou ! On t\'a gardé une place.',
  'Bonsoir ! Les étoiles sont jolies.',
  // Fiche 29 (maquettes validées le 20/12) : un compagnon plus chaleureux.
  'Bonsoir ! Raconte-moi ta journée !',
  "Coucou ! J'avais hâte de te voir !",
  'Te voilà ! Ma soirée préférée commence.'
];
// Nouvelles au retour après au moins 2 jours d'absence (fiche 11, point 7 ; textes validés le 29/11) : une chose vraie,
// sans effet sur le jeu (rien ne se passe pendant l'absence) : deux amis ({a}, {b}), sinon un animal ({n}), sinon le
// compagnon seul (nouvelleRetour, regles.js). Plusieurs phrases (retour du 20/12) : une par jour, à tour de rôle, jamais
// la même deux jours de suite ; avec des amis, un jour une amitié, le lendemain un animal. Valables sur terre et sous la
// mer, sans accord au genre.
// Le début « Te revoilà ! » est à part : la page de fête du retour (BONUS_JOUR) donne la nouvelle sans lui.
const RETOUR = {
  salut: 'Te revoilà ! ',
  amis: [
    '{a} et {b} ont joué ensemble.',
    '{a} et {b} ont fait la sieste côte à côte.',
    '{a} et {b} ont fait une longue balade.',
    '{a} et {b} ont fait la course.',
    '{a} et {b} ont exploré chaque recoin.',
    "{a} et {b} ont bavardé tout l'après-midi.",
    '{a} et {b} ont partagé un bon goûter.',
    '{a} et {b} se sont fait plein de câlins.',
    '{a} et {b} ont inventé un nouveau jeu.',
    '{a} et {b} ont admiré les décors ensemble.'
  ],
  animal: [
    '{n} a fait de belles siestes.',
    '{n} a exploré chaque recoin.',
    '{n} a fait une longue balade.',
    '{n} a trouvé un coin tout douillet.',
    '{n} a joué toute la journée.',
    '{n} a fait de jolis rêves.',
    '{n} a beaucoup pensé à toi.',
    "{n} t'attendait avec impatience.",
    '{n} a profité de la douce lumière.',
    '{n} a gardé ta place bien au chaud.',
    '{n} a fait de jolies découvertes.',
    '{n} a dansé de joie.',
    "{n} s'est fait un nouveau coin préféré.",
    '{n} a bien profité du calme.',
    '{n} a fait de belles rencontres.',
    '{n} a passé de doux moments.'
  ],
  // Le compagnon seul, sans animal sauvé ; sur la page de fête du retour, BONUS_JOUR.retour.seul.
  seul: [
    "J'ai bien gardé ton monde.",
    "J'ai veillé sur ton monde.",
    "J'ai fait de belles siestes en t'attendant.",
    "J'ai exploré chaque recoin.",
    "J'ai pensé fort à toi.",
    'Tout est resté bien tranquille.'
  ]
};
// Bonus du jour (fiche 25, maquettes validées le 20/12 : https://claude.ai/artifact/PsJMoGDYAFAwBCRspuYZm7) : à la première
// ouverture de chaque journée (sauf le jour de l'inscription), COINS.jour pièces et un mot du compagnon. Une page de fête
// au retour après au moins 2 jours sans ouvrir l'app, et le lundi ; une bulle les autres jours. Titres, phrases et
// couleurs tirés comme un paquet de cartes (paquet, regles.js) : jamais deux fois de suite la même chose. Au « tu »,
// neutres, 10 mots au plus, jamais sur ce qui a été mangé ni sur l'absence elle-même. Les teintes : style.css
// ([data-teinte]), hors des couleurs des niveaux de rareté.
const BONUS_JOUR = {
  bulle: [
    "Bonjour ! J'ai trouvé ces pièces pour toi.",
    'Quel plaisir de te voir ! Voici pour toi.',
    'Ta visite me fait chaud au cœur !',
    'Coucou ! Une petite trouvaille pour toi.',
    'Tout le monde est heureux de te voir !',
    "Te voilà ! J'ai gardé ceci pour toi.",
    'Chaque visite compte. Voici pour toi !',
    'Merci de passer nous voir !',
    'Ta présence illumine ma journée !',
    'Coucou ! Un petit trésor pour toi.',
    "Regarde ce que j'ai déniché !",
    'Tes animaux te font un grand coucou !',
    'Une petite surprise, juste pour toi.',
    "Je t'attendais avec ma trouvaille !",
    'Ton refuge sourit de te voir !',
    'Un petit cadeau pour bien commencer !',
    'Ensemble, tout est plus doux.',
    "Tiens, c'est pour toi !",
    'Tu fais de ce monde un bel endroit.',
    'Hop, quelques pièces pour ta collection !'
  ],
  retour: {
    titres: ['Te revoilà !', 'Bon retour !', 'Quelle belle surprise !', 'Hourra, te voilà !', 'Bienvenue à la maison !', 'Quel bonheur !'],
    phrases: [
      'Quelle joie de te revoir !',
      'Quelle belle surprise de te voir !',
      'Hourra ! Tout le monde fait la fête !',
      'Ton monde rayonne de te retrouver !',
      'Les animaux sautent de joie !',
      'Mon cœur fait des bonds de joie !',
      "Te voir, c'est le plus beau des cadeaux !",
      "On t'a préparé un accueil de fête !",
      'Toute la prairie danse de bonheur !',
      'Quelle chance de passer ce moment ensemble !',
      'Ta visite est un vrai rayon de soleil !',
      'Bienvenue chez toi, dans ton refuge !'
    ],
    // Seconde ligne : la nouvelle vraie de RETOUR (amis, siestes) ; sans animal sauvé, celle-ci.
    seul: [
      'Ton monde est tout content de te retrouver.',
      'Tout ton monde se réjouit de te revoir.',
      'Ton refuge t\'attendait avec le sourire.',
      'Ici, tout respire la joie de ton retour.'
    ]
  },
  lundi: {
    titres: ['Bonne semaine !', 'Joli lundi !', 'Une semaine toute neuve !', "C'est reparti !", "Hourra, c'est lundi !", 'Belle semaine à toi !'],
    // Deux phrases tirées du même paquet : la première en gras, la seconde dessous.
    phrases: [
      'Une semaine toute neuve, rien que pour nous !',
      'Ensemble, cette semaine sera belle !',
      'Quel bonheur de la commencer avec toi !',
      'Cette semaine encore, chaque petit geste comptera.',
      "Une nouvelle page s'ouvre pour nos animaux !",
      'Je suis là pour toute la semaine !',
      'Sept jours de douceur nous attendent !',
      'On démarre la semaine avec le sourire ?',
      'De belles surprises nous attendent cette semaine !',
      'Ta douceur va encore faire des merveilles !',
      'Chaque jour de cette semaine sera une fête !',
      'Main dans la patte, on y va !'
    ]
  },
  teintes: ['peche', 'lagon', 'rose', 'miel'],
  merci: 'Merci !',
  // La page de fête : l'éclat d'une robe rare (rayons, confettis, étoiles ; CONFETTIS), dans sa teinte.
  niveau: 'r',
  absence: 3 // la page du retour : dernière ouverture il y a au moins 3 jours (2 jours entiers sans ouvrir l'app)
};
// Sons (fiche 30, choisis par la porteuse le 20/12 en dix tours d'écoute) : des clochettes fabriquées par le téléphone
// (Web Audio : aucun fichier), seulement aux beaux moments, jamais sur un bouton. Une note = [départ en s, note MIDI
// (72 = do, 84 = do aigu), durée en s, volume] ; etincelles = petites notes au hasard (toujours les mêmes) de la gamme
// pentatonique entre deux notes. Les joue : jouerSon, sons.js ; coupés par l'interrupteur « Sons » des Réglages (S.sons).
const SONS = {
  // Timbre d'une clochette : [multiple de la note, force, attaque en s, part de la durée].
  timbre: [
    [1, 0.8, 0.004, 1.6],
    [2.76, 0.25, 0.003, 0.6],
    [5.4, 0.08, 0.002, 0.3]
  ],
  // Libérer un animal : do mi sol mi do mi sol, puis un grand accord sur le do et un mi brillant au-dessus (tour 10, A).
  liberer: {
    notes: [
      ...[84, 88, 91, 88, 84, 88, 91].map((n, i) => [i * 0.08, n, 0.32, 0.15]),
      ...[79, 84, 88, 91, 96].map(n => [0.56, n, 1.2, 0.1]),
      [0.56, 100, 0.8, 0.05]
    ]
  },
  // Jauge pleine, « Un animal arrive ! » : un ding aigu et deux petites étincelles (« Ding étoilé »).
  jauge: { notes: [[0, 96, 0.5, 0.2]], etincelles: { t: 0.04, nb: 2, duree: 0.08, bas: 108, haut: 115, vol: 0.05 } },
  // Pièces (compteur de « Belle soirée ! », pièces qui arrivent sur Objets) : « Pluie de pièces ».
  pieces: {
    notes: [95, 100, 98, 103, 100, 105].map((n, i) => [i * 0.055, n, 0.35, 0.13 * (1 - i * 0.1)]),
    etincelles: { t: 0.2, nb: 4, duree: 0.3, bas: 103, haut: 115, vol: 0.04 }
  },
  // « Belle soirée ! » : do mi sol qui montent, puis l'accord.
  soiree: {
    notes: [...[72, 76, 79].map((n, i) => [i * 0.16, n, 0.5, 0.2]), ...[72, 76, 79, 84].map(n => [0.55, n, 1.4, 0.13])]
  },
  // Caresse : « Petit rire ».
  caresse: { notes: [88, 91, 88, 91, 96].map((n, i) => [i * 0.07, n, 0.25, 0.12]) }
};
// Textes (fiche 02, charte « Droit au but ») : une phrase courte par écran, compagnon en 10 mots au plus.
const APP = 'Tölli';
// Numéro de version (fiche 11, point 9) : la seule valeur ; le chiffre après le point augmente à chaque fiche
// fusionnée, 1.0 pour la version web du 20/12. Affiché en bas des Réglages, donné par les testeurs avec leurs retours.
const VERSION = '0.38';
// Logo de la charte (src/charte/, le seul endroit de la charte ; fiche 11) : premier écran d'accueil.
const LOGO = 'charte/logo.svg';
// Liens de l'app (fiche 11), chacun une seule valeur : l'adresse de contact (« Une idée, un souci ? », points 5) et le
// questionnaire des testeurs (point 8). Vide = son bouton ou son invitation ne s'affiche pas.
const LIENS = {
  contact: 'hello@tolli.app',
  questionnaire: 'https://forms.gle/fgk6TEBxvGJcg4sK7'
};
// Invitation au questionnaire (fiche 11, point 8) : après ces nombres de soirs, une fois chacun, douce et facultative ;
// rien de la partie n'est envoyé au questionnaire (note : la phrase de « Vie privée », fiche 21).
const AVIS = {
  soirs: [7, 14],
  titre: 'Ton avis',
  phrase: 'Ton avis compte : un petit questionnaire ?',
  note: 'Facultatif, une minute. Tes enregistrements restent sur ton téléphone.',
  repondre: 'Répondre',
  plusTard: 'Plus tard'
};
const CONTACT_BOUTON = 'Une idée, un souci ?';
// Mesure d'audience (fiche 21) : les noms des moments comptés (mesurer, mesure.js), tels qu'ils arrivent dans le tableau
// de bord Umami ; la visite (ouverture de l'app) est comptée d'elle-même. Rien d'autre n'est jamais envoyé.
const MESURES = {
  soiree: 'soiree-enregistree',
  animal: 'animal-accueilli',
  sanctuaire: 'sanctuaire-complet',
  installee: 'app-installee'
};
// « Vie privée » (fiche 21, textes du 29/11), dans les Réglages : la phrase, ce qui est compté (une ligne par moment de
// MESURES, la visite en premier), par qui, et le choix de ne plus être compté.
const VIE_PRIVEE = {
  titre: 'Vie privée',
  phrase: 'Tes enregistrements restent sur ton téléphone. Nous comptons seulement les visites, sans savoir qui tu es.',
  compte: 'Ce qui est compté',
  moments: [
    "Quand tu ouvres l'app",
    'Quand tu enregistres une soirée, jamais ce que tu as mangé',
    'Quand un animal arrive',
    'Quand un sanctuaire est complet',
    "Quand l'app est ajoutée à l'écran d'accueil"
  ],
  qui: 'Compté par Umami, sans cookies.',
  refuser: 'Ne plus compter mes visites',
  refuse: 'Tes visites ne sont plus comptées.',
  recompter: 'Compter de nouveau'
};
// Sauvegarder et retrouver sa partie (fiche 11, point 3 ; rappel et partie mise de côté : textes validés le 29/11).
const PARTIE = {
  sauver: 'Sauvegarder ma partie',
  sauverIntro: 'Une copie de ta partie, à garder où tu veux.',
  copier: 'Copier le code',
  copie: 'Code copié !',
  copierMain: 'Copie ce code :',
  fichier: 'Enregistrer',
  fichierPret: 'Fichier prêt !',
  retrouver: 'Retrouver ma partie',
  coller: 'Colle ton code',
  choisir: 'Choisir un fichier',
  reprendre: 'Reprendre',
  invalide: 'Ce code ne ressemble pas à une partie.',
  abri: "Gardées à l'abri",
  illisible: 'Illisible pour le moment, mais bien gardée.',
  remplace: "Ta partie actuelle sera gardée à l'abri.",
  retour: 'Ta partie est de retour !',
  rappel: 'Une copie de notre partie, par prudence ?',
  misDeCote: "Ta partie précédente est gardée à l'abri."
};
// Guide d'ajout à l'écran d'accueil (fiche 11, point 2 ; titre et phrase validés le 29/11) : une fois, juste après le
// tutoriel, jamais quand l'app est déjà installée ; retrouvable dans les Réglages. {n} = le nom du dernier animal
// arrivé (sinon du compagnon) ; {partager}, {menu} : les petites icônes de Safari et de Chrome.
const INSTALL = {
  titre: "Sur l'écran d'accueil",
  phrase: 'Pour retrouver {n} demain soir',
  onglets: [
    ['iphone', 'iPhone'],
    ['android', 'Android']
  ],
  iphone: [
    'Dans Safari, touche {partager} « Partager » (parfois dans le menu ⋯).',
    "Choisis « Sur l'écran d'accueil ».",
    'Touche « Ajouter ».'
  ],
  android: ['Dans Chrome, touche {menu} en haut à droite.', "Choisis « Ajouter à l'écran d'accueil » ou « Installer »."],
  installer: 'Installer',
  ok: "C'est noté"
};
const SLOGAN = 'Un monde à ton image';
// Derrière ⓘ « Comment ça marche » (accueil, barres, bilan).
const AIDE = [
  'Chaque repas végétal rapproche le prochain animal.',
  'Chaque repas compte, par rapport à tes habitudes.',
  'Si tu en mangeais peu ou plus du tout : repère des habitudes moyennes en France.',
  "Sur l'île, ce sont des symboles. Les vrais chiffres sont dans Statistiques.",
  'Ton monde ne recule jamais.',
  VIE_PRIVEE.phrase
];
// Choix du compagnon (règles §5 ; fiche 26, maquettes validées le 4/12) : il parle dès la première page, dans sa bulle ;
// « Félicitations ! » : ses phrases une à une, « Suivant » entre chacune ({n} : son nom), les animaux (CELEB) qui viennent
// autour de lui et deviennent une couronne de cœurs avec la 4e (couronne : son indice) ; page proposée une fois aux parties commencées avant.
const COMPAGNON = {
  titre: 'Ton compagnon',
  espece: 'Il te faut un compagnon ! Lequel de nous deux ?',
  forme: 'Quelle forme vas-tu me donner ?',
  robe: 'Et quelle robe pour moi ?',
  nom: "Comment vas-tu m'appeler ?",
  bravo: 'Félicitations !',
  phrases: [
    'Wahou ! Je suis donc {n} !',
    "Quel bonheur que tu m'aies choisi !",
    'Nous allons faire un grand chemin ensemble.',
    'Moi, je représente déjà tous les animaux que tes choix 100\u00a0% végétaux ont aidés.',
    "Et je sais que nous allons en aider beaucoup d'autres à partir d'aujourd'hui.",
    'Je te montre comment ?'
  ],
  allonsY: 'Allons-y !',
  couronne: 3,
  // Son expression à chaque phrase (retour du 19/12 : pas toujours la même) : sourit (yeux plissés de bonheur) ou debout
  // (yeux ouverts), et s'il sautille. La 1re est sa réaction à son arrivée.
  expressions: [
    { pose: 'sourit', saut: true },
    { pose: 'sourit' },
    { pose: 'debout' },
    { pose: 'debout' },
    { pose: 'sourit' },
    { pose: 'debout', saut: true }
  ],
  // Temps de « Félicitations ! » (s) : il arrive, réagit comme à une caresse, puis sa bulle et sa première phrase.
  temps: { arrive: 0.2, reagit: 0.9, bulle: 1.7 },
  // « Du nouveau ! » : chaque silhouette de son espèce montrée dans une robe (indice dans ROBES.chat ou ROBES.chien).
  allure: {
    titre: 'Du nouveau !',
    bulle: 'Envie de me choisir une nouvelle allure ? Je garde mon nom et nos souvenirs.',
    choisir: 'Choisir',
    tard: 'Plus tard',
    valider: 'Valider',
    apercu: { chatCourt: 2, chatLong: 8, chienPetit: 6, chienTombant: 1, chienBerger: 11 }
  }
};
const CELEB = ['poule', 'cochon', 'vache', 'mouton', 'saumon', 'crevette'];
// Tutoriels (règles §6 ; une seule mécanique, tutoriel.js) : étapes { t: texte du compagnon, hl: élément mis en lumière
// (clé de HIGHLIGHT),
// wait: ce qu'on attend — 'next' (bouton « Suivant », par défaut), 'soir' (toucher « Ma journée »), 'soiree' (texte
// d'accueil de la soirée, en rattrapage de la veille ; l'étape finit quand le bilan s'ouvre), 'bilan' (bulle du bilan de
// la première soirée, pendant que les jauges s'y remplissent, fiche 17 ; l'étape finit au retour sur le monde),
// 'compagnon' (toucher le compagnon : sa fiche s'ouvre avec « Nourrir » en lumière et une friandise offerte) }.
const TUTOS = {
  monde: [
    { t: 'Bienvenue dans ton monde !', joie: true },
    { t: "C'est ici que vivent les animaux que tu sauves." },
    { t: "Pour l'instant, la terre est aride. Elle verdira un peu plus à chaque journée enregistrée." },
    { t: 'Pour enregistrer une journée, touche « Bilan du soir ».', hl: 'soir', wait: 'soir' },
    { t: 'Commençons par hier : raconte-moi ta journée !', wait: 'soiree' },
    { t: "Ces jauges se remplissent avec tes repas végétaux. Quand l'une est pleine, un animal arrive !", wait: 'bilan' },
    { t: 'Décore ton monde à ton goût : touche « Objets ».', hl: 'objets' },
    { t: 'Prends soin de tes animaux avec de la nourriture et des caresses.' },
    { t: "Essaie avec moi ! J'ai un petit creux…", hl: 'compagnon', wait: 'compagnon' }
  ],
  lagon: [
    { t: 'Bienvenue sous la mer !', joie: true },
    { t: "C'est ici que vivront les animaux marins que tu sauves." },
    { t: "Pour revenir sur la terre, touche l'arbre.", hl: 'zone' }
  ]
};
// Missions : invitations douces ; [pour un animal ({n} = son nom), pour le compagnon lui-même (à la première
// personne)].
const MISSIONS = {
  pet: ['Et si on caressait {n} ?', 'Un câlin pour moi ?'],
  feed: ['Et si on offrait un petit plaisir à {n} ?', "J'ai un petit creux…"],
  decor: ['Et si on ajoutait un décor ?']
};
// La règle en un écran (textes validés, règles §5 ; à la première personne, fiche 26) : une introduction, un titre et
// 3 consignes avec leur icône (clé de ruleIcon, ecran-accueil.js), dans la bulle du compagnon.
const REGLE_INTRO = 'Voici comment ça marche !';
const REGLE_TITRE = 'Chacun de tes choix végétaux devient visible et célébré !';
const REGLE = [
  ['soir', 'Chaque soir, viens me raconter ta journée. Même les jours moins végétaux, ta visite est récompensée.'],
  ['patte', "Chaque repas végétal nous rapproche du sauvetage d'un animal."],
  ['maison', 'Ensemble, nous lui offrons un refuge plein de bonheur.']
];
// Habitudes, une page par catégorie (fiche 26, maquettes validées le 4/12) : la question du compagnon dans sa bulle.
const HABITUDES_Q = {
  oeufs: 'Parle-moi de tes habitudes ! Les œufs, pour commencer ?',
  laitiers: "Et qu'en est-il des produits laitiers ?",
  viande: 'Et pour les produits carnés ?',
  poisson: 'Pour terminer, le poisson et les fruits de mer ?'
};
// Rattrapage de la veille (textes du 24/11) : titre et bulle de la page, bouton pour ne pas le faire, bulle d'après.
const VEILLE = {
  titre: 'Enregistrer hier',
  // Fiche 29 (validé le 20/12) : « Oups ! » en bleu et en gras au-dessus de la phrase ; la question dit « hier » (en bleu),
  // à côté du petit calendrier ; le ciel de journée.
  oups: 'Oups !',
  bulle: "Tu n'as pas enregistré ta journée d'hier. On le fait maintenant ?",
  question: ["Ta journée d'", 'hier', ',', '100 % végétale ?'],
  calendrier: 'Hier',
  passer: 'Ne pas enregistrer hier',
  apres: "Super, la journée d'hier est enregistrée. Et pour aujourd'hui alors ?"
};
// Enregistrement impossible (stockage plein, navigation privée ; fiche 11, texte validé le 29/11) : bulle du compagnon,
// une fois par ouverture de l'app.
// Polices embarquées (polices.css), chargées avant le premier dessin (game.js) : une graisse par fichier suffit (polices
// variables).
const POLICES = ['600 16px Fredoka', '400 16px Nunito'];
const SAUVEGARDE_ECHEC = "Ce téléphone ne garde pas notre partie pour l'instant.";
// La question du soir (règles §2, libellé du 27/11) ; la ligne du bonus de « Belle soirée ! » dit « Journée 100 % végétale » (décision du 19/12)
// (SOIREE.pieces.vege).
const SOIR_QUESTION = 'Journée 100 % végétale ?';
const JOUR_TITRE = 'Enregistrer ma journée';
// « Ma journée » quand le soir est déjà enregistré (fiche 06) : le prochain rendez-vous.
// Fiche 29 : le soir déjà enregistré se passe la nuit, le compagnon dort ; ses phrases à tour de rôle.
const COMP_DEMAIN = ['Merci pour ce soir ! À demain !', 'Fais de beaux rêves, à demain soir !', 'À demain soir !'];
// Soirée plus vivante (fiche 29, maquettes validées le 20/12, https://claude.ai/artifact/Bam9WSht48J1sbso4bAm1p) : les
// phrases du compagnon à chaque moment, tirées comme un paquet de cartes (paquet, regles.js) ; 10 mots au plus, sans
// accord au genre, jamais un mot sur ce qui a été mangé. Le merci de « Belle soirée ! » : {n}, le nom de l'animal.
const SOIR_COMP = {
  arrive: ['Waouh ! Un nouvel ami arrive !', "Quelqu'un arrive ! J'ai hâte !"],
  caisse: ['Tu as sauvé un animal !', 'Qui se cache là-dedans ?'],
  libere: ["Youpi ! J'ai hâte de faire sa connaissance !", 'Bienvenue ! Un nouvel ami pour nous !'],
  merci: ['De nouveaux amis ! Merci pour eux !', 'Merci pour eux !'],
  merci1: ['Merci pour {n} ! Quelle joie !', 'Merci pour {n} !'],
  surprise: ["Oh ! Regarde ce qu'on a trouvé ce soir !", 'Une surprise pour toi !'],
  nouvelles: ["Et ce n'est pas tout !"]
};
// La scène du soir (fiche 29) : le compagnon, sa pose et son geste à chaque moment (gestes : style.css, .sc-comp). Les
// poses sont celles du dessin (assis, debout, saute, boule) ; « saute » : l'ombre reste au sol (sautOf, dessin.js).
const SCENE = {
  question: { pose: 'assis', sourit: true, geste: 'tete' },
  bilan: { pose: 'debout', sourit: false, geste: 'respire' },
  plein: { pose: 'saute', sourit: true, geste: 'saute', coeurs: true },
  reussite: { pose: 'saute', sourit: true, geste: 'saute', coeurs: true },
  nouvelles: { pose: 'sourit', sourit: true, geste: 'sautille' },
  demain: { pose: 'boule', sourit: true, geste: 'dort', zzz: true }
};
// Soirée de célébration (fiche 07) : titres des pages, repère sur une jauge pleine, page de la surprise (ou des autres
// nouvelles), détail des pièces gagnées (le merci du compagnon : SOIR_COMP, fiche 29).
const SOIREE = {
  jauges: 'Bilan du soir',
  arrive: 'Un animal arrive !',
  reussite: 'Belle soirée !',
  surprise: 'Surprise !',
  nouvelles: 'Et aussi…',
  pieces: { soir: 'Soirée', vege: 'Journée 100 % végétale', libre: 'Libérations', palier: 'Palier' }
};
// Réserve de phrases du compagnon : féliciter (quelque chose d'évité) et réconforter. Jamais ce qui a été mangé.
const PRAISE = [
  'Bravo ! Chaque geste compte.',
  'Quelle belle journée !',
  'Ton monde te dit merci.',
  'Quelle fierté !',
  'Tout pousse grâce à toi.',
  'Un pas de plus, ça se fête !',
  // Fiche 29 (validé le 20/12).
  "Waouh ! Regarde tout ce qu'on a fait !",
  "Bravo, c'est magnifique !",
  'Super ! Je savais que tu y arriverais !',
  'Félicitations, quelle belle journée !',
  'Bravo ! Quelle belle soirée ensemble !'
];
const COMFORT = [
  "Merci d'être là ce soir.",
  'Chaque soir ensemble est précieux.',
  'Tout doux, ton monde t\'attend.',
  'Ta présence me fait plaisir.',
  'On avance à ton rythme.',
  // Fiche 29 (validé le 20/12).
  'Bravo pour chaque petit pas !',
  'Chaque repas végétal compte, merci !',
  'Merci de me raconter ta journée.'
];
// Soirée « Ma journée » : moments de la journée (règles §2).
const MOMENTS = [
  ['matin', 'Petit-déj'],
  ['midi', 'Midi'],
  ['encas', 'En-cas'],
  ['soir', 'Soir']
];
// Surprise chaque soir (règles §4) : type et poids (amitié 3 sur 14 : environ une tous les 4 à 5 soirs)
const SURPRISE_P = 1,
  SURPRISES = [
    ['pieces', 3],
    ['objet', 2],
    ['graine', 2],
    ['visiteur', 2],
    ['souvenir', 2],
    ['amitie', 3]
  ];
// Réactions aux caresses et au repas (fiche 13), par groupe d'espèces (SPEC[].re ; le compagnon : chat, chien) :
// 3 pour la caresse, 3 pour le repas et une rare, à découvrir (REACTION_RARE). [texte, animation du portrait] ; {n} = nom.
// Phrases neutres en genre, 10 mots au plus. Animations : saut, tour, fretille, penche, eclat (style.css).
const REACTIONS = {
  volaille: {
    caresse: [['{n} gonfle ses plumes de plaisir', 'fretille'], ['{n} glousse tout doucement', 'penche'], ['{n} sautille sur place', 'saut']],
    repas: [['{n} picore avec entrain', 'penche'], ['Miam ! {n} picore chaque petite graine', 'penche'], ['{n} bat des ailes de joie', 'fretille']],
    rare: ['{n} fait une petite danse des plumes !', 'tour']
  },
  ruminant: {
    caresse: [['{n} plisse les yeux de bonheur', 'penche'], ['{n} pose sa tête contre toi', 'penche'], ['{n} remue la queue doucement', 'fretille']],
    repas: [["{n} mâchonne, l'air content", 'penche'], ['Crunch ! {n} adore ça', 'saut'], ['{n} se lèche le museau', 'fretille']],
    rare: ['{n} fait une cabriole surprise !', 'tour']
  },
  cochon: {
    caresse: [['{n} grogne de plaisir', 'fretille'], ['{n} se roule sur le dos', 'tour'], ['{n} frotte son groin contre toi', 'penche']],
    repas: [['{n} croque à pleines dents', 'penche'], ['Scrunch ! {n} se régale', 'saut'], ['{n} remue sa queue en tire-bouchon', 'fretille']],
    rare: ["{n} fait une glissade dans l'herbe !", 'tour']
  },
  lapin: {
    caresse: [['{n} fait vibrer son petit nez', 'fretille'], ["{n} s'allonge tout contre toi", 'penche'], ['{n} remue les oreilles', 'fretille']],
    repas: [['{n} grignote à toute vitesse', 'fretille'], ['Crac ! {n} croque avec délice', 'saut'], ['{n} garde une miette pour plus tard', 'penche']],
    rare: ["{n} fait un grand saut de joie en l'air !", 'saut']
  },
  poisson: {
    caresse: [['{n} fait des bulles de bonheur', 'fretille'], ['{n} tourne autour de ta main', 'tour'], ['{n} frétille de joie', 'fretille']],
    repas: [["{n} gobe tout en un clin d'œil", 'saut'], ['Bloup ! {n} se régale', 'fretille'], ['{n} fait une pirouette gourmande', 'tour']],
    rare: ['{n} dessine un cœur en bulles !', 'eclat']
  },
  crustace: {
    caresse: [['{n} agite ses petites pinces', 'fretille'], ['{n} danse en pas chassés', 'tour'], ['{n} cligne de ses yeux ronds', 'penche']],
    repas: [['{n} grignote du bout des pinces', 'penche'], ['{n} cache un morceau dans le sable', 'fretille'], ['Miam ! {n} en redemande', 'saut']],
    rare: ['{n} fait une révérence avec ses pinces !', 'eclat']
  },
  coquillage: {
    caresse: [["{n} s'entrouvre tout doucement", 'penche'], ['Une petite bulle de joie pour {n}', 'eclat'], ['{n} frémit de bonheur', 'fretille']],
    repas: [['{n} savoure son repas avec soin', 'penche'], ['{n} fait des bulles gourmandes', 'eclat'], ['Miam ! {n} se régale en silence', 'fretille']],
    rare: ['{n} brille comme une perle !', 'eclat']
  },
  poulpe: {
    caresse: [['{n} te serre la main… huit fois', 'tour'], ['{n} prend une jolie couleur rose', 'eclat'], ['{n} enroule un bras autour de toi', 'penche']],
    repas: [['{n} goûte avec tous ses bras', 'fretille'], ['{n} fait des ronds de joie', 'tour'], ['Miam ! {n} change de couleur', 'eclat']],
    rare: ['{n} jongle avec trois coquillages !', 'saut']
  },
  chat: {
    caresse: [['{n} ronronne très fort', 'fretille'], ['{n} te fait des yeux doux', 'penche'], ['{n} se roule en boule', 'tour']],
    repas: [['{n} croque avec de petits bruits', 'penche'], ['{n} se lèche les moustaches', 'fretille'], ['Miam ! {n} en redemande', 'saut']],
    rare: ["{n} t'offre son plus beau clin d'œil", 'eclat']
  },
  chien: {
    caresse: [['{n} remue la queue à toute allure', 'fretille'], ['{n} te donne la patte', 'penche'], ['{n} se roule sur le dos', 'tour']],
    repas: [['{n} engloutit tout en un instant', 'saut'], ["{n} lèche sa gamelle jusqu'au bout", 'penche'], ['{n} jappe un petit merci', 'fretille']],
    rare: ['{n} tourne trois fois pour te remercier !', 'tour']
  }
};
// Chance d'une réaction rare (1 sur 20) ; la première fois, une ligne dans le journal de l'animal.
const REACTION_RARE = 0.05;
// Balade du compagnon (fiche 13) : où il a trouvé les pièces ou l'objet de la surprise du soir, choisi d'après la date
// (aucun tirage en plus : les gains ne changent pas). {n} = son nom, {l} = l'endroit.
const BALADE = {
  ferme: ['sous un buisson', 'au bord de la mare', 'dans les hautes herbes', 'derrière la clôture', 'près des fleurs'],
  lagon: ['sous un rocher', 'dans un coquillage', 'entre deux algues', 'au fond du sable', 'près du corail'],
  pieces: '{n} a trouvé des pièces {l}',
  objet: "« Regarde ce que j'ai trouvé {l} ! »"
};
// Anniversaires d'arrivée (fiche 20) : une seule bulle du compagnon par jour, qui les regroupe. {n} : le nom, {k} : le
// nombre d'anniversaires, {p} : les pièces trouvées (COINS.anniv chacun).
const ANNIV = {
  un: '{n} fête son arrivée : {p} pièces trouvées !',
  plusieurs: "{k} anniversaires aujourd'hui : {p} pièces trouvées !"
};
// Souvenirs du compagnon (fiche 13) : une phrase, une fois par jour, sur un vrai événement de la veille (souvenirVeille,
// regles.js) ; jamais sur ce qui a été mangé. [quand il parle d'un autre, quand il parle de lui] ; {a}, {b} = noms.
const SOUVENIRS_COMP = {
  ami: [['Hier, une belle amitié est née : {a} et {b}.', 'Hier, nouvelle amitié pour moi avec {b} !'], ["Je repense à l'amitié de {a} et {b}, née hier.", 'Depuis hier, {b} et moi, quelle belle amitié !']],
  arrivee: [['Hier, {a} a découvert son nouveau chez-soi.'], ['Je pense à {a}, avec nous depuis hier.']],
  caresse: [["{a} parle encore de ton câlin d'hier.", "Ton câlin d'hier m'a fait tant de bien."], ["Hier, ton câlin a fait du bien à {a}.", "Je repense à ton câlin d'hier."]],
  friandise: [["Hier, {a} a adoré sa friandise.", "Ma friandise d'hier était délicieuse !"]]
};
// Le journal garde le numéro du souvenir (JOURNAL.souvenir) : un souvenir nouveau s'ajoute à la fin, aucun n'est retiré
// ni déplacé.
const SOUVENIRS = [
  'A regardé les étoiles avec toi',
  'A fait une longue sieste au soleil',
  'A trouvé un joli caillou',
  'A chanté (à sa façon) toute la soirée',
  'A fait une course avec le vent'
];
// Noms suggérés (pré-remplis, modifiables) : d'abord ceux de l'espèce, puis ceux du monde ; un numéro en dernier
// recours.
const NAMES = {
  ferme: [
    'Pâquerette',
    'Noisette',
    'Caramel',
    'Praline',
    'Brioche',
    'Cannelle',
    'Pistache',
    'Myrtille',
    'Coquelicot',
    'Trèfle',
    'Paprika',
    'Clémentine',
    'Galette',
    'Moka',
    'Sésame',
    'Violette',
    'Câlin',
    'Grelot',
    'Biscuit',
    'Tournesol',
    'Sirop',
    'Pomme',
    'Châtaigne',
    'Mirabelle',
    'Plume',
    'Bouton',
    'Flocon',
    'Muscade',
    'Réglisse',
    'Pépite'
  ],
  lagon: [
    'Bulle',
    'Corail',
    'Perle',
    'Nacre',
    'Écume',
    'Marée',
    'Lagune',
    'Azur',
    'Galet',
    'Ondine',
    'Coquille',
    'Vaguelette',
    'Sable',
    'Opale',
    'Embrun',
    'Aqua',
    'Plancton',
    'Ressac',
    'Turquoise',
    'Mousse'
  ],
  comp: [
    'Biscotte',
    'Câline',
    'Filou',
    'Moustache',
    'Pirouette',
    'Grigri',
    'Chaussette',
    'Patapouf',
    'Réglisse',
    'Noisette'
  ],
  chat: [
    'Moustache',
    'Minette',
    'Ronron',
    'Pacha',
    'Mistigri',
    'Grisou',
    'Chaussette',
    'Pelote',
    'Velours',
    'Griffon',
    'Minou',
    'Caramel',
    'Luna',
    'Pompon',
    'Mochi',
    'Plume',
    'Fripon',
    'Choupette',
    'Mimi',
    'Zéphyr'
  ],
  chien: [
    'Biscotte',
    'Filou',
    'Patapouf',
    'Câline',
    'Pirouette',
    'Grigri',
    'Gribouille',
    'Toby',
    'Nala',
    'Boubou',
    'Cookie',
    'Pistache',
    'Réglisse',
    'Truffe',
    'Pépito',
    'Ficelle',
    'Galopin',
    'Sherlock',
    'Oslo',
    'Bambou'
  ],
  poule: [
    'Cocotte',
    'Plumette',
    'Paillette',
    'Grenadine',
    'Cerise',
    'Duvet',
    'Picoti',
    'Rosine',
    'Babette',
    'Clochette',
    'Camomille',
    'Poulette',
    'Coquine',
    'Mimosa',
    'Pétale',
    'Bouclette',
    'Capucine',
    'Dragée',
    'Framboise',
    'Marguerite',
    'Pâquerette',
    'Coquelicot'
  ],
  dinde: [
    'Gloussette',
    'Dodue',
    'Bérénice',
    'Gaufrette',
    'Brindille',
    'Glanée',
    'Rousse',
    'Plumeau',
    'Tartine',
    'Mirabelle',
    'Pomponne',
    'Biscotine',
    'Aubépine',
    'Capucine',
    'Dentelle',
    'Grisette',
    'Fanfreluche',
    'Cannelle',
    'Noisette',
    'Praline'
  ],
  canard: [
    'Coin-Coin',
    'Barbotin',
    'Flaque',
    'Nénuphar',
    'Plouf',
    'Gribouille',
    'Ricochet',
    'Roseau',
    'Galopin',
    'Caillou',
    'Clapotis',
    'Bouchon',
    'Mistral',
    'Saule',
    'Tourbillon',
    'Zéphyr',
    'Moustique',
    'Pirouette',
    'Flotte'
  ],
  vache: [
    'Marguerite',
    'Blanchette',
    'Clarisse',
    'Mélisse',
    'Paquita',
    'Lilas',
    'Tulipe',
    'Rosalie',
    'Églantine',
    'Bergamote',
    'Myrtille',
    'Pervenche',
    'Valériane',
    'Azalée',
    'Cléo',
    'Fleurette',
    'Gentiane',
    'Iris',
    'Luzerne',
    'Prunelle'
  ],
  veau: [
    'Biscuit',
    'Doudou',
    'Frisou',
    'Gaston',
    'Loupiot',
    'Marius',
    'Nounours',
    'Oscar',
    'Pépin',
    'Quenotte',
    'Ratatouille',
    'Sacha',
    'Tilleul',
    'Ulysse',
    'Victor',
    'Wapiti',
    'Yoyo',
    'Zébulon',
    'Bambin',
    'Chouchou'
  ],
  agneau: [
    'Flocon',
    'Nuage',
    'Ouate',
    'Coton',
    'Pelote',
    'Frisotte',
    'Neige',
    'Douceur',
    'Tendresse',
    'Velours',
    'Mousseline',
    'Grelot',
    'Anis',
    'Béguin',
    'Câlin',
    'Plumetis',
    'Pompon',
    'Lin',
    'Bouclette',
    'Pâquerette'
  ],
  mouton: [
    'Bêêrnard',
    'Tricot',
    'Mohair',
    'Cachemire',
    'Tweed',
    'Frisé',
    'Chaussette',
    'Moufle',
    'Bonnet',
    'Écharpe',
    'Mitaine',
    'Plaid',
    'Duvetin',
    'Ronron',
    'Dodo',
    'Rêveur',
    'Morphée',
    'Berger',
    'Nuage',
    'Flanelle'
  ],
  chevre: [
    'Biquette',
    'Cabriole',
    'Gambade',
    'Chamois',
    'Edelweiss',
    'Escapade',
    'Gazelle',
    'Lavande',
    'Malice',
    'Noisette',
    'Olive',
    'Sauterelle',
    'Thym',
    'Romarin',
    'Sarriette',
    'Verveine',
    'Vadrouille',
    'Zinnia',
    'Pirouette',
    'Myrtille'
  ],
  brebis: [
    'Bergère',
    'Lainette',
    'Douce',
    'Mousse',
    'Camélia',
    'Dahlia',
    'Hortense',
    'Jasmin',
    'Lys',
    'Magnolia',
    'Orchidée',
    'Primevère',
    'Rose',
    'Anémone',
    'Bleuet',
    'Violette',
    'Pivoine',
    'Mauve',
    'Perle',
    'Coquelicot'
  ],
  saumon: [
    'Rivière',
    'Torrent',
    'Cascade',
    'Courant',
    'Nageoire',
    'Aurore',
    'Frétille',
    'Glacier',
    'Lumière',
    'Méandre',
    'Pétillant',
    'Rapide',
    'Source',
    'Sillon',
    'Sirène',
    'Splash',
    'Bondissant',
    'Galet',
    'Corail',
    'Rosé'
  ],
  thon: [
    'Bleu',
    'Éclair',
    'Fusée',
    'Turbo',
    'Comète',
    'Torpille',
    'Océan',
    'Atlas',
    'Bolide',
    'Capitaine',
    'Horizon',
    'Marin',
    'Neptune',
    'Odyssée',
    'Rafale',
    'Sprint',
    'Tempête',
    'Triton',
    'Vigie',
    'Azur'
  ],
  sardine: [
    'Sardinette',
    'Étincelle',
    'Scintille',
    'Miette',
    'Argentine',
    'Lueur',
    'Reflet',
    'Sequin',
    'Frisson',
    'Gouttelette',
    'Luciole',
    'Mica',
    'Nacrée',
    'Pampille',
    'Perlette',
    'Strass',
    'Grain',
    'Zeste',
    'Bulle',
    'Paillette'
  ],
  maquereau: [
    'Rayé',
    'Zèbre',
    'Tigre',
    'Pyjama',
    'Marinière',
    'Rayure',
    'Matelot',
    'Moussaillon',
    'Pirate',
    'Corsaire',
    'Gavroche',
    'Loustic',
    'Malo',
    'Korrigan',
    'Farfadet',
    'Mousquetaire',
    'Brise',
    'Galion',
    'Bosco',
    'Hublot'
  ],
  cabillaud: [
    'Cabi',
    'Barbillon',
    'Glaçon',
    'Banquise',
    'Brume',
    'Frimas',
    'Givre',
    'Grésil',
    'Bise',
    'Aquilon',
    'Boréal',
    'Fjord',
    'Iceberg',
    'Pingouin',
    'Polaire',
    'Toundra',
    'Blizzard',
    'Nordet',
    'Viking',
    'Flocon'
  ],
  colin: [
    'Colinet',
    'Merlin',
    'Lune',
    'Pluton',
    'Saturne',
    'Mercure',
    'Vénus',
    'Orion',
    'Sirius',
    'Véga',
    'Altaïr',
    'Céleste',
    'Nébuleuse',
    'Galaxie',
    'Météore',
    'Éclipse',
    'Astre',
    'Cosmos',
    'Étoile',
    'Argent'
  ],
  sole: [
    'Solène',
    'Platine',
    'Crêpe',
    'Sablé',
    'Dune',
    'Plage',
    'Grève',
    'Rivage',
    'Estran',
    'Soleil',
    'Solange',
    'Sylphide',
    'Tranquille',
    'Paisible',
    'Discrète',
    'Sieste',
    'Galette',
    'Lagune',
    'Douce',
    'Tapis'
  ],
  truite: [
    'Truitelle',
    'Ruisseau',
    'Clairette',
    'Cresson',
    'Menthe',
    'Fougère',
    'Bruyère',
    'Myosotis',
    'Sorbier',
    'Bouleau',
    'Frêne',
    'Prairie',
    'Sauge',
    'Libellule',
    'Rosée',
    'Vallon',
    'Étang',
    'Bocage',
    'Source',
    'Mousse'
  ],
  crevette: [
    'Crevinette',
    'Pinceau',
    'Gambette',
    'Chipie',
    'Puce',
    'Tic-Tac',
    'Zigzag',
    'Virgule',
    'Cacahuète',
    'Pistou',
    'Lutine',
    'Titi',
    'Fripouille',
    'Bidouille',
    'Trottinette',
    'Ribambelle',
    'Frétillette',
    'Pirouette',
    'Coquette',
    'Plumette'
  ],
  crabe: [
    'Pince',
    'Crabouille',
    'Pinçon',
    'Castagnette',
    'Tango',
    'Crabi',
    'Bernard',
    'Sablon',
    'Rocaille',
    'Coquin',
    'Clac',
    'Boxeur',
    'Galion',
    'Récif',
    'Maestro',
    'Toc-Toc',
    'Crapahut',
    'Kraken',
    'Biais',
    'Coffre'
  ],
  moule: [
    'Moulette',
    'Nacrine',
    'Bleuette',
    'Ancrée',
    'Bijou',
    'Écrin',
    'Minuscule',
    'Pierrette',
    'Dormeuse',
    'Sieste',
    'Câlinette',
    'Mytille',
    'Moussette',
    'Perlouse',
    'Marine',
    'Azurine',
    'Tranquille',
    'Paisible',
    'Galet',
    'Rocher'
  ],
  huitre: [
    'Joyau',
    'Trésor',
    'Ostréa',
    'Huîtrette',
    'Camée',
    'Opaline',
    'Diamant',
    'Émeraude',
    'Saphir',
    'Topaze',
    'Rubis',
    'Jade',
    'Ambre',
    'Agate',
    'Onyx',
    'Améthyste',
    'Perle',
    'Nacre',
    'Bijou',
    'Écume'
  ],
  poulpe: [
    'Octave',
    'Ventouse',
    'Encre',
    'Jongleur',
    'Huit-Bras',
    'Calligraphe',
    'Magicien',
    'Houdini',
    'Cachotier',
    'Caméléon',
    'Origami',
    'Sépia',
    'Câlinoux',
    'Bigoudi',
    'Spaghetti',
    'Macaron',
    'Mimine',
    'Pixel',
    'Rubik',
    'Gribouille'
  ],
  // Par membre (docs/noms.md, 3/12 ; à relire par la porteuse) : cherchées avant la liste de l'espèce (suggest, regles.js).
  coq: ['Gaston', 'Cocorico', 'Panache', 'Aristide', 'Chantecler', 'Plumet', 'Fanfaron', 'Hector', 'Ernest', 'Galopin', 'Soleil', 'Crépin', 'Paprika', 'Basile', 'Léon', 'Marcel', 'Grelot', 'Pompon', 'Réveil', 'Tournesol'],
  poussin: ['Piou', 'Poussinet', 'Titi', 'Pépite', 'Grain', 'Mimi', 'Bouton', 'Coton', 'Riquiqui', 'Pistil', 'Pépin', 'Moustique', 'Citron', 'Bouchon', 'Duvetine', 'Picorette'],
  taureau: ['Ferdinand', 'Basile', 'Gustave', 'Nestor', 'Barnabé', 'Léopold', 'Firmin', 'Augustin', 'Balthazar', 'Anatole', 'Marron', 'Chêne', 'Edmond', 'Sylvain', 'Hubert', 'Armand', 'Robin', 'Castor', 'Bouleau', 'Taquin'],
  truie: ['Coquette', 'Rosette', 'Pétunia', 'Praline', 'Frimousse', 'Marmelade', 'Rhubarbe', 'Pivoine', 'Framboise', 'Bégonia', 'Mirabelle', 'Pistache', 'Grenadine', 'Capucine', 'Fraisette', 'Églantine', 'Bergamote', 'Truffette', 'Radis', 'Tapioca'],
  verrat: ['Patapouf', 'Pompon', 'Bidule', 'Dodu', 'Nougat', 'Bouboule', 'Loukoum', 'Bonbon', 'Gaspard', 'Hippolyte', 'Théodore', 'Célestin', 'Raymond', 'Gribouille', 'Potiron', 'Marron', 'Gland', 'Bouchon'],
  porcelet: ['Grignote', 'Câlinou', 'Grouik', 'Pépette', 'Miette', 'Pimprenelle', 'Riquiqui', 'Petit-Pois', 'Frisette', 'Cacahuète', 'Pistou', 'Tirelire', 'Pomponnette', 'Chipie', 'Trognon'],
  dindon: ['Glouglou', 'Pacha', 'Panache', 'Fanfaron', 'Archibald', 'Barnabé', 'Gontran', 'Plastron', 'Éventail', 'Hilaire', 'Joachim', 'Marcel', 'Pompon', 'Rubis', 'Grenat', 'Bonnet', 'Jabot', 'Dandy'],
  dindonneau: ['Glousson', 'Pipiou', 'Duvetin', 'Riquiqui', 'Coton', 'Pépin', 'Picot', 'Titou', 'Plumetis', 'Grain', 'Mimi', 'Mouchet', 'Pistil', 'Cerfeuil'],
  cane: ['Jonquille', 'Barbotine', 'Flaquette', 'Plume', 'Ondine', 'Rainette', 'Libellule', 'Clapotine', 'Perle', 'Iris', 'Lentille', 'Roselle', 'Ombelle', 'Vaguelette', 'Bulle', 'Pluie', 'Ondée', 'Brise', 'Nénuphar', 'Coquelicot'],
  caneton: ['Plic', 'Ploc', 'Pouet', 'Bouée', 'Gouttelette', 'Duvet', 'Pipo', 'Galet', 'Mimosa', 'Bouton', 'Clapote', 'Riquiqui', 'Pépin'],
  bouc: ['Barbichon', 'Gaspard', 'Cornichon', 'Rocher', 'Grimpeur', 'Edmond', 'Félix', 'Chardon', 'Genêt', 'Sapin', 'Bélisaire', 'Igor', 'Lucien', 'Sylvestre', 'Bourrache', 'Hector'],
  chevreau: ['Cabri', 'Gambette', 'Sautillon', 'Bondi', 'Trottin', 'Frisson', 'Bichette', 'Ressort', 'Galipette', 'Cabriolet', 'Brindille', 'Hop-là', 'Pirouette', 'Biscotte'],
  alevinSaumon: ['Fretin', 'Ruisselet', 'Rosée', 'Pépite', 'Étincelle', 'Grain', 'Brindille', 'Goutte', 'Ricochet', 'Mini', 'Rosette', 'Bulle'],
  alevinThon: ['Petit-Bleu', 'Mousse', 'Zou', 'Filou', 'Vif', 'Flèche', 'Étoile', 'Lutin', 'Galopin', 'Hop'],
  alevinSardine: ['Miettine', 'Brillant', 'Pétille', 'Perle', 'Mini', 'Zeste', 'Sequinette', 'Gouttelette', 'Grain', 'Lueur'],
  alevinMaquereau: ['Loupiot', 'Zébulon', 'Rayon', 'Pyjamou', 'Tigrou', 'Lutin', 'Gamin', 'Moussaillon'],
  alevinCabillaud: ['Givrette', 'Neigeon', 'Pingou', 'Floconnet', 'Brumette', 'Cristal', 'Banquisette', 'Boréale', 'Igloo', 'Mitaine'],
  alevinMerlu: ['Étoilette', 'Lunette', 'Astéroïde', 'Comète', 'Poussière', 'Satellite', 'Pléiade', 'Planète', 'Luciole', 'Lucine'],
  alevinSole: ['Crêpette', 'Sablette', 'Dunette', 'Grain-de-Sable', 'Coquillette', 'Pétale', 'Feuille', 'Pampille', 'Confetti', 'Trèfle'],
  alevinTruite: ['Ruisselette', 'Cressonnette', 'Brin', 'Mousseron', 'Gouttelette', 'Bourgeon', 'Pousse', 'Muguet', 'Clochette', 'Feuillette'],
  crevetteP: ['Antenne', 'Virgulette', 'Pétillon', 'Rosette', 'Croquignole', 'Pistache', 'Frétille', 'Zébulette', 'Tic'],
  crabeP: ['Pincette', 'Crabichou', 'Clic', 'Pinçou', 'Sablé', 'Galopin', 'Rocaillou', 'Biscornu', 'Trottin'],
  mouleP: ['Bleuet', 'Perlette', 'Nacrette', 'Grain-de-Riz', 'Mouchette', 'Pépite', 'Myrtille', 'Ardoise', 'Bouton'],
  huitreP: ['Perlinette', 'Gemme', 'Brillant', 'Quartz', 'Cristal', 'Nacrinette', 'Joliette', 'Paillette'],
  poulpeP: ['Ventousette', 'Gribouillon', 'Spirale', 'Encrinette', 'Tortillon', 'Frisette', 'Nouille', 'Bigoudette', 'Ressort', 'Pirouette']
};

/* ================= écran du monde (fiche 04) ================= */
// Zones (fiche 05) : trois par monde, dans l'ordre, puis elles reviennent telles quelles. Chacune : clé (jamais
// affichée : chaque lieu porte le nom choisi par la personne, fiche 10), couleurs du sol [terre aride, monde verdi] (mélangées selon le verdissement, greenOf), décor de fond
// ([dessin, x, y, échelle], derrière tout le reste) et cadeau de bienvenue (décor exclusif, posé à l'ouverture).
// Un seul code de dessin par monde (groundFarm, groundSea : dessin.js).
// Une seule base sous la mer (décision du 19/12, finitions) : la même eau et le même sable pour tous les lieux marins.
// Chaque couleur : [lieu tout neuf, lieu le plus beau], mêlées selon le verdissement (14 soirs). mer : la surface et le
// fond de l'eau ; milieu : l'eau à mi-hauteur ; sable.
const SOL_MER = {
  mer: [
    ['#a9b5ad', '#c9f4ea'],
    ['#56645f', '#2f9bb3']
  ],
  milieu: ['#7f8c86', '#6fcfcf'],
  sable: ['#9a917c', '#f4e2b4']
};
const ZONES = {
  ferme: [
    {
      k: 'ferme',
      sol: {
        colline: [
          ['#d3c095', '#b9dcb5'],
          ['#dcc89b', '#a2d09e']
        ],
        pre: ['#e8d4a4', '#86bd88'],
        pre2: ['#dfc994', '#6bac70'],
        herbe: '#498552'
      },
      fond: [],
      cadeau: 'epouvantail'
    },
    {
      k: 'prairie',
      sol: {
        colline: [
          ['#d8c79a', '#bddfb9'],
          ['#dccb98', '#a6d3a2']
        ],
        pre: ['#e9d8a6', '#8fc48d'],
        pre2: ['#e0cd96', '#73b374'],
        herbe: '#4e8a52'
      },
      fond: [
        ['buisson', 34, 40, 0.9],
        ['buisson', 320, 38, 0.8],
        ['fleurs', 110, 48, 0.9],
        ['fleurs', 230, 46, 0.8],
        ['fleurs', 290, 60, 0.7]
      ],
      cadeau: 'meule'
    },
    {
      k: 'verger',
      sol: {
        colline: [
          ['#d2bf96', '#b1d5ad'],
          ['#d9c496', '#97c895']
        ],
        pre: ['#e6d2a2', '#7cb680'],
        pre2: ['#dcc690', '#61a369'],
        herbe: '#447c4c'
      },
      fond: [
        ['pommier', 26, 42, 0.75],
        ['pommier', 92, 38, 0.65],
        ['pommier', 268, 38, 0.65],
        ['pommier', 334, 42, 0.75]
      ],
      cadeau: 'ruche'
    }
  ],
  lagon: [
    {
      k: 'lagon',
      sol: SOL_MER,
      fond: [],
      cadeau: 'bouee'
    },
    {
      k: 'recif',
      sol: SOL_MER,
      fond: [
        ['corail', 28, 248, 1.3],
        ['corail', 336, 246, 1.2],
        ['algue', 68, 246, 1.1],
        ['corail', 292, 242, 0.9],
        ['algue', 310, 250, 0.9]
      ],
      cadeau: 'eventail'
    },
    {
      k: 'cote',
      sol: SOL_MER,
      fond: [
        ['rocher', 24, 250, 2.6],
        ['rocher', 338, 248, 2.3],
        ['rocher', 296, 252, 1.4],
        ['rocher', 66, 254, 1.2]
      ],
      cadeau: 'phare'
    }
  ]
};
// Taille d'une zone (animaux sauvés, compagnon et visiteurs non comptés) ; verdissement de départ d'une nouvelle zone.
const ZONE_CIBLE = { ferme: 10, lagon: 10 }; // essai fiche 18 (25 / 15 avant)
const ZONE_VERT0 = 0.35;
// Sanctuaires (fiches 05, 10 et 18) : tous les lieux en sont, dès leur ouverture ; textes de la fête, la première fois
// qu'un sanctuaire est complet. {n} : nombre d'habitants, {dans} : « dans » suivi du nom du lieu (dansLieu), {lieu} : le
// nom du lieu. Le mot « zone » n'est jamais affiché : on dit le nom choisi, et « sanctuaire » dans les explications.
const SANCT = {
  bravo: 'Félicitations !',
  sauves: '{lieu} a ses {n} habitants. Tout le monde y est heureux : plus besoin de t\'en occuper.',
  revenir: 'Tu peux toujours venir les voir, décorer ou les changer de lieu.',
  nouveau: 'Un nouveau sanctuaire !',
  arrivee: 'Tes prochains animaux arriveront ici, à découvrir et à décorer.',
  parti: "C'est parti !"
};
// Nommer un lieu (fiche 10) : à l'inscription, à l'ouverture du lagon, et pour le lieu qui suit un sanctuaire. Le nom
// est définitif ; deux lieux ne portent jamais le même. Noms proposés d'office : au singulier, 14 lettres au plus, sans
// nom générique (ferme, lagon…). Sous la mer : titre de l'ouverture du lagon.
const LIEU = {
  titre: 'Ton sanctuaire',
  pris: 'Un sanctuaire porte déjà ce joli nom.',
  creer: 'Créer mon monde',
  // À l'inscription, au-dessus de la question (retour du 25/11).
  intro: "Voici l'endroit où vivront les animaux que tu sauveras.",
  mer: 'Sous la mer',
  // Lieu pas encore nommé (lagon encore caché) : où il se trouve.
  dans: { ferme: 'sur terre', lagon: 'sous la mer' }
};
// Journal d'un animal (textes prêts pour une traduction, finitions du 18/12) : chaque ligne est gardée avec sa clé k et
// ses valeurs p, lue à l'affichage (texteJournal, regles.js) ; le texte français t reste à côté (lignes écrites avant :
// t seul). {nom} : un autre animal ; {n} : des années (deux formes : 1 an, 2 ans) ; {aliment}, {souvenir}, {humeur} :
// lus dans FIRST, SOUVENIRS et MOODS (LIRE_JOURNAL, regles.js). L'arrivée et le changement de lieu sont suivis de
// « dans » et du nom du lieu (champ z de la ligne).
const JOURNAL = {
  compagnon: 'Devient ton compagnon',
  arrivee: 'Libération et arrivée',
  adoption: 'Adoption en boutique',
  foyer: 'Nouveau foyer',
  amitie: 'Nouvelle amitié avec {nom}',
  bonheur: '{humeur} pour la première fois',
  anniversaire: ['{n} an de liberté : joyeux anniversaire !', '{n} ans de liberté : joyeux anniversaire !'],
  calin: 'Premier câlin',
  gout: 'A goûté {aliment}',
  rare: 'Un moment rare, rien que pour toi',
  souvenir: '{souvenir}'
};
// Fiche d'un animal (fiche 18) : bouton qui ouvre la liste des sanctuaires où il peut aller vivre.
const LIEU_NOMS = {
  ferme: [
    'Le Pré Doux',
    'Le Clos Fleuri',
    'Le Doux Refuge',
    'Le Pré Joyeux',
    'Le Coin Soleil',
    'Le Vallon Vert',
    'La Clairière',
    'Le Doux Nid',
    'Le Bois Joli',
    'La Combe Douce',
    'Le Pré Fleuri'
  ],
  lagon: [
    'La Baie Douce',
    'La Crique',
    "L'Anse Calme",
    'La Perle Bleue',
    'La Baie Claire',
    "L'Onde Douce",
    "L'Écume Douce",
    'La Vague Douce',
    'Le Bleu Tendre',
    "L'Anse Soleil"
  ]
};
// Bas du monde où l'on se promène aussi, sous la bande d'origine (300) : fixe, pour que les positions enregistrées ne
// dépendent pas de l'écran.
// Taille des animaux sur la carte seulement (fiche 18 : ×1,5) ; les autres écrans gardent la leur.
const CARTE_ECH = 1.5;
// Sur la carte, des tailles justes entre espèces (retour du 28/11) : les dessins ont tous la même taille, cette échelle
// s'y ajoute (1 par défaut, comme le compagnon) : une crevette et une moule petites, un poisson moyen, le thon plus grand.
const TAILLE_CARTE = {
  saumon: 1.2,
  cabillaud: 1.2,
  colin: 1.2,
  truite: 1.2,
  maquereau: 1.1,
  sole: 1.2,
  thon: 1.5,
  sardine: 0.95,
  poulpe: 1.1,
  crabe: 0.9,
  crevette: 0.75,
  moule: 0.75,
  huitre: 0.8,
  tortue: 1.3,
  hippo: 0.85,
  etoile: 0.8
};
// Décors sur la carte (fiche 22) : le même agrandissement que les animaux (CARTE_ECH), puis la taille juste de chacun
// (1 par défaut) : petit ≈ 20 points de haut (le dos d'une poule), moyen ≈ 30 (un mouton ; buisson et banc ≈ 38), grand
// 50 à 70 (plus haut qu'une vache ; l'arbre ≈ 70) ; la mare ≈ 75 de large. Seul le dessin change : les décors posés gardent leur place.
const TAILLE_DECOR = {
  fleurs: 1,
  champi: 0.95,
  clot: 1.7,
  buisson: 1.2,
  banc: 1.25,
  arbre: 1.1,
  mare: 0.8,
  pommier: 1.1,
  nichoir: 0.8,
  trefle: 0.8,
  coussin: 0.85,
  balle: 0.9,
  cadeaux: 0.7,
  couronne: 0.65,
  hortensia: 0.95,
  rochers: 1.15,
  table: 1.05,
  guirlande: 0.9,
  traineau: 1.05,
  cabane: 1.1,
  mareNen: 0.85,
  pont: 1.1,
  sapinNoel: 1,
  tournesol: 0.8,
  algue: 0.42,
  coquille: 0.95,
  rocher: 1.3,
  corail: 0.8,
  ancre: 0.8,
  coffre: 0.87,
  algueRouge: 0.8,
  galets: 1.2,
  perle: 1,
  bulles: 0.65,
  coffreCadeau: 0.8,
  herbier: 1.1,
  coquilleGeante: 1.05,
  chateauSable: 0.85,
  fauteuilCoq: 0.9,
  lanterneMer: 0.85,
  arche: 1.1,
  epave: 1,
  colonne: 1,
  maisonCoq: 1.05,
  sapinAlgues: 1.05,
  rondChampi: 1,
  arrosoir: 1,
  lavande: 1,
  fauteuilOsier: 1,
  tipi: 1.45,
  bainOiseaux: 1,
  sapin: 1.15,
  saule: 1.1,
  roulotte: 1.1,
  lanterneEtoile: 1,
  pierresEmpilees: 1,
  conque: 0.85,
  ballon: 1,
  geyser: 0.85,
  hamac: 1,
  statueTortue: 1,
  laminaire: 1,
  grotte: 1.1,
  chateauEngl: 1,
  // Chemin de pierres : 15 % plus petit que l'essai (porteuse, 20/12), le même pour les six morceaux.
  cheminPierres: 1.1,
  cheminVertical: 1.1,
  cheminCoinGH: 1.1,
  cheminCoinDH: 1.1,
  cheminCoinDB: 1.1,
  cheminCoinGB: 1.1
};
const ROAM = 220; // essai fiche 18 : horizon plus bas, pré plus profond (100 avant)
// Marge des côtés de la carte où l'on se promène (retour du 25/11) : la moitié du plus large animal (la dinde, 27) et
// sa bulle « … » restent dans la largeur visible (0 à 360) ; le nom, plus large, est retenu au bord à l'affichage.
const MARGE = 30;
// Charte « Potager doux » (24/11) sur la carte. Ciel selon l'heure : [heure, haut, bas] ; entre deux repères, les
// couleurs se mélangent. Le jour : vert d'eau vers crème ; aube et soir pêche et miel ; nuit bleu doux.
const SKY = [
  [0, '#28334d', '#444f6e'],
  [5.5, '#36405f', '#8c86a6'],
  [7, '#f1cbb6', '#f8e8d2'],
  [10, '#cbe9e1', '#f3eedc'],
  [16, '#c5e9de', '#f4eedd'],
  [19, '#f0caa0', '#f7e4bf'],
  [20.5, '#e2ad9c', '#f2d3ae'],
  [22, '#3e4a66', '#727792'],
  [24, '#28334d', '#444f6e']
];
// Couleurs communes à toutes les zones : soleil, fissures de la terre aride, voile de la mer encore terne.
const CARTE = {
  soleil: '#f6d27a',
  fissure: '#c9a873',
  voile: '#6b6a5a'
};
// Menu du bas (fiche 18, décidé le 27/11, essai du sac ; fiche 28, 20/12) : [clé, libellé] ; « Bilan du soir » au centre,
// jaune tant qu'il reste un soir à raconter, puis beige clair avec BILAN_FAIT jusqu'au lendemain. En haut du monde, à
// droite : Statistiques (STATS_TITRE) et la roue crantée (réglages).
const MENU = [
  ['monde', 'Monde'],
  ['shop', 'Objets'],
  ['soir', 'Bilan du soir'],
  ['animaux', 'Animaux'],
  ['soutien', 'Soutien']
];
const BILAN_FAIT = 'À demain !';
// Statistiques (fiche 18) : un moment à part, ouvert par le petit bouton en haut du monde ; sous les pourcentages des
// jauges, une seule légende.
const STATS_TITRE = 'Statistiques';
const JAUGES_LEGENDE = 'vers le prochain animal';
// Les lieux d'un monde (fiche 18) : liste ouverte depuis la bascule ; tous sont des sanctuaires.
const LIEUX_TITRE = 'Tes sanctuaires';
// Fiche du compagnon (fiche 09) : la mission du soir, tant qu'elle n'est pas faite.
const MISSION_SOIR = 'Mission du soir';
// Fiche d'un animal (retour du 25/11) : le reste (caractère, amis, journal…) replié derrière ce titre.
// Fiche d'un animal (fiche 20) : sous « Caresser » après le câlin du jour (pas dans un sanctuaire complet, où les câlins
// sont sans limite) ; sous « Nourrir », grisé, quand tous ses cœurs sont remplis.
const SOINS = { calinRecu: 'Câlin reçu ♥', pleins: 'Cœurs remplis' };
// Fiche d'un animal (fiche 23, maquettes validées le 2/12) : ses trois cartes, ses amis, son journal.
const FICHE = {
  frotter: 'Frotte du doigt pour caresser',
  caractere: 'Caractère',
  adore: 'Adore',
  liberation: 'Libération',
  adoption: 'Adoption',
  compagnon: 'Rencontre',
  robe: 'Sa robe',
  histoire: 'Son histoire',
  immortel: 'Immortel',
  vie: n => `Peut vivre jusqu'à ${n} an${n > 1 ? 's' : ''}.`,
  amis: 'Amis',
  sansAmi: "Pas encore d'ami.",
  journal: 'Journal'
};
// Découverte (fiche 01, temps 2 ; maquettes validées le 4/12) : un seul écran. La caisse et « Libérer » (bulle du
// compagnon, SOIR_COMP.caisse) ; l'animal sort et saute, puis tout éclate ensemble (eclat, en s : rayons sur tout l'écran, couleur du
// niveau, confettis, étoiles) ; au temps F, le cadre et « Félicitations ! » d'un coup, puis l'espèce, la robe et sa
// pastille, la carte de la vignette (« Sa vignette · Voir → », sans numéro depuis le 20/12, tampon « Nouveau » quand elle est nouvelle). Le rythme
// selon le niveau (récompense variable) : F, chute des confettis (finie avant F), tour des rayons (s).
const DECOUVERTE = {
  titre: 'Nouvelle arrivée !',
  bravo: 'Félicitations !',
  robe: 'Robe',
  vignette: 'Vignette',
  saVignette: 'Sa vignette',
  voir: 'Voir →',
  nouveau: 'Nouveau',
  eclat: 1.6,
  temps: {
    c: { F: 3.1, chute: 1.2, tour: 30 },
    p: { F: 3.3, chute: 1.4, tour: 30 },
    r: { F: 3.6, chute: 1.6, tour: 36 },
    l: { F: 4.1, chute: 2, tour: 48 }
  }
};
// Les confettis de la découverte, plus fournis selon le niveau de la robe, et plus encore quand la vignette est nouvelle,
// dans ses couleurs ; les grandes étoiles des rares et légendaires (position en %, taille en px).
const CONFETTIS = {
  niveau: { c: 16, p: 26, r: 42, l: 58 },
  neuve: 1.6,
  etoiles: {
    r: [[16, 22, 34], [52, 12, 24], [78, 18, 28], [10, 62, 26], [84, 60, 36], [36, 14, 18]],
    l: [[16, 26, 34], [44, 12, 22], [80, 22, 32], [10, 66, 26], [84, 60, 34], [62, 10, 22]]
  },
  couleursEtoiles: { r: ['#F6BC34'], l: ['#E0729F', '#9B7BD6', '#F6BC34', '#7FC8DD'] },
  couleurs: {
    c: ['#348446', '#F6BC34', '#F2A57C', '#5FB866'],
    p: ['#2E8FB0', '#7FC8B4', '#F6BC34', '#348446'],
    r: ['#F6BC34', '#C98F0A', '#2E8FB0', '#348446', '#F2A57C'],
    l: ['#E0729F', '#9B7BD6', '#7FC8DD', '#F6BC34', '#F7CADB']
  }
};
// Album (fiche 01, temps 2 ; maquettes validées le 3/12) : marque-pages, ⓘ des chances, page d'une vignette.
const ALBUM = {
  terre: 'Sur terre',
  mer: 'Sous la mer',
  inconnue: 'À découvrir',
  robeInconnue: 'Robe à découvrir',
  robes: 'Les robes',
  robesIntro: 'Chaque nouvelle arrivée porte une robe, plus ou moins rare.',
  chances: { c: '6 fois sur 10', p: '3 fois sur 10', r: '1 fois sur 10', l: '3 fois sur 100' },
  vosAnimaux: 'Tes animaux',
  trier: 'Trier',
  tris: [
    ['date', "Date d'arrivée"],
    ['nom', 'Ordre alphabétique'],
    ['lieu', 'Lieu']
  ]
};
// Soutien (fiche 09) : page d'attente, son contenu fera l'objet d'une fiche à part.
const SOUTIEN = { titre: 'Soutien', attente: "Bientôt ici : nos partenaires, des mots doux et les raisons de s'engager." };
// Un sanctuaire qui a tous ses habitants (fiche 18), dans la liste des lieux et dans Statistiques.
const COMPLET = 'complet';
// Mots qui se comptent : [un, plusieurs] (nb, outils.js).
const MOTS = {
  sauve: ['animal sauvé', 'animaux sauvés'],
  soir: ['soir', 'soirs'],
  habitant: ['habitant', 'habitants'],
  piece: ['pièce', 'pièces'],
  vignette: ['vignette découverte', 'vignettes découvertes'],
  decor: ['décor', 'décors'],
  range: ['à poser', 'à poser'],
  vet: ['vêtement', 'vêtements']
};
// Statistiques (fiches 09, 17 et 18) : l'aventure, en tête de page (le nombre d'animaux sauvés en grand, la date d'arrivée,
// puis ces libellés).
const AVENTURE = {
  sauves: ['animal sauvé depuis le début', 'animaux sauvés depuis le début'],
  soirs: 'Soirs ensemble',
  palier: 'Prochain palier',
  complets: 'Sanctuaires complets'
};
// Objets (fiche 18) : la boutique, puis tout ce qu'on possède au même endroit. Deux onglets en haut, « Boutique » (ouverte
// d'abord, partie 3) puis « Mon sac », chacun avec ses onglets. Gestes du sac : « Ranger » (le décor quitte la carte),
// « Poser » (dans le lieu affiché, s'il est du bon monde).
const SAC = {
  onglets: [
    ['boutique', 'Boutique'],
    ['sac', 'Mon sac']
  ],
  ongletsSac: [
    ['decor', 'Décors'],
    ['vet', 'Vêtements']
  ],
  // Boutique : Décors · Vêtements · Nourriture (retour du 19/12) ; elle s'ouvre sur Décors.
  ongletsBoutique: [
    ['decor', 'Décors'],
    ['vet', 'Vêtements'],
    ['food', 'Nourriture']
  ],
  vide: 'Ton sac est vide pour le moment.',
  aPoser: 'À poser',
  poser: 'Poser',
  ranger: 'Ranger',
  range: 'Rangé dans le sac',
  // Lieu d'arrivée, sur l'écran du nom (décidé le 27/11) : « Son foyer : » puis le lieu comme dans la liste des lieux.
  lieu: 'Son foyer :',
  changer: 'Changer'
};
// Objets (fiche 22) : textes de la Boutique, de la page d'un objet et du panneau de nourriture.
const OBJETS = {
  enStock: 'en stock',
  acheter: 'Acheter',
  rayon: 'Rayon',
  tous: 'Tous les rayons',
  aide: 'Touche le lieu pour y placer l’objet',
  pour: (f, n) => `${f} pour ${n}`,
  fermer: 'Fermer'
};
// Vêtements du compagnon (fiche 26, partie B ; planches et maquettes validées le 19/12 : docs/style/vetements.html).
// Cinq zones, un seul vêtement porté par zone (ZONES_VET : [clé, nom], dans l'ordre des filtres).
const ZONES_VET = [
  ['tete', 'Tête'],
  ['yeux', 'Yeux'],
  ['cou', 'Cou'],
  ['dos', 'Dos'],
  ['queue', 'Queue']
];
// Couleurs des vêtements : n son nom, c la couleur, f son trait foncé, et les retouches d'une couleur à motif (Noël :
// rayures, revers et bordures blancs). Les mêmes pour tous les vêtements ; le dessin (VET_DESSIN, dessin.js) les pose.
const COULEURS_VET = {
  corail: { n: 'Corail', c: '#d9775b', f: '#9a4a36' },
  sauge: { n: 'Sauge', c: '#6fae7c', f: '#3f7a4c' },
  miel: { n: 'Miel', c: '#f2c062', f: '#a87a22' },
  lagon: { n: 'Lagon', c: '#7fb8d6', f: '#4a7fa3' },
  rose: { n: 'Rose', c: '#eba3b8', f: '#b0627c' },
  prune: { n: 'Prune', c: '#9d7bbd', f: '#654a85' },
  creme: { n: 'Crème', c: '#f4e6cf', f: '#b89c78' },
  marine: { n: 'Marine', c: '#4f6fa3', f: '#2f4a78' },
  foret: { n: 'Forêt', c: '#5a7e55', f: '#3f5e3b' },
  rouge: { n: 'Rouge', c: '#d9473f', f: '#8e2a25' },
  brun: { n: 'Brun', c: '#6b4a35', f: '#4a3020' },
  lavande: { n: 'Lavande', c: '#c3b1e8', f: '#7d68ad' },
  nacre: { n: 'Nacré', c: '#efe6f4', f: '#a89ab8' },
  dore: { n: 'Doré', c: '#f3c64a', f: '#a37f12' },
  noel: { n: 'Noël', c: '#d9473f', f: '#8e2a25', raie: '#fffdf9', bord: '#fffdf9', revers: '#fffdf9', rl: '#d8cfc2' }
};
// Le catalogue (27 vêtements) : k sa forme (et son dessin), z sa zone, n son nom, taille (prix : PRIX_TAILLE, comme les
// décors ; chaque couleur s'achète à part), couleurs (les 3 de base, la première pour une vignette), plus (2 couleurs
// « Plus », cachées tant que l'offre n'existe pas : OFFRE_PLUS). Facultatifs : palier { soir, couleur, cadeau, invite } (offert
// ce soir-là dans cette couleur, découvert sur « Surprise ! » comme une plante : « Un cadeau pour Minou : une écharpe ! » ;
// invite : sa bulle sur la carte, après le tutoriel, qui propose de le lui mettre ; seul : réservé aux paliers, jamais en
// vente ; retour de la porteuse du 19/12) ; kit (vendu seulement pendant ce kit, KITS) ; kitCouleur (une couleur en plus pendant ce
// kit) ; reserve : 'plus' (réservé à « Plus », caché). Ordre libre (la sauvegarde garde la forme et la couleur).
const VETEMENTS = [
  { k: 'bonnet', z: 'tete', n: 'Bonnet', taille: 'moyen', couleurs: ['foret', 'corail', 'lagon'], plus: ['lavande', 'nacre'] },
  { k: 'beret', z: 'tete', n: 'Béret', taille: 'moyen', couleurs: ['rouge', 'marine', 'miel'], plus: ['lavande', 'dore'] },
  { k: 'paille', z: 'tete', n: 'Chapeau de paille', taille: 'grand', couleurs: ['rose', 'lagon', 'sauge'], plus: ['lavande', 'dore'] },
  { k: 'barrette', z: 'tete', n: 'Barrette fleur', taille: 'petit', couleurs: ['rose', 'miel', 'lagon'], plus: ['lavande', 'nacre'] },
  { k: 'couronne', z: 'tete', n: 'Couronne de fleurs', taille: 'moyen', couleurs: ['rose'], plus: ['lavande', 'dore'], palier: { soir: 30, couleur: 'rose', seul: 1, cadeau: 'une couronne de fleurs', invite: 'Une couronne de fleurs pour moi ? Tu me la mets ?' } },
  { k: 'noel', z: 'tete', n: 'Bonnet de Noël', taille: 'moyen', couleurs: ['rouge', 'foret', 'creme'], plus: [], kit: 'noel' },
  { k: 'petitsBois', z: 'tete', n: 'Petits bois de renne', taille: 'moyen', couleurs: ['rouge', 'foret', 'miel'], plus: [], kit: 'noel' },
  { k: 'grandsBois', z: 'tete', n: 'Grands bois de renne', taille: 'moyen', couleurs: ['rouge', 'foret', 'miel'], plus: [], kit: 'noel' },
  { k: 'rondes', z: 'yeux', n: 'Lunettes rondes', taille: 'moyen', couleurs: ['brun', 'marine', 'rose'], plus: ['dore', 'nacre'] },
  { k: 'soleil', z: 'yeux', n: 'Lunettes de soleil', taille: 'moyen', couleurs: ['rouge', 'miel', 'lagon'], plus: ['dore', 'lavande'] },
  { k: 'coeur', z: 'yeux', n: 'Lunettes cœur', taille: 'moyen', couleurs: ['rose', 'rouge', 'lavande'], plus: [], reserve: 'plus' },
  { k: 'echA', z: 'cou', n: 'Écharpe nouée', taille: 'moyen', couleurs: ['corail', 'sauge', 'miel'], plus: ['lavande', 'nacre'], palier: { soir: 1, couleur: 'corail', cadeau: 'une écharpe', invite: 'Une écharpe pour moi ? Tu me la mets ?' }, kitCouleur: 'noel' },
  { k: 'echB', z: 'cou', n: 'Grosse écharpe', taille: 'moyen', couleurs: ['lagon', 'rose', 'creme'], plus: ['lavande', 'nacre'] },
  { k: 'echC', z: 'cou', n: 'Écharpe au vent', taille: 'moyen', couleurs: ['miel', 'marine', 'corail'], plus: ['lavande', 'dore'] },
  { k: 'echD', z: 'cou', n: 'Col douillet', taille: 'moyen', couleurs: ['creme', 'sauge', 'prune'], plus: ['lavande', 'nacre'] },
  { k: 'bandana', z: 'cou', n: 'Bandana', taille: 'petit', couleurs: ['lagon', 'rouge', 'sauge'], plus: ['lavande', 'dore'], palier: { soir: 7, couleur: 'lagon', cadeau: 'un bandana', invite: 'Un bandana pour moi ? Tu me le mets ?' } },
  { k: 'papillon', z: 'cou', n: 'Nœud papillon', taille: 'petit', couleurs: ['rouge', 'marine', 'miel'], plus: ['lavande', 'dore'] },
  { k: 'marin', z: 'cou', n: 'Col marin', taille: 'moyen', couleurs: ['marine', 'rouge', 'lagon'], plus: ['lavande', 'dore'] },
  { k: 'collier', z: 'cou', n: 'Collier à médaille', taille: 'petit', couleurs: ['rouge'], plus: ['lavande', 'nacre'], palier: { soir: 14, couleur: 'rouge', seul: 1, cadeau: 'un collier', invite: 'Un collier pour moi ? Tu me le mets ?' } },
  { k: 'couverture', z: 'dos', n: 'Petite couverture', taille: 'grand', couleurs: ['lagon', 'corail', 'sauge'], plus: ['lavande', 'nacre'], kitCouleur: 'noel' },
  { k: 'cape', z: 'dos', n: 'Cape', taille: 'grand', couleurs: ['prune', 'rouge', 'marine'], plus: ['lavande', 'dore'] },
  { k: 'sac', z: 'dos', n: 'Petit sac à dos', taille: 'grand', couleurs: ['miel', 'sauge', 'corail'], plus: ['lavande', 'nacre'] },
  { k: 'ailes', z: 'dos', n: 'Ailes de papillon', taille: 'grand', couleurs: ['lavande', 'rose', 'lagon'], plus: [], reserve: 'plus' },
  { k: 'noeud', z: 'queue', n: 'Nœud', taille: 'petit', couleurs: ['rose', 'rouge', 'lagon'], plus: ['lavande', 'dore'], palier: { soir: 3, couleur: 'rose', cadeau: 'un nœud', invite: 'Un nœud pour moi ? Tu me le mets ?' } },
  { k: 'noeudRaye', z: 'queue', n: 'Nœud rayé', taille: 'petit', couleurs: ['rouge', 'foret', 'marine'], plus: [], kit: 'noel' },
  { k: 'fleur', z: 'queue', n: 'Petite fleur', taille: 'petit', couleurs: ['miel', 'rose', 'creme'], plus: ['lavande', 'nacre'] },
  { k: 'pompon', z: 'queue', n: 'Ruban à pompon', taille: 'petit', couleurs: ['corail', 'lagon', 'sauge'], plus: ['lavande', 'nacre'] }
];
// Textes des vêtements (Boutique, page d'un vêtement, cabine d'essayage de Mon sac, cadeau des paliers), au « tu ».
const VET_TXT = {
  zone: 'Zone',
  toutes: 'Toutes les zones',
  tout: 'Tout',
  noel: 'Noël',
  porter: 'Porter',
  retirer: 'Retirer',
  cadeau: 'Un cadeau pour {n} : {v} !',
  invitePlusieurs: 'Des cadeaux pour moi ? Tu me les mets ?',
  merci: "Merci ! Je l'adore !"
};
const LAGON_OPEN = "Un nouveau monde s'ouvre !";
// Équivalences de Statistiques (docs/sources.md) : [valeur d'une unité, unité affichée].
// Voiture : kg CO₂e par km ; douche : litres ; place de parking : m².
const EQUIV = { km: [0.218, 'km en voiture'], douche: [35, 'douches'], parking: [11.5, 'places de parking'] };
// ⓘ de chaque tuile de Statistiques : [titre, explication] ; {v} = la valeur de l'équivalence ci-dessus.
const TILE_INFO = {
  km: [
    'CO₂',
    "Gaz à effet de serre de toute la production (élevage, alimentation des animaux, transport), d'après Poore et Nemecek (2018). Une voiture thermique émet environ {v} g par km (ADEME)."
  ],
  douche: [
    'Eau',
    "Eau douce prélevée pour produire ces aliments : irrigation des cultures, y compris celles qui nourrissent les animaux, et abreuvement. Ce n'est pas l'eau du robinet. Une douche rapide, c'est environ {v} litres (ADEME)."
  ],
  parking: [
    'Terres',
    'Surface agricole occupée pendant un an pour produire ces aliments, cultures pour les animaux comprises. Une place de parking fait {v} m² (norme NF P91-100).'
  ]
};
// Statistiques (règles §8) : phrase au-dessus des tuiles.
const STATS_INTRO = 'Depuis tes débuts, par rapport à tes habitudes de départ, tes choix ont évité :';
// Durée d'une bulle du compagnon (ms) ; un toucher la ferme plus tôt.
const TALK_MS = 5000;
