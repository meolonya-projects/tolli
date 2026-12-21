// Bulle du compagnon (règles §5) : une seule file de messages ; le compagnon les donne tous dans sa bulle, au-dessus
// du menu, l'un après l'autre.
// Sur le monde, la bulle est posée sur le bas de la carte (aucun bouton dessous) ; sur une page, elle prend sa place
// au-dessus du menu, sans rien recouvrir. Sans message, sur le monde, elle montre la mission du jour.
// En changeant de page, les messages en attente sont oubliés (ils ne réapparaissent pas ailleurs).
const tq = [];
let tOn = false,
  tT = null;
// Un message : texte, ou { m, coins, w } — w = monde concerné : il attend qu'on soit dans ce monde (les autres passent
// devant). Pendant la fête d'un sanctuaire, un message attend qu'elle soit finie (fete), sans recouvrir le bonus.
const enFete = () => pages.some(p => p.fete);
const toast = m => {
  if (enFete()) m = { ...(m != null && typeof m === 'object' ? m : { m }), fete: true };
  if (tq[tq.length - 1] !== m) tq.push(m);
  if (!tOn) nextToast();
};
const forHere = e => !(e && e.w && e.w !== S.world) && !(e && e.fete && enFete());
function nextToast() {
  clearTimeout(tT);
  gOn = false;
  const i = tq.findIndex(forHere);
  if (i < 0) {
    tOn = false;
    if (guideStep() && !pages.length) return guideShow();
    talk();
    return;
  }
  tOn = true;
  const e = tq.splice(i, 1)[0];
  talk(e);
  tT = setTimeout(nextToast, TALK_MS);
}
const clearToasts = () => {
  for (let i = tq.length - 1; i >= 0; i--) if (!(tq[i] && (tq[i].w || tq[i].fete))) tq.splice(i, 1);
  clearTimeout(tT);
  tOn = false;
  gOn = false;
  veil(false);
  talk();
};
// Un toucher sur la bulle passe au message suivant (ou la referme) ; un message qui mène quelque part (ouvre : le
// rappel de sauvegarde, fiche 11) ouvre sa page.
$('talk').onclick = () => {
  const st = guideStep();
  if (st && gOn && !pages.length) {
    if ((st.wait || 'next') === 'next') guideNext();
    return;
  }
  if (!tOn) return;
  const ouvre = tNow && tNow.ouvre;
  nextToast();
  if (ouvre) ouvre();
};
// Affiche un message (voir toast) ; step : étape du tutoriel, avec son bouton « Suivant ».
let tNow = null; // message affiché (missionDite)
function talk(m, step) {
  const el = $('talk'),
    o = m != null && typeof m === 'object' ? m : { m };
  tNow = m != null ? o : null;
  const h =
    m != null
      ? say(
          esc(o.m) + (o.coins ? ' ' + gain(o.coins) : '') + (step ? '<button class="bub-next">Suivant</button>' : ''),
          undefined,
          false,
          o.joie
        )
      : '';
  // Une bulle qui en remplace une autre (étapes du tutoriel, file de messages) ne rejoue pas son apparition : sinon elle
  // repasse un instant en transparence entre les deux (retour de la porteuse du 19/12).
  el.classList.toggle('suite', !!h && !el.hidden && !!el.innerHTML);
  el.innerHTML = h;
  el.hidden = !h;
  el.classList.toggle('msg', m != null);
  // Après la bulle : la mise en lumière tient compte de sa place (clearOfTalk).
  lightOn(o.hl);
}
function missionDone(t, id) {
  if (!completeMission(S, t, id)) return;
  save();
  render();
  setTimeout(() => toast({ m: 'Mission accomplie, merci !', coins: COINS.mission }), 1200);
}
// Mission du jour (fiche 09, retour du 25/11) : jamais annoncée d'elle-même ; on la trouve grâce à la bulle « … »
// au-dessus du compagnon, qui la redit au toucher (≈ 5 s ou au toucher, comme les autres bulles). Elle attend la fin du
// tutoriel.
const missionDue = () => {
  const m = S.mission;
  return !!m && m.day === aujourdhui(S) && !m.done && !S.guide;
};
const missionMsg = () => {
  if (!missionDue()) return null;
  const m = S.mission,
    a = m.id != null && S.animals.find(x => x.id == m.id);
  return { m: m.txt, coins: COINS.mission, w: a && !isComp(a) ? wOf(a) : undefined, mission: true };
};
// La bulle affichée est la mission (fiche 09 : un second toucher sur le compagnon ouvre alors sa fiche).
const missionDite = () => !!(tOn && tNow && tNow.mission);
// Le compagnon redit sa mission tout de suite, où que l'on soit (toucher sur lui ou sur sa bulle « … »).
const redireMission = () => {
  tq.unshift({ ...missionMsg(), w: undefined });
  nextToast();
};
// Bonus du jour (fiche 25 ; bonusPrevu, bonusDuJour, regles.js) : à la première ouverture de la journée, en arrivant sur
// le monde ; jamais pendant le tutoriel, une soirée, une fête de sanctuaire, « Du nouveau ! » ou une page ouverte (il
// attend). La page de fête (pageFete, au retour et le lundi) vient la première, avant le rattrapage d'hier ; la bulle
// attend que le monde reste affiché (le rattrapage d'hier s'ouvre d'abord), avant le souvenir et les anniversaires.
const bonusLibre = () =>
  S.onb && !S.guide && !S.soiree && !pages.length && !sanctuaireDu(S) && !allureDue(S) && bonusPrevu(S);
