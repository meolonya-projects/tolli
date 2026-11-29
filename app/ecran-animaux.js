// Animaux (fiche 18 ; ex-onglet Animaux de Collection) : une section du menu, l'album (album, regles.js) en une seule
// liste, les espèces à découvrir en « ? » ; une espèce touchée montre ses animaux, puis leur fiche.
function animaux() {
  page({
    title: MENU.find(m => m[0] === 'animaux')[1],
    sec: 'animaux',
    html: albumHtml,
    bind: () => $$('[data-sp]').forEach(b => (b.onclick = () => espece(b.dataset.sp)))
  });
}
// En-tête d'une page : une ligne de compte, sans total ni pourcentage (fiche 17).
const enTete = t => `<p class="histo">${t}</p>`;
// En tête, les animaux sauvés depuis le début et les espèces découvertes ; dessous, une seule liste de cartes, dans
// l'ordre des catégories (même style que la boutique) : dessin et nom, ou un grand « ? » tant que l'espèce est à
// découvrir.
const albumHtml = () => {
  const l = album(S);
  return `${enTete(`${nb(savedCount(S), MOTS.sauve)} · ${nb(l.filter(x => x.animaux.length).length, MOTS.decouvert)}`)}<div class="shop album">${l
    .map(({ k, animaux }) =>
      animaux.length
        ? `<button class="item" data-sp="${k}"><svg viewBox="-24 -34 52 42">${ART[k]()}</svg><b>${SPEC[k].n}</b></button>`
        : `<button class="item inconnu" disabled aria-label="À découvrir"><b>?</b></button>`
    )
    .join('')}</div>`;
};
// Sous-page d'une espèce : ses animaux, leur nom et où ils vivent ; un toucher ouvre la fiche.
function espece(k) {
  page({
    title: SPEC[k].n,
    sous: true,
    html: () =>
      `<ul class="habitants">${S.animals
        .filter(a => a.saved && a.t === k)
        .map(
          a =>
            `<li><button data-id="${a.id}"><svg viewBox="-24 -34 52 42">${ART[k]()}</svg><b>${esc(a.name)}</b><span>${esc(lieuDe(S, a))}</span></button></li>`
        )
        .join('')}</ul>`,
    bind: () => $$('[data-id]').forEach(b => (b.onclick = () => info(b.dataset.id)))
  });
}
