// Le monde : carte plein écran, animation, placer et déplacer.
const svg = $('map');
// La carte occupe tout l'écran : le monde (360 × 300) garde ses coordonnées ; le dessin s'allonge
// vers le haut (ciel, VB.t) et vers le bas (herbe ou sable, VB.b) selon la forme de l'écran.
// VB.bas : bas de la prairie visible, juste au-dessus du menu du bas (zone de promenade, roam() dans regles.js).
let VB = { t: 0, b: 0, bas: BAS, trous: [] };
// Taille du plus grand animal du monde w tel qu'il est dessiné sur la carte (CARTE_ECH, TAILLE_CARTE),
// mesurée une fois : [demi-largeur, hauteur au-dessus des pieds], en coordonnées de carte (le dessin se retourne : la
// demi-largeur vaut pour les deux côtés).
const TAILLES = {};
function tailleCarte(w) {
  if (TAILLES[w]) return TAILLES[w];
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.appendChild(g);
  let demi = 0,
    haut = 0;
  Object.keys(SPEC)
    .filter(k => SPEC[k].comp || SPEC[k].w === w)
    .forEach(k => {
      g.innerHTML = corps({ t: k }, w);
      const b = g.getBBox();
      demi = Math.max(demi, -b.x, b.x + b.width);
      haut = Math.max(haut, -b.y);
    });
  g.remove();
  return demi ? (TAILLES[w] = [Math.ceil(demi), Math.ceil(haut)]) : [30, 50];
}
// Zones de la carte couvertes par l'interface (retours du 25/11 et du 28/11 : bascule terre / mer, Statistiques et roue
// crantée en haut du monde, bouton rond « Ma journée » et bord haut du menu), en coordonnées de carte, élargies de la
// vraie taille d'un animal sur la carte (tailleCarte : sa largeur de chaque côté, son corps au-dessus de ses pieds ; son
// nom dessous, 13 px à l'écran, plus le petit saut de la marche) : ses pieds n'y entrent pas, son dessin n'y passe pas.
function trousCarte() {
  const m = svg.getScreenCTM();
  if (!m) return;
  const inv = m.inverse(),
    p = (x, y) => new DOMPoint(x, y).matrixTransform(inv),
    [demi, haut] = tailleCarte(mondeVue()),
    nom = 9 + (13 * 0.4 * 360) / svg.getBoundingClientRect().width + 2;
  VB.trous = ['bascule', 'statsBtn', 'gear', 'nav-soir', 'tabbar']
    .map(id => $(id))
    .filter(e => e && e.offsetParent)
    .map(e => {
      const r = e.getBoundingClientRect(),
        a = p(r.left, r.top),
        b = p(r.right, r.bottom);
      return r.width ? [a.x - demi, a.y - nom, b.x + demi, b.y + haut + 8] : null;
    })
    .filter(Boolean);
}
// Les zones de l'interface relues chaque seconde, carte affichée (elles peuvent apparaître ou bouger : bascule, écran
// tourné) ; un animal
// dont les pieds y sont, ou qui s'y rend, va ailleurs aussitôt.
function horsDesTrous() {
  // Seulement quand la carte est à l'écran (une page la couvre : les boutons sont cachés, rien à mesurer).
  if (pages.length || $('world').hidden) return;
  trousCarte();
  const w = mondeVue();
  actors.forEach(o => {
    const mv = mvOf(o.a);
    if (mv === 'still' || (!dansTrou(o.a.x, o.a.y, VB.trous) && !dansTrou(o.tx, o.ty, VB.trous))) return;
    [o.tx, o.ty] = spot(mv, w, VB.bas, VB.trous);
    o.leg = false;
    o.suit = null;
    o.wait = 0;
    o.marche = true;
  });
}
function fitMap() {
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const tb = $('tabbar').getBoundingClientRect(),
    under = tb.height ? Math.max(0, r.bottom - tb.top) : 0;
  const H = Math.max(300, (360 * r.height) / r.width),
    x = H - 300,
    b = Math.round(Math.max(x * 0.45, Math.min(x, ROAM + 80))),
    t = Math.round(x - b);
  VB.bas = Math.round(300 + b - (under * 360) / r.width - 8);
  // Noms à 13 px à l'écran quelle que soit la taille de la carte (essai fiche 18) : échelle de la carte pour le style.
  svg.style.setProperty('--k', (r.width / 360).toFixed(3));
  if (t === VB.t && b === VB.b) return false;
  Object.assign(VB, { t, b });
  svg.setAttribute('viewBox', `0 ${-t} 360 ${300 + t + b}`);
  return true;
}
/* ================= rendu ================= */
let actors = [];
// Monde et déplacement effectifs : le compagnon suit partout (sur la plage dans le lagon).
const wOf = a => (a.vis ? a.w : isComp(a) ? S.world : SPEC[a.t].w);
// Lieu affiché (fiche 18) : un autre lieu du monde affiché, choisi dans « Vos sanctuaires » (vue), sinon le lieu en
// cours, où arrivent les nouveaux animaux. Le lieu affiché a tout ce qu'a le lieu en cours (menu, boutons, soins,
// décors) ; il n'est pas gardé dans la sauvegarde. zoneRendue : le lieu dessiné en dernier.
let vue = null,
  zoneRendue = null;
