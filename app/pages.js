// Composant de page unique (Retour, Fermer, pied de page) et éléments communs des pages.
const $ = id => document.getElementById(id);
// Mouvement réduit demandé par le téléphone : animations raccourcies ou coupées.
// Moins d'animations : demandé par le téléphone, ou « Animations rapides » (Réglages → Test). Un seul mécanisme : la
// classe « calme » sur la page (style.css) et reducedMotion() (scripts) ; chaque écran s'affiche dans son état final.
const MOINS = matchMedia('(prefers-reduced-motion: reduce)');
const majCalme = () => document.documentElement.classList.toggle('calme', MOINS.matches || !!S.rapide);
MOINS.addEventListener('change', () => majCalme());
const reducedMotion = () => document.documentElement.classList.contains('calme');
// Gain de pièces : toujours l'icône de pièce avec le nombre (règles §4), un seul format.
const gain = n => `<span class="gainc"><span class="coin"></span>+${n}</span>`;
// Article de l'espèce : le nom de l'espèce garde son genre (« une vache »).
const un = t => (SPEC[t].fe ? 'une' : 'un');
// Nom du membre dessiné d'un animal (membreDe, regles.js), avec son article : « une truie » (NOM_MEMBRE, data.js ; « un
// alevin » pour le bébé d'un poisson). Sans article, avec une majuscule : « Truie ».
function nomMembre(a, seul) {
  const n = NOM_MEMBRE[membreDe(a)] || 'un alevin';
  return seul ? n.replace(/^une? /, '').replace(/^./, c => c.toUpperCase()) : n;
}
// Ce qu'est un animal de la partie, sur sa fiche : son membre et le nom de sa robe dans le catalogue (« Truie · Large White »).
const nomRobe = a => `${nomMembre(a, 1)} · ${robeAnimal(a).n}`;
// Une ligne de barre (bilan) : une carte teintée par sa catégorie (fiche 29), icône, ce qui remplit la barre (« Œufs évités » : CATS[].jt) avec à sa droite la place de
// « Un animal arrive ! » (plein, ecran-soiree.js), puis dessous la barre qui avance de « from » à « to » (%).
function barRow(c, from, to) {
  return `<div class="row t-${c.k}" data-cat="${c.k}"><i class="ic"><svg viewBox="0 0 44 44"><g class="gi">${gaugeIcon(c)}</g></svg></i><div><div class="lab"><span>${c.jt[0]}</span></div><div class="bar"><i data-w="${to.toFixed(1)}" style="width:${from.toFixed(1)}%"></i></div></div></div>`;
}
// Fait avancer barres (largeur) et anneaux (trait) de leur valeur de départ à data-w.
const growBars = el =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      el.querySelectorAll('[data-w]').forEach(i => {
        if (i.tagName.toLowerCase() === 'i') i.style.width = i.dataset.w + '%';
        else i.style.strokeDasharray = `${i.dataset.w} 100`;
      })
    )
  );
/* ================= animations communes (fiche 07) ================= */
// Toutes durent un temps fixe, ralentissent à la fin, se passent d'un toucher et s'affichent à l'état final si le
// téléphone demande moins d'animations.
const ralenti = k => 1 - Math.pow(1 - k, 3);
// Fait varier une valeur de 0 à 1 en ms millisecondes (f(avancée)) ; renvoie de quoi la finir tout de suite.
function anime(ms, f, fin) {
  const t0 = performance.now();
  let fini = false;
  const stop = () => {
    if (fini) return;
    fini = true;
    f(1);
    fin && fin();
  };
  const pas = t => {
    if (fini) return;
    const k = ms > 0 ? Math.min(1, (t - t0) / ms) : 1;
    if (k >= 1) return stop();
    f(ralenti(k));
    requestAnimationFrame(pas);
  };
  if (ms > 0 && !reducedMotion()) requestAnimationFrame(pas);
  else stop();
  return stop;
}
// Un nombre qui monte de « de » à « a » dans el (texte = format(n)) ; renvoie de quoi le finir.
const compte = (el, de, a, ms, format = String, fin) =>
  anime(ms, k => (el.textContent = format(Math.round(de + (a - de) * k))), fin);
