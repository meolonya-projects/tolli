// Règles du jeu : calculs seuls, sans DOM ni SVG (docs/regles-du-jeu.md).
/* ================= état ================= */
function fresh() {
  const s = {
    v: 10,
    onb: false,
    world: 'ferme',
    mode: {},
    total: {},
    base: {},
    acc: {},
    shown: {},
    since: {},
    tot: {},
    soirs: 0,
    pal: 0,
    coins: 0,
    decor: [],
    animals: [],
    food: {},
    log: [],
    id: 1,
    tresors: [],
    mission: null,
    visitor: null,
    tuto: false,
    lagon: false,
    est: {},
    hist: [],
    guide: null,
    jours: [],
    decal: 0,
    debut: null,
    passe: null,
    soiree: null,
    zones: [zoneNeuve('ferme', 0, 0), zoneNeuve('lagon', 0, 0)],
    zone: { ferme: 0, lagon: 1 },
    rapide: false,
    souv: null,
    vivacite: VIVACITE_DEF
  };
  CATS.forEach(c => {
    s.mode[c.k] = 's';
    s.total[c.k] = c.def;
    s.acc[c.k] = 0;
    s.shown[c.k] = 0;
    c.subs.forEach(b => {
      s.since[b.k] = 0;
      s.tot[b.k] = 0;
      s.est[b.k] = 0;
    });
  });
  split(s);
  return s;
}
function split(s) {
  CATS.forEach(c => {
    if (s.mode[c.k] === 's') c.subs.forEach(b => (s.base[b.k] = s.total[c.k] * b.w));
  });
}
/* ================= calendrier réel (fiche 06) ================= */
// Un jour = un numéro entier (jours depuis le 1er janvier 1970, date du téléphone). Le jour change à JOUR_H (4 h) :
// à 0 h 30, c'est encore la soirée de la veille. t = l'heure (horloge en paramètre, Date.now() par défaut).
const jourDe = t => {
  const d = new Date(t - JOUR_H * 3600e3);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};
// La seule date du jour du jeu : celle du téléphone, plus les décalages des boutons de test (s.decal en jours ; s.heures
// en heures, facultatif).
const aujourdhui = (s, t = Date.now()) => jourDe(t + (s.heures || 0) * 36e5) + (s.decal || 0);
// L'heure du jeu, en millisecondes (cœurs des soins, fiche 20) : celle du téléphone, plus les mêmes décalages.
const heureJeu = (s, t = Date.now()) => t + ((s.decal || 0) * 24 + (s.heures || 0)) * 36e5;
const fait = (s, j) => s.jours.includes(j);
// Hier se rattrape tant qu'on est le lendemain (même si aujourd'hui est déjà enregistré), un jour au plus : seulement
// si avant-hier est enregistré (ou pour la toute première soirée), et si la personne ne l'a pas passé.
const veilleOuverte = (s, t) => {
  const j = aujourdhui(s, t);
  return !fait(s, j - 1) && s.passe !== j - 1 && (!s.jours.length || fait(s, j - 2));
};
// Retour fêté après au moins 2 jours d'absence (quand le rattrapage n'est plus possible) (règles §4).
const retour = (s, t) => {
  const j = aujourdhui(s, t);
  return s.jours.length > 0 && Math.max(...s.jours) <= j - 3;
};
// Nouvelles au retour (fiche 11, point 7 ; RETOUR, data.js) : la phrase du compagnon sur une chose vraie, sans effet sur
// le jeu : deux animaux sauvés amis (jamais le compagnon, qui parle), sinon un animal sauvé, sinon le compagnon seul. Le
// choix varie d'un retour à l'autre (selon le nombre de soirs). fete : la page de fête du bonus du jour (fiche 25), qui a
// son propre titre : la nouvelle sans « Te revoilà ! », et sans animal sauvé, sa phrase à elle.
function nouvelleRetour(s, fete) {
  const sauves = s.animals.filter(a => !isComp(a)),
    paires = sauves.flatMap(a =>
      a.friends
        .map(i => sauves.find(b => b.id == i))
        .filter(b => b && b.id > a.id)
        .map(b => [a, b])
    ),
    salut = fete ? '' : RETOUR.salut,
    j = aujourdhui(s),
    tour = (L, n) => L[((n % L.length) + L.length) % L.length];
  // Le même jour, toujours la même phrase (la bulle de la soirée est redessinée) ; d'un jour à l'autre, elle change.
  if (paires.length && j % 2 === 0) {
    const [a, b] = tour(paires, s.soirs + j / 2);
    return (
      salut +
      tour(RETOUR.amis, j / 2)
        .replace('{a}', a.name)
        .replace('{b}', b.name)
    );
  }
  const k = paires.length ? Math.floor(j / 2) : j;
  if (sauves.length) return salut + tour(RETOUR.animal, k).replace('{n}', tour(sauves, s.soirs + k).name);
  return fete ? tour(BONUS_JOUR.retour.seul, j) : salut + tour(RETOUR.seul, j);
}
/* ================= bonus du jour (fiche 25) ================= */
// Paquet de cartes : un élément de la liste L, tiré sans remise ; le paquet vide est remélangé, sans que la dernière carte
// tirée ouvre le nouveau paquet : jamais deux fois de suite la même. s.paquets[nom] = { reste: [indices], der: indice }
// (facultatif). r : le hasard (Math.random par défaut).
function paquet(s, nom, L, r = Math.random) {
  const P = (s.paquets = s.paquets || {}),
    p = (P[nom] = P[nom] || { reste: [], der: null });
  p.reste = p.reste.filter(i => i < L.length);
  if (!p.reste.length) {
    p.reste = L.map((_, i) => i);
    for (let i = p.reste.length - 1; i > 0; i--) {
      const k = Math.floor(r() * (i + 1));
      [p.reste[i], p.reste[k]] = [p.reste[k], p.reste[i]];
    }
    // La prochaine carte tirée est la dernière du tableau : jamais la carte d'avant.
    const n = p.reste.length - 1;
    if (n > 0 && p.reste[n] === p.der) [p.reste[0], p.reste[n]] = [p.reste[n], p.reste[0]];
  }
  p.der = p.reste.pop();
  return L[p.der];
}
// Lundi ? (le jour 0 du jeu, le 1er janvier 1970, est un jeudi)
const estLundi = j => (((j + 3) % 7) + 7) % 7 === 0;
// La page de fête du retour a déjà donné la nouvelle aujourd'hui : la soirée n'en redonne pas (bulle ordinaire).
const retourFete = s => !!(s.bonus && s.bonus.fete === 'retour' && s.bonus.j === aujourdhui(s));
// Le bonus de la journée j, sans rien changer : null s'il est déjà donné (s.bonus = { j, fete }, facultatif : dernière
// ouverture comptée ; posé le jour de l'inscription, qui n'a pas de bonus), sinon 'retour' (dernière ouverture il y a au
// moins BONUS_JOUR.absence jours ; une partie d'avant la fiche 25 : le retour des soirées, retour()), 'lundi' ou 'bulle'.
function bonusPrevu(s, j = aujourdhui(s)) {
  if (!s.onb || (s.bonus && s.bonus.j >= j)) return null;
  if (s.bonus ? s.bonus.j <= j - BONUS_JOUR.absence : retour(s)) return 'retour';
  return estLundi(j) ? 'lundi' : 'bulle';
}
// Donne le bonus de la journée j (COINS.jour pièces) et rend ce que dit le compagnon : { fete: 'retour' | 'lundi', titre,
// phrase, phrase2, teinte, coins } pour la page de fête, sinon { m, coins, joie } pour sa bulle ; null s'il est déjà donné.
function bonusDuJour(s, j = aujourdhui(s)) {
  const k = bonusPrevu(s, j);
  if (!k) return null;
  const fete = k === 'bulle' ? null : k;
  s.bonus = { j, fete };
  s.coins += COINS.jour;
  if (!fete) return { m: paquet(s, 'bulle', BONUS_JOUR.bulle), coins: COINS.jour, joie: true };
  const B = BONUS_JOUR[fete];
  return {
    fete,
    titre: paquet(s, fete + 'Titre', B.titres),
    phrase: paquet(s, fete, B.phrases),
    phrase2: fete === 'retour' ? nouvelleRetour(s, true) : paquet(s, fete, B.phrases),
    teinte: paquet(s, 'teinte', BONUS_JOUR.teintes),
    coins: COINS.jour
  };
}
// Invitation au questionnaire (fiche 11, point 8 ; AVIS, data.js) : le nombre de soirs atteint et pas encore invité
// (s.avis, facultatif : les nombres déjà proposés), seulement s'il y a un lien ; sinon null.
const avisDu = s => (LIENS.questionnaire && AVIS.soirs.find(n => s.soirs >= n && !(s.avis || []).includes(n))) || null;
// Rappel doux de sauvegarde (fiche 11, point 3) : à partir de 7 soirs, une fois par mois au plus après le dernier rappel
// ou la dernière copie (s.rappel, s.sauvee : jours, champs facultatifs).
const rappelSauvegarde = (s, j = aujourdhui(s)) =>
  s.soirs >= 7 && j - Math.max(s.rappel ?? -Infinity, s.sauvee ?? -Infinity) >= 30;
// Soir à enregistrer maintenant : 'veille' (toujours en premier), 'jour', ou null (tout est fait : « À demain soir ! »).
const aRaconter = (s, t) => (veilleOuverte(s, t) ? 'veille' : fait(s, aujourdhui(s, t)) ? null : 'jour');
// Boutons de test : avancer de n jours.
const avancer = (s, n = 1) => (s.decal = (s.decal || 0) + n);
// Bouton de test « +6 heures » (fiche 20) : avancer de n heures (cœurs des soins, et la date passé 4 h).
const avancerHeures = (s, n) => (s.heures = (s.heures || 0) + n);
const hasSea = animals => animals.some(a => !a.comp && SPEC[a.t] && SPEC[a.t].w === 'lagon');
// Portions évitées selon le repère des habitudes moyennes en France, réparties par sous-catégorie (compteur s.est,
// toutes catégories).
// part = part de journée évitée (1 = un soir entier ; n = n soirs).
const estDay = (c, part) => Object.fromEntries(c.subs.map(b => [b.k, ((FAVG[c.k] * b.w) / 7) * part]));
const catOf = k => CATS.find(c => c.k === k);
// Catégorie d'une espèce (anciennes sauvegardes : animaux en attente sans catégorie ; album) : celle de sa première ligne
// courante (le canard reste un carné, même avec la ligne rare « Œufs de cane ou d'oie »).
const catDe = t =>
  (
    CATS.find(c => lignesCourantes(c).some(b => b.sp.includes(t))) ||
    CATS.find(c => c.subs.some(b => b.sp.includes(t))) ||
    CATS[0]
  ).k;
