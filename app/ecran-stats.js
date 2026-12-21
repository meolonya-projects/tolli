// Statistiques (fiche 18 ; ex-Mes stats) : un moment à part, ouvert par le petit bouton en haut du monde ; l'aventure en
// tête, puis les 4 jauges et leur pourcentage, les tuiles, vos choix, méthode et limites (règles §8).
// Ligne de « Vos choix » : la comparaison avec soi-même seulement si c'est mieux qu'au départ ; sinon la quantité
// évitée (repas, œufs ou portions : CATS[].ev) ; « Bientôt ! » tant que rien n'est évité.
function choiceLine(c, t) {
  if (isEst(S, c))
    return `<span class="cat-n">${c.s}</span> : tu n'en manges plus <span class="heart-s">${HEART_SVG}</span>`;
  const depart = catTotal(c.k, S.base),
    start = Math.round(depart),
    w = weekNow(S, c),
    now = w == null ? null : Math.round(w),
    // Une habitude de départ déclarée au mois ou à l'an s'affiche dans cette unité (« 2 fois par mois à vos débuts »).
    rare = depart > 0 && depart < 1 && enMoisOuAn(depart),
    debuts = rare ? `${rare[0]} ${FREQUENCE_MOT[rare[1]][1]}` : `${fmt(start)} ${c.uu} par semaine`;
  if (now != null && now < (rare ? depart : start))
    return `<span class="cat-n">${c.s}</span> : ${debuts} à tes débuts → ${fmt(now)} cette semaine`;
  const n = Math.round(avoidedIn(t, c));
  return n ? `<b>${fmt(n)}</b> ${c.ev[n >= 2 ? 1 : 0]}` : `<span class="cat-n">${c.s}</span> : Bientôt !`;
}
// Tuiles : l'équivalent en gros, le chiffre brut dessous (docs/sources.md).
const impactKpis = t =>
  `<div class="kpis three">${[
    [t.co2, 'km', 'kg de CO₂ évités'],
    [t.eau, 'douche', "litres d'eau évités"],
    [t.sol, 'parking', 'm² de terres évités']
  ]
    .map(
      ([v, e, raw]) =>
        `<div class="kpi"><button class="info sm" data-tile="${e}" aria-label="${TILE_INFO[e][0]} : explication">ⓘ</button><b>${fmt(v / EQUIV[e][0])}</b><span>${EQUIV[e][1]}</span><small>${fmt(v)} ${raw}</small></div>`
    )
    .join('')}</div>`;
// Explication courte d'une tuile (TILE_INFO, data.js), avec la valeur de son équivalence.
const tileInfo = e =>
  page({
    title: TILE_INFO[e][0],
    sous: true,
    html: () =>
      `<p class="intro">${phrases(TILE_INFO[e][1].replace('{v}', fmt(e === 'km' ? EQUIV.km[0] * 1000 : EQUIV[e][0], 1)))}</p>`
  });
// Haut de page (fiche 18, partie 3) : l'aventure et l'ancien en-tête d'historique fondus, chaque information une fois :
// animaux sauvés depuis le début, date d'arrivée (dès la première soirée), soirs ensemble, prochain palier, sanctuaires
// complets (même à 0). La liste des lieux et de leurs habitants est dans « Vos sanctuaires » (depuis la bascule).
const aventure = () => {
  const n = savedCount(S),
    lignes = [
      [AVENTURE.soirs, fmt(S.soirs)],
      [AVENTURE.palier, nb(nextPal(S.soirs), MOTS.soir)],
      [AVENTURE.complets, fmt(S.zones.filter((z, i) => complet(S, i)).length)]
    ];
  return `<div class="aventure"><p class="gros">${coeurHumeur(true)}<b>${fmt(n)}</b></p><p class="intro">${AVENTURE.sauves[n > 1 ? 1 : 0]}</p>${
    S.debut == null ? '' : `<p class="depuis">Depuis le ${dateTxt(S.debut)}</p>`
  }
 <ul>${lignes.map(([t, v]) => `<li><span>${t}</span><b>${v}</b></li>`).join('')}</ul></div>`;
};
// Progression affichée d'une catégorie : jamais en recul ; « was » = valeur de départ de l'animation (la dernière vue).
let prevW = {};
function progress(c) {
  const pct = pctOf(S, c.k),
    was = prevW[c.k] != null && prevW[c.k] <= pct ? prevW[c.k] : pct;
  prevW[c.k] = pct;
  return [was, pct];
}
// « Œufs évités : 65 % vers le prochain animal » : l'avancée de la jauge, sans la règle de calcul (lecteurs d'écran).
const gaugeTxt = c => `${c.jt[0]} : ${Math.floor(pctOf(S, c.k))} % vers le prochain ${c.jt[1]}`;
// Jauges rondes de Statistiques, sous l'aventure : icône de la catégorie et anneau de progression, le pourcentage sous chaque
// jauge (« 65 % »), puis une seule légende dessous (retour du 28/11).
const jaugesHtml = () =>
  `<div class="jauges" id="jauges">${CATS.map(c => {
    const [was, pct] = progress(c);
    return `<div class="jauge-c" role="img" aria-label="${gaugeTxt(c)}"><div class="jauge" data-cat="${c.k}"><svg viewBox="0 0 44 44"><circle class="trk" cx="22" cy="22" r="19"/><circle class="ring" cx="22" cy="22" r="19" pathLength="100" data-w="${pct.toFixed(1)}" style="stroke-dasharray:${was.toFixed(1)} 100"/><g class="gi" transform="translate(20 32) scale(.82)">${gaugeIcon(c)}</g></svg></div><b class="pct">${Math.floor(pct)} %</b></div>`;
  }).join('')}</div><p class="legende">${JAUGES_LEGENDE}</p>`;