// Quelques étincelles qui jaillissent autour d'un élément (célébrations), jusqu'à r pixels.
function etincelles(el, n = 8, r = 30) {
  if (reducedMotion()) return;
  el.insertAdjacentHTML(
    'beforeend',
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return `<i class="etin" style="--dx:${Math.round(Math.cos(a) * r * 1.3)};--dy:${Math.round(Math.sin(a) * r)};--t:${(i % 3) * 0.06}s"></i>`;
    }).join('')
  );
  setTimeout(() => el.querySelectorAll('.etin').forEach(e => e.remove()), 1300);
}
// Un toucher sur la page passe son animation. Branché un instant plus tard : le toucher qui vient d'ouvrir la page
// (« Oui ! », dans la même zone) ne doit pas la passer aussitôt.
const passable = (p, f) =>
  setTimeout(() => {
    if (pgTop() === p) $('pgBody').onclick = f;
  });
// Apparitions l'une après l'autre sur une page : [attente en ms, action(vite)] ; une action peut renvoyer de quoi finir
// son animation. Un toucher sur la page joue tout de suite ce qui reste (vite = true : l'état final) ; de même si le
// téléphone demande moins d'animations.
function enchaine(p, etapes) {
  const fins = [];
  let i = 0,
    t = 0;
  const joue = vite => {
    const f = etapes[i++][1](vite);
    if (f) fins.push(f);
  };
  const suite = () => {
    if (i < etapes.length)
      t = setTimeout(() => {
        if (pgTop() !== p) return;
        joue(false);
        suite();
      }, etapes[i][0]);
  };
  const tout = () => {
    clearTimeout(t);
    $('pgBody').onclick = null;
    fins.splice(0).forEach(f => f());
    while (i < etapes.length) joue(true);
  };
  if (reducedMotion()) return tout();
  passable(p, tout);
  suite();
}
/* ================= pages ================= */
// Composant unique : une seule page visible à la fois, à la place du monde. Pile des pages ouvertes.
// Page = {title, html:()=>chaîne, foot:()=>chaîne (bouton de validation, toujours en bas de la page), bind:()=>{},
//         must:true (étape obligatoire : ni Retour ni Fermer), close:false (pas de Fermer, Retour seulement),
//         sec:'animaux'|'shop'|'soutien' (une section du menu), sous:true (sous-page : dans une section, elle garde
//         le menu ; dans un moment à part, elle reste en plein écran),
//         cls (classe de la page : « aere » = --bloc entre les blocs d'une page courte, style.css),
//         bourse:true (les pièces en pastille en haut à droite : Objets, page d'un objet ; fiche 22),
//         aide:()=>{} (un ⓘ dans la barre du haut, qui ouvre son explication : album, fiche 01, temps 2),
//         ciel:'soir'|'hier'|'nuit'|'fete' (pages du soir, fiche 29 : le ciel derrière la barre du haut et la scène)}.
// Navigation (fiche 05, règles §7) : les sections gardent le menu du bas, sans Fermer ; leurs sous-pages aussi, avec
// Retour. Les autres pages sont des moments à part, en plein écran (menu caché, Fermer ou bouton de validation).
// Retour = page précédente ; Fermer = retour là où l'on était (la section, sinon le monde).
// Geste de retour du téléphone : une entrée d'historique gardée en permanence ; sur une page il fait comme Retour,
// sur le monde il ne fait rien (il ne quitte jamais l'app). Cadre restreint : si l'historique est refusé, Retour et
// Fermer suffisent.
const pages = [];
const pushHist = () => {
  try {
    history.pushState({ vg: 1 }, '');
  } catch (e) {}
};
const pgTop = () => pages[pages.length - 1];
// Nombre de pages du bas de la pile qui forment une section (la section et ses sous-pages).
const enSection = () => {
  let k = 0;
  while (k < pages.length && (pages[k].sec || (k && pages[k].sous))) k++;
  return k;
};
function page(p, replace) {
  if (replace && pages.length) pages[pages.length - 1] = p;
  else pages.push(p);
  show();
}
// Cadre autour du monde ou de la page : barre du haut posée sur la carte (monde, la roue seule : fiche 17) ou classique
// (page),
// menu du bas seulement sur le monde (masqué sur toutes les pages entières, accueil compris). Appelé à chaque
// affichage et au chargement : sans lui, la barre du haut restait dans le flux et repoussait carte et jauges vers le
// milieu de l'écran.
function chrome() {
  const p = pgTop(),
    on = !!p,
    sec = on && enSection() === pages.length;
  $('world').hidden = on;
  $('page').hidden = !on;
  if (!on) $('pgFoot').hidden = true;
  $('bar').classList.toggle('world', !on);
  // Enseigne (fiche 23) : la page passe sous la barre du haut, qui ne garde que Retour et Fermer ; le titre reste lu.
  const ens = on && !!p.enseigne;
  $('bar').classList.toggle('enseigne', ens);
  $('page').classList.toggle('enseigne', ens);
  // Titre d'une section du menu plus grand (fiche 22) ; les pièces en haut à droite si la page les montre.
  $('bar').classList.toggle('section', on && sec && !!p.sec);
  // Avec l'enseigne (page d'un objet), les pièces vont à côté de Fermer et le panneau descend : elles ne le couvrent jamais.
  $('bourse').outerHTML = on && p.bourse ? bourseP('id="bourse"') : '<span id="bourse" hidden></span>';
  $('page').classList.toggle('bourse', on && !!p.bourse);
  $('dock').classList.toggle('world', !on);
  $('tabbar').hidden = on && !sec;
  const cur = on ? sec && pages[0].sec : 'monde';
  MENU.forEach(([k]) => $('nav-' + k).setAttribute('aria-current', k === cur ? 'page' : 'false'));
  $('pgBack').hidden = !on || !!p.must || pages.length < 2;
  $('pgClose').hidden = !on || !!p.must || p.close === false || sec;
  // Une explication (ⓘ) dans la barre du haut, à la place de Fermer dans une section (album : « Les robes »).
  $('pgAide').hidden = !on || !p.aide;
  $('pgAide').onclick = on && p.aide ? () => p.aide() : null;
  $('pgTitle').textContent = on ? p.title : APP;
  // Le ciel des pages du soir (fiche 29) : soir, hier (ciel de journée), nuit (soir déjà enregistré), fete (rayons
  // derrière le titre) ; rien ailleurs.
  document.body.dataset.ciel = (on && p.ciel) || '';
}
function show(keep) {
  const p = pgTop(),
    on = !!p,
    el = $('page');
  chrome();
  if (!keep) clearToasts();
  if (!on) {
    // La carte est redessinée si l'écran a changé de forme ou si un autre lieu est à afficher.
    if (fitMap() || zoneVue() !== zoneRendue) render();
    else majNuages();
    setTimeout(() => {
      if (S.soiree) return soireeReprend();
      if (feteDue()) return;
      if (installDu()) return guideInstall();
      if (avisDu(S) && !S.guide && !pages.length) return invitationAvis();
      guideRetour();
      lagonIntro();
      bonusOuverture(); // bonus du jour (fiche 25), s'il attendait la fin d'une soirée ou d'une page
      invitationVet(); // cadeaux des paliers à lui mettre (fiche 26 B)
    }, 250);
    return;
  }
  const st = el.scrollTop,
    ft = p.foot ? p.foot() : '';
  $('pgBody').className = 'wrap' + (p.cls ? ' ' + p.cls : '');
  $('pgBody').innerHTML = p.html();
  $('pgFoot').innerHTML = ft;
  $('pgFoot').hidden = !ft;
  $('pgBody').onclick = null;
  p.bind && p.bind();
  // Icônes des jauges du bilan (barRow) : chaque animal recadré pour remplir sa case, le saumon comme la vache.
  $$('.bars').forEach(b => centerIcons(b, 40, 34));
  el.scrollTop = keep ? st : 0;
  if (!keep) {
    const f = $('pgBody').querySelector('input:not([readonly])');
    f && f.focus({ preventScroll: true });
  }
}
const redraw = p => {
  if (pgTop() === p) show(true);
};
function back() {
  const p = pgTop();
  if (!p || p.must) return;
  pages.pop();
  show();
}
function home() {
  pages.length = 0;
  show();
}
// Fermer : on quitte le moment à part, on retrouve la section d'où il a été ouvert (sinon le monde).
function fermer() {
  pages.splice(enSection());
  show();
}
$('pgBack').onclick = back;
$('pgClose').onclick = fermer;
addEventListener('popstate', () => {
  pushHist();
  const p = pgTop();
  if (p && !p.must) {
    pages.pop();
    show();
  }
});
pushHist();
// Composant unique pour nommer un animal (compagnon compris ; m : son membre, pour le prénom proposé) ou un lieu (val : nom proposé) : la question, le nom
// proposé dans un encart, un crayon pour le modifier. Le bouton « Suivant » est ajouté par la page. Le nom reste définitif (règles §3), sans le dire.
const nameField = (t, val, m, q = "Comment vas-tu l'appeler ?") =>
  `<div class="nomq">${q ? `<h3>${insecables(q)}</h3>` : ''}<div class="namebox"><input type="text" id="nm" maxlength="14" readonly value="${esc(val || suggest(S, t, m))}" aria-label="Nom"><button class="nav" id="nmEdit" aria-label="Modifier le nom">${PENCIL}</button></div><p class="nmsg" id="nmsg" aria-live="polite"></p></div>`;