const zoneVue = () => (vue != null && S.zones[vue].w === S.world ? vue : S.zone[S.world]);
const mondeVue = () => S.zones[zoneVue()].w;
const voirLieu = i => (vue = i === S.zone[S.zones[i].w] ? null : i);
// Qui est sur la carte du lieu affiché : ses animaux, et le compagnon (il suit partout).
const surCarte = (a, zv) => isComp(a) || zoneDe(S, a) === zv;
// Un animal (TAILLE_CARTE) ou un décor (TAILLE_DECOR) dessiné à sa taille sur la carte, agrandi comme tout (CARTE_ECH).
const aTaille = (k, art) => `<g transform="scale(${CARTE_ECH * (k || 1)})">${art}</g>`;
const corps = (a, w, pose, o) => aTaille(TAILLE_CARTE[a.t], artOf(a, pose, Object.assign({ carte: true }, o)));
const decorSVG = zv =>
  S.decor
    .filter(d => d.z === zv)
    .map(
      d =>
        `<g class="dec" data-id="${d.id}" transform="translate(${d.x} ${d.y})" style="cursor:grab">${aTaille(TAILLE_DECOR[d.t], decorArt(d.t, d.c))}</g>`
    )
    .join('');
const sol = (zv, h) => sat(S.zones[zv].w === 'ferme' ? groundFarm(zv, h) : groundSea(zv, h));
// Carte postale d'une zone (fiche 05) : sol, décors et habitants à leur place, sous la lumière de l'heure h.
const carteSVG = (zv, h) =>
  `${sol(zv, h)}${decorSVG(zv)}${S.animals
    .filter(a => !isComp(a) && a.z === zv)
    .map(a => `<g transform="translate(${a.x} ${a.y})">${corps(a, S.zones[zv].w)}</g>`)
    .join('')}${tint(h)}`;
