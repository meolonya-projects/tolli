// Sanctuaires et lieux (fiches 05, 10 et 18) : nommer un lieu, la fête de fin de zone (bravo, nouveau lieu et son nom), la carte postale
// d'une zone, la liste des lieux d'un monde.
// Carte postale d'une zone (indice i), dessinée à la demande : la zone est figée, la lumière toujours la même (fin
// d'après-midi dorée) ; rien n'est stocké en image.
const CARTE_H = 18;
// Tout le lieu, de son ciel au bas de la prairie (ou du fond marin), sans recadrage : la carte prend sa forme (.pic.lieu).
const CARTE_HAUT = 40;
// En miniature (mini : liste des lieux), la carte remplit sa case, recadrée sur le haut du lieu (ciel, collines, pré).
const carteZone = (i, mini) =>
  `<svg viewBox="0 ${-CARTE_HAUT} 360 ${300 + ROAM + CARTE_HAUT}" preserveAspectRatio="${mini ? 'xMidYMin slice' : 'xMidYMid meet'}">${suffixeIds(carteSVG(i, CARTE_H), '-z' + i)}</svg>`;
// Ses habitants, et « complet » pour un sanctuaire qui a tous les siens (liste des lieux, Statistiques).
const habitantsLieu = i => `${nb(peuple(S, i), MOTS.habitant)}${complet(S, i) ? ` · ${COMPLET}` : ''}`;
// Une ligne de lieu (liste des lieux du monde, lieu d'arrivée et son choix) : sa carte postale en miniature, son nom
// choisi, ses habitants (et « complet ») ; attrs : l'état du bouton (lieu affiché, lieu choisi).
const lieuContenu = i =>
  `<span class="pic">${carteZone(i, true)}</span><span><b>${esc(nomDuLieu(S, i))}</b><small>${habitantsLieu(i)}</small></span>`;