// Les lignes courantes d'une catégorie (les autres sont sous « Plus rares », sur l'écran du détail).
const lignesCourantes = c => c.subs.filter(b => !b.rare);
const unitOf = k => catOf(k).unit;
// Monde des animaux d'une catégorie (celui de sa première espèce).
const mondeCat = k => SPEC[catOf(k).subs[0].sp[0]].w;
// Jauges qui ralentissent en douceur (fiche 18, RALENTI) : s.arrivees (facultatif, [] par défaut) = dates des arrivées
// terrestres des derniers jours ; s.effort (facultatif, {} par défaut) = crédits demandés par chaque jauge terrestre
// pour son prochain animal (unit par défaut). La mer garde unit.
const recentes = (s, j) => (s.arrivees || []).filter(d => d > j - RALENTI.fenetre).length;
const effortVise = (s, k, j) => unitOf(k) * (1 + RALENTI.pente * Math.max(0, recentes(s, j) - RALENTI.seuil));
const effortOf = (s, k) => (mondeCat(k) === 'ferme' && s.effort && s.effort[k]) || unitOf(k);
// L'effort est fixé quand la jauge repart de zéro (fixe = true) ; ensuite il ne peut que baisser, quand des arrivées
// sortent de la fenêtre : la jauge affichée avance, ne recule jamais et ne se bloque jamais.
function ajusteEffort(s, k, j, fixe) {
  if (mondeCat(k) !== 'ferme') return;
  s.effort = s.effort || {};
  const e = effortVise(s, k, j);
  s.effort[k] = fixe ? e : Math.min(effortOf(s, k), e);
}
const catTotal = (k, base) => catOf(k).subs.reduce((a, b) => a + (base[b.k] || 0), 0);
// Catégorie encore mangée d'après les habitudes de départ (sinon : repère des habitudes moyennes en France).
const stillEats = (s, k) => catTotal(k, s.base) > 0;
const fRef = (s, k) => Math.min(WEEK, Math.max(catTotal(k, s.base), FAVG[k]));
// Sous-catégories qui peuvent donner un animal : celles de l'habitude, sinon (catégorie déjà abandonnée) celles du
// repère (habitudes moyennes en France).
const pool = (s, c) =>
  stillEats(s, c.k)
    ? c.subs.filter(b => s.base[b.k] > 0).map(b => [b, s.base[b.k]])
    : c.subs.filter(b => b.w > 0).map(b => [b, b.w]);