const mvOf = a => (isComp(a) && S.world === 'lagon' ? 'floor' : SPEC[a.t].mv);
function render() {
  fitMap();
  const zv = (zoneRendue = zoneVue()),
    w = mondeVue();
  svg.innerHTML = `<g>${sol(zv)}</g><g id="decor">${decorSVG(zv)}</g><g id="bubbles"></g><g id="beings"></g>${tint()}`;
  const L = svg.querySelector('#beings');
  const list = S.animals.filter(a => surCarte(a, zv));
  // Un animal hors de la zone visible (écran plus petit, compagnon qui change de monde) y revient.
  trousCarte();
  list.forEach(a => {
    if (!inRoam(w, mvOf(a), a.x, a.y, VB.bas, VB.trous)) [a.x, a.y] = spot(mvOf(a), w, VB.bas, VB.trous);
  });
  // Le visiteur d'une nuit passe la nuit dans le lieu en cours.
  if (zv === S.zone[w] && visitorHere(S) && S.visitor.w === w) list.push(S.visitor);
  nVus = 0;
  actors = list.map(a => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.dataset.id = a.id;
    g.style.cursor = 'pointer';
    const T = TRAITS[a.trait];
    g.innerHTML = `<g class="body">${corps(a, w)}</g>${T ? signeSVG(T.signe) : ''}<text class="tag" y="9">${esc(a.vis ? 'visiteur' : a.name)}</text>${isComp(a) && missionDue() ? MISSION_BULLE : ''}${a.vis ? '' : NUAGE_CALIN}`;
    L.appendChild(g);
    const o = {
      a,
      g,
      body: g.firstChild,
      tag: g.querySelector('.tag'),
      tx: a.x,
      ty: a.y,
      wait: Math.random() * 60 * niveau(S).pause[1] * rythme(T).pause,
      ph: Math.random() * 6,
      dir: 1
    };
    // Caractère (fiche 13) : T, son signe (caché tant qu'il ne le suit pas) ; leg : la promenade en cours suit le caractère.
    // Une première pause d'une durée au hasard : les animaux ne partent pas tous ensemble (aucun autre tirage ici : la
    // flânerie est choisie au départ).
    o.sans = o.ph * 300;
    o.T = T || {};
    o.off = o.ph * 2;
    o.signe = g.querySelector('.signe');
    o.nuage = g.querySelector('.nuage');
    o.pd = 'debout';
    return o;
  });
  majNuages();
  // En bas à droite, la bascule terre / mer.
  bascule(w);
  trousCarte();
  // « Bilan du soir » : jaune tant qu'il reste un soir à raconter (hier à rattraper ou aujourd'hui), sinon beige clair
  // avec « À demain ! » (fiche 28).
  const aFaire = !!aRaconter(S);
  $('nav-soir').classList.toggle('glow', aFaire);
  $('nav-soir').querySelector('.mot').textContent = aFaire ? MENU.find(([k]) => k === 'soir')[1] : BILAN_FAIT;
  if (curHL) lightOn(curHL);
  bonusOuverture();
  souvenirDuJour();
  rappelDuJour();
  invitationVet();
}
// Centre chaque icône de jauge dans son rond d'après sa boîte réelle (le saumon est plus petit et décalé que la vache).
// Même taille visuelle pour toutes (retour du 26/11) : chaque icône est mise à l'échelle pour couvrir la même surface
// dessinée (encre), quelle que soit sa forme (le cochon, tout rond, ne paraît plus plus grand que la vache) ; elle reste
// dans sa case (w × h, avec un peu de marge pour les formes hautes ou longues).
// Sans effet tant que le monde est caché (boîte vide) : refait au retour sur le monde.
// L'ombre au sol est écartée du calcul : c'est le corps de l'animal qui est centré. w × h : la place de l'icône dans sa
// case de 44 (jauges de Statistiques, dans leur anneau ; jauges du bilan, plus grandes : pages.js).
function centerIcons(box, w = 24, h = 20) {
  box.querySelectorAll('.gi').forEach(g => {
    g.removeAttribute('transform');
    const sh = [...g.querySelectorAll('.ombre')];
    sh.forEach(e => (e.style.display = 'none'));
    const b = g.getBBox(),
      a = b.width && encre(g, b);
    sh.forEach(e => (e.style.display = ''));
    if (!b.width) return g.setAttribute('transform', 'translate(20 32) scale(.82)');
    const k = Math.min(Math.sqrt((ENCRE_JAUGE * w * h) / a), (w * 1.2) / b.width, (h * 1.3) / b.height);
    g.setAttribute(
      'transform',
      `translate(${(22 - (b.x + b.width / 2) * k).toFixed(2)} ${(22 - (b.y + b.height / 2) * k).toFixed(2)}) scale(${k.toFixed(3)})`
    );
  });
}
// Part de la case couverte par le dessin d'une icône de jauge.
const ENCRE_JAUGE = 0.52;
// Surface dessinée d'une icône (dans ses propres unités) : une grille de points sur sa boîte, comptés s'ils tombent
// dans une forme ou sur un trait. Mesurée une fois par dessin (les icônes ne changent pas).
const encres = {};
function encre(g, b) {
  const cle = g.innerHTML;
  if (encres[cle]) return encres[cle];
  const els = [...g.querySelectorAll('path,ellipse,circle,rect')].filter(
    e => !e.closest('clipPath') && !e.classList.contains('ombre')
  );
  if (!els.length || !els[0].isPointInFill) return (encres[cle] = b.width * b.height * 0.6);
  const N = 24,
    G = g.getCTM(),
    T = els.map(e => e.getCTM().inverse().multiply(G));
  let n = 0;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const p = new DOMPoint(b.x + ((i + 0.5) * b.width) / N, b.y + ((j + 0.5) * b.height) / N);
      if (
        els.some((e, m) => {
          const q = p.matrixTransform(T[m]);
          return (
            (e.getAttribute('fill') !== 'none' && e.isPointInFill(q)) ||
            (e.hasAttribute('stroke') && e.isPointInStroke(q))
          );
        })
      )
        n++;
    }
  return (encres[cle] = Math.max(1, (n / (N * N)) * b.width * b.height));
}
// Retour de la soirée (fiche 07) : quelques pièces s'envolent vers le bouton Boutique du menu (fiche 17), qui fait une
// petite fête en les recevant. Un toucher, ou le mouvement réduit : l'état final tout de suite.
function cagnotte(de) {
  const nav = $('nav-shop');
  if (reducedMotion() || de >= S.coins) return;
  nav.classList.remove('recoit');
  const box = nav.querySelector('.ic').getBoundingClientRect(),
    [x0, y0] = [innerWidth / 2, innerHeight * 0.55],
    [tx, ty] = [box.left + box.width / 2, box.top + box.height / 2];
  const vols = Array.from({ length: 6 }, (_, i) => {
    const c = document.createElement('span'),
      [dx, dy] = [(i - 2.5) * 22, (i % 2) * 20];
    c.className = 'coin vole';
    c.style.left = x0 + dx - 11 + 'px';
    c.style.top = y0 + dy - 11 + 'px';
    document.body.appendChild(c);
    setTimeout(() => (c.style.transform = `translate(${tx - x0 - dx}px,${ty - y0 - dy}px) scale(.8)`), 60 + i * 90);
    return c;
  });
  const fin = () => {
    clearTimeout(t);
    removeEventListener('pointerdown', fin, true);
    vols.forEach(c => c.remove());
  };
  // Les pièces arrivent : le bouton bondit, quelques étincelles.
  const t = setTimeout(() => {
    nav.classList.add('recoit');
    etincelles(nav, 10, 34);
    jouerSon('pieces');
    fin();
  }, 1350);
  setTimeout(() => addEventListener('pointerdown', fin, true), 0);
}
/* ================= animation ================= */
let last = 0,
  lastBub = 0,
  lastNoms = 0,
  lastTrous = 0,
  lastNuages = 0;
