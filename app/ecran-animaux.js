// Animaux (fiche 18 ; album en vignettes, fiche 01, temps 2, maquettes validées le 3/12) : une section du menu. En
// haut, les animaux sauvés et les vignettes découvertes ; le ⓘ des chances dans la barre du haut ; « Sur terre » et
// « Sous la mer » en marque-pages ; puis une ligne par robe (retours du 20/12, maquettes validées : le nom de la robe sur
// son ruban et sa pastille, « Robe à découvrir » tant qu'aucune case n'est trouvée), une vignette par membre (3 sur terre,
// 2 sous la mer), sans numéro, le membre et « ×3 » ; une vignette touchée ouvre sa page (vignettesAlbum, regles.js).
function animaux(monde = S.world === 'lagon' && S.lagon ? 'lagon' : 'ferme') {
  const p = {
    title: MENU.find(m => m[0] === 'animaux')[1],
    sec: 'animaux',
    aide: lesRobes,
    html: () => albumHtml(monde),
    bind: () => {
      bindOnglets(k => {
        monde = k;
        redraw(p);
      }, 'monde');
      $$('[data-vig]').forEach(b => (b.onclick = () => pageVignette(+b.dataset.vig)));
    }
  };
  page(p);
}
// ⓘ des chances (maquette T9-R1) : une pastille par niveau et sa chance, en mots.
const lesRobes = () =>
  page({
    title: ALBUM.robes,
    sous: true,
    html: () =>
      `<p>${ALBUM.robesIntro}</p><section class="card alb-chances">${Object.keys(NIVEAUX)
        .map(n => `<p>${pastilleNiveau(n)}<b>${ALBUM.chances[n]}</b></p>`)
        .join('')}</section>`
  });
// Le dessin d'une vignette sur son petit pré (terre) ou son lagon (mer), à sa taille juste parmi les autres animaux ;
// dans l'album, le nombre de tes animaux de cette vignette dans le coin (« ×3 », retours du 20/12).
const dessinVignette = (v, k) =>
  `<span class="fa-pre${v.w === 'lagon' ? ' mer' : ''}"><svg viewBox="-24 -34 50 42"><g transform="scale(${r2((TAILLE_CARTE[v.r.e] || 1) / (v.w === 'lagon' ? 1.3 : 1))})">${animalSVG(v.m, 'debout', indiceRobe(v.r))}</g></svg>${k ? `<i class="vig-nb">×${k}</i>` : ''}</span>`;