// Ouvre le clavier : toucher le nom ou le crayon. Le toucher sur le nom l'a déjà sélectionné en lecture seule (sans
// clavier, sur iPhone) : on le relâche avant de le reprendre, pour que le clavier s'ouvre.
const editName = () => {
  const el = $('nm');
  el.blur();
  el.readOnly = false;
  el.focus();
  el.select();
};
const bindName = () => {
  $('nmEdit').onclick = editName;
  $('nm').onclick = () => {
    if ($('nm').readOnly) editName();
  };
};
// Nom validé : non vide et pas déjà porté (par un autre animal, ou par un autre lieu si lieu : le lieu qu'on nomme) ;
// sinon message doux et variante proposée.
function takeName(self, lieu) {
  const el = $('nm'),
    name = el.value.trim();
  if (!name) {
    editName();
    return null;
  }
  const pris = lieu ? n => lieuPris(S, n, lieu) : n => !!taken(S, n, self);
  if (pris(name)) {
    const v = variant(name, pris);
    el.value = v;
    $('nmsg').textContent =
      `${lieu ? LIEU.pris : `${taken(S, name, self).name} porte déjà ce joli nom.`} Et « ${v} » ?`;
    return null;
  }
  return name;
}
// Onglets d'une page (Objets) : [[clé, libellé]], l'onglet choisi ; toucher un onglet appelle f(clé).
// a : le nom de la rangée d'onglets, quand une page en a deux l'une sous l'autre (Objets : marque-pages, catégories) ;
// cls : leur style (seg par défaut ; marque-pages et cats dans Objets, fiche 22).
const onglets = (l, k, a = 'tab', cls = 'seg') =>
  `<div class="${cls}" role="tablist">${l.map(([c, t]) => `<button role="tab" data-${a}="${c}" aria-selected="${c === k}">${t}</button>`).join('')}</div>`;