// Signe du caractère montré ou caché (fiche 13), CALME.signes à la fois au plus sur la carte (nVus : ceux affichés).
// Posé juste au-dessus de la tête, d'après la taille réelle du dessin (mesurée à la première apparition).
let nVus = 0;
const montreSigne = (o, on) => {
  if (!o.signe || !!o.vu === on || (on && nVus >= CALME.signes)) return;
  if (on && !o.sy) {
    const b = o.body.getBBox();
    if (b.height) o.signe.setAttribute('transform', `translate(-8 ${(o.sy = Math.round(b.y - 5))})`);
  }
  nVus += on ? 1 : -1;
  o.signe.setAttribute('visibility', (o.vu = on) ? 'visible' : 'hidden');
  majNuage(o);
};
// Nuage du câlin (fiche 20) : au-dessus de chaque animal qui n'a pas eu son câlin du jour, compagnon compris (le « … »
// de sa mission passe avant), jamais dans un sanctuaire complet. Il ne compte pas dans les signes de caractère, et
// s'efface le temps d'un signe. Le câlin l'enlève aussitôt, sans animation (décision du 29/11 au soir) : la carte suit
// même cachée sous la fiche, et au retour (majNuages, pages.js), il n'est déjà plus là. Posé juste au-dessus de la
// tête, d'après la taille réelle du dessin : tant qu'elle ne peut pas être mesurée (carte cachée), il reste caché.
const veutCalin = a =>
  !a.vis && actif(S, a) && !complet(S, zoneVue()) && a.lastPet !== aujourdhui(S) && !(isComp(a) && missionDue());
