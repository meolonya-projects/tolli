// Mécanique du tutoriel : voile, mise en lumière, étapes (TUTOS, data.js).
// Bulles à lire à son rythme : chacune attend « Suivant » (ou un toucher sur la bulle) avant la suivante.
// Éléments qu'une bulle peut mettre en lumière (clé → sélecteur).
const HIGHLIGHT = {
  soir: () => '#nav-soir',
  objets: () => '#nav-shop',
  zone: () => '#bascule [data-w=ferme]',
  compagnon: () => `#beings > g[data-id="${comp(S).id}"]`,
  nourrir: () => '#feedB'
};
let curHL = null;
// Le compagnon mis en lumière n'est jamais caché par la bulle (il se promène jusqu'en bas du pré) : s'il est dessous,
// il remonte dans le haut du pré.
function clearOfTalk() {
  const a = comp(S),
    g = a && document.querySelector(HIGHLIGHT.compagnon()),
    t = $('talk').getBoundingClientRect();
  if (!g || !t.height || g.getBoundingClientRect().bottom < t.top - 12) return;
  [a.x, a.y] = spot(mvOf(a), S.world, 300);
  g.setAttribute('transform', `translate(${a.x} ${a.y})`);
}
const lightOn = k => {
  curHL = k || null;
  if (k === 'compagnon') clearOfTalk();
  document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl'));
  const e = k && document.querySelector(HIGHLIGHT[k]());
  if (e) e.classList.add('hl');
  spotOn(k === 'compagnon' ? e : null);
};
// Le compagnon est dessiné dans la carte, sous le voile : le voile est percé d'un halo autour de lui, avec un anneau
// qui pulse (il reste immobile pendant cette étape).
function spotOn(el) {
  const sp = $('spot'),
    v = $('veil');
  if (!el) {
    sp.hidden = true;
    v.style.background = '';
    return;
  }
  const r = el.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2,
    rad = Math.max(r.width, r.height) / 2 + 18;
  sp.style.cssText = `left:${cx - rad}px;top:${cy - rad}px;width:${2 * rad}px;height:${2 * rad}px`;
  sp.hidden = false;
  v.style.background = `radial-gradient(circle at ${cx}px ${cy}px,transparent ${rad}px,color-mix(in srgb,var(--ink) 22%,transparent) ${rad + 1}px)`;
}
let gOn = false; // la bulle affichée est une étape du tutoriel
// Étapes dites dans la bulle d'une page de la première soirée, jamais sur le monde : « Journée 100 % végétale ? » (soiree), puis
// le bilan, pendant que les jauges se remplissent (bilan, fiche 17).
const DANS_PAGE = ['soiree', 'bilan'];
// Retour sur le monde pendant la première soirée : après son bilan, le tutoriel reprend à l'étape suivante ; soirée
// fermée avant d'être validée, il redemande de toucher « Ma journée ».
function guideRetour() {
  const st = guideStep();
  if (st && st.wait === 'soiree') {
    S.guide.i--;
    save();
  }
  if (!guideWait('bilan')) guideShow();
}
// Tutoriel (TUTOS, data.js) : S.guide = { n: nom, i: étape }. Les bulles d'étape attendent « Suivant » ou un toucher
// attendu ; elles passent avant les autres messages, qui attendent la fin du tutoriel.
const guideStep = () => S.guide && TUTOS[S.guide.n][S.guide.i];
// Un message en cours passe d'abord (ex. « … est libre ! ») : l'étape s'affiche quand la file est vide.
function guideShow() {
  const st = guideStep();
  if (!st || pages.length || DANS_PAGE.includes(st.wait) || (tOn && !gOn)) return;
  clearTimeout(tT);
  tOn = true;
  gOn = true;
  // Le compagnon sourit et sautille pour souhaiter la bienvenue (retours de la porteuse du 19/12).
  talk({ m: st.t, hl: st.hl, joie: st.joie }, (st.wait || 'next') === 'next');
  veil(true);
}
// Voile du tutoriel : tout le reste est inaccessible ; la bulle et l'élément en lumière passent au-dessus.
// Le compagnon est dessiné dans la carte : un toucher sur le voile à son emplacement compte comme un toucher sur lui.
const veil = on => {
  $('veil').hidden = !on;
  document.body.classList.toggle('guiding', !!on);
};
$('veil').onclick = e => {
  if (curHL !== 'compagnon') return;
  const r = document.querySelector(HIGHLIGHT.compagnon()).getBoundingClientRect(),
    m = 14;
  if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m)
    info(comp(S).id);
};
function guideNext() {
  if (!S.guide) return;
  S.guide.i++;
  if (S.guide.i >= TUTOS[S.guide.n].length) {
    // Fin du tutoriel du monde : le guide d'ajout à l'écran d'accueil est à montrer au retour sur le monde (fiche 11).
    if (S.guide.n === 'monde') S.installVu = false;
    S.guide = null;
    lightOn(null);
    tOn = false;
    gOn = false;
    veil(false);
  }
  save();
  if (S.guide) guideShow();
  else nextToast();
}
const guideWait = w => {
  const st = guideStep();
  if (st && st.wait === w) {
    guideNext();
    return true;
  }
  return false;
};
const guideStart = n => {
  S.guide = { n, i: 0 };
  save();
  guideShow();
};