const bindOnglets = (f, a = 'tab') => $$(`[data-${a}]`).forEach(b => (b.onclick = () => f(b.dataset[a])));
// Une ligne de compte et de choix (filtre des rayons d'Objets, tri des animaux d'une vignette) : le compte à gauche, la
// liste déroulante à droite (son nom lu par les lecteurs d'écran : lu) ; options : [[clé, libellé]], la clé choisie.
const ligneChoix = (compte, lu, options, choisi) =>
  `<div class="m3"><span>${compte}</span><label class="filtre-p"><span class="lu">${lu}</span><select id="filtre">${options
    .map(([k, n]) => `<option value="${k}"${k === choisi ? ' selected' : ''}>${n}</option>`)
    .join('')}</select></label></div>`;
// Un dessin d'animal centré sur la silhouette g (le dessin entier par défaut) dans son cadre, mesuré une fois dessiné,
// sans changer sa taille : les dessins ne sont pas tous posés au milieu de leur boîte (fiche 23) ; vertical : dans les
// deux sens (découverte).
function centrerDessin(svg, g = svg, vertical = false) {
  const b = g.getBBox(),
    v = svg.viewBox.baseVal;
  if (b.width)
    svg.setAttribute(
      'viewBox',
      `${r2(b.x + b.width / 2 - v.width / 2)} ${vertical ? r2(b.y + b.height / 2 - v.height / 2) : v.y} ${v.width} ${v.height}`
    );
}
// Pastille du niveau d'une robe (courante… légendaire), la même partout (fiche 01, temps 2).
const pastilleNiveau = niv =>
  `<span class="niv niv-${niv}"><svg viewBox="-7 -7 14 14" aria-hidden="true">${SYMBOLE_NIVEAU[niv]}</svg>${NIVEAU_NOM[niv]}</span>`;
