// Mesure d'audience (fiche 21) : Umami Cloud, sans cookies, sans identifiant gardé sur le téléphone. Réglages dans la
// balise #mesure-umami d'index.html (adresse du script, identifiant du site, domaine mesuré : le seul endroit). Le script n'est
// chargé que sur ce domaine (tolli.app) : rien ne part de la maquette, du local ni des tests. Le jeu ne l'attend jamais :
// sans réseau ou script bloqué, mesurer() ne fait simplement rien. Seuls les noms de MESURES (data.js) partent, sans
// aucune donnée jointe (jamais les repas, les habitudes, les noms ni la sauvegarde). La visite elle-même (ouverture de
// l'app) est comptée par Umami au chargement.
// Ne plus être compté (« Vie privée », Réglages) : S.compter === false dans la sauvegarde, transmis à Umami par son
// réglage officiel pour exclure un navigateur (umami.disabled, commun au site vitrine et à l'app, même adresse).
const UMAMI = document.getElementById('mesure-umami'); // pas « umami » : cet id créerait window.umami, la place du script
const UMAMI_OFF = 'umami.disabled';
const mesureIci = !!UMAMI && UMAMI.dataset.domains.split(',').includes(location.hostname);
const umamiRefuse = () => {
  try {
    return !!localStorage.getItem(UMAMI_OFF);
  } catch (e) {
    return false;
  }
};
// Le script d'Umami, ajouté à la page (chargement asynchrone, jamais attendu) ; null hors du domaine mesuré.
const umamiScript = (() => {
  if (!mesureIci) return null;
  const sc = document.createElement('script');
  sc.defer = true;
  sc.src = UMAMI.dataset.script;
  sc.dataset.websiteId = UMAMI.dataset.websiteId;
  sc.dataset.domains = UMAMI.dataset.domains;
  document.head.appendChild(sc);
  return sc;
})();
const mesureActive = () => mesureIci && !(S && S.compter === false) && !umamiRefuse();
// Compte un moment (clé de MESURES) ; Umami pas encore chargé : dès qu'il l'est ; jamais d'erreur pour le jeu.
function mesurer(k) {
  if (!mesureActive()) return;
  const envoyer = () => {
    try {
      if (window.umami) window.umami.track(MESURES[k]);
    } catch (e) {}
  };
  if (window.umami) envoyer();
  else umamiScript.addEventListener('load', envoyer, { once: true });
}
// Choix « Vie privée » : gardé dans la partie et transmis à Umami. Au démarrage (partie retrouvée qui avait refusé),
// seul le refus est transmis : un refus fait sur le site vitrine reste respecté, seul « Compter de nouveau » l'efface.
function choixMesure(compter) {
  if (compter != null) S.compter = compter;
  try {
    if (S.compter === false) localStorage.setItem(UMAMI_OFF, '1');
    else if (compter) localStorage.removeItem(UMAMI_OFF);
  } catch (e) {}
}
// App installée sur l'écran d'accueil : la première ouverture en mode installé, une fois par partie (S.installCompte) ;
// la même façon de faire sur iPhone (qui ne signale pas l'installation) et sur Android.
function mesureInstallation() {
  if (S.installCompte || !modeInstalle() || !mesureActive()) return;
  S.installCompte = true;
  save();
  mesurer('installee');
}