function majNuage(o) {
  if (!o.nuage) return;
  let vu = veutCalin(o.a) && !o.vu;
  if (vu && !o.nuy) {
    const b = o.body.getBBox();
    if (b.height)
      o.nuage.setAttribute(
        'transform',
        `translate(${Math.round(b.x + b.width * 0.62)} ${(o.nuy = Math.round(b.y + 1))})`
      );
    else vu = false;
  }
  if (o.nuageVu !== vu) o.nuage.setAttribute('visibility', (o.nuageVu = vu) ? 'visible' : 'hidden');
}
const majNuages = () => actors.forEach(majNuage);
// Le caractère se montre à l'arrivée : son signe, s'il reste une place (CALME.signes), sinon dès qu'une place se libère
// pendant la pause (veut). Montré (signe affiché, ou geste sans signe) : compté (fois), et l'attente repart (sans).
function montreCaractere(o) {
  const T = o.T;
  montreSigne(o, true);
  if (!o.vu && T.signe) return;
  o.veut = false;
  o.signeT = Math.round(60 * (T.duree ? T.duree[0] + Math.random() * (T.duree[1] - T.duree[0]) : CALME.signe));
  o.sans = 0;
  o.fois = (o.fois || 0) + 1;
}
// Point à côté d'un être de la carte, s'il est dans la zone de promenade de mv (sinon null).
const aCote = (q, mv, w) => {
  const x = q.a.x + 12,
    y = q.a.y + (mv === 'floor' ? 3 : 6);
  return mvOf(q.a) === mv && inRoam(w, mv, x, y, VB.bas, VB.trous) ? [x, y] : null;
};
// Un but atteignable : hors des zones de l'interface, et le trajet n'y passe pas.
const atteint = (o, p) => !!p && !dansTrou(p[0], p[1], VB.trous) && cheminLibre([o.a.x, o.a.y], p, VB.trous);
// Une flânerie à la mesure de son caractère, à l'écart des autres.
const flanerie = (o, mv, w) =>
  flane(
    o.a,
    w,
    mv,
    VB.bas,
    actors.filter(q => q !== o).flatMap(q => [q.a, { x: q.tx, y: q.ty }]),
    VB.trous,
    rythme(o.T).pas
  );