function bonusOuverture() {
  if (!bonusLibre()) return;
  const fete = bonusPrevu(S) !== 'bulle';
  setTimeout(
    () => {
      if (!bonusLibre()) return;
      const b = bonusDuJour(S);
      save();
      if (b) b.fete ? pageFete(b) : toast(b);
    },
    fete ? 300 : 900
  );
}
// Souvenir du compagnon (fiche 13) : une fois par jour, au premier passage sur le monde, une phrase sur un vrai
// événement de la veille (souvenirVeille, regles.js), dans la file des messages ; jamais pendant le tutoriel, une
// soirée ou une page ouverte (le monde doit rester affiché une seconde). Au même moment, la bulle qui regroupe les
// anniversaires d'arrivée (fiche 20 ; anniversaires, regles.js).
const souvenirLibre = () => S.onb && !S.guide && !S.soiree && !pages.length && S.souv !== aujourdhui(S);
// Rappel doux de sauvegarde (fiche 11, point 3 ; rappelSauvegarde, regles.js), dans la même file, aux mêmes moments ;
// un toucher sur la bulle ouvre « Sauvegarder ma partie ».
const rappelLibre = () => S.onb && !S.guide && !S.soiree && !pages.length && rappelSauvegarde(S);
function rappelDuJour() {
  if (!rappelLibre()) return;
  setTimeout(() => {
    if (!rappelLibre()) return;
    S.rappel = aujourdhui(S);
    save();
    toast({ m: PARTIE.rappel, ouvre: sauverPartie });
  }, 1200);
}
// Cadeaux des paliers (fiche 26 B, retour du 19/12) : découverts en fin de soirée, le compagnon propose ensuite, sur la
// carte, qu'on les lui mette (jamais pendant le tutoriel, une soirée ou une page ouverte) ; un toucher sur la bulle ouvre
// la page du vêtement (plusieurs : Mon sac › Vêtements) ; une fois porté, il dit merci.
const invitationLibre = () => S.onb && !S.guide && !S.soiree && !pages.length && aPorter(S).length;
function invitationVet() {
  if (!invitationLibre()) return;
  setTimeout(() => {
    if (!invitationLibre()) return;
    const [m, L] = inviterVet(S);
    save();
    toast({ m, ouvre: () => (L.length > 1 ? shop('sac', 'vet', true) : vetPage(L[0][0], L[0][1])) });
  }, 1400);
}
function souvenirDuJour() {
  if (!souvenirLibre()) return;
  setTimeout(() => {
    if (!souvenirLibre()) return;
    S.souv = aujourdhui(S);
    const m = souvenirVeille(S),
      an = anniversairesMsg(anniversaires(S));
    save();
    if (m) toast(m);
    if (an) toast(an);
  }, 1000);
}
