// Démarrage et liaison : chargement de la sauvegarde, menu du bas, premier écran.
// Hors connexion (sw.js, fiche 11) : seulement sur une vraie adresse, hors d'un cadre (la maquette claude.ai garde ainsi
// toujours la dernière version publiée) ; une erreur n'empêche jamais le jeu.
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.self === window.top)
  navigator.serviceWorker.register('sw.js').catch(() => {});
let S = null;
// Enregistre la partie ; si le téléphone ne la garde pas (stockage plein, navigation privée), le compagnon le dit
// avec douceur, une seule fois par ouverture de l'app (SAUVEGARDE_ECHEC).
let echecSignale = false;
const save = () => {
  if (store.save(S)) return;
  if (store.perime) return recharger();
  if (echecSignale) return;
  echecSignale = true;
  toast(SAUVEGARDE_ECHEC);
};
// Deux onglets de Tölli (sauvegarde.js) : celui qui n'a pas la dernière partie ne l'écrase jamais ; il la relit en se
// rechargeant, aussitôt s'il est caché, sinon à son prochain enregistrement ou quand on y revient.
const recharger = () => location.reload();
addEventListener('storage', e => {
  if (e.key !== store.KEY && e.key !== null) return;
  store.perime = true;
  if (document.hidden) recharger();
});
addEventListener('focus', () => {
  if (store.perime) recharger();
});
// App quittée, mise en arrière-plan ou fermée : la partie est enregistrée une dernière fois (sans attendre la prochaine
// action), sauf si un autre onglet l'a enregistrée ou effacée depuis.
const enregistrerEnPartant = () => {
  if (S) store.save(S);
};
addEventListener('pagehide', enregistrerEnPartant);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) enregistrerEnPartant();
  else if (store.perime) recharger();
});
const NAV_DO = {
  monde: null,
  animaux: () => animaux(),
  soir: () => evening(),
  shop: () => shop(),
  soutien: () => soutien()
};
// Menu du bas (fiche 28) : chaque picto dans sa pastille ; « Bilan du soir » au centre, en rond, son libellé dessous.
$('tabbar').innerHTML = MENU.map(([k, l]) => {
  const ic = `<span class="ic"><svg class="pnav" viewBox="0 0 32 32" aria-hidden="true">${NAV_ICON[k]}</svg></span>`;
  return `<button id="nav-${k}"${k === 'soir' ? ' class="big"' : ''}>${ic}<span class="mot">${l}</span></button>`;
}).join('');
MENU.forEach(
  ([k]) =>
    ($('nav-' + k).onclick = () => {
      const p = pgTop();
      if (p && p.must) return;
      pages.length = 0;
      NAV_DO[k] ? NAV_DO[k]() : show();
    })
);
$('statsBtn').innerHTML = POUSSE;
$('statsBtn').onclick = () => {
  if (!pages.length) stats();
};
$('gear').innerHTML = GEAR;
$('gear').onclick = () => {
  if (!pages.length) settings();
};
// La carte suit la taille de l'écran (téléphone tourné, barre d'adresse qui se replie).
if (window.ResizeObserver)
  new ResizeObserver(() => {
    if (S && fitMap()) render();
  }).observe(svg);

// La partie chargée est préparée et affichée ; si son affichage échoue, elle est mise de côté (sauvegarde.js) et une
// nouvelle partie commence : jamais d'écran blanc.
function demarrer(s) {
  S = s;
  S.animals.forEach(a => mk(S, a));
  choixMesure();
  majCalme();
  fixDecorWorlds(S);
  const p = checkPal(S);
  if (p.length) {
    save();
    setTimeout(() => toast(palMsg(p)), 800);
  }
  chrome();
  render();
}
// Pendant le tutoriel, c'est lui qui mène à la première soirée : rien ne s'ouvre tout seul.
const veilleDue = () => S.onb && comp(S) && !S.guide && !S.soiree && veilleOuverte(S) && !pages.length;
// Lancement, une fois les polices embarquées (polices.css) chargées : le premier dessin a toujours la bonne police (la
// hauteur des textes change le cadrage de la carte), sans saut à l'écran ; quelques millisecondes, une seule fois.
function lancer() {
  // Une partie qui ne s'affiche pas laisse la place à la copie du jour suivante (sauvegarde.js), puis à une nouvelle
  // partie.
  let s = store.load();
  for (let essai = 0; ; essai++)
    try {
      demarrer(s);
      break;
    } catch (e) {
      console.error(e);
      if (essai > store.COPIES) throw e;
      s = store.abandonner();
    }
  store.proteger();
  requestAnimationFrame(tick);
  mesureInstallation();
  // Au chargement : accueil ; compagnon manquant (ancienne sauvegarde) ; soirée en cours ; fête ; « Du nouveau ! » ;
  // veille à rattraper.
  if (!S.onb) onboarding();
  else if (!comp(S)) compagnonManquant();
  else if (S.soiree)
    setTimeout(() => {
      if (!pages.length && S.soiree) soireeReprend();
    }, 600);
  else if (sanctuaireDu(S)) setTimeout(feteDue, 600);
  // Partie commencée avant la fiche 26 : « Du nouveau ! », une seule fois (allureDue, regles.js).
  else if (allureDue(S) && !S.guide)
    setTimeout(() => {
      if (!pages.length && allureDue(S)) pageAllure();
    }, 600);
  else if (veilleDue())
    setTimeout(() => {
      if (veilleDue()) evening();
    }, 600);
  else
    setTimeout(() => {
      // Tutoriel en cours (app rouverte) : il reprend à son étape (première soirée pas validée : « Ma journée »).
      if (!pages.length && S.guide) guideRetour();
    }, 900);
}
if (document.fonts && document.fonts.load)
  Promise.all(POLICES.map(f => document.fonts.load(f)))
    .catch(() => {})
    .then(lancer);
else lancer();
