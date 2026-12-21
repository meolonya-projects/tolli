// Sauvegarde : le module unique « charger / enregistrer » et la conversion des anciennes sauvegardes.
// Ancienne sauvegarde (monde-v2) : on garde tout, on convertit la progression des barres en proportion.
function migrate(o) {
  const s = Object.assign(fresh(), o);
  s.v = 5;
  s.soirs = o.days || 0;
  s.pal = 0;
  s.acc = {};
  s.shown = {};
  CATS.forEach(c => {
    const tot = catTotal(c.k, o.base),
      r = tot > 0 ? Math.max(0, Math.min(0.99, ((o.acc && o.acc[c.k]) || 0) / Math.max(1, tot))) : 0;
    s.acc[c.k] = r * c.unit;
    s.shown[c.k] = r * c.unit;
  });
  delete s.est;
  return s;
}
// Fiche 04 : lagon ouvert si un animal du lagon (sauvé ou acheté autrefois) vit déjà là ; les visiteurs n'ouvrent rien.
// Compteur au repère (S.est, toutes catégories) : rempli pour l'historique. Catégorie qu'on ne mange plus : d'après les
// soirs enregistrés ; catégorie mangée (avant v6) : d'après les journées évitées, déduites du compteur réel.
function upgrade(o, t) {
  const s = Object.assign(fresh(), o);
  if (!o.est)
    CATS.forEach(c => {
      if (!stillEats(s, c.k)) Object.assign(s.est, estDay(c, s.soirs));
    });
  if ((o.v || 0) < 6) {
    CATS.forEach(c => {
      const b = c.subs.find(x => s.base[x.k] > 0);
      if (b) Object.assign(s.est, estDay(c, ((s.tot[b.k] || 0) * 7) / s.base[b.k]));
    });
    s.v = 6;
  }
  if (s.v < 7) toDates(s, t);
  if (s.v < 8) toSoiree(s, o.queue);
  if (s.v < 9) toZones(s);
  delete s.queue;
  // Humeur « Aux anges » devenue « Grand bonheur » (25/11) : les journaux déjà écrits suivent.
  s.animals.forEach(a => (a.journal || []).forEach(e => (e.t = String(e.t).replace(/^Aux anges/, cap(MOODS[3])))));
  // Question « Depuis [année] » retirée (23/11), thème unique « Potager doux » (fiche 07) : données sans usage.
  delete s.depuis;
  delete s.theme;
  s.lagon = !!o.lagon || hasSea(s.animals);
  if (!s.lagon) s.world = 'ferme';
  if (s.v < 10) toNoms(s);
  // Cœurs et soins (fiche 20) : champs facultatifs, sans nouvelle version. Un animal sans a.soins garde le niveau de son
  // ancienne humeur (a.mood, gardée telle quelle) : ses cœurs des soins comptent à partir de maintenant.
  s.animals.forEach(a => {
    if (a.soins != null || !estObjet(a)) return;
    a.soins = Math.max(0, moodIx(a.mood == null ? 20 : a.mood) - amitie(a));
    a.soinsT = heureJeu(s, t);
  });
  // Nourritures de la mer (fiche 23, 2/12) : le plancton devient les micro-algues, le stock suit (rien n'est perdu).
  if (estObjet(s.food) && 'plancton' in s.food) {
    s.food.microalgues = (+s.food.microalgues || 0) + (+s.food.plancton || 0);
    delete s.food.plancton;
  }
  return s;
}
// Fiche 06 (v7) : les « jours de jeu » (s.days) deviennent des dates. Le dernier soir enregistré = aujourd'hui (si la
// soirée du jour était faite) ou hier ; toutes les dates gardées sont décalées d'autant ; rien n'est perdu. Une veille
// en attente reste à rattraper. Date de début et derniers jours enregistrés : estimés d'après le nombre de soirs.
function toDates(s, t) {
  const j = aujourdhui(s, t),
    days = s.days || 0,
    veille = s.pending != null && s.pending === days,
    // lastDate : date du téléphone (sans le passage à 4 h) de la dernière soirée du jour enregistrée.
    lastDay = s.lastDate ? jourDe(Date.parse(s.lastDate) + JOUR_H * 3600e3) : -Infinity,
    last = veille ? j - 1 : lastDay >= j ? j : j - 1,
    off = last - days,
    shift = d => (typeof d === 'number' ? d + off : d);
  s.animals.forEach(a => {
    a.day = shift(a.day);
    a.lastPet = shift(a.lastPet);
    (a.journal || []).forEach(e => (e.d = shift(e.d)));
  });
  if (s.mission) s.mission.day = shift(s.mission.day);
  if (s.visitor) s.visitor.day = shift(s.visitor.day);
  // Veille en attente : le dernier soir enregistré est avant-hier (hier reste à rattraper).
  const end = veille ? last - 1 : last,
    n = Math.min(s.soirs, 7);
  s.jours = Array.from({ length: n }, (_, i) => end - n + 1 + i);
  s.debut = s.soirs ? end - s.soirs + 1 : null;
  ['days', 'pending', 'lastDate', 'back'].forEach(k => delete s[k]);
  s.v = 7;
}
// Fiche 07 (v8) : les animaux en attente (ancienne file s.queue) deviennent une soirée à reprendre, sans rien perdre.
function toSoiree(s, q) {
  q = (Array.isArray(q) ? q : []).filter(x => x && SPEC[x.k]);
  if (q.length && !s.soiree) {
    s.soiree = soireeNeuve(s);
    s.soiree.ani = q.map(x => ({ k: x.k, c: x.c || catDe(x.k) }));
    soireeDeroule(s);
  }
  s.v = 8;
}
// Fiche 05 (v9) : les deux mondes deviennent leurs premières zones (la ferme, le lagon) ; chaque animal et chaque décor
// y est rangé selon son monde. Rien ne bouge : une zone qui compte déjà sa cible fêtera son sanctuaire à l'ouverture.
function toZones(s) {
  s.zones = [zoneNeuve('ferme', 0, 0), zoneNeuve('lagon', 0, 0)];
  s.zone = { ferme: 0, lagon: 1 };
  s.animals.forEach(a => {
    if (!isComp(a)) a.z = s.zone[SPEC[a.t].w];
  });
  s.decor.forEach(d => (d.z = s.zone[d.w]));
  s.v = 9;
}
// Fiche 10 (v10) : chaque lieu ouvert sans nom reçoit un nom proposé d'office, sans rien demander (un sanctuaire déjà
// nommé garde le sien ; le lagon encore caché sera nommé à son ouverture). Un sanctuaire qui attendait sa fête la garde :
// le lieu suivant reste sans nom, il le reçoit à la fin de la fête. Le journal dit l'arrivée sans nom générique.
function toNoms(s) {
  const fete = new Set(
    lieuxFetes(s)
      .filter(i => !s.zones[i].n)
      .map(i => lieuSuivant(s, i))
  );
  s.zones.forEach((z, i) => {
    if (!z.n && !fete.has(i) && (z.w === 'ferme' || s.lagon)) z.n = suggestLieu(s, z.w);
  });
  s.animals.forEach(a =>
    (a.journal || []).forEach(e => {
      if (/^Libération et arrivée /.test(e.t) && a.z != null) Object.assign(e, { t: JOURNAL.arrivee, z: a.z });
    })
  );
  s.v = 10;
}
// Barre convertie à proportion (changement d'unité de crédit), sans rien perdre.
const scaleBar = (s, c, r) => {
  s.acc[c.k] = (s.acc[c.k] || 0) * r;
  s.shown[c.k] = (s.shown[c.k] || 0) * r;
};
// Ancienne sauvegarde : un décor posé dans le mauvais monde retourne dans le sien (au démarrage, game.js).
function fixDecorWorlds(s) {
  s.decor.forEach(d => {
    const dw = decorWorld(d.t);
    if (d.w !== dw) {
      d.w = dw;
      d.z = s.zone[dw];
      [d.x, d.y] = dw === 'lagon' ? spot('floor', 'lagon') : spot('walk', 'ferme');
    }
  });
}
// Vérification de l'état (avant et après la conversion, docs/format-sauvegarde.md). Un champ de fresh() qui n'a pas la
// forme de sa valeur par défaut la reprend ; un animal dont l'espèce n'existe pas (ou plus) dans data.js, un décor
// abîmé ou inconnu restent dans la sauvegarde, tels quels, mais hors du jeu (champ facultatif s.horsJeu : ni affichés ni
// comptés) ; ils reviennent d'eux-mêmes dès qu'ils sont de nouveau jouables. Rend la liste des champs réparés.
const estObjet = v => !!v && typeof v === 'object' && !Array.isArray(v);
// Forme attendue d'après la valeur par défaut : null accepte tout ; un oui / non accepte aussi un nombre (0, 1).
const formeOk = (v, d) =>
  d === null
    ? true
    : Array.isArray(d)
      ? Array.isArray(v)
      : typeof d === 'object'
        ? estObjet(v)
        : typeof d === 'boolean'
          ? typeof v === 'boolean' || typeof v === 'number'
          : typeof v === typeof d;