// Une valeur du compteur : un nombre par semaine, ou une fréquence rare écrite dans le compteur (« 3/mois », « 1/an »).
const cranTexte = v => {
  const f = frequenceRare(v);
  return f ? `${f[0]}<small class="par">${FREQUENCE_MOT[f[1]][0]}</small>` : fmt(v);
};
// Compteur des habitudes : − et + autour de la valeur, teinté par sa catégorie (classe t-oeufs… sur un parent).
const stepper = (id, v, lab, small) =>
  `<div class="step"><span>${lab}${small ? `<small>${small}</small>` : ''}</span><div class="ctl"><button data-s="${id}" data-d="-1" aria-label="moins">−</button><output id="o-${id}"${v ? '' : ' class="zero"'}>${cranTexte(v)}</output><button data-s="${id}" data-d="1" aria-label="plus">+</button></div></div>`;
const $$ = sel => $('pgBody').querySelectorAll(sel);
// Un dessin (dans un groupe) cadré sur sa silhouette, avec un peu d'air : petit ou grand, il remplit sa case (Objets).
function cadrerDessin(svg, air = 0.12) {
  const b = svg.firstElementChild.getBBox();
  if (!b.width) return;
  const m = Math.max(b.width, b.height) * air;
  svg.setAttribute('viewBox', `${r2(b.x - m)} ${r2(b.y - m)} ${r2(b.width + 2 * m)} ${r2(b.height + 2 * m)}`);
}
// Un décor posé sur son petit pré (vignettes de la Boutique, de Mon sac et des couleurs ; règle validée le 3/12,
// docs/style.md) : aussi grand que possible, avec, en part de la hauteur de la vignette, ce qui touche le sol (son ombre :
// ellipse d'opacité 0,15 au plus ; l'eau d'une mare ou sous un pont : class="sol") tout entier dans l'herbe ou le sable, au
// moins 3 % sous l'horizon du pré (--hz, style.css) ; son pied au moins 6 % sous l'horizon ; le haut à 8 % du bord au plus
// près ; rien sous 98 % ; 86 % de la largeur au plus. Placé le plus haut que ces règles permettent.
// Un dessin dans une case, sur le fond de son monde : son petit pré (ciel et herbe), ou le lagon et le sable (mer) ;
// partout où un animal ou un objet est montré dans une case (Boutique, Mon sac, « Belle soirée ! », « Surprise ! » ;
// retour du 4/12). surDessin : le dessin prêt à être posé par cadrerSurPre ; decorImg : un décor (t, couleur c).
const surPre = (art, mer) => `<span class="fa-pre${mer ? ' mer' : ''}">${art}</span>`;
const surDessin = art => `<svg viewBox="-32 -40 64 48" class="sur-pre"><g>${art}</g></svg>`;
const decorImg = (t, c) => surDessin(decorArt(t, c));
const NORME_VIGNETTE = { haut: 0.08, sol: 0.03, pied: 0.06, bas: 0.98, large: 0.86, plat: 0.9 };
function cadrerSurPre(svg) {
  const N = NORME_VIGNETTE,
    pre = svg.closest('.fa-pre'),
    g = svg.firstElementChild;
  if (!g.getBBox().width) return;
  // Un objet à plat (chemin) : un pré à l'horizon plus haut, pour le montrer plus grand (style .fa-pre.plat).
  pre.classList.toggle('plat', !!g.querySelector('.plat'));
  // getBBox ne compte pas l'épaisseur des traits : la plus grande demi-épaisseur, dans l'échelle du dessin
  const versG = g.getCTM().inverse(),
    trait = Math.max(
      0,
      ...[...g.querySelectorAll('*')].map(el => {
        const st = getComputedStyle(el),
          m = el.getCTM && versG.multiply(el.getCTM());
        return st.stroke === 'none' || !m ? 0 : ((parseFloat(st.strokeWidth) || 0) * Math.hypot(m.a, m.b)) / 2;
      })
    ),
    boite = () => {
      const k = g.getBBox();
      return { x: k.x - trait, y: k.y - trait, width: k.width + 2 * trait, height: k.height + 2 * trait };
    },
    b = boite(),
    ombres = [...g.querySelectorAll('ellipse')].filter(e => +(e.getAttribute('opacity') || 1) <= 0.15),
    auSol = ombres.concat([...g.querySelectorAll('.sol')]);
  ombres.forEach(e => (e.style.display = 'none'));
  const c = boite(); // le dessin sans son ombre
  ombres.forEach(e => (e.style.display = ''));
  const r = pre.getBoundingClientRect(),
    asp = r.width / r.height,
    hz = parseFloat(getComputedStyle(pre).getPropertyValue('--hz')) / 100,
    pied = c.y + c.height,
    bas = b.y + b.height,
    sol = auSol.length ? Math.min(...auSol.map(e => e.getBBox().y)) : pied,
    u = Math.min(
      (N.bas - N.haut) / (bas - c.y),
      (N.bas - hz - N.sol) / Math.max(bas - sol, 1e-3),
      (N.bas - hz - N.pied) / Math.max(bas - pied, 1e-3),
      (N.large * asp) / b.width
    ),
    // Un objet tout à plat dans l'herbe (classe plat : chemin de pierres) : centré dans l'herbe du pré, à l'échelle de
    // sa boîte commune (data-cadre : largeur, hauteur), la même pour tous les morceaux d'un même objet.
    plat = g.querySelector('.plat'),
    [lp, hp] = plat ? plat.getAttribute('data-cadre').split(' ').map(Number) : [],
    up = plat ? Math.min((N.plat * (N.bas - hz)) / hp, (N.large * asp) / lp) : u,
    v = plat
      ? (hz + N.bas) / 2 - (b.y + b.height / 2) * up
      : Math.max(N.haut - c.y * u, hz + N.sol - sol * u, hz + N.pied - pied * u),
    H = 1 / up,
    W = H * asp;
  svg.setAttribute('viewBox', `${r2(b.x + b.width / 2 - W / 2)} ${r2(-v * H)} ${r2(W)} ${r2(H)}`);
}
/* ================= compagnon ================= */
// Le compagnon parle (fiche 24) : dessiné en entier et assis, environ trois fois sa taille sur la carte, à gauche dans sa
// bulle, d'où il sort par le haut (on ne le confond pas avec celui qui se promène sur la carte, et ses vêtements se voient) ;
// son nom sur une étiquette, la phrase à côté ; pas de pointe. Sans compagnon encore (accueil), la phrase seule.
// big : le compagnon au-dessus, la bulle dessous (règle du jeu, inchangée).
// Lisibilité (règles §7) : dans un texte de plusieurs phrases, chaque phrase commence une nouvelle ligne (style .phr) ;
// une espace insécable garde « ? ! : ; » et les guillemets avec leur mot (jamais seuls en début de ligne).
const insecables = t => t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const phrases = t => {
  const u = insecables(t);
  return /[.!?…]\s+[A-ZÀ-ÖØ-Þ«<]/.test(u)
    ? u
        .split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ«<])/)
        .map(p => `<span class="phr">${p}</span>`)
        .join('')
    : u;
};
// joie (bulles du tutoriel, retour du 19/12) : il sourit et fait un petit sautillement à l'apparition de la bulle.
const say = (txt, c = comp(S), big, joie) =>
  big
    ? `<div class="say big"><svg viewBox="-16 -30 36 36">${artOf(c)}</svg><div class="bub"><span class="nom">${esc(c.name)}</span>${phrases(txt)}</div></div>`
    : c
      ? `<div class="say${joie ? ' joie' : ''}"><div class="bub"><svg class="pose" viewBox="${CADRE_BULLE}" aria-hidden="true">${artOf(c, 'assis', { sourit: !!joie })}</svg><span class="nom">${esc(c.name)}</span><div class="dit">${phrases(txt)}</div></div></div>`
      : `<div class="say solo"><div class="bub">${phrases(txt)}</div></div>`;