// Ligne d'où vient l'animal d'une jauge pleine (specs/01) : tirée selon les parts évitées (L : [[ligne, poids]]) parmi
// les lignes dont une espèce est sortie (COLLECTION) ; sinon parmi les autres lignes déclarées sorties de la catégorie
// (P), sinon parmi celles du repère des habitudes moyennes en France. Une ligne pas encore sortie remplit la jauge
// comme les autres ; son espèce entre d'elle-même dans le tirage à sa sortie.
const sortieL = ([b, w]) => w > 0 && b.sp.some(especeSortie);
const ligneTiree = (c, L, P) => {
  const choix = [L, P, c.subs.map(b => [b, b.w])].map(x => x.filter(sortieL)).find(x => x.length);
  return weighted(choix);
};
const comp = s => s.animals.find(a => a.comp);
/* ================= zones (fiche 05) ================= */
// s.zones : toutes les zones ouvertes, dans l'ordre ; s.zone[monde] : l'indice de la zone en cours de chaque monde.
// Zone = { w : monde, t : type (rang dans ZONES[w], qui revient au début), n : nom choisi (fiche 10), s0 : soirs à
// l'ouverture, v0 : verdissement de départ, fin : date de fin (sanctuaire), sf : soirs à la fin }.
// Chaque animal (compagnon et visiteurs exceptés) et chaque décor porte a.z / d.z, l'indice de sa zone.
const zoneNeuve = (w, t, s0, v0 = 0) => ({ w, t, n: null, s0, v0, fin: null, sf: null });
// Les données d'une zone (couleurs, décor de fond, cadeau : ZONES, data.js).
const typeZone = z => ZONES[z.w][z.t % ZONES[z.w].length];
// Le nom du lieu en cours du monde w (« sous la mer » tant que le lagon n'est pas nommé).
const nomEnCours = (s, w) => nomDuLieu(s, s.zone[w]);
// Le nom du lieu i (« sous la mer » tant que le lagon n'est pas nommé).
const nomDuLieu = (s, i) => s.zones[i].n || s.zones[i].propose || LIEU.dans[s.zones[i].w];
// Le nom d'un lieu (indice i) précédé de « dans » (fiche 10) : l'article du nom passe en minuscule (« dans le Pré
// Doux », « dans l'Anse Calme ») ; un nom sans article reste tel quel (« dans Bulle ») ; un lieu pas encore nommé :
// « sous la mer » (LIEU.dans).
const dansLieu = (s, i) => (s.zones[i].n || s.zones[i].propose ? 'dans ' + leLieu(s, i) : LIEU.dans[s.zones[i].w]);
// Le nom du lieu i au milieu d'une phrase : son article en minuscule (« le Pré Doux », « l'Anse Calme », « Bulle ») ;
// un lieu pas encore nommé : « sous la mer ».
const leLieu = (s, i) => {
  const n = s.zones[i].n || s.zones[i].propose;
  return n
    ? n.replace(/^(L[ae]s?) |^L(['’])/, (m, a, q) => (q ? 'l' + q : a.toLowerCase() + ' '))
    : LIEU.dans[s.zones[i].w];
};
// Zone d'un animal (le compagnon est dans la zone en cours du monde affiché).
const zoneDe = (s, a) => (a.z != null ? a.z : s.zone[isComp(a) ? s.world : SPEC[a.t].w]);
// Tous les lieux sont des sanctuaires (fiche 18). Un sanctuaire complet (ZONE_CIBLE habitants) met tous ses animaux en
// « Grand bonheur », sans soin ; s'il lui en manque un, ses animaux redemandent des soins (actifs) comme ailleurs.
const actif = (s, a) => !complet(s, zoneDe(s, a));
// Habitants d'une zone (indice i) : ses animaux, compagnon et visiteurs non compris.
const peuple = (s, i) => s.animals.filter(a => !isComp(a) && a.z === i).length;
const complet = (s, i) => peuple(s, i) >= ZONE_CIBLE[s.zones[i].w];
// Monde dont la zone en cours a atteint sa cible hors soirée (partie commencée avant la fiche 05) : son sanctuaire est
// à fêter dès l'ouverture ; tous ses animaux y restent, même au-delà de la cible.
const sanctuaireDu = s =>
  ['ferme', 'lagon'].find(w => (w === 'ferme' || s.lagon) && peuple(s, s.zone[w]) >= ZONE_CIBLE[w]) || null;
// Le sanctuaire i est complet : tous ses animaux ont tous leurs cœurs, sans soin (coeurs, fiche 20) ; une mission
// devenue sans objet (l'un de ses animaux) laisse place à une autre.
const combler = (s, i) => revoirMission(s);
// Un animal vient d'arriver dans le sanctuaire i : s'il le complète, ses animaux passent en « Grand bonheur » ; la
// première fois qu'un lieu en cours est complet, c'est sa fête (fermerZone) ; jamais deux fêtes pour un même lieu
// (z.fin : la date de sa fête).
function arriveeDans(s, i) {
  if (!complet(s, i)) return;
  if (i === s.zone[s.zones[i].w] && !s.zones[i].fin) fermerZone(s, s.zones[i].w);
  else combler(s, i);
}
// La zone en cours du monde w est complète pour la première fois : c'est sa fête (z.fin : sa date, une seule fois) ; ses
// animaux passent en « Grand bonheur » ; la zone suivante du même monde s'ouvre un peu verte, avec son cadeau de bienvenue déjà posé : les
// prochains animaux y arriveront. Une mission devenue sans objet (animal du sanctuaire) laisse place à une autre. Le
// bonus de sanctuaire (COINS.sanct) rejoint la cagnotte ; pendant une soirée, il est compté à part (R.pieces.sanct :
// montré sur « Félicitations ! », pas dans « Belle soirée ! »). Le nouveau lieu est nommé à la fête, après la soirée
// (nommerLieu). Rend l'indice du sanctuaire.
function fermerZone(s, w) {
  const i = s.zone[w],
    z = s.zones[i];
  Object.assign(z, { fin: aujourdhui(s), sf: s.soirs });
  s.zones.push(zoneNeuve(w, s.zones.filter(x => x.w === w).length, s.soirs, ZONE_VERT0));
  const j = (s.zone[w] = s.zones.length - 1);
  s.decor.push({ id: s.id++, t: typeZone(s.zones[j]).cadeau, x: 180, y: w === 'ferme' ? 190 : 262, w, z: j });
  s.coins += COINS.sanct;
  if (s.soiree) s.soiree.pieces.sanct = (s.soiree.pieces.sanct || 0) + COINS.sanct;
  combler(s, i);
  return i;
}
// Le lieu i reçoit son nom, définitif (inscription, ouverture du lagon, nouveau lieu après un sanctuaire).
const nommerLieu = (s, i, nom) => {
  s.zones[i].n = nom;
  delete s.zones[i].propose;
};
// Un lieu ouvert mais pas encore nommé (le lagon avant « Sous la mer », un lieu ouvert pendant la soirée, nommé à la
// fête) reçoit d'avance le nom qui lui sera proposé (champ facultatif z.propose), pour être montré sous ce nom (« Son
// foyer : », fiche 18) ; son écran du nom le propose d'office. Rend le nom (choisi ou proposé).
const proposeLieu = (s, i) => {
  const z = s.zones[i];
  if (!z.n && !z.propose) z.propose = suggestLieu(s, z.w);
  return z.n || z.propose;
};
// Le compagnon porte son scaphandre dans le lagon, une fois celui-ci ouvert : après « Sous la mer » et son nom.
const scaphandre = s => s.world === 'lagon' && s.zones.some(z => z.w === 'lagon' && z.n != null);
// Lieux déjà fêtés (complets au moins une fois), dans l'ordre (indices dans s.zones).
const lieuxFetes = s => s.zones.map((z, i) => i).filter(i => s.zones[i].fin);
// Le lieu ouvert après le lieu fêté i (même monde, le suivant dans s.zones).
const lieuSuivant = (s, i) => s.zones.findIndex((z, j) => j > i && z.w === s.zones[i].w);
// Lieux qui attendent leur fête : le lieu suivant n'a pas encore de nom (il le reçoit à la fin de la fête).
const aFeter = s => lieuxFetes(s).filter(i => s.zones[lieuSuivant(s, i)].n == null);
// Bouton de test « Presque complet » : la zone en cours du monde w se remplit jusqu'à un animal de sa cible
// (espèces qu'on peut obtenir dans ce monde ; sans pièce gagnée), et la jauge d'une catégorie de ce monde est presque
// pleine : la prochaine journée enregistrée amène le dernier animal. Pour la mer, le lagon s'ouvre s'il est caché.
function presqueSanctuaire(s, w) {
  if (w === 'lagon' && !s.lagon) {
    s.lagon = true;
    s.lagonIntro = 1;
    nommerLieu(s, s.zone.lagon, suggestLieu(s, 'lagon'));
  }
  s.world = w;
  remplirLieu(s, w, ZONE_CIBLE[w] - 1);
  jaugePresque(s, w);
}
// Boutons de test : la zone en cours du monde w reçoit des animaux (espèces de ses habitudes) jusqu'à n habitants.
function remplirLieu(s, w, n) {
  const i = s.zone[w],
    ks = CATS.flatMap(c => pool(s, c).flatMap(([b]) => b.sp)).filter(k => especeSortie(k) && SPEC[k].w === w),
    l = ks.length ? ks : Object.keys(MEMBRES).filter(k => especeSortie(k) && SPEC[k].w === w);
  while (peuple(s, i) < n) {
    const k = pickOne(l),
      [x, y] = spot(SPEC[k].mv, w);
    s.animals.push(mk(s, { id: s.id++, t: k, name: suggest(s, k), x, y, day: aujourdhui(s), saved: true, z: i }));
  }
}
// Boutons de test : une jauge du monde w presque pleine (le prochain soir enregistré y amène un animal).
function jaugePresque(s, w) {
  const c = CATS.find(c => mondeCat(c.k) === w);
  s.acc[c.k] = s.shown[c.k] = effortOf(s, c.k) - 0.01;
}
// Essai du sac (fiche 18) : lieux du monde w qui peuvent accueillir un nouvel animal, ceux qui ne sont pas pleins
// (moins d'habitants que ZONE_CIBLE, compagnon et visiteurs non comptés), dans l'ordre d'ouverture. Le lieu en cours
// en fait toujours partie : c'est là que l'animal arrive d'office.
const accueille = (s, w) => {
  const l = s.zones.map((z, i) => i).filter(i => s.zones[i].w === w && peuple(s, i) < ZONE_CIBLE[w]);
  return l.includes(s.zone[w]) ? l : l.concat(s.zone[w]);
};
// Bouton de test « Deux lieux pas pleins » (essai, partie de test seulement) : sur terre, un sanctuaire (créé s'il n'y
// en a pas, sans fête) perd deux animaux, retirés de la partie (amitiés et mission comprises) ; une jauge terrestre
// presque pleine pour que le prochain soir amène un animal, qui aura le choix entre deux lieux.
function deuxLieuxPasPleins(s) {
  const w = 'ferme';
  s.world = w;
  let i = lieuxFetes(s)
    .filter(j => s.zones[j].w === w)
    .pop();
  if (i == null) {
    remplirLieu(s, w, ZONE_CIBLE[w]);
    i = fermerZone(s, w);
    nommerLieu(s, s.zone[w], suggestLieu(s, w));
  }
  const ici = s.animals.filter(a => !isComp(a) && a.z === i),
    partent = ici
      .slice()
      .sort((a, b) => a.friends.length - b.friends.length)
      .slice(0, Math.max(0, peuple(s, i) - ZONE_CIBLE[w] + 2))
      .map(a => a.id);
  s.animals = s.animals.filter(a => !partent.includes(a.id));
  s.animals.forEach(a => (a.friends = (a.friends || []).filter(id => !partent.includes(id))));
  decombler(s, i);
  if (s.mission && partent.includes(s.mission.id)) newMission(s);
  jaugePresque(s, w);
}
// Lieux où un animal peut aller vivre (fiche 18, « Changer de lieu ») : les sanctuaires de son monde qui ne sont pas
// complets, le sien excepté ; aucun pour le compagnon (il suit partout) ni pour un animal sans lieu (visiteur).
const lieuxPour = (s, a) =>
  isComp(a) || a.z == null
    ? []
    : s.zones.map((z, i) => i).filter(i => s.zones[i].w === s.zones[a.z].w && i !== a.z && !complet(s, i));
// L'animal id part vivre dans le lieu i (un des lieuxPour) : il y apparaît, son journal le note ; le lieu qu'il quitte
// n'est plus complet (ses habitants redemandent des soins) ; s'il complète le lieu i, ses animaux passent en « Grand
// bonheur », et c'est la fête si ce lieu ne l'a jamais eue (arriveeDans). Rend false si le lieu ne peut pas l'accueillir.
function changerDeLieu(s, id, i, t) {
  const a = s.animals.find(b => b.id === id);
  if (!a || !lieuxPour(s, a).includes(i)) return false;
  const avant = complet(s, a.z) ? a.z : null;
  a.z = i;
  if (avant != null) decombler(s, avant, t);
  [a.x, a.y] = spot(SPEC[a.t].mv, s.zones[i].w);
  note(s, a, 'foyer', {}, undefined, { z: i });
  arriveeDans(s, i);
  return true;
}
// Animaux sauvés (dans le jeu), compagnon et visiteurs non compris.
const savedCount = s => s.animals.filter(a => a.saved).length;
const isComp = a => !!SPEC[a.t].comp;
// Amitié : naît seulement comme surprise du soir (fiche 02).
// Sa première amitié lui donne un cœur pour toujours (fiche 20) : une mission devenue sans objet laisse place à une autre.
function befriend(s, p, q) {
  p.friends.push(q.id);
  q.friends.push(p.id);
  note(s, p, 'amitie', { nom: q.name }, undefined, { ami: q.id });
  note(s, q, 'amitie', { nom: p.name }, undefined, { ami: p.id });
  [p, q].forEach(a => premierBonheur(s, a));
  revoirMission(s);
}
// Ancienne humeur (0 à 100, avant la fiche 20) : son niveau (0 Sérénité … 3 Grand bonheur).
const moodIx = m => (m >= 75 ? 3 : m >= 50 ? 2 : m >= 25 ? 1 : 0);
/* ================= cœurs et soins (fiche 20) ================= */
// 4 niveaux (MOODS), un cœur chacun. Le premier (Sérénité) est toujours allumé ; un cœur d'amitié, pour toujours, dès le
// premier ami ; les autres viennent des soins : a.soins (0 à 3), un cœur perdu COEURS.perte heures après le dernier cœur
// gagné ou perdu (a.soinsT : heure du jeu, en ms ; heureJeu), jour et nuit, même app fermée ; jamais sous Sérénité, ni le
// cœur d'amitié. Dans un sanctuaire complet : tous ses cœurs, sans soin. Le compagnon suit la même règle.
// t : l'heure du téléphone (Date.now() par défaut), comme pour aujourdhui().
const amitie = a => (a.friends && a.friends.length ? 1 : 0);
const soinsMax = a => MOODS.length - 1 - amitie(a);
// Les cœurs des soins à l'heure t (rien n'est écrit) : { n, T } après les pertes (T : heure du dernier cœur gagné ou
// perdu ; sans heure gardée, maintenant).
function soinsA(s, a, t) {
  const h = heureJeu(s, t),
    P = COEURS.perte * 36e5;
  let n = Math.min(a.soins || 0, soinsMax(a)),
    T = a.soinsT == null ? h : a.soinsT;
  const k = Math.min(n, Math.max(0, Math.floor((h - T) / P)));
  return { n: n - k, T: T + k * P };
}
// Nombre de cœurs allumés (1 à 4) à l'heure t ; niveau d'humeur = coeurs − 1 (MOODS).
const coeurs = (s, a, t) => (actif(s, a) ? 1 + amitie(a) + soinsA(s, a, t).n : MOODS.length);
const comble = (s, a, t) => coeurs(s, a, t) >= MOODS.length;
// « Grand bonheur pour la première fois » dans son journal (une seule fois).
function premierBonheur(s, a, t) {
  if (!comble(s, a, t) || a.flags.anges) return;
  a.flags.anges = 1;
  note(s, a, 'bonheur', {}, aujourdhui(s, t));
}
// Un cœur des soins gagné (câlin, friandise) : les pertes d'abord, puis +1, et l'heure repart ; false s'il n'y a plus
// rien à remplir (sanctuaire complet compris).
function gagneCoeur(s, a, t) {
  if (comble(s, a, t)) return false;
  a.soins = soinsA(s, a, t).n + 1;
  a.soinsT = heureJeu(s, t);
  premierBonheur(s, a, t);
  return true;
}
// Le sanctuaire i n'est plus complet (un animal a changé de lieu) : ses animaux suivent de nouveau la règle commune, en
// partant de tous leurs cœurs (ils les perdent ensuite en douceur).
function decombler(s, i, t) {
  s.animals.forEach(a => {
    if (isComp(a) || a.z !== i) return;
    a.soins = soinsMax(a);
    a.soinsT = heureJeu(s, t);
  });
}
/* ================= mondes ================= */
// La ferme occupe tout le cadre (comme le lagon) : un pré. m < 1 = marge vers le centre.
const C = { cx: 180, cy: 172 + ROAM / 2, rx: 170, ry: 124 + ROAM / 2 };
const inFarm = (x, y, m = 1) => Math.abs(x - C.cx) < C.rx * m && Math.abs(y - C.cy) < C.ry * m;
const canPlace = (w, x, y) => (w === 'ferme' ? inFarm(x, y, 0.93) : x > 14 && x < 346 && y > 70 && y < 292 + ROAM);
// Promenade (règles §7) : toute la prairie visible, tout le fond et toute l'eau du lagon : [x0, x1, y0, y1].
// bas = bas visible de la carte au-dessus du menu, donné par l'affichage ; sans écran, le bas fixe du monde.
const BAS = 300 + ROAM;
const roam = (w, mv, bas = BAS) =>
  w === 'lagon'
    ? mv === 'floor' || mv === 'still'
      ? [MARGE, 360 - MARGE, 248, bas]
      : [MARGE, 360 - MARGE, 22, 218]
    : [MARGE, 360 - MARGE, 52, bas];
// trous : zones de la carte couvertes par l'interface (bascule, haut du monde), données par l'affichage en coordonnées
// de carte, déjà élargies de la taille d'un animal : [x0, y0, x1, y1]. Un animal ne s'y arrête pas et n'y passe pas.
const dansTrou = (x, y, trous = []) => trous.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
const inRoam = (w, mv, x, y, bas, trous) => {
  const [x0, x1, y0, y1] = roam(w, mv, bas);
  return x >= x0 && x <= x1 && y >= y0 && y <= y1 && !dansTrou(x, y, trous);
};
// Le trajet de p à q ne traverse aucun trou (un point tous les 6 points de carte).
const cheminLibre = (p, q, trous = []) => {
  if (!trous.length) return true;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6));
  for (let i = 0; i <= n; i++)
    if (dansTrou(p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n, trous)) return false;
  return true;
};
function spot(mv, w, bas, trous) {
  const [x0, x1, y0, y1] = roam(w, mv, bas);
  let p;
  for (let i = 0; i < 20; i++) {
    p = [+(x0 + Math.random() * (x1 - x0)).toFixed(1), +(y0 + Math.random() * (y1 - y0)).toFixed(1)];
    if (!dansTrou(p[0], p[1], trous)) break;
  }
  return p;
}
function nextPal(n) {
  let m = n + 1;
  while (!palInfo(m)) m++;
  return m;
}
const shownOf = (s, k) => Math.max(0, Math.min(effortOf(s, k), s.shown[k] || 0));
/* ================= tamagotchi ================= */
// a.m, a.robe : facultatifs (membre dessiné, MEMBRES, et indice dans ROBES, data.js, tirés à l'arrivée ; absents : le
// membre et la robe par défaut de son espèce, pour un animal arrivé avant la collection), rien à créer ni à migrer.
function mk(s, a) {
  if (a.day == null) a.day = aujourdhui(s);
  if (a.trait == null) a.trait = TRAITS.indexOf(pickOne(TRAITS));
  if (a.soins == null) a.soins = 0;
  if (!a.friends) a.friends = [];
  if (!a.flags) a.flags = {};
  if (!a.journal) {
    a.journal = [];
    const k = isComp(a) ? 'compagnon' : a.saved ? 'arrivee' : 'adoption';
    note(s, a, k, {}, a.day, k === 'arrivee' ? { z: zoneDe(s, a) } : {});
  }
  return a;
}
// Texte d'une ligne du journal : une arrivée dit où (le nom du lieu, lu à l'affichage : le lagon n'est nommé qu'après
// son premier habitant).
const ligneJournal = (s, j) => {
  const t = j.k ? texteJournal(j.k, j.p) : j.t;
  return j.z != null && s.zones[j.z] ? `${t} ${dansLieu(s, j.z)}` : t;
};
// Valeurs d'une ligne du journal lues dans les textes du jeu (JOURNAL, data.js) ; les autres sont gardées telles quelles.
const LIRE_JOURNAL = {
  aliment: p => FIRST[p.f],
  souvenir: p => SOUVENIRS[p.i],
  humeur: () => cap(MOODS[MOODS.length - 1])
};
// Le texte d'une ligne du journal : sa clé k dans JOURNAL et ses valeurs p.
const texteJournal = (k, p = {}) => {
  const m = JOURNAL[k];
  return (Array.isArray(m) ? m[p.n > 1 ? 1 : 0] : m).replace(/\{(\w+)\}/g, (_, x) =>
    LIRE_JOURNAL[x] ? LIRE_JOURNAL[x](p) : p[x]
  );
};
// Une ligne du journal (clé k et valeurs p dans JOURNAL), datée du jour d (aujourd'hui par défaut).
// plus : détails gardés pour les souvenirs du compagnon (ami : l'autre animal d'une amitié) et le lieu (z).
const note = (s, a, k, p = {}, d = aujourdhui(s), plus) => {
  a.journal.unshift({ d, k, ...(Object.keys(p).length ? { p } : {}), t: texteJournal(k, p), ...plus });
  if (a.journal.length > 30) a.journal.pop();
};
// Années de liberté (ou de compagnie) d'un animal.
const yearsWith = (s, a, d = aujourdhui(s)) => Math.floor((d - a.day) / 365);
// Anniversaires d'arrivée (fiche 20) : chaque année, le jour de son arrivée, un animal (compagnon compris) trouve
// COINS.anniv pièces, et son journal le note. Un jour sans ouverture ne fait rien perdre : tout arrive groupé à la
// visite suivante, une seule fois par anniversaire (a.flags.an1, an2…). Rend les anniversaires fêtés : [{ a, y }].
function anniversaires(s, d = aujourdhui(s)) {
  const fetes = [];
  for (const a of s.animals)
    for (let y = 1; y <= yearsWith(s, a, d); y++) {
      if (a.flags['an' + y]) continue;
      a.flags['an' + y] = 1;
      note(s, a, 'anniversaire', { n: y }, a.day + 365 * y);
      s.coins += COINS.anniv;
      fetes.push({ a, y });
    }
  return fetes;
}
// La bulle du compagnon qui regroupe les anniversaires du jour (ANNIV, data.js) ; null s'il n'y en a pas.
const anniversairesMsg = l =>
  l.length
    ? {
        m: (l.length === 1 ? ANNIV.un.replace('{n}', l[0].a.name) : ANNIV.plusieurs.replace('{k}', l.length)).replace(
          '{p}',
          l.length * COINS.anniv
        ),
        coins: l.length * COINS.anniv
      }
    : null;
// Les animaux gardés hors du jeu (espèce absente de data.js, sauvegarde.js) gardent leur nom : il n'est jamais redonné.
const taken = (s, n, self) =>
  s.animals
    .concat(((s.horsJeu && s.horsJeu.animals) || []).filter(a => a && typeof a.name === 'string'))
    .find(a => a !== self && !a.vis && norm(a.name) === norm(n));
// Variante d'un nom déjà porté (« Biscotte 2 ») ; pris(n) : ce nom est-il déjà porté ?
const variant = (n, pris) => {
  let b = n.trim().slice(0, 11);
  b = cap(b);
  let i = 2;
  while (pris(b + ' ' + i)) i++;
  return b + ' ' + i;
};
// Un nom libre de la liste l (au hasard), sinon une variante du premier.
const libreDans = (l, pris) => {
  const free = l.filter(n => !pris(n));
  return free.length ? pickOne(free) : variant(l[0], pris);
};
// Nom proposé : d'abord un nom libre de l'espèce, puis du monde (ou des compagnons) ; un numéro en dernier recours.
// Prénom proposé : la liste du membre (NAMES.taureau), puis celle de l'espèce (NAMES.vache), puis celle du monde (ou du
// compagnon), la première qui a encore un prénom libre (docs/noms.md).
const suggest = (s, t, m = (MEMBRES[t] || [t])[0]) => {
  const sp = SPEC[t],
    pris = n => taken(s, n),
    l = [NAMES[m], NAMES[t], NAMES[sp.comp ? 'comp' : sp.w]].find(l => l && l.some(n => !pris(n)));
  return libreDans(l || NAMES[sp.comp ? 'comp' : sp.w], pris);
};
// Lieux (fiche 10) : deux ne portent jamais le même nom (self : le lieu qu'on nomme, s'il a déjà un nom proposé) ; nom
// proposé d'office parmi ceux de leur monde.
const lieuPris = (s, n, self) =>
  s.zones.some(z => z !== self && (z.n || z.propose) && norm(z.n || z.propose) === norm(n));
const suggestLieu = (s, w) => libreDans(LIEU_NOMS[w], n => lieuPris(s, n));
/* ================= soirée « Ma journée » ================= */
// Repas évités d'une catégorie = 2 − min(2, moments où il y en avait) (règles §2).
// marks : ensemble de « moment|catégorie » touchés dans la grille.
const allDay = () => Object.fromEntries(CATS.map(c => [c.k, MEALS]));
const mealsFromMarks = marks =>
  Object.fromEntries(
    CATS.map(c => [c.k, MEALS - Math.min(MEALS, MOMENTS.filter(([m]) => marks.has(m + '|' + c.k)).length)])
  );
const allAvoided = meals => CATS.every(c => meals[c.k] === MEALS);
const pctOf = (s, k) => (shownOf(s, k) / effortOf(s, k)) * 100;
// Catégories proposées dans la grille : celles encore mangées (toutes si aucune).
const gridCats = s => {
  const e = CATS.filter(c => stillEats(s, c.k));
  return e.length ? e : CATS;
};
function palInfo(n) {
  const p = PALIERS.find(x => x[0] === n);
  if (p) return [p[1], p[2]];
  if (PAL_SPECIAL[n]) return [PAL_SPECIAL[n][1], PAL_SPECIAL[n][0]];
  if (n > 90 && n % PAL_EVERY === 0) {
    const i = (n - 120) / PAL_EVERY - Object.keys(PAL_SPECIAL).filter(s => +s < n && s % PAL_EVERY === 0).length;
    return [PAL_COINS, PAL_COLL[i % PAL_COLL.length]];
  }
  return null;
}
// Pièces de plusieurs paliers atteints ([soirs, pièces, décor], …).
const palCoins = p => p.reduce((a, x) => a + x[1], 0);
function checkPal(s) {
  const out = [];
  for (let n = s.pal + 1; n <= s.soirs; n++) {
    const p = palInfo(n);
    if (p) {
      s.coins += p[0];
      if (p[1]) s.tresors.push(p[1]);
      out.push([n, p[0], p[1]]);
    }
  }
  s.pal = Math.max(s.pal, s.soirs);
  return out;
}
// Un soir enregistré (aujourd'hui, ou la veille oubliée : un jour maximum) ; null s'il est refusé (déjà enregistré, ou
// veille plus rattrapable). t = l'heure.
// meals : repas évités par catégorie (0, 1 ou 2). L'espèce est tirée parmi les habitudes (pool).
// Crédit = repas évités ÷ 2 − (14 − F) ÷ 14 ; un animal tous les CATS[].unit crédits, plus sur terre quand les arrivées
// se suivent de près (effortOf, fiche 18) (règles §2). Les vrais chiffres
// comptent la part de journée évitée.
function day(s, meals, veille, t) {
  const j = aujourdhui(s, t) - (veille ? 1 : 0);
  if (veille ? !veilleOuverte(s, t) : fait(s, j)) return null;
  s.jours = s.jours.concat(j).sort((a, b) => a - b);
  if (s.debut == null || j < s.debut) s.debut = j;
  s.soirs++;
  let gain = COINS.soir;
  const vege = allAvoided(meals);
  if (vege) {
    gain += COINS.vege;
    s.joursVeg = (s.joursVeg || []).concat(j).sort((a, b) => a - b);
  }
  const avoidedToday = {},
    arrivals = [];
  CATS.forEach(c => ajusteEffort(s, c.k, j, false));
  for (const c of CATS) {
    const m = meals[c.k] || 0,
      part = m / MEALS;
    for (const b of c.subs) {
      const v = ((s.base[b.k] || 0) / 7) * part;
      avoidedToday[b.k] = v;
      s.tot[b.k] = (s.tot[b.k] || 0) + v;
    }
    {
      const e = estDay(c, part);
      for (const k in e) s.est[k] = (s.est[k] || 0) + e[k];
    }
    const P = pool(s, c),
      tw = P.reduce((a, [, w]) => a + w, 0);
    s.acc[c.k] = Math.max(DEBT, s.acc[c.k] + part - (WEEK - fRef(s, c.k)) / WEEK);
    s.shown[c.k] = Math.max(s.shown[c.k] || 0, s.acc[c.k]);
    if (m && tw) P.forEach(([b, w]) => (s.since[b.k] = (s.since[b.k] || 0) + (w / tw) * part));
    while (s.acc[c.k] >= effortOf(s, c.k) - 1e-6) {
      const U = effortOf(s, c.k);
      s.acc[c.k] -= U;
      s.shown[c.k] = Math.max(s.acc[c.k], s.shown[c.k] - U, 0);
      const avoided = P.filter(([b]) => s.since[b.k] > 0),
        pl = avoided.length ? avoided : P,
        sw = pl.reduce((a, [b]) => a + s.since[b.k], 0);
      const pick = ligneTiree(
        c,
        pl.map(([b]) => [b, s.since[b.k]]),
        P
      );
      const k = pickOne(pick.sp.filter(especeSortie));
      arrivals.push({ k, c: c.k, ...tirage(s, k, ((s.soiree && s.soiree.ani) || []).concat(arrivals).map(arrivee)) });
      pl.forEach(([b]) => (s.since[b.k] = sw > U ? s.since[b.k] * (1 - U / sw) : 0));
      if (mondeCat(c.k) === 'ferme') {
        s.arrivees = (s.arrivees || []).filter(d => d > j - RALENTI.fenetre).concat(j);
        ajusteEffort(s, c.k, j, true);
      }
    }
  }
  s.log.push(imp(avoidedToday));
  if (s.log.length > 60) s.log.shift();
  s.hist.push(Object.fromEntries(CATS.map(c => [c.k, (meals[c.k] || 0) / MEALS])));
  if (s.hist.length > 7) s.hist.shift();
  // Une plante pousse tous les 3 jours du calendrier (un jour sur deux de ceux-là dans le lagon, s'il est ouvert).
  let grew = null;
  if (j % 3 === 0) grow(s, (grew = j % 6 === 0 && s.lagon ? 'lagon' : 'ferme'), j);
  s.coins += gain;
  const pals = checkPal(s),
    vets = cadeauxVet(s);
  return { gain, vege, pals, grew, arrivals, vets };
}
// Repas d'une journée tirée au hasard selon les habitudes déclarées (boutons de test) : chaque repas contient la
// catégorie avec la probabilité habitude ÷ 14.
const mealsRandom = s =>
  Object.fromEntries(
    CATS.map(c => {
      const p = Math.min(1, catTotal(c.k, s.base) / WEEK);
      let eaten = 0;
      for (let i = 0; i < MEALS; i++) if (Math.random() < p) eaten++;
      return [c.k, MEALS - eaten];
    })
  );
// « Passer n jours » (boutons de test) : avance d'un jour et enregistre la journée, n fois ; toutes végétales
// (vege) ou au hasard selon les habitudes. Tout rejoint une seule soirée de célébration (fiche 07), renvoyée.
function passDays(s, n, vege, t) {
  for (let i = 0; i < n; i++) {
    avancer(s);
    soireeJour(s, vege ? allDay() : mealsRandom(s), false, t);
  }
  return soireePrete(s);
}
/* ================= soirée de célébration (fiche 07) ================= */
// La soirée en cours (s.soiree) : de pures données, enregistrées avec l'état ; l'affichage ne fait que la lire.
// de : jauges affichées avant la soirée (%) ; ani : animaux sauvés, à découvrir ; pieces : gains par poste ;
// pals : paliers atteints ; vets : vêtements offerts (champ facultatif) ; plantes : mondes où une plante a poussé ; any : au moins un repas évité ;
// mots : [phrase des jauges, phrase de réussite sans animal] ; etapes et i : le déroulé et l'étape en cours ;
// libres : animaux nommés ce soir ({ k, name }).
const soireeNeuve = s => ({
  de: Object.fromEntries(CATS.map(c => [c.k, pctOf(s, c.k)])),
  ani: [],
  pieces: { soir: 0, vege: 0, libre: 0, palier: 0, surprise: 0, sanct: 0 },
  pals: [],
  plantes: [],
  surprise: null,
  any: false,
  mots: null,
  etapes: null,
  i: 0,
  libres: []
});
// Une journée enregistrée (day) qui rejoint la soirée en cours (ouverte au besoin : jauges d'avant) ; null si elle est
// refusée. Hier puis aujourd'hui : une seule soirée.
function soireeJour(s, meals, veille, t) {
  const de = s.soiree ? null : soireeNeuve(s),
    r = day(s, meals, veille, t);
  if (!r) return null;
  const R = s.soiree || (s.soiree = de);
  R.ani.push(...r.arrivals);
  R.pieces.soir += COINS.soir;
  if (r.vege) R.pieces.vege += COINS.vege;
  R.pieces.palier += palCoins(r.pals);
  R.pals.push(...r.pals);
  R.vets = (R.vets || []).concat(r.vets);
  if (r.grew && !R.plantes.includes(r.grew)) R.plantes.push(r.grew);
  R.any = R.any || CATS.some(c => meals[c.k] > 0);
  return r;
}
// Les journées sont enregistrées : mission du lendemain, surprise du soir, phrases du compagnon, puis le déroulé.
function soireePrete(s) {
  const R = s.soiree;
  premiereMission(s) || newMission(s);
  R.surprise = surprise(s);
  if (R.surprise && R.surprise.k === 'pieces') R.pieces.surprise += R.surprise.n;
  return soireeDeroule(s);
}
// Phrases du compagnon (deux différentes : féliciter, ou réconforter) et déroulé depuis le début.
function soireeDeroule(s) {
  const R = s.soiree,
    l = R.any ? PRAISE : COMFORT,
    a = pickOne(l);
  R.mots = [a, pickOne(l.filter(x => x !== a))];
  R.etapes = soireeEtapes(s);
  R.i = 0;
  return R;
}
// Le déroulé, catégorie après catégorie (œufs, laitiers, carnés, poisson) : la jauge monte ; pleine, l'animal est
// découvert puis la jauge repart de zéro ; le premier animal marin ouvre le lagon juste après son nom ; à la fin,
// l'écran de réussite. La fête d'un sanctuaire vient après toute la soirée (aFeter).
// Étapes : { t: 'jauge', c, de, a } (en %), { t: 'animal', k }, { t: 'lagon' }, { t: 'reussite' }.
function soireeEtapes(s) {
  const R = s.soiree,
    E = [];
  let mer = s.lagon;
  for (const c of CATS) {
    let de = R.de[c.k];
    for (const x of R.ani.filter(x => x.c === c.k)) {
      E.push({ t: 'jauge', c: c.k, de, a: 100 }, { t: 'animal', k: x.k, m: x.m, robe: x.robe });
      const w = SPEC[x.k].w;
      if (!mer && w === 'lagon') E.push({ t: 'lagon' });
      mer = mer || w === 'lagon';
      de = 0;
    }
    E.push({ t: 'jauge', c: c.k, de, a: Math.max(de, pctOf(s, c.k)) });
  }
  E.push({ t: 'reussite' });
  return E;
}
const soireeEtape = s => s.soiree && s.soiree.etapes && s.soiree.etapes[s.soiree.i];
// Jauges telles qu'elles sont affichées avant l'étape i : la dernière valeur atteinte, sinon celle d'avant la soirée.
const soireeJauges = (s, i = s.soiree.i) =>
  Object.fromEntries(
    CATS.map(c => {
      const e = s.soiree.etapes
        .slice(0, i)
        .filter(x => x.t === 'jauge' && x.c === c.k)
        .pop();
      return [c.k, e ? e.a : s.soiree.de[c.k]];
    })
  );
const soireeAvance = s => s.soiree.i++;
// L'animal de l'étape en cours est nommé : il est libéré (freeAnimal, dans le lieu z choisi s'il y en a un) et compté
// pour l'écran de réussite. S'il complète le lieu en cours, c'est sa fête : les animaux suivants vont dans le nouveau
// lieu (arriveeDans).
function soireeLibere(s, name, z) {
  const e = soireeEtape(s);
  freeAnimal(s, e.k, name, z, e);
  arriveeDans(s, s.animals[s.animals.length - 1].z);
  s.soiree.pieces.libre += COINS.libre;
  s.soiree.libres.push({ k: e.k, m: e.m, robe: e.robe, name });
  soireeAvance(s);
}
// Pièces gagnées pendant la soirée (le détail de l'écran de réussite, additionné).
const soireePieces = R => Object.values(R.pieces).reduce((a, n) => a + n, 0);
// Gains de « Belle soirée ! » : tout, sauf le bonus de sanctuaire (montré sur « Félicitations ! »).
const soireeGains = R => soireePieces(R) - (R.pieces.sanct || 0);
const soireeFin = s => (s.soiree = null);
function grow(s, w, j = aujourdhui(s)) {
  const t =
      w === 'ferme'
        ? ['fleurs', 'buisson', 'arbre'][Math.floor(j / 3) % 3]
        : ['algue', 'corail', 'coquille'][Math.floor(j / 6) % 3],
    p = spot('floor', w),
    [x, y] = w === 'ferme' ? spot('walk', 'ferme') : [p[0], p[1] + 6];
  s.decor.push({ id: s.id++, t, x, y, w, z: s.zone[w] });
}
// Texte d'une mission (MISSIONS, data.js) : invitation douce ; à la première personne si elle concerne le compagnon.
const missionTxt = (t, a) => {
  const [other, me] = MISSIONS[t];
  return a && isComp(a) && me ? me : other.replace('{n}', a ? a.name : '');
};
// Jamais un câlin déjà fait ni une friandise pour un animal comblé (fiche 20).
function newMission(s, t) {
  const ani = s.animals.filter(a => actif(s, a)),
    caresse = ani.filter(a => a.lastPet !== aujourdhui(s, t)),
    friandise = ani.filter(a => !comble(s, a, t)),
    opts = [];
  if (caresse.length) {
    const a = pickOne(caresse);
    opts.push({ t: 'pet', id: a.id, txt: missionTxt('pet', a) });
  }
  if (friandise.length) {
    const b = pickOne(friandise);
    opts.push({ t: 'feed', id: b.id, txt: missionTxt('feed', b) });
  }
  const cheap = Math.min(...enVente(s).map(d => prixDecor(d[0])));
  if (s.tresors.length || s.coins >= cheap) opts.push({ t: 'decor', txt: missionTxt('decor') });
  s.mission = opts.length ? Object.assign(pickOne(opts), { day: aujourdhui(s), done: false }) : null;
}
// Mission du premier soir (règles §6, étape 9) : toujours « J'ai un petit creux… », comme le tutoriel ; true si c'est
// elle. Nourrir le compagnon la valide, même si sa fiche a été fermée entre-temps.
function premiereMission(s) {
  const c = s.animals.find(isComp);
  if (s.mission || !c) return false;
  s.mission = { t: 'feed', id: c.id, txt: missionTxt('feed', c), day: aujourdhui(s), done: false };
  return true;
}
// Une mission pas encore faite devenue sans objet (son animal dans un sanctuaire complet, ou comblé avant sa friandise)
// laisse place à une autre.
function revoirMission(s, t) {
  const m = s.mission,
    a = m && !m.done && m.id != null && s.animals.find(b => b.id == m.id);
  if (a && (!actif(s, a) || (m.t === 'feed' && comble(s, a, t)))) newMission(s, t);
}
function completeMission(s, t, id) {
  const m = s.mission;
  if (!m || m.done || m.day !== aujourdhui(s) || m.t !== t || (m.id != null && m.id != id)) return false;
  m.done = true;
  s.coins += COINS.mission;
  return true;
}
// Visiteur d'une nuit (fiche 04) : tiré parmi ceux du monde affiché (la ferme tant que le lagon est fermé) ; il reste
// jusqu'au lendemain et repart au soir suivant.
function visit(s) {
  const w = s.lagon ? s.world : 'ferme',
    [t, sp] = pickOne(Object.entries(SPEC).filter(([, v]) => v.vis && v.w === w)),
    [x, y] = spot(sp.mv, w);
  s.visitor = { id: 'v', vis: 1, t, w, x, y, day: aujourdhui(s), name: 'visiteur', friends: [] };
  return t;
}
const visitorHere = s => {
  const v = s.visitor,
    j = aujourdhui(s);
  return !!v && j >= v.day && j <= v.day + 1 && !fait(s, v.day + 1);
};
// Paires d'animaux pas encore amis, hors sanctuaire : deux animaux sauvés seulement s'ils vivent dans le même monde
// (terre ou mer) ; le compagnon, qui suit partout, peut avoir des amis des deux côtés (règles §4).
const memeMonde = (a, b) => isComp(a) || isComp(b) || SPEC[a.t].w === SPEC[b.t].w;
const freePairs = s => {
  const l = s.animals.filter(a => actif(s, a));
  return l.flatMap((a, i) =>
    l
      .slice(i + 1)
      .filter(b => !a.friends.includes(b.id) && memeMonde(a, b))
      .map(b => [a, b])
  );
};
// Surprise du soir (règles §4) : au plus une nouvelle amitié par soir ; la première est garantie dès qu'il y a deux
// animaux.
function surprise(s) {
  const ici = s.animals.filter(a => actif(s, a)),
    first = ici.length > 1 && !ici.some(a => a.friends.length);
  if (!first && Math.random() >= SURPRISE_P) return null;
  const k = first ? 'amitie' : weighted(SURPRISES);
  const c = comp(s),
    others = ici.filter(a => !isComp(a));
  if (k === 'objet') {
    const d = pickOne(enVente(s));
    s.tresors.push(d[0]);
    return { k, who: c.name, d: d[1], t: d[0], l: balade(s) };
  }
  if (k === 'graine') {
    grow(s, s.world);
    return { k };
  }
  if (k === 'visiteur') {
    const t = visit(s);
    return { k, t };
  }
  if (k === 'souvenir') {
    const a = pickOne(others.length ? others : [c]),
      i = Math.floor(Math.random() * SOUVENIRS.length),
      txt = SOUVENIRS[i];
    note(s, a, 'souvenir', { i });
    return { k, who: a.name, txt };
  }
  if (k === 'amitie') {
    const pairs = freePairs(s);
    if (pairs.length) {
      const [a, b] = pickOne(pairs);
      befriend(s, a, b);
      return { k, a: a.name, b: b.name };
    }
  }
  const n = 5 + 5 * Math.floor(Math.random() * 3);
  s.coins += n;
  return { k: 'pieces', who: c.name, n, l: balade(s) };
}
// Où le compagnon a fait sa trouvaille (fiche 13) : un endroit du monde affiché, choisi d'après la date, sans tirage.
const balade = s => BALADE[s.world][aujourdhui(s) % BALADE[s.world].length];
/* ================= personnalité (fiche 13) ================= */
// Flânerie (retour du 25/11) : un point à moins de CALME.pas × k de l'animal (k : rythme de son caractère), dans sa
// promenade, hors des trous et sans les traverser : le plus à l'écart des autres de quelques essais (loin : les points
// à éviter, { x, y }) ; s'il n'y en a aucun de libre, il reste où il est.
function flane(a, w, mv, bas, loin = [], trous = [], k = 1) {
  const [x0, x1, y0, y1] = roam(w, mv, bas);
  let best = null,
    bd = -1;
  for (let i = 0; i < 12; i++) {
    const ang = Math.random() * 2 * Math.PI,
      r = CALME.pas * k * (0.3 + 0.7 * Math.random()),
      p = [
        +Math.max(x0, Math.min(x1, a.x + Math.cos(ang) * r)).toFixed(1),
        +Math.max(y0, Math.min(y1, a.y + Math.sin(ang) * r * 0.6)).toFixed(1)
      ];
    if (dansTrou(p[0], p[1], trous) || !cheminLibre([a.x, a.y], p, trous)) continue;
    // Le point le plus à l'écart des autres parmi les essais : les animaux se répartissent sur toute la prairie.
    const d = Math.min(400, ...loin.map(o => Math.hypot(o.x - p[0], o.y - p[1])));
    if (d > bd) [best, bd] = [p, d];
  }
  return best || [a.x, a.y];
}
// Niveau de vivacité choisi (VIVACITE, data.js) ; le niveau par défaut s'il n'y en a pas.
const niveau = s => VIVACITE[s && s.vivacite] || VIVACITE[VIVACITE_DEF];
// Combien d'animaux peuvent être en mouvement en même temps sur une carte de n animaux (niv : niveau de vivacité).
const enMarcheMax = (n, niv = niveau()) => Math.max(CALME.enMarcheMin, Math.round(n * niv.enMarche));
// Durée d'une pause, en images (≈ 60 par seconde), au hasard dans les pauses du niveau (nage : dans l'eau) ;
// k : rythme du caractère (TRAITS[].rythme.pause).
const pauseImages = (nage, k = 1, niv = niveau()) => {
  const [p0, p1] = nage ? niv.nage : niv.pause;
  return Math.round(60 * k * (p0 + Math.random() * (p1 - p0)));
};
// Vitesse d'un animal (mv : sa façon de se déplacer), selon le niveau et son caractère (TRAITS[].vit).
const vitesse = (mv, T, niv = niveau()) => CALME.vitesse[mv] * niv.vit * ((T && T.vit) || 1);
// Rythme d'un caractère (retour du 25/11) : multiples de la pause et de la flânerie (1 : la moyenne).
const rythme = T => ({ pause: 1, pas: 1, ...((T && T.rythme) || {}) });
// Où va un animal qui suit son caractère (TRAITS[].but, data.js) : un point [x, y] de sa zone de promenade, juste à côté
// de ce qu'il vise ; [a.x, a.y] s'il reste sur place (sieste, rêverie) ; null s'il n'a rien à viser (il se promène).
// ici : les autres êtres sur la carte ({ id, t, x, y }) ; decor : les décors de la zone affichée.
function envie(a, w, mv, bas, ici, decor) {
  const [x0, x1, y0, y1] = roam(w, mv, bas),
    borne = (x, y) => [+Math.max(x0, Math.min(x1, x)).toFixed(1), +Math.max(y0, Math.min(y1, y)).toFixed(1)],
    // À côté de ce qu'il vise, tout autour (pas toujours du même côté) : on se rejoint sans s'entasser.
    pres = l => {
      const p = pickOne(l),
        ang = Math.random() * 2 * Math.PI;
      return p ? borne(p.x + Math.cos(ang) * 22, p.y + 3 + Math.sin(ang) * 12) : null;
    },
    autres = ici.filter(o => o.id !== a.id);
  switch (TRAITS[a.trait].but) {
    case 'plante':
      return pres(decor.filter(d => PLANTES.includes(d.t)));
    case 'decor':
      return pres(decor);
    case 'reste':
      return [a.x, a.y];
    case 'bord': {
      const r = Math.random(),
        u = Math.random();
      return r < 0.5 ? borne(r < 0.25 ? x0 : x1, y0 + u * (y1 - y0)) : borne(x0 + u * (x1 - x0), r < 0.75 ? y0 : y1);
    }
    // Câlins (décision du 26/11) : un ami proche (ou le compagnon, s'il est proche), sinon un voisin proche, sinon le plus
    // proche de tous ; jamais un long voyage à travers la carte, pour que le câlin se voie vite, même au niveau « Calme ».
    case 'ami': {
      const d = o => Math.hypot(o.x - a.x, o.y - a.y),
        proches = autres.filter(o => d(o) <= CALME.proche),
        amis = proches.filter(o => isComp(o) || (a.friends || []).includes(o.id));
      if (amis.length) return pres(amis);
      if (proches.length) return pres(proches);
      return pres(autres.length ? [autres.reduce((m, o) => (d(o) < d(m) ? o : m))] : []);
    }
    case 'voisin':
      return pres(autres);
  }
  return null;
}
// Souvenir du compagnon : une phrase sur un vrai événement de la veille (amitié, arrivée, caresse, friandise), tirée
// parmi ceux qui ont eu lieu ; null s'il ne s'est rien passé. Jamais sur ce qui a été mangé par la personne.
function souvenirVeille(s, j = aujourdhui(s)) {
  const v = j - 1,
    c = comp(s),
    evts = [];
  for (const a of s.animals) {
    // Une amitié est notée chez les deux amis : gardée une fois, du côté du compagnon s'il en fait partie.
    for (const e of a.journal || []) {
      const b = e.d === v && e.ami != null && s.animals.find(x => x.id === e.ami);
      if (b && !isComp(b) && (isComp(a) || a.id < b.id)) evts.push(['ami', a, b]);
    }
    if (a.saved && a.day === v) evts.push(['arrivee', a]);
    if (a.lastPet === v) evts.push(['caresse', a]);
    if (a.lastFed === v) evts.push(['friandise', a]);
  }
  if (!evts.length) return null;
  const [k, a, b] = pickOne(evts),
    [autre, moi] = pickOne(SOUVENIRS_COMP[k]),
    lui = c && a === c;
  return (lui && moi ? moi : autre).replace('{a}', a.name).replace('{b}', b ? b.name : '');
}

// Chaque décor appartient à un seul monde : ceux du lagon (DECOR.lagon et cadeaux des zones marines) y vont, tous les
// autres à la ferme.
// Un décor de la Boutique (DECOR, data.js) : [type, nom, taille, rayon, options] ; undefined pour un autre décor (paliers, cadeaux).
const decorBoutique = t => DECOR.ferme.concat(DECOR.lagon).find(d => d[0] === t);
// Prix d'un décor de la Boutique, et d'une portion de nourriture (FOOD), en pièces.
const prixDecor = t => PRIX_TAILLE[decorBoutique(t)[2]];
const prixNourriture = () => PRIX_FRIANDISE;
// Kit k ouvert le jour j (KITS, data.js : dates MM-JJ incluses ; une période peut passer le Nouvel An) ; essai : tous
// les kits ouverts (Réglages → Test → « Kit de Noël », s.kitTest, maquette seulement).
const kitOuvert = (k, j, essai) => {
  const K = KITS[k],
    md = new Date(j * 864e5).toISOString().slice(5, 10);
  return !!K && (essai || (K.du <= K.au ? md >= K.du && md <= K.au : md >= K.du || md <= K.au));
};
// Couleurs d'un décor en vente le jour j (indices dans COULEURS_DECOR) : celles de base, les « Plus » si l'offre existe,
// celle d'un kit pendant ce kit.
const couleursEnVente = (t, j, essai) =>
  COULEURS_DECOR[t]
    .map((c, i) => ((c.plus ? OFFRE_PLUS : !c.kit || kitOuvert(c.kit, j, essai)) ? i : -1))
    .filter(i => i >= 0);
// Décors de la Boutique d'un monde en vente le jour j (DECOR, data.js : 5e champ) : un objet d'un kit seulement pendant
// ce kit, un objet d'un lot à partir de sa sortie (LOTS), jamais un objet pas encore dessiné. Ce qui a été acheté reste à soi pour toujours (Mon sac, carte).
const decorsEnVente = (w, j, essai) =>
  DECOR[w].filter(
    ([, , , , o = {}]) =>
      !o.aDessiner && (!o.kit || kitOuvert(o.kit, j, essai)) && (!o.lot || j >= jourDate(LOTS[o.lot]))
  );
// Les décors en vente pour une partie (jour du jeu, interrupteur de test du kit).
const enVente = (s, w = s.world) => decorsEnVente(w, aujourdhui(s), s.kitTest);
/* ================= vêtements du compagnon (fiche 26, partie B) ================= */
// Un vêtement du catalogue (VETEMENTS, data.js), son prix (celui des décors de sa taille, pour chaque couleur).
const vetement = k => VETEMENTS.find(v => v.k === k);
const prixVet = k => PRIX_TAILLE[vetement(k).taille];
// Couleurs d'un vêtement en vente le jour j : ses couleurs de base, les « Plus » si l'offre existe, celle d'un kit
// pendant ce kit ; aucune pour un vêtement réservé aux paliers, à « Plus » (tant que l'offre n'existe pas) ou d'un kit
// fermé.
const couleursVetEnVente = (v, j, essai) =>
  (v.palier && v.palier.seul) || (v.reserve === 'plus' && !OFFRE_PLUS) || (v.kit && !kitOuvert(v.kit, j, essai))
    ? []
    : v.couleurs.concat(
        OFFRE_PLUS ? v.plus : [],
        v.kitCouleur && kitOuvert(v.kitCouleur, j, essai) ? [v.kitCouleur] : []
      );
// Les vêtements en vente pour une partie (jour du jeu, interrupteur de test du kit), dans l'ordre du catalogue.
const vetementsEnVente = s => VETEMENTS.filter(v => couleursVetEnVente(v, aujourdhui(s), s.kitTest).length);
const couleursEnVenteDe = (s, v) => couleursVetEnVente(v, aujourdhui(s), s.kitTest);
// Vêtements à soi (s.vets : [[forme, couleur]], champ facultatif), seulement ceux que le jeu connaît encore.
const mesVets = s => (s.vets || []).filter(([k, c]) => vetement(k) && COULEURS_VET[c]);
const aVet = (s, k, c) => mesVets(s).some(e => e[0] === k && e[1] === c);
// Ce que porte le compagnon (a.hab : { zone: [forme, couleur] }, champ facultatif) ; porte : ce vêtement dans cette
// couleur est-il porté ?
const habDe = s => (comp(s) && comp(s).hab) || {};
const porte = (s, k, c) => {
  const e = habDe(s)[vetement(k).z];
  return !!e && e[0] === k && e[1] === c;
};
// Mettre un vêtement à soi (il remplace celui de sa zone), l'enlever.
function porterVet(s, k, c) {
  const a = comp(s);
  a.hab = Object.assign({}, a.hab, { [vetement(k).z]: [k, c] });
}
function retirerVet(s, k) {
  const a = comp(s),
    z = vetement(k).z;
  if (!a.hab || !a.hab[z] || a.hab[z][0] !== k) return;
  a.hab = Object.assign({}, a.hab);
  delete a.hab[z];
}
// Acheter un vêtement dans une couleur en vente : il le porte aussitôt ; false s'il manque des pièces ou s'il est déjà à soi.
function acheterVet(s, k, c) {
  const p = prixVet(k);
  if (aVet(s, k, c) || s.coins < p || !couleursEnVenteDe(s, vetement(k)).includes(c)) return false;
  s.coins -= p;
  s.vets = mesVets(s).concat([[k, c]]);
  porterVet(s, k, c);
  return true;
}
// Vêtements offerts aux soirs 1, 3, 7, 14 et 30 (VETEMENTS : palier) : chacun une fois, dès que la partie compte ce
// nombre de soirs (une partie qui les a déjà passés les reçoit à la soirée suivante ; un vêtement déjà à soi n'est pas
// offert de nouveau). Pas portés aussitôt (retour du 19/12) : découverts sur « Surprise ! », puis gardés dans s.aPorter
// jusqu'à ce que le compagnon propose, sur la carte, qu'on les lui mette (aPorter). Rend [[forme, couleur]].
function cadeauxVet(s) {
  if (!comp(s)) return [];
  const L = VETEMENTS.filter(v => v.palier && v.palier.soir <= s.soirs && !aVet(s, v.k, v.palier.couleur))
    .sort((a, b) => a.palier.soir - b.palier.soir)
    .map(v => [v.k, v.palier.couleur]);
  if (L.length) {
    s.vets = mesVets(s).concat(L);
    s.aPorter = aPorter(s).concat(L);
  }
  return L;
}
// Les cadeaux pas encore proposés par le compagnon (champ facultatif s.aPorter, [] par défaut).
const aPorter = s => s.aPorter || [];
// Sa bulle d'invitation, une seule fois (sans pression : elle n'est pas redite) : rend [texte, cadeaux] et vide la liste.
function inviterVet(s) {
  const L = aPorter(s);
  delete s.aPorter;
  return [L.length > 1 ? VET_TXT.invitePlusieurs : vetement(L[0][0]).palier.invite, L];
}
const decorWorld = t =>
  DECOR.lagon.some(d => d[0] === t) || ZONES.lagon.some(z => z.cadeau === t) ? 'lagon' : 'ferme';
// Un décor du catalogue (boutique, paliers, cadeaux des lieux) : tout autre décor est gardé hors du jeu (sauvegarde.js).
const decorConnu = t =>
  !!decorBoutique(t) ||
  Object.prototype.hasOwnProperty.call(EXCL, t) ||
  ZONES.ferme.concat(ZONES.lagon).some(z => z.cadeau === t);
/* ================= gestes : compagnon, habitudes, caresse, nourriture, décors, libération ================= */
// Verdissement d'une zone (indice i, par défaut celle du monde affiché) : à chaque journée enregistrée (rattrapage
// compris), plein au bout de 14 (règles §4) ; une nouvelle zone part un peu verte (v0) ; un sanctuaire reste tel quel.
const greenOf = (s, i = s.zone[s.world]) => {
  const z = s.zones[i];
  return Math.min(1, z.v0 + ((z.fin ? z.sf : s.soirs) - z.s0) / 14);
};
// Le compagnon (fiche 26) : son espèce (t : chat ou chien), sa silhouette (m, SILHOUETTES) et sa robe (indice dans
// ROBES de son espèce).
function addCompanion(s, d) {
  const [x, y] = spot('walk', s.world);
  s.animals.push(mk(s, { id: s.id++, t: d.t, m: d.m, robe: d.robe, name: d.name, x, y, day: aujourdhui(s), comp: 1 }));
}
// Partie commencée avant la fiche 26 : son compagnon n'a pas de silhouette ; la page « Du nouveau ! » lui est proposée
// une seule fois (s.allure : true une fois proposée, ou une allure choisie). Son nom et son histoire sont gardés.
const allureDue = s => {
  const c = comp(s);
  return !!c && c.m == null && !s.allure;
};
function changeAllure(s, m, robe) {
  const c = comp(s);
  c.m = m;
  c.robe = robe;
  s.allure = true;
}
// Habitudes : total par semaine d'une catégorie (0 à 30, réparti en sous-catégories), ou détail d'une sous-catégorie
// (0 à 21).
function setTotal(s, k, v) {
  s.total[k] = Math.max(0, Math.min(30, v));
  s.mode[k] = 's';
  split(s);
}
const setSub = (s, id, v) => (s.base[id] = Math.max(0, Math.min(21, v)));
// Consommations rares (specs/01 ; FREQUENCES_RARES, data.js) : une fréquence [x, 'mois' | 'an'] en portions par semaine ;
// les crans du compteur (0, les fréquences de la plus rare à la plus courante, puis 1, 2, 3… jusqu'à max) ; le cran
// suivant (sens +1) ou précédent (−1) d'une valeur ; la fréquence rare d'une valeur (null : une valeur par semaine).
const parSemaine = ([x, par]) => x * PAR_SEMAINE[par];
const crans = max => [
  0,
  ...FREQUENCES_RARES.map(parSemaine).reverse(),
  ...Array.from({ length: max }, (_, i) => i + 1)
];
const cranSuivant = (v, sens, max = 21) => {
  const C = crans(max);
  return sens > 0 ? (C.find(x => x > v + 1e-9) ?? C[C.length - 1]) : (C.filter(x => x < v - 1e-9).pop() ?? 0);
};
const frequenceRare = v => FREQUENCES_RARES.find(f => Math.abs(parSemaine(f) - v) < 1e-9) || null;
// Le cran le plus proche d'une valeur (passage d'un total au détail, et retour : chaque ligne reste sur un cran).
const auCran = (v, max = 21) => crans(max).reduce((b, x) => (Math.abs(x - v) < Math.abs(b - v) - 1e-9 ? x : b), 0);
// Une habitude de moins d'une portion par semaine, dans son unité : sa fréquence rare, sinon arrondie au mois (au moins
// une fois par mois), sinon à l'an ([x, 'mois' | 'an']).
const enMoisOuAn = v =>
  frequenceRare(v) ||
  (v / PAR_SEMAINE.mois >= 1 - 1e-9
    ? [Math.round(v / PAR_SEMAINE.mois), 'mois']
    : [Math.max(1, Math.round(v / PAR_SEMAINE.an)), 'an']);
// Caresse : un câlin compté par jour ; false si l'animal a déjà eu le sien.
// Réaction à une caresse ou à un repas (fiche 13) : une des 3 de son groupe (REACTIONS, data.js), ou, rarement, la rare,
// notée dans son journal la première fois. { t: texte avec le nom, anim, rare }.
function reaction(s, a, geste) {
  const R = REACTIONS[SPEC[a.t].re],
    rare = Math.random() < REACTION_RARE,
    [t, anim] = rare ? R.rare : pickOne(R[geste]);
  if (rare && !a.flags.rare) {
    a.flags.rare = 1;
    note(s, a, 'rare');
  }
  return { t: t.replace('{n}', a.name), anim, rare };
}
// Caresse : des câlins à l'infini, une réaction à chaque fois (décision du 2/12) ; seul le premier du jour donne un cœur
// (fiche 20 ; jamais dans un sanctuaire complet). Rend la réaction, avec premier = true pour le premier câlin du jour.
// t : l'heure du téléphone (Date.now() par défaut).
function petAnimal(s, a, t) {
  const j = aujourdhui(s, t),
    premier = !(a.lastPet === j && actif(s, a));
  if (premier) {
    a.lastPet = j;
    if (gagneCoeur(s, a, t)) revoirMission(s, t);
  }
  if (!a.flags.pet) {
    a.flags.pet = 1;
    note(s, a, 'calin');
  }
  return Object.assign(reaction(s, a, 'caresse'), { premier });
}
// Nourrir : une portion du stock (f) pour un cœur (fiche 20) ; false si le stock est vide ou s'il n'y a plus rien à
// remplir (aucune portion perdue), sinon sa réaction.
function feedAnimal(s, a, f, t) {
  if (!s.food[f] || comble(s, a, t)) return false;
  s.food[f]--;
  a.lastFed = aujourdhui(s, t);
  gagneCoeur(s, a, t);
  if (!a.flags.fed) {
    a.flags.fed = 1;
    note(s, a, 'gout', { f });
  }
  return reaction(s, a, 'repas');
}
// Acheter une portion de nourriture (FOOD[k]) ; false s'il manque des pièces.
function buyFood(s, k) {
  const p = prixNourriture(k);
  if (s.coins < p) return false;
  s.coins -= p;
  s.food[k] = (s.food[k] || 0) + 1;
  return true;
}
// Poser un décor au point x, y du lieu z (le lieu affiché ; par défaut le lieu en cours) : acheté (pl.p pièces, dans la
// couleur pl.c : champ facultatif c, absent pour la première), offert (pl.tr : son rang dans les cadeaux) ou sorti du sac
// (pl.id : un décor rangé, essai du sac).
function placeDecor(s, pl, x, y, z = s.zone[s.world]) {
  const o = { x: +x.toFixed(1), y: +y.toFixed(1), w: s.world, z },
    d = pl.id != null && s.decor.find(e => e.id === pl.id);
  if (d) return Object.assign(d, o);
  s.coins -= pl.p;
  if (pl.tr != null) s.tresors.splice(pl.tr, 1);
  s.decor.push(Object.assign({ id: s.id++, t: pl.t }, pl.c ? { c: pl.c } : {}, o));
}
/* ================= sac (essai, fiche 18) ================= */
// Ranger un décor posé : il quitte la carte (plus de lieu, d.z = null) et attend dans le sac.
const rangerDecor = (s, id) => {
  const d = s.decor.find(e => e.id === id);
  if (d) d.z = null;
  return d;
};
// Contenu du sac pour le monde w (le monde affiché, retour du 28/11) : ses décors rangés et ses cadeaux pas encore posés
// (à poser), puis ses décors posés, lieu par lieu : le lieu affiché sur la carte (premier) d'abord, puis les autres dans
// l'ordre d'ouverture (fiche 18, partie 3).
const sacContenu = (s, w = s.world, premier = s.zone[w]) => ({
  ranges: s.decor.filter(d => d.z == null && decorWorld(d.t) === w),
  cadeaux: s.tresors.map((t, i) => ({ t, i })).filter(c => decorWorld(c.t) === w),
  lieux: s.zones
    .map((z, i) => ({ i, decors: s.decor.filter(d => d.z === i) }))
    .filter(l => l.decors.length && s.zones[l.i].w === w)
    .sort((a, b) => (b.i === premier) - (a.i === premier))
});
// Libérer un animal découvert (espèce k ; tire : son membre m et sa robe, tirés à son arrivée, facultatifs) : il rejoint
// son monde, qu'on va voir ; true s'il ouvre le lagon. Il vit dans le lieu z s'il peut l'accueillir (essai du sac,
// accueille), sinon dans le lieu en cours de son monde.
function freeAnimal(s, k, name, z, tire = {}) {
  const sp = SPEC[k];
  const [x, y] = spot(sp.mv, sp.w);
  if (!accueille(s, sp.w).includes(z)) z = s.zone[sp.w];
  const a = { id: s.id++, t: k, name, x, y, day: aujourdhui(s), saved: true, z };
  if (tire.m) Object.assign(a, { m: tire.m, robe: tire.robe });
  s.animals.push(mk(s, a));
  s.coins += COINS.libre;
  const opens = sp.w === 'lagon' && !s.lagon;
  if (opens) s.lagon = true;
  if (s.world !== sp.w) s.world = sp.w;
  return opens;
}
/* ================= collection (fiche 01, temps 2) ================= */
// Ce qui est sorti (COLLECTION, data.js) : une espèce est sortie dès qu'une de ses robes l'est.
const robesSorties = e => COLLECTION.filter(r => r.e === e && r.sortie);
const especeSortie = e => robesSorties(e).length > 0;
// Les robes dessinées d'une espèce (ROBES, data.js) : celles de sa famille de dessin, celle de son premier membre si
// l'espèce n'a pas le même nom (colin → merlu). a.robe est un indice dans cette liste.
const robesDe = e => ROBES[e] || ROBES[MEMBRES[e][0]];
const indiceRobe = r => robesDe(r.e).findIndex(x => x.n === r.n);
// Membre dessiné d'un animal (ou d'une arrivée { t, m }) : m, tiré à l'arrivée ; sinon, pour un animal arrivé avant la
// collection, le membre par défaut de son espèce (ALIAS) ou l'espèce elle-même (« veau », « brebis »).
const membreDe = a => a.m || ALIAS[a.t] || a.t;
// Espèce d'un animal dans la collection : celle dont il est membre (un ancien veau est de la famille de la vache).
const especeDe = a => Object.keys(MEMBRES).find(e => MEMBRES[e].includes(membreDe(a))) || a.t;
// Les vignettes de l'album, dans l'ordre des numéros (numéro = rang + 1) : chaque robe avec tous ses membres.
const VIGNETTES = COLLECTION.flatMap(r => MEMBRES[r.e].map(m => ({ r, m })));
// La robe de la collection d'un animal (COLLECTION : nom, niveau, descriptif), ou null (compagnon, espèce hors collection).
const robeCollection = a => {
  const e = especeDe(a),
    R = MEMBRES[e] && robesDe(e)[a.robe || 0];
  return (R && COLLECTION.find(r => r.e === e && r.n === R.n)) || null;
};
// Numéro de la vignette d'un animal (son espèce, son membre, sa robe ; robe par défaut sans a.robe), ou null s'il n'en a
// pas (compagnon, ancienne adoption d'une espèce hors de la collection).
const vignetteDe = a => {
  const r = robeCollection(a),
    i = r ? VIGNETTES.findIndex(v => v.r === r && v.m === membreDe(a)) : -1;
  return i < 0 ? null : i + 1;
};
// Durée de vie d'une robe de la collection (docs/sources.md) : ses années, celles de son espèce (VIE), ou 'toujours' pour
// une légendaire ; null sans chiffre.
const vieDe = r => (r.niv === 'l' ? 'toujours' : r.vie || VIE[r.e] || null);
// Une arrivée de la soirée ({ k, m, robe }) lue comme un animal ({ t, m, robe }) : même dessin, même vignette.
const arrivee = x => ({ t: x.k, m: x.m, robe: x.robe });
// Jour d'inscription : l'arrivée du compagnon, choisi à l'accueil (sinon aujourd'hui). Jour d'une date 'AAAA-MM-JJ'
// (même numérotation qu'aujourdhui).
const inscription = s => (s.animals.find(isComp) || { day: aujourdhui(s) }).day;
const jourDate = d => Math.round(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5);
// Une robe déjà trouvée : un animal accueilli, ou une arrivée qui attend son nom (deja : [{ t, m, robe }]), la porte.
const trouvee = (s, r, deja) =>
  s.animals.concat(deja).some(a => especeDe(a) === r.e && (robesDe(r.e)[a.robe || 0] || {}).n === r.n);
// Tirage d'une arrivée de l'espèce e (specs/01, « Rareté et tirage ») : son membre au hasard, à chances égales ; sa robe
// par la garantie légendaire, sinon la garantie rare, sinon le coup de pouce d'une robe sortie après l'inscription et
// jamais trouvée (une chance sur quatre chacune), sinon le niveau (NIVEAUX) puis une robe sortie de ce niveau au hasard,
// cases déjà remplies comprises (la courante si le niveau n'a encore aucune robe sortie). Rien ne dépend de ce qui a été
// mangé. Compteurs des garanties : s.garanties (facultatif ; { rare : arrivées de suite sans rare ni légendaire, leg :
// { espèce : animaux sans légendaire depuis la sortie de sa légendaire } }). Rend { m, robe } (robe : indice, robesDe).
function tirage(s, e, deja = []) {
  const R = robesSorties(e),
    du = niv => R.filter(r => r.niv === niv),
    G = Object.assign({ rare: 0, leg: {} }, s.garanties),
    leg = du('l').length > 0,
    pouce = R.filter(r => typeof r.sortie === 'string' && jourDate(r.sortie) > inscription(s) && !trouvee(s, r, deja));
  let robe =
    leg && (G.leg[e] || 0) >= GARANTIE.legendaire
      ? pickOne(du('l'))
      : G.rare >= GARANTIE.rare && du('r').length
        ? pickOne(du('r'))
        : pouce.find(() => Math.random() < GARANTIE.pouce);
  if (!robe) {
    const niv = weighted(Object.entries(NIVEAUX));
    robe = pickOne([du(niv), du('c'), R].find(x => x.length));
  }
  G.rare = 'rl'.includes(robe.niv) ? 0 : G.rare + 1;
  if (leg) G.leg = Object.assign({}, G.leg, { [e]: robe.niv === 'l' ? 0 : (G.leg[e] || 0) + 1 });
  s.garanties = G;
  return { m: pickOne(MEMBRES[e]), robe: indiceRobe(robe) };
}
/* ================= album (Animaux) ================= */
// L'album (fiche 01, temps 2) : chaque vignette sortie, dans l'ordre des numéros, avec son numéro, son monde et vos
// animaux sauvés qui la remplissent.
const vignettesAlbum = s => {
  const sauves = s.animals.filter(a => a.saved);
  return VIGNETTES.map((v, i) => ({
    ...v,
    n: i + 1,
    w: SPEC[v.r.e].w,
    animaux: sauves.filter(a => vignetteDe(a) === i + 1)
  })).filter(v => v.r.sortie);
};
/* ================= stats ================= */
function imp(o) {
  const r = { co2: 0, eau: 0, sol: 0 };
  for (const k in o) {
    const s = SUBS[k];
    if (!s) continue;
    const kg = o[k] * s.kg,
      f = KG[s.f];
    if (!f) continue;
    r.co2 += kg * f[0];
    r.eau += kg * f[1];
    r.sol += kg * f[2];
  }
  return r;
}
// Chiffres réels (règles §8), calcul seul : vos habitudes de départ (s.tot) ; pour ce que vous ne mangiez déjà plus,
// le repère des habitudes moyennes en France en coulisses (s.est, estimation).
const isEst = (s, c) => !stillEats(s, c.k);
const avoidedTally = s =>
  Object.fromEntries(
    CATS.flatMap(c => {
      const src = isEst(s, c) ? s.est : s.tot;
      return c.subs.map(b => [b.k, src[b.k] || 0]);
    })
  );
const avoidedIn = (t, c) => c.subs.reduce((a, b) => a + t[b.k], 0);
// Cette semaine : consommation par semaine, d'après la part évitée des 7 derniers soirs enregistrés (s.hist) ; null
// sans historique.
const weekNow = (s, c) => {
  const h = s.hist.slice(-7);
  return h.length ? catTotal(c.k, s.base) * (1 - h.reduce((a, x) => a + (x[c.k] || 0), 0) / h.length) : null;
};