// Les listes de l'état dont chaque élément doit être jouable (sinon : gardé hors du jeu, sous le même nom).
const JOUABLE = {
  animals: a => estObjet(a) && !!SPEC[a.t],
  decor: d => estObjet(d) && decorConnu(d.t),
  tresors: decorConnu
};
function verifierEtat(s) {
  const def = fresh(),
    rep = [],
    H = estObjet(s.horsJeu) ? s.horsJeu : { champs: s.horsJeu === undefined ? {} : { horsJeu: s.horsJeu } };
  H.champs = estObjet(H.champs) ? H.champs : {};
  Object.keys(def).forEach(k => {
    if (k in s && !formeOk(s[k], def[k])) {
      H.champs[k] = s[k];
      s[k] = def[k];
      rep.push(k);
    }
  });
  Object.entries(JOUABLE).forEach(([k, ok]) => {
    if (!Array.isArray(s[k])) return;
    const cache = Array.isArray(H[k]) ? H[k] : H[k] === undefined ? [] : [H[k]],
      hors = s[k].filter(x => !ok(x));
    s[k] = s[k].filter(ok).concat(cache.filter(ok));
    H[k] = cache.filter(x => !ok(x)).concat(hors);
    if (hors.length) rep.push(k);
    if (!H[k].length) delete H[k];
  });
  // Un compteur de numéros réparé repart après le plus grand numéro déjà donné (jamais deux fois le même).
  if (rep.includes('id'))
    s.id = 1 + Math.max(0, ...[s.animals, s.decor, H.animals, H.decor].flat().map(x => (estObjet(x) && +x.id) || 0));
  if (!Object.keys(H.champs).length) delete H.champs;
  if (Object.keys(H).length) s.horsJeu = H;
  else delete s.horsJeu;
  return rep;
}
// Relit le texte d'une partie, sans toucher au stockage (fonction pure : chargement et, plus tard, « Retrouver ma
// partie »). ancienne = texte de l'ancienne clé (monde-v2). Réponse : { s, converti, repare } (converti = l'état chargé
// n'est plus exactement le texte lu : il faut une copie de secours ; repare = champs réparés par la vérification) ou
// { erreur } : 'illisible' (pas une partie) ou 'conversion' (la conversion a échoué ; jamais d'écran blanc).
function relirePartie(texte, t, ancienne = false) {
  let o = null;
  try {
    o = JSON.parse(texte);
  } catch (e) {}
  if (!estObjet(o) || !o.base || !o.mode) return { erreur: 'illisible' };
  try {
    const repare = verifierEtat(o);
    if (ancienne) o = migrate(o);
    // monde-v3 en « jours » (2 crédits = 1 animal) : progression des barres convertie à proportion en repas (1,5
    // crédit).
    if (o.v === 3) {
      CATS.forEach(c => scaleBar(o, c, c.unit / 2));
      o.v = 5;
    }
    // v4 : 1,5 crédit pour toutes les catégories ; v5 : CATS[].unit (poisson 1) — même proportion de la barre.
    if (o.v === 4) {
      CATS.forEach(c => scaleBar(o, c, c.unit / 1.5));
      o.v = 5;
    }
    // Champs ajoutés depuis : complétés par leurs valeurs par défaut, rien n'est effacé.
    const s = upgrade(o, t);
    repare.push(...verifierEtat(s).filter(k => !repare.includes(k)));
    return { s, converti: ancienne || JSON.stringify(s) !== texte, repare };
  } catch (e) {
    return { erreur: 'conversion' };
  }
}
// Remplaçable d'un coup (future app) : seul ce module touche au stockage (docs/format-sauvegarde.md).
// Copie de secours (SECOURS) : le texte d'origine, écrit avant toute conversion ; elle n'est jamais remplacée et n'est
// effacée qu'au premier enregistrement relu sans erreur. Parties mises de côté (COTE) : une partie illisible, qu'on n'a
// pas pu convertir ou afficher, ou qu'il a fallu réparer, y est rangée intacte (pour « Retrouver ma partie », relue par
// relirePartie) ; on ne les efface jamais.
// Copies du jour (COPIE + 0, 1, 2) : une par jour, sur les trois derniers jours où l'on a joué, la partie telle qu'elle
// était au premier enregistrement de la journée, écrite seulement après avoir été relue sans erreur, chacune sous sa
// propre clé (une copie abîmée n'abîme pas les autres). Si la partie ne se relit plus, ou ne s'affiche plus, la copie
// la plus récente qui se relit prend sa place (la partie abîmée est mise de côté, comme avant) ; sans copie lisible,
// une nouvelle partie commence.
// Deux onglets (ou deux fenêtres) : chacun retient le texte qu'il a lu ou écrit (dernier) ; si un autre onglet a
// enregistré depuis, il n'écrase jamais sa partie : il est « périmé » et se recharge (game.js).
const store = {
  KEY: 'monde-v3',
  OLD: 'monde-v2',
  SECOURS: 'monde-secours',
  COTE: 'monde-mis-de-cote',
  COPIE: 'monde-copie-',
  COPIES: 3,
  secours: false, // une copie de secours attend un enregistrement relu sans erreur
  bloque: false, // une copie n'a pas pu être écrite : la partie d'origine n'est jamais écrasée
  brut: null, // le texte de la partie chargée (mis de côté si son affichage échoue : abandonner)
  dernier: null, // le texte de la partie tel que cet onglet l'a lu ou écrit en dernier
  perime: false, // un autre onglet a enregistré la partie depuis : celui-ci ne l'écrase pas
  copieDu: null, // jour de la copie du jour déjà écrite par cet onglet
  essayees: [], // copies du jour déjà essayées à ce lancement (une copie qui ne s'affiche pas n'est pas reprise)
  // Accès au stockage : une erreur (stockage inaccessible, plein) n'interrompt jamais le jeu. lire : undefined si le
  // stockage ne répond pas ; ecrire, effacer : true si c'est fait.
  lire(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return undefined;
    }
  },
  ecrire(k, v) {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch (e) {
      return false;
    }
  },
  effacer(k) {
    try {
      localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  },
  // Copie de secours du texte d'origine, s'il n'y en a pas déjà une (la plus ancienne est la plus précieuse).
  copieDeSecours(texte) {
    this.secours = true;
    if (this.lire(this.SECOURS) == null && !this.ecrire(this.SECOURS, texte)) this.bloque = true;
  },
  // Les parties mises de côté : [{ quand, raison, texte }] (une liste elle-même illisible y est gardée telle quelle).
  misesDeCote() {
    const brut = this.lire(this.COTE);
    if (brut == null) return [];
    try {
      const l = JSON.parse(brut);
      if (Array.isArray(l)) return l;
    } catch (e) {}
    return [{ quand: null, raison: 'illisible', texte: brut }];
  },
  // Range le texte d'une partie parmi les parties mises de côté (une seule fois le même texte) ; si la liste n'a pas pu
  // être écrite et relue, rien n'écrase plus la partie d'origine (bloque).
  mettreDeCote(texte, raison, t = Date.now()) {
    const l = this.misesDeCote();
    if (!l.some(p => p.texte === texte)) l.push({ quand: new Date(t).toISOString(), raison, texte });
    const v = JSON.stringify(l);
    if (!(this.ecrire(this.COTE, v) && this.lire(this.COTE) === v)) this.bloque = true;
  },
  // t = l'heure (horloge en paramètre, pour les tests de migration).
  load(t) {
    this.bloque = false;
    this.brut = null;
    this.perime = false;
    this.copieDu = null;
    this.essayees = [];
    this.secours = this.lire(this.SECOURS) != null;
    let texte = this.lire(this.KEY),
      ancienne = false;
    this.dernier = texte === undefined ? null : texte;
    if (texte == null) {
      texte = this.lire(this.OLD);
      ancienne = true;
    }
    if (texte == null) return fresh();
    const r = relirePartie(texte, t, ancienne);
    if (r.erreur) {
      // L'ancienne clé n'est jamais réécrite : elle reste telle quelle. Une partie illisible et sa copie de secours
      // sont mises de côté avant que la copie du jour la plus récente (ou une nouvelle partie) ne prenne leur place.
      if (ancienne) return fresh();
      this.mettreDeCote(texte, r.erreur, t);
      if (this.secours) this.mettreDeCote(this.lire(this.SECOURS), 'secours', t);
      return this.depuisCopie(t);
    }
    if (r.converti) this.copieDeSecours(texte);
    if (r.repare.length) this.mettreDeCote(texte, 'réparée', t);
    this.brut = texte;
    return r.s;
  },
  // L'affichage de la partie chargée a échoué (game.js) : elle est mise de côté, la copie du jour suivante (ou une
  // nouvelle partie) prend sa place.
  abandonner(t) {
    if (this.brut != null) this.mettreDeCote(this.brut, 'affichage', t);
    if (this.secours) this.mettreDeCote(this.lire(this.SECOURS), 'secours', t);
    this.brut = null;
    return this.depuisCopie(t);
  },
  // Les copies du jour : [{ i, jour, texte }] (i : sa case), la plus récente d'abord (sans jour lisible : à la fin).
  copies() {
    const l = [];
    for (let i = 0; i < this.COPIES; i++) {
      const v = this.lire(this.COPIE + i),
        n = v ? v.indexOf(':') : -1;
      if (n > 0) l.push({ i, jour: +v.slice(0, n) || 0, texte: v.slice(n + 1) });
    }
    return l.sort((a, b) => b.jour - a.jour);
  },
  // La copie du jour la plus récente qui se relit, pas encore essayée à ce lancement ; sinon une nouvelle partie.
  depuisCopie(t) {
    for (const c of this.copies()) {
      if (this.essayees.includes(c.texte)) continue;
      this.essayees.push(c.texte);
      const r = relirePartie(c.texte, t);
      if (r.erreur) continue;
      this.brut = c.texte;
      return r.s;
    }
    return fresh();
  },
  // Copie du jour : au premier enregistrement de la journée (jour du téléphone), dans la case du jour, le texte que
  // l'on vient d'enregistrer et de relire sans erreur. Une copie qui ne peut pas être écrite (stockage plein) laisse la
  // précédente intacte.
  copieDuJour(texte, t = Date.now()) {
    const jour = Math.floor(t / 864e5);
    if (this.copieDu === jour || relirePartie(texte, t).erreur) return;
    this.copieDu = jour;
    this.ecrire(this.COPIE + (jour % this.COPIES), jour + ':' + texte);
  },
  // Enregistre l'état ; true si c'est fait. Une copie de secours en attente est effacée dès que la partie enregistrée
  // est relue sans erreur. Si un autre onglet a enregistré depuis (le texte enregistré n'est plus celui que cet onglet
  // a lu ou écrit), ou si la partie a été effacée (données du site effacées par la personne), rien n'est écrit :
  // l'onglet est périmé. Stockage plein : les copies du jour les plus anciennes laissent la place à la partie en cours
  // (la plus récente est gardée).
  save(s, t) {
    if (this.bloque || this.perime) return false;
    const ici = this.lire(this.KEY);
    if (ici !== undefined && ici !== this.dernier) {
      this.perime = true;
      return false;
    }
    const texte = JSON.stringify(s);
    let ok = this.ecrire(this.KEY, texte);
    for (const c of this.copies().slice(1).reverse()) {
      if (ok) break;
      this.effacer(this.COPIE + c.i);
      ok = this.ecrire(this.KEY, texte);
    }
    if (!ok) return false;
    const relu = this.lire(this.KEY),
      relue = relu === texte;
    this.dernier = relu === undefined ? texte : relu;
    if (this.secours && relue && !relirePartie(texte, t).erreur && this.effacer(this.SECOURS)) this.secours = false;
    if (relue) this.copieDuJour(texte, t);
    return true;
  },
  // Demande au navigateur de ne jamais effacer la partie de lui-même pour faire de la place (stockage « persistant ») :
  // sans question à la personne dans Chrome, Edge, Samsung Internet et Safari (dès la 17) ; pas dans Firefox, qui
  // poserait une question. Une erreur ne gêne jamais le jeu.
  proteger() {
    try {
      const m = navigator.storage;
      if (!m || !m.persist || !m.persisted || /Firefox\//.test(navigator.userAgent)) return;
      m.persisted()
        .then(p => p || m.persist())
        .catch(() => {});
    } catch (e) {}
  }
};
// Code de sauvegarde (fiche 11, point 3 ; même format pour passer à l'app native) : « TOLLI1: » puis la partie en
// JSON, encodée en base64 (UTF-8) : rien ne s'abîme quand on la copie (guillemets typographiques de l'iPhone, retours à
// la ligne, messageries). Un fichier contient le même code.
const CODE_PARTIE = 'TOLLI1:';
const versBase64 = t => {
  const b = new TextEncoder().encode(t);
  let x = '';
  for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(x);
};
const deBase64 = c =>
  new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(c), ch => ch.charCodeAt(0)));
const codePartie = s => CODE_PARTIE + versBase64(JSON.stringify(s));
// Relit un code collé, un fichier ou le texte d'une partie mise de côté (fonction pure) : comme relirePartie, { s, ... }
// ou { erreur: 'illisible' | 'conversion' }. Les espaces et retours à la ligne ajoutés en copiant sont ignorés.
function lireCode(texte, t) {
  const brut = String(texte || '').trim();
  if (!brut.startsWith(CODE_PARTIE)) return relirePartie(brut, t);
  let json;
  try {
    json = deBase64(brut.slice(CODE_PARTIE.length).replace(/\s+/g, ''));
  } catch (e) {
    return { erreur: 'illisible' };
  }
  return relirePartie(json, t);
}
// Reprendre une partie retrouvée (« Retrouver ma partie ») : la partie en cours est d'abord mise de côté (rien n'est
// jamais perdu), puis la partie retrouvée est enregistrée. true si c'est fait.
store.remplacer = function (s, t) {
  const actuelle = this.lire(this.KEY);
  if (actuelle != null) this.mettreDeCote(actuelle, 'remplacée', t);
  return this.save(s);
};