// Scène du soir (fiche 29, maquettes validées le 20/12) : sur toutes les pages de l'enregistrement, en haut, le ciel
// (celui de la page : ciel, pages.js chrome), la colline de la carte, le compagnon en grand, toujours à la même place,
// dans sa pose et son geste du moment (SCENE, data.js), sa bulle à côté ; dessous, la feuille (.fl) porte ce qu'il y a à
// faire. m : { pose, sourit, geste, coeurs, zzz } ; txt : sa phrase (avant : un « Oups ! » en tête, page d'hier).
const sceneComp = (m, c = comp(S)) =>
  `<svg class="sc-comp g-${m.geste}" viewBox="${CADRE_BULLE}" aria-hidden="true">${
    m.pose === 'saute' ? sautOf(c, { sourit: m.sourit }) : artOf(c, m.pose, { sourit: m.sourit })
  }</svg>${m.coeurs ? [0, 1, 2].map(i => `<i class="sc-coeur" style="--i:${i}">${HEART_SVG}</i>`).join('') : ''}${
    m.zzz ? [0, 1, 2].map(i => `<i class="sc-z" style="--i:${i}">z</i>`).join('') : ''
  }`;
const ETOILES_SCENE = [
  [30, 30],
  [90, 60],
  [140, 22],
  [210, 48],
  [320, 80],
  [250, 14]
];
const scene = (txt, m, avant = '') => {
  const c = comp(S);
  return `<div class="scene"><i class="sc-soleil"></i>${ETOILES_SCENE.map(([x, y], i) => `<i class="sc-etoile" style="left:${x}px;top:${y}px;--i:${i}"></i>`).join('')}<svg class="sc-colline" viewBox="0 0 360 92" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C90 6 200 20 260 34S340 46 360 38V92H0z" class="c1"/><path d="M0 62C80 44 170 48 240 58S330 70 360 62V92H0z" class="c2"/></svg><div class="sc-c" id="scComp">${sceneComp(m, c)}</div><div class="say sc-say"><div class="bub"><span class="nom">${esc(c.name)}</span><div class="dit">${avant}${phrases(txt)}</div></div></div></div>`;
};
// Le compagnon change de pose sans que la page bouge (jauge pleine) ; sa phrase aussi, si elle est donnée.
const scenePose = (m, txt) => {
  if ($('scComp')) $('scComp').innerHTML = sceneComp(m);
  const d = $('pgBody').querySelector('.sc-say .dit');
  if (txt && d) d.innerHTML = phrases(txt);
};