// Arrivée au bout d'une promenade (carte paisible, CALME dans data.js) : l'animal se pose longtemps, avec une pose
// (assis, broute, regarde autour de lui) ; s'il suivait son caractère, il le montre (signe, pose, arrêt plus long).
// Puis la promenade suivante est choisie : suivre un ami quelques fois (deux amis se rapprochent et se suivent un
// moment), de temps en temps son caractère (envie, regles.js), aller voir un ami, sinon une flânerie à l'écart des autres.
function arrive(o, mv, w) {
  const a = o.a,
    T = o.T;
  o.marche = false;
  o.wait = pauseImages(mv === 'swim' || mv === 'fly', rythme(T).pause, niveau(S));
  o.poseT = 0;
  o.pose = mv === 'fly' ? null : pickOne(isComp(a) ? CALME.posesCompagnon : CALME.poses);
  if (o.leg) {
    o.wait *= T.pause || 1;
    o.pose = T.pose || o.pose;
    o.veut = true;
  }
  dessine(o);
  if (o.leg) montreCaractere(o);
  o.leg = false;
  const fr = o.suit && o.suit.n-- > 0 ? actors.find(q => q.a.id === o.suit.id) : null,
    suivi = fr && aCote(fr, mv, w);
  if (atteint(o, suivi)) {
    [o.tx, o.ty] = suivi;
    o.wait = Math.min(o.wait, 90);
    return;
  }
  o.suit = null;
  // Le caractère de temps en temps (TRAIT_P), et au moins une fois par CALME.montre secondes.
  if (a.trait != null && (Math.random() < TRAIT_P || o.sans > 60 * CALME.montre)) {
    // Pas d'attroupement autour d'un décor : un point déjà occupé par un autre animal (posé ou en route) est retiré une fois.
    const occupe = p =>
        p &&
        actors.some(
          q =>
            q !== o &&
            Math.min(Math.hypot(q.a.x - p[0], q.a.y - p[1]), Math.hypot(q.tx - p[0], q.ty - p[1])) < CALME.ecart * 0.6
        ),
      vise = () =>
        envie(
          a,
          w,
          mv,
          VB.bas,
          actors.map(q => q.a),
          S.decor.filter(d => d.z === zoneVue())
        );
    // Câlins, farces (aller près d'un autre) et sieste, rêverie (sur place) n'en tiennent pas compte ; un caractère pas
    // montré depuis CALME.montre secondes non plus.
    const libre = p =>
      ['ami', 'voisin', 'reste'].includes(TRAITS[a.trait].but) || o.sans > 60 * CALME.montre || !occupe(p);
    let e = vise();
    if (e && !(libre(e) && atteint(o, e))) e = vise();
    if (e && libre(e) && atteint(o, e)) {
      [o.tx, o.ty] = e;
      o.leg = true;
      return;
    }
    // Caractère pas montré depuis CALME.montre secondes et but hors d'atteinte (décor dans une zone de l'interface, trajet
    // trop long à une vivacité posée) : il le montre sur place, pour que chaque caractère se voie (règles §7).
    if (o.sans > 60 * CALME.montre) {
      [o.tx, o.ty] = [a.x, a.y];
      o.leg = true;
      return;
    }
  }
  // Aller voir un ami : moins souvent pour un caractère posé (sieste, rêverie) ; on n'entraîne pas un ami posé à suivre.
  const ami =
      a.friends && a.friends.length && Math.random() < 0.4 / rythme(T).pause
        ? actors.find(q => q.a.id === pickOne(a.friends))
        : null,
    p = ami && aCote(ami, mv, w);
  if (atteint(o, p)) {
    [o.tx, o.ty] = p;
    o.suit = { id: ami.a.id, n: 3 };
    if (!ami.suit && rythme(ami.T).pause <= 1) ami.suit = { id: a.id, n: 2 };
  } else [o.tx, o.ty] = flanerie(o, mv, w);
}
// Dessin de la pose pendant l'arrêt (fiche 14) : couché, souriant, son geste (il broute, picore, fait des bulles…), et pour
// le compagnon assis, en boule, s'étire ; « dort » : couché, les yeux au repos. Toujours des poses d'animal. Redessiné
// seulement quand la pose change ; debout sinon (et toujours en mouvement réduit).
const POSE_DESSIN = {
  couche: 'couche',
  dort: 'couche',
  sourit: 'sourit',
  geste: 'geste',
  assis: 'assis',
  boule: 'boule',
  etire: 'etire'
};
function dessine(o) {
  const p = POSE_DESSIN[o.pose] || 'debout',
    yeux = o.pose === 'dort' ? 'repos' : '';
  if (o.pd === p + yeux) return;
  o.pd = p + yeux;
  o.body.innerHTML = corps(o.a, mondeVue(), p, yeux ? { yeux } : {});
  o.sy = 0;
}
// Mouvement pendant l'arrêt : [décalage vertical, inclinaison, écrasement] ; bond (farces) ; « regarde » : il se tourne
// d'un côté puis de l'autre. Les autres poses sont des dessins (dessine).
function pose(o) {
  const k = ++o.poseT;
  switch (o.pose) {
    case 'bond':
      return [k < 70 ? -Math.abs(Math.sin(k * 0.15)) * 7 : 0, 0, 1];
    case 'regarde':
      if (k % 150 === 75) o.dir *= -1;
  }
  return [0, 0, 1];
}
// Noms lisibles (retour du 25/11), à chaque image : du premier plan vers le fond, chaque nom qui en chevaucherait un autre descend
// d'une ligne (deux au plus) ; s'il chevauche encore, il s'efface un peu derrière celui de devant.
function rangeNoms(relire) {
  const pris = [],
    touche = (r, q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3];
  actors
    .slice()
    .sort((p, q) => q.a.y - p.a.y)
    .forEach(o => {
      // Largeur relue de temps en temps : la police peut arriver après le premier dessin.
      // Hauteur du nom en unités de carte (13 px à l'écran : plus ou moins d'unités selon la taille de la carte).
      if (relire || !o.hw || !o.hh) {
        o.hw = o.tag.getComputedTextLength() / 2;
        o.hh = parseFloat(getComputedStyle(o.tag).fontSize) || 10;
      }
      if (!o.hw) return;
      // Boîte du nom à sa vraie hauteur (le texte dessiné fait ≈ 1,36 fois la taille de la police) : deux noms voisins
      // ne se touchent jamais, même d'une fraction de point.
      const x = o.a.x + (o.dx || 0),
        ligne = Math.ceil(o.hh * 1.4);
      const boite = d => [x - o.hw - 3, o.a.y + 9 - o.hh * 1.05 + d, x + o.hw + 3, o.a.y + 9 + o.hh * 0.35 + d];
      let dy = [0, ligne, 2 * ligne].find(d => !pris.some(q => touche(boite(d), q)));
      const net = dy != null;
      if (!net) dy = 0;
      pris.push(boite(dy));
      if (o.ny !== dy) o.tag.setAttribute('y', 9 + (o.ny = dy));
      if (o.net !== net) o.tag.style.opacity = (o.net = net) ? '' : '.35';
    });
}
function tick(t) {
  const reduce = reducedMotion();
  // Une petite part des animaux seulement en mouvement au même moment (selon la vivacité, VIVACITE).
  const libres = actors.filter(o => mvOf(o.a) !== 'still'),
    max = enMarcheMax(libres.length, niveau(S));
  let nMarche = libres.filter(o => o.marche).length;
  for (const o of actors) {
    const a = o.a,
      mv = mvOf(a),
      w = mondeVue();
    const bouge = !reduce && mv !== 'still' && !(curHL === 'compagnon' && isComp(a));
    if (bouge) {
      o.sans++;
      // Le signe ne reste que quelques secondes (CALME.signe), la pose dure toute la pause.
      if (o.vu && --o.signeT <= 0) montreSigne(o, false);
      else if (o.veut && o.wait > 0 && nVus < CALME.signes) montreCaractere(o);
      // Caractère pas montré depuis CALME.montre secondes : sa pause s'écourte (au plus 2 s de plus), pour qu'il le montre.
      if (o.sans > 60 * CALME.montre && o.wait > 120 && !o.vu) o.wait = 120;
      if (o.wait > 0) {
        o.wait--;
        if (o.wait <= 0) {
          // Trop d'animaux en mouvement : il retente plus tard, à son rythme (l'aventure plus vite, la sieste plus tard).
          // (Rester sur place pour une sieste ou une rêverie ne compte pas comme un mouvement.)
          // Suivre son caractère sur place (sieste, rêverie, ou un but hors d'atteinte) n'est pas un mouvement.
          const surPlace = o.leg && (o.T.but === 'reste' || Math.hypot(o.tx - a.x, o.ty - a.y) < 1);
          // Caractère pas montré depuis CALME.montre secondes et pas de place pour marcher : il le montre sur place, pour
          // que chaque caractère se voie (règles §7) ; sinon il retente plus tard.
          if (nMarche >= max && !surPlace && a.trait != null && o.sans > 60 * CALME.montre) {
            [o.tx, o.ty] = [a.x, a.y];
            o.leg = true;
            o.wait = 1;
          } else if (nMarche >= max && !surPlace) o.wait = (30 + Math.random() * 60) * rythme(o.T).pause;
          else {
            o.marche = !surPlace;
            o.veut = false;
            if (!surPlace) nMarche++;
            // Sans but (première promenade) : une flânerie à l'écart des autres.
            if (!o.leg && Math.hypot(o.tx - a.x, o.ty - a.y) < 1) [o.tx, o.ty] = flanerie(o, mv, w);
            o.pose = null;
            dessine(o);
            montreSigne(o, false);
          }
        }
      } else {
        const dx = o.tx - a.x,
          dy = o.ty - a.y,
          d = Math.hypot(dx, dy),
          sp = vitesse(mv, o.T, niveau(S));
        if (d < 1) arrive(o, mv, w);
        else {
          a.x += (dx / d) * sp;
          a.y += (dy / d) * sp;
          if (Math.abs(dx) > 0.5) o.dir = dx < 0 ? -1 : 1;
        }
      }
    } else {
      // Sans mouvement (animations réduites, coquillage immobile) : le signe du caractère s'affiche de temps en temps.
      o.pose = null;
      dessine(o);
      o.marche = false;
      montreSigne(o, (t / 1000 + o.off) % 12 < 4);
    }
    o.ph += 0.12;
    const [py, rot, sq] = o.pose ? pose(o) : [0, 0, 1];
    const bob =
      mv === 'fly'
        ? Math.sin(o.ph * 0.6) * 3 - 6
        : mv === 'swim'
          ? Math.sin(o.ph * 0.4) * 2
          : mv === 'still'
            ? 0
            : o.wait > 0
              ? 0
              : -Math.abs(Math.sin(o.ph * 0.7)) * 1.1;
    o.g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
    // Le nom reste dans la largeur visible de la carte (0 à 360), même long, quand l'animal est au bord.
    if (!o.hw) o.hw = o.tag.getComputedTextLength() / 2;
    const dx = Math.round(Math.max(0, o.hw + 2 - a.x) - Math.max(0, a.x + o.hw + 2 - 360));
    if (dx !== o.dx) o.tag.setAttribute('x', (o.dx = dx));
    o.body.setAttribute(
      'transform',
      `translate(0 ${(bob + py).toFixed(1)}) scale(${o.dir} ${sq})${rot ? ` rotate(${rot * -1})` : ''}`
    );
  }
  if (mondeVue() === 'lagon' && !reduce && t - lastBub > 700) {
    lastBub = t;
    const B = svg.querySelector('#bubbles');
    if (B) {
      const x = 30 + Math.random() * 300;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', x);
      c.setAttribute('cy', 236);
      c.setAttribute('r', 1.5 + Math.random() * 2);
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', '#fff');
      c.setAttribute('class', 'rise');
      B.appendChild(c);
      setTimeout(() => c.remove(), 5200);
      if (B.children.length > 14) B.firstChild.remove();
    }
  }
  if (t - last > 500) {
    last = t;
    const L = svg.querySelector('#beings');
    if (L)
      actors
        .slice()
        .sort((p, q) => p.a.y - q.a.y)
        .forEach(o => L.appendChild(o.g));
  }
  // Noms replacés à chaque image (les animaux bougent) ; leur largeur relue toutes les 2 s.
  const relire = t - lastNoms > 2000;
  if (relire) lastNoms = t;
  if (t - lastTrous > 1000) {
    lastTrous = t;
    horsDesTrous();
  }
  if (t - lastNuages > 250) {
    lastNuages = t;
    majNuages();
  }
  rangeNoms(relire);
  requestAnimationFrame(tick);
}
/* ================= carte : déplacer un décor, fiche d'un animal ================= */
// Le point touché, en coordonnées du dessin (la carte, ou l'aperçu de la page d'un objet : s).
const pt = (e, s = svg) => {
  const p = s.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(s.getScreenCTM().inverse());
};
let drag = null,
  down = null;