const lieuLigne = (i, attrs = '') => `<button class="lieu-l" data-lieu="${i}" ${attrs}>${lieuContenu(i)}</button>`;
// Choisir un lieu (fiche 18 ; écran du nom et fiche d'un animal) : la liste des lieux possibles L, cachée d'abord, le lieu
// actuel z en tête (une seule fois), marqué comme choisi. Chaque lieu possible a un nom à montrer (un lieu tout juste
// ouvert : le nom qui lui sera proposé).
const listeLieux = (z, L) => {
  L.forEach(i => proposeLieu(S, i));
  return `<div class="lieux" id="lieux" hidden>${[z]
    .concat(L.filter(i => i !== z))
    .map(i => lieuLigne(i, `aria-pressed="${i === z}"`))
    .join('')}</div>`;
};
// Le bouton (id) ouvre ou ferme la liste ; ouverte, elle prend la place de l'élément cache (s'il y en a un) et tient
// à l'écran, au-dessus du bouton du bas ; un toucher sur un lieu la referme et appelle choisi(i), sans redessiner la
// page (un nom tapé reste).
function bindListeLieux(id, choisi, cache) {
  const ouvre = on => {
    $('lieux').hidden = !on;
    if (cache) $(cache).hidden = on;
    $(id).setAttribute('aria-expanded', on);
    if (on) $('lieux').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  $(id).onclick = () => ouvre($('lieux').hidden);
  $('lieux')
    .querySelectorAll('[data-lieu]')
    .forEach(
      b =>
        (b.onclick = () => {
          $('lieux')
            .querySelectorAll('[data-lieu]')
            .forEach(c => c.setAttribute('aria-pressed', c === b));
          ouvre(false);
          choisi(+b.dataset.lieu);
        })
    );
}
// « Son foyer : » (fiche 18 ; écran du nom et fiche d'un animal, fiche 23) : le lieu z comme dans la liste des lieux
// (petite image, nom, habitants) et, à droite sur sa carte, « Changer » s'il y a d'autres lieux possibles dans L ; la
// liste prend alors la place de la carte, un toucher choisit (choisi(i), bindFoyer).
const blocFoyer = (z, L) => {
  const autres = L.some(i => i !== z);
  return `<div class="lieuchoix"><p class="foyer">${SAC.lieu}</p><div class="lieu-l" id="foyerL"><span class="contenu" id="foyerC">${lieuContenu(z)}</span>${
    autres ? `<button class="btn alt" id="lieuBtn" aria-expanded="false">${SAC.changer}</button>` : ''
  }</div>${autres ? listeLieux(z, L) : ''}</div>`;
};
function bindFoyer(choisi) {
  if ($('lieuBtn')) bindListeLieux('lieuBtn', choisi, 'foyerL');
}
// Les lieux du monde w (fiche 18), sanctuaires compris, ouverte depuis la bascule : un moment à part. Un toucher affiche le
// lieu sur la carte, avec tout ce qu'a le lieu en cours (voirLieu, monde.js).
function lieux(w) {
  page({
    title: LIEUX_TITRE,
    html: () =>
      `<div class="lieux">${S.zones
        .map((z, i) => i)
        .filter(i => S.zones[i].w === w)
        .map(i => lieuLigne(i, `aria-current="${i === zoneVue()}"`))
        .join('')}</div>`,
    bind: () =>
      $$('[data-lieu]').forEach(
        b =>
          (b.onclick = () => {
            voirLieu(+b.dataset.lieu);
            home();
          })
      )
  });
}
// Nommer un lieu (fiche 10) : sa carte postale, une phrase d'introduction s'il y en a une (intro), et le composant de
// nom commun (nom proposé d'office, définitif) ; le bouton (Suivant, Créer mon monde, C'est parti !) enregistre le nom,
// puis suite().
function nomLieu(i, bouton, suite, intro) {
  const nom = proposeLieu(S, i);
  return {
    title: LIEU.titre,
    cls: 'aere',
    must: true,
    html: () =>
      `<div class="postcard mini"><div class="pic lieu">${carteZone(i)}</div></div>${intro ? `<p class="congrats-p">${phrases(intro)}</p>` : ''}${nameField(null, nom)}`,
    foot: () => `<button class="btn wide" id="lieuNom">${bouton}</button>`,
    bind: () => {
      bindName();
      // Un nom déjà donné d'office (ancienne partie) se garde ou se change : la personne ne l'a encore jamais vu.
      $('lieuNom').onclick = () => {
        const n = takeName(null, S.zones[i]);
        if (!n) return;
        nommerLieu(S, i, n);
        save();
        suite();
      };
    }
  };
}
// Fête d'un sanctuaire (règles §9, fiche 10), après toute la soirée, pour chaque sanctuaire qui l'attend :
// « Félicitations ! » (la carte postale, son feu d'artifice et le bonus en grand, le tout sans défiler), « Un nouveau sanctuaire ! »,
// puis le nom du nouveau lieu et « C'est parti ! ». fin() vient après la dernière (retour au monde, dans ce lieu).
const texteLieu = (t, i, n) =>
  phrases(esc(t.replace('{n}', n).replace('{dans}', dansLieu(S, i)).replace('{lieu}', S.zones[i].n)));
// Pages de la fête marquées fete : les bulles du compagnon attendent qu'elle soit finie (enFete, bulles.js).
function fetes(fin) {
  const l = aFeter(S);
  if (!l.length) {
    fin();
    if (!tOn) nextToast();
    return;
  }
  pages.length = 0;
  vue = null;
  page(feteSanctuaire(l[0], () => fetes(fin)));
}
function feteSanctuaire(i, suite) {
  const n = peuple(S, i);
  return {
    title: SANCT.bravo,
    cls: 'aere',
    must: true,
    fete: true,
    html: () =>
      `<div class="fete-s"><div class="postcard mini"><div class="pic lieu">${carteZone(i)}</div></div><svg class="lib free feu" viewBox="-40 -60 80 66"><g>${fireworks()}</g></svg></div><div><p class="congrats-p">${texteLieu(SANCT.sauves, i, n)}</p><p class="note">${texteLieu(SANCT.revenir, i, n)}</p></div><p class="total bonus">${gain(COINS.sanct)}</p>`,
    foot: () => `<button class="btn wide" id="sanctOk">Suivant</button>`,
    bind: () =>
      ($('sanctOk').onclick = () => {
        mesurer('sanctuaire');
        page(nouveauLieu(lieuSuivant(S, i), suite), true);
      })
  };
}
// Le nouveau lieu : « Un nouveau sanctuaire ! » en grand (trop long pour un titre de page sur une ligne), sa carte,
// cadeau de bienvenue déjà posé ; puis son nom, et « C'est parti ! » mène au monde, dans ce lieu.
function nouveauLieu(j, suite) {
  return {
    title: '',
    cls: 'aere',
    must: true,
    fete: true,
    html: () =>
      `<p class="congrats">${phrases(SANCT.nouveau)}</p><div class="postcard mini"><div class="pic lieu">${carteZone(j)}</div></div><p class="congrats-p">${phrases(SANCT.arrivee)}</p>`,
    foot: () => `<button class="btn wide" id="zoneOk">Suivant</button>`,
    bind: () =>
      ($('zoneOk').onclick = () =>
        page(
          {
            ...nomLieu(j, SANCT.parti, () => {
              S.world = S.zones[j].w;
              suite();
            }),
            fete: true
          },
          true
        ))
  };
}
// Hors soirée : un sanctuaire qui attend sa fête (app fermée pendant la fête), ou une partie commencée avant la fiche 05
// dont une zone a déjà sa cible (elle devient un sanctuaire, tous ses animaux y restent) : la fête s'ouvre d'elle-même.
function feteDue() {
  if (pages.length || S.soiree || S.guide) return false;
  const w = sanctuaireDu(S),
    de = S.coins;
  if (w) {
    fermerZone(S, w);
    save();
  }
  if (!aFeter(S).length) return false;
  fetes(() => {
    render();
    home();
    cagnotte(de);
  });
  return true;
}