function bindJauges() {
  const box = $('jauges');
  centerIcons(box);
  growBars(box);
}
// Contenu de Statistiques ; ses ⓘ sont des sous-pages, en plein écran, avec « Retour ».
const statsHtml = () => {
  const t = avoidedTally(S);
  return `${aventure()}${jaugesHtml()}${S.soirs ? '' : '<p>Valide ta première soirée pour voir apparaître ton impact.</p>'}
 <div class="ch"><p class="intro">${STATS_INTRO}</p><button class="info" id="methode" aria-label="Méthode et limites">ⓘ</button></div>${impactKpis(imp(t))}${CATS.some(c => isEst(S, c)) ? '<p class="note">Comprend une estimation pour ce que tu ne mangeais déjà plus.</p>' : ''}
 <h4>Tes choix</h4><ul class="choix">${CATS.map(c => `<li><svg viewBox="-16 -30 36 36">${gaugeIcon(c)}</svg><span>${choiceLine(c, t)}</span></li>`).join('')}</ul>`;
};
const stats = () => page({ title: STATS_TITRE, html: statsHtml, bind: bindStats });
function bindStats() {
  bindJauges();
  $('methode').onclick = methode;
  $$('[data-tile]').forEach(b => (b.onclick = () => tileInfo(b.dataset.tile)));
}
// « Méthode et limites », complète, derrière le ⓘ de Statistiques.
const methode = () =>
  page({
    title: 'Méthode et limites',
    sous: true,
    // une phrase par ligne dans chaque point (phrases, pages.js)
    html: () =>
      `<h4>Calcul</h4><ul class="aide">
 <li>Ce que tu n'as pas mangé chaque soir est compté par rapport à tes habitudes de départ (par semaine ÷ 7) ; un repas évité compte pour la moitié d'une journée.</li>
 <li>Pour ce que tu ne mangeais déjà plus, on utilise le repère des habitudes moyennes en France (par semaine : ${fmt(FAVG.oeufs, 1)} œufs, ${fmt(FAVG.viande, 1)} repas carnés, ${fmt(FAVG.poisson, 1)} de poisson, ${fmt(FAVG.laitiers)} portions de laitiers) : c'est une estimation.</li>
 <li>« Cette semaine » : la moyenne de tes 7 derniers soirs enregistrés.</li></ul>
 <h4>Sources</h4><ul class="aide">
 <li>Une portion : 120 g de produit carné ou de poisson, un œuf de 60 g ; pour les laitiers, 150 ml de lait, 125 g de yaourt ou 30 g de fromage (Santé publique France, étude Esteban).</li>
 <li>Impacts par kg : ordres de grandeur d'après Poore et Nemecek (2018), via Our World in Data.</li>
 <li>Voiture : ${fmt(EQUIV.km[0] * 1000)} g de CO₂ par km ; douche rapide : ${fmt(EQUIV.douche[0])} litres (ADEME).</li>
 <li>Places de parking : la surface de terres agricoles qu'on aurait occupée pendant un an (${fmt(EQUIV.parking[0], 1)} m² par place, norme NF P91-100).</li></ul>
 <h4>Limites</h4><ul class="aide">
 <li>L'impact des aliments végétaux qui remplacent ces produits n'est pas déduit.</li>
 <li>Moules et huîtres ne sont pas comptées dans le CO₂, l'eau et les terres (pas de source).</li>
 <li>Poisson pêché (thon, sardine, maquereau, cabillaud, colin, sole, crabe, poulpe, calamar) : eau douce et terres à 0, puisque la pêche en mer n'en utilise pas ; CO₂ non compté faute de source fiable : on préfère sous-estimer. Le saumon, la truite et les crevettes, surtout d'élevage, gardent les chiffres de Poore et Nemecek.</li>
 <li>Ce sont des ordres de grandeur ; les chiffres au repère sont des estimations.</li>
 <li>Les animaux de tes mondes suivent une règle de jeu symbolique, à partir de tes repas végétaux.</li></ul>`.replace(
        /<li>(.*?)<\/li>/g,
        (m, t) => `<li>${phrases(t)}</li>`
      )
  });