svg.addEventListener('pointerdown', e => {
  down = { x: e.clientX, y: e.clientY };
  const d = e.target.closest('.dec');
  if (d) {
    drag = S.decor.find(x => x.id == d.dataset.id);
    drag.el = d;
    try {
      svg.setPointerCapture(e.pointerId);
    } catch (_) {}
  }
});
svg.addEventListener('pointermove', e => {
  if (!drag) return;
  const p = pt(e);
  if (canPlace(S.world, p.x, p.y)) {
    drag.x = +p.x.toFixed(1);
    drag.y = +p.y.toFixed(1);
    drag.el.setAttribute('transform', `translate(${drag.x} ${drag.y})`);
  }
});
svg.addEventListener('pointerup', e => {
  const moved = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6;
  if (drag) {
    delete drag.el;
    drag = null;
    save();
    if (moved) return;
  }
  const g = e.target.closest('#beings > g');
  if (g && !moved) {
    fantome = e.pointerType === 'touch';
    toucher(g.dataset.id);
  }
});
// Un toucher sur un animal ouvre sa fiche : le clic que le téléphone envoie juste après ne doit pas toucher le bouton de
// la fiche qui se trouve au même endroit (« Caresser » : un câlin sans le vouloir). Sa fin de toucher reste sans suite.
let fantome = false;
svg.addEventListener(
  'touchend',
  e => {
    if (!fantome) return;
    fantome = false;
    e.preventDefault();
  },
  { passive: false }
);
// Toucher un animal : sa fiche. Le compagnon, tant que la mission du soir n'est pas faite (bulle « … ») : il la redit ;
// un second toucher, pendant cette bulle, ouvre sa fiche (fiche 09 : « Un câlin pour moi ? » doit rester possible).
function toucher(id) {
  const a = S.animals.find(x => x.id == id);
  if (a && isComp(a) && missionDue() && !missionDite()) return redireMission();
  info(id);
}
/* ================= boutons ================= */
const setWorld = w => {
  if (w === 'lagon' && !S.lagon) return;
  S.world = w;
  vue = null;
  save();
  render();
  if (!tOn) nextToast();
};
// Bascule terre / mer (fiche 09) : un côté par monde, son dessin seul (le nombre d'habitants est dans la liste des lieux,
// passe 4 de la fiche 18) ; le nom du lieu affiché pour les lecteurs d'écran ; le monde affiché en vert ; avant
// l'ouverture du lagon, l'arbre seul. Un toucher sur l'autre côté change de monde ; sur le côté du monde affiché, il ouvre
// la liste de ses lieux (fiche 18, lieux).
const BASCULE_ART = {
  ferme: `<svg viewBox="-16 -38 32 40" aria-hidden="true">${ART.arbre()}</svg>`,
  lagon: `<svg viewBox="-14 -46 28 48" aria-hidden="true">${ART.algue()}</svg>`
};
function bascule(w) {
  $('bascule').innerHTML = ['ferme', 'lagon']
    .filter(k => k === 'ferme' || S.lagon)
    .map(k => {
      const i = k === w ? zoneVue() : S.zone[k];
      return `<button data-w="${k}" aria-pressed="${k === w}" aria-label="${esc(nomDuLieu(S, i))}">${BASCULE_ART[k]}</button>`;
    })
    .join('');
}
$('bascule').onclick = e => {
  const b = e.target.closest('[data-w]');
  if (!b || pages.length) return;
  if (b.dataset.w !== S.world) setWorld(b.dataset.w);
  else lieux(S.world);
};
