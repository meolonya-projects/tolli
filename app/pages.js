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
// Une ligne de barre (bilan) : icône, ce qui remplit la barre (« Œufs évités » : CATS[].jt) avec à sa droite la place de
// « Un animal arrive ! » (plein, ecran-soiree.js), puis dessous la barre qui avance de « from » à « to » (%).
function barRow(c, from, to) {
  return `<div class="row" data-cat="${c.k}"><svg viewBox="0 0 44 44"><g class="gi">${gaugeIcon(c)}</g></svg><div><div class="lab"><span>${c.jt[0]}</span></div><div class="bar"><i data-w="${to.toFixed(1)}" style="width:${from.toFixed(1)}%"></i></div></div></div>`;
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
//         bourse:true (les pièces en pastille en haut à droite : Objets, page d'un objet ; fiche 22)}.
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
  $('pgTitle').textContent = on ? p.title : APP;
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
// Composant unique pour nommer un animal (compagnon compris) ou un lieu (val : nom proposé) : la question, le nom
// proposé dans un encart, un crayon pour le modifier. Le bouton « Suivant » est ajouté par la page. Le nom reste définitif (règles §3), sans le dire.
const nameField = (t, val) =>
  `<div class="nomq"><h3>Comment allez-vous l'appeler&nbsp;?</h3><div class="namebox"><input type="text" id="nm" maxlength="14" readonly value="${esc(val || suggest(S, t))}" aria-label="Nom"><button class="nav" id="nmEdit" aria-label="Modifier le nom">${PENCIL}</button></div><p class="nmsg" id="nmsg" aria-live="polite"></p></div>`;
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
    $('nmsg').textContent = `${lieu ? LIEU.pris : `${taken(S, name, self).name} porte déjà ce joli nom.`} Et « ${v} » ?`;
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
const stepper = (id, v, lab, small, cls = '') =>
  `<div class="step ${cls}"><span>${lab}${small ? `<br><small style="color:var(--soft)">${small}</small>` : ''}</span><div class="ctl"><button data-s="${id}" data-d="-1" aria-label="moins">−</button><output id="o-${id}">${v}</output><button data-s="${id}" data-d="1" aria-label="plus">+</button></div></div>`;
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
const NORME_VIGNETTE = { haut: 0.08, sol: 0.03, pied: 0.06, bas: 0.98, large: 0.86 };
function cadrerSurPre(svg) {
  const N = NORME_VIGNETTE,
    pre = svg.closest('.fa-pre'),
    g = svg.firstElementChild;
  if (!g.getBBox().width) return;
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
    v = Math.max(N.haut - c.y * u, hz + N.sol - sol * u, hz + N.pied - pied * u),
    H = 1 / u,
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
const phrases = t => {
  const u = t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  return /[.!?…]\s+[A-ZÀ-ÖØ-Þ«<]/.test(u)
    ? u
        .split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ«<])/)
        .map(p => `<span class="phr">${p}</span>`)
        .join('')
    : u;
};
const say = (txt, c = comp(S), big) =>
  big
    ? `<div class="say big"><svg viewBox="-16 -30 36 36">${artOf(c)}</svg><div class="bub">${phrases(txt)}</div></div>`
    : c
      ? `<div class="say"><div class="bub"><svg class="pose" viewBox="${CADRE_BULLE}" aria-hidden="true">${artOf(c, 'assis')}</svg><span class="nom">${esc(c.name)}</span><div class="dit">${phrases(txt)}</div></div></div>`
      : `<div class="say solo"><div class="bub">${phrases(txt)}</div></div>`;