const albumHtml = monde => {
  const V = vignettesAlbum(S),
    tete = (ic, n, mot) => `<div><p><i class="alb-ic">${ic}</i><b>${n}</b></p><span>${mot}</span></div>`;
  return `<section class="card alb-tete">${tete(picto('autres', 'coeur'), savedCount(S), nb(savedCount(S), MOTS.sauve).replace(/^\d+ /, ''))}${tete(
    picto('autres', 'album'),
    V.filter(v => v.animaux.length).length,
    nb(V.filter(v => v.animaux.length).length, MOTS.vignette).replace(/^\d+ /, '')
  )}</section>${onglets(
    [
      ['ferme', `${BASCULE_ART.ferme}<span>${ALBUM.terre}</span>`],
      ['lagon', `${BASCULE_ART.lagon}<span>${ALBUM.mer}</span>`]
    ],
    monde,
    'monde',
    'marque-pages'
  )}<div class="feuille"><div class="alb${monde === 'lagon' ? ' mer' : ''}">${[
    ...new Set(V.filter(v => v.w === monde).map(v => v.r))
  ]
    .map(r => {
      const L = V.filter(v => v.r === r),
        vue = L.some(v => v.animaux.length);
      return `<section class="alb-robe">${
        vue
          ? `<div class="alb-robe-t">${rubanRobe(r, r.niv, 'mini')}${pastilleNiveau(r.niv)}</div>`
          : `<div class="alb-robe-t"><p class="ruban mini cache"><span>${ALBUM.robeInconnue}</span></p></div>`
      }<div class="alb-l">${L.map(v =>
        v.animaux.length
          ? `<button type="button" class="vig" data-vig="${v.n}">${dessinVignette(v, v.animaux.length)}<b>${nomMembre({ t: v.r.e, m: v.m }, true)}</b></button>`
          : `<div class="vig inconnue" role="img" aria-label="${ALBUM.inconnue}"><span class="fa-pre"></span><b>&nbsp;</b><i class="vig-q">?</i></div>`
      ).join('')}</div></section>`;
    })
    .join('')}</div></div>`;
};
// Page d'une vignette (maquettes T11-V1 à V3) : la vignette en grand, sa pastille, puis vos animaux en liste, triés
// comme le filtre de la Boutique (date d'arrivée, ordre alphabétique, ou par lieu, un titre par sanctuaire).
function pageVignette(n) {
  const v = vignettesAlbum(S)[n - 1];
  let tri = 'date';
  const ligne = (a, lieu) =>
    `<li><button type="button" data-id="${a.id}">${dessinVignette(v)}<span><b>${esc(a.name)}</b><small>${lieu ? `${esc(nomDuLieu(S, zoneDe(S, a)))} · ` : ''}${dateChiffres(a.day)}</small></span></button></li>`;
  const liste = () => {
    const L = v.animaux.slice();
    if (tri === 'lieu')
      return [...new Set(L.map(a => zoneDe(S, a)))]
        .sort((x, y) => x - y)
        .map(
          z =>
            `<h4 class="rayon-t">${esc(nomDuLieu(S, z))}</h4><ul class="vig-liste">${L.filter(a => zoneDe(S, a) === z)
              .sort((x, y) => x.day - y.day || x.id - y.id)
              .map(a => ligne(a))
              .join('')}</ul>`
        )
        .join('');
    L.sort(tri === 'nom' ? (x, y) => x.name.localeCompare(y.name, 'fr') : (x, y) => y.day - x.day || y.id - x.id);
    return `<ul class="vig-liste">${L.map(a => ligne(a, true)).join('')}</ul>`;
  };
  const p = {
    title: DECOUVERTE.vignette,
    sous: true,
    html: () =>
      `${carteRobe(v.r, v.m)}${v.r.d ? `<p class="vig-histoire-l"><button type="button" class="btn alt vig-histoire" id="robeB">${picto('autres', 'livre')}${FICHE.histoire}</button></p>` : ''}
 <h4 class="fa-titre">${picto('autres', 'coeur')}${ALBUM.vosAnimaux}</h4>${ligneChoix(nb(v.animaux.length, MOTS.sauve).replace(/ sauvés?$/, ''), ALBUM.trier, ALBUM.tris, tri)}${liste()}`,
    bind: () => {
      $('filtre').onchange = e => {
        tri = e.target.value;
        redraw(p);
      };
      $$('[data-id]').forEach(b => (b.onclick = () => info(b.dataset.id)));
      centrerDessin(document.querySelector('#pgBody .fa-pre svg'));
      if ($('robeB')) $('robeB').onclick = () => pageHistoire(v.r);
    }
  };
  page(p);
}
// La carte de la robe r portée par le membre m (le jeu) : sur son pré, le membre en titre (« Vache »), la robe sur le ruban
// de la découverte, sa pastille. En tête de « Sa robe » et de la page d'une vignette (retours du 4/12).
const carteRobe = (r, m) =>
  `<section class="card fa"><div class="fa-pre${SPEC[r.e].w === 'lagon' ? ' mer' : ''}"><div class="portrait"><svg viewBox="-24 -34 52 42">${animalSVG(m, 'debout', indiceRobe(r))}</svg></div></div>
 <div class="sr-tete"><h3>${nomMembre({ t: r.e, m }, true)}</h3>${rubanRobe(r, r.niv)}${pastilleNiveau(r.niv)}</div></section>`;
// L'histoire de la robe r (la vraie vie, à part du jeu) : son surnom, sa durée de vie (vieDe : « Peut vivre jusqu'à 20 ans. »,
// « Immortel » pour une légendaire ; docs/sources.md), puis son descriptif (docs/robes.md) ; jamais à côté de la rareté.
const histoireRobe = r => {
  const vie = vieDe(r);
  return r.d || r.surnom || vie
    ? `<section class="card sr-livre">${r.surnom ? `<p class="sr-surnom">${esc(r.surnom)}</p>` : ''}${
        vie
          ? `<p class="sr-vie">${picto('autres', 'pousse')}${vie === 'toujours' ? FICHE.immortel : FICHE.vie(vie)}</p>`
          : ''
      }${r.d ? `<p class="sr-txt">${insecables(esc(r.d))}</p>` : ''}</section>`
    : '';
};
// Fiche de la robe, « Sa robe » (fiche 01, temps 2, maquettes validées le 4/12) : la carte de la robe, puis « Son histoire ».
// Ouverte par le petit livre de la fiche d'un animal et par « Voir → » de la découverte ; « Retour » ramène là.
function ficheRobe(r, m) {
  const h = histoireRobe(r);
  page({
    title: FICHE.robe,
    sous: true,
    html: () =>
      `${carteRobe(r, m)}${h ? `<h4 class="fa-titre">${picto('autres', 'livre')}${FICHE.histoire}</h4>${h}` : ''}`,
    bind: () => centrerDessin(document.querySelector('#pgBody .fa-pre svg'))
  });
}
// « Son histoire » depuis la page d'une vignette : le texte seul, l'animal y est déjà (retours du 4/12).
function pageHistoire(r) {
  page({ title: FICHE.histoire, sous: true, html: () => histoireRobe(r) });
}
