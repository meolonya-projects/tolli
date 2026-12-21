// Objets (fiches 18 et 22) : Boutique (Vêtements, Décors, Nourriture) puis Mon sac (Décors, Vêtements), en marque-pages
// posés sur une feuille blanche ; la page d'un objet (toute la carte du lieu pour le poser, ses couleurs, le prix) ; le
// panneau de nourriture de la fiche d'un animal.
const decName = t => EXCL[t] || (decorBoutique(t) || [0, t])[1];
const coin = px => `<i class="coin" style="width:${px}px;height:${px}px"></i>`;
const coinI = coin(13);
// Pièces en pastille (fiche 22) : en haut à droite d'Objets et de la page d'un objet (barre du haut, pages.js : bourse),
// et dans le panneau de nourriture.
const bourseP = (attrs = '') =>
  `<span class="bourse-p" ${attrs} aria-label="${nb(S.coins, MOTS.piece)}">${coin(20)}<b>${S.coins}</b></span>`;
// Un décor en vignette, posé sur son petit pré par cadrerSurPre (pages.js) une fois affiché.
// Une nourriture de la mer (mangée seulement par des animaux du lagon) : sur le fond du lagon, après celles de la terre ;
// une nourriture des deux mondes (flocons : le chat et des poissons) reste avec celles de la terre.
const nourritureMer = f => !Object.values(SPEC).some(x => x.food === f && x.w !== 'lagon');
const nourrImg = f => `<svg viewBox="-12 -12 24 24" class="nourr"><g>${PICTO.nourriture[f]}</g></svg>`;
// Un objet sur son petit pré (pré ou lagon et sable), comme les amis de la fiche d'un animal (fa-pre, fa-ami).
const couleurNom = (t, c) => (COULEURS_DECOR[t] ? cap(COULEURS_DECOR[t][c || 0].n) : '');
// Rayon d'un décor de la Boutique (DECOR, data.js : 4e champ) ; un cadeau ou un décor de palier n'en a pas.
const rayonDe = t => (decorBoutique(t) || [])[3];
const rayonsDu = (w, L) => RAYONS[w].filter(([k]) => L.some(t => rayonDe(t) === k));
// Boutique, Décors : une carte par décor (l'objet sur son pré, son nom, son prix ; pas de ✓ : un objet se rachète autant
// qu'on veut, retour du 3/12) ; un toucher ouvre sa page.
const caseDecor = t =>
  `<button type="button" class="fa-ami obj" data-d="${t}">${surPre(decorImg(t), decorWorld(t) === 'lagon')}<b>${decName(t)}</b><span class="prix">${coinI}${prixDecor(t)}</span></button>`;
// Nourriture (Boutique, panneau de la fiche d'un animal) : la friandise sur le fond de son monde, son stock en pastille
// (« ×3 »), son nom, et le prix dans le bouton vert : un toucher en achète une.
const caseNourriture = f =>
  `<div class="fa-ami obj">${surPre(nourrImg(f), nourritureMer(f))}${S.food[f] ? `<em class="stock" aria-label="${S.food[f]} ${OBJETS.enStock}">×${S.food[f]}</em>` : ''}<b>${cap(FOOD[f])}</b><button type="button" class="acheter-p" data-f="${f}" aria-label="${OBJETS.acheter} : ${nb(prixNourriture(f), MOTS.piece)}"${S.coins < prixNourriture(f) ? ' disabled' : ''}>${coin(20)}${prixNourriture(f)}</button></div>`;
// Les nourritures montrées : celles des animaux, celles en stock et celles du monde affiché ; la terre d'abord.
function nourritures() {
  const used = new Set(S.animals.map(a => SPEC[a.t].food));
  Object.keys(FOOD).forEach(f => S.food[f] && used.add(f));
  return Object.keys(FOOD)
    .filter(f => used.has(f) || Object.values(SPEC).some(s => s.w === S.world && s.food === f))
    .sort((x, y) => nourritureMer(x) - nourritureMer(y));
}
// Décors groupés par rayon (titre de chaque rayon), ou le seul rayon choisi par le filtre.
// Groupes : [[clé, titre]] de ceux qui ont des objets ; groupeDe : le groupe d'un objet. Aussi pour les vêtements (zones).
const parGroupe = (groupes, L, filtre, groupeDe, caseDe) =>
  groupes
    .filter(([k]) => filtre === 'tous' || k === filtre)
    .map(
      ([k, n]) =>
        `${filtre === 'tous' ? `<h4 class="rayon-t">${n}</h4>` : ''}<div class="fa-amis objets">${L.filter(
          x => groupeDe(x) === k
        )
          .map(caseDe)
          .join('')}</div>`
    )
    .join('');
const parRayon = (w, L, filtre, caseDe) =>
  parGroupe(filtre === 'tous' ? rayonsDu(w, L) : RAYONS[w], L, filtre, rayonDe, caseDe);
// Ligne sous les catégories : le nombre d'objets à gauche, le filtre des rayons à droite (« Tous les rayons ») ;
// ligneChoix, pages.js.
const ligneFiltre = (n, w, L, filtre) =>
  ligneChoix(nb(n, MOTS.decor), OBJETS.rayon, [['tous', OBJETS.tous]].concat(rayonsDu(w, L)), filtre);
/* ---- Vêtements du compagnon (fiche 26, partie B ; maquettes validées le 19/12) ---- */
// Un vêtement seul dans sa case, centré (retour du 19/12) par cadrerVet une fois affiché.
const vetImg = (k, c) =>
  `<svg class="vet-seul" viewBox="-19 -19 31 31"><g>${VET_DESSIN.seul(vetement(k).z, k, c)}</g></svg>`;
// Centré dans les deux sens, dans un cadre d'au moins 30 (un petit objet reste petit) ; ce qui est découpé dans un corps
// invisible (couverture, cape) ne compte pas : sans rien d'autre, le cadre fixe de vetImg reste.
function cadrerVet(svg) {
  const g = svg.firstElementChild,
    cl = g.querySelectorAll('[clip-path]');
  cl.forEach(o => (o.style.display = 'none'));
  const b = g.getBBox();
  cl.forEach(o => (o.style.display = ''));
  if (!b.width) return;
  const w = Math.max(b.width + 4, b.height + 4, 30);
  svg.setAttribute('viewBox', `${r2(b.x + b.width / 2 - w / 2)} ${r2(b.y + b.height / 2 - w / 2)} ${r2(w)} ${r2(w)}`);
}
// Le compagnon en grand, sur son pré, qui porte hab (essai de la page d'un vêtement, cabine d'essayage) ; sans scaphandre,
// pour bien voir ce qu'on essaie.
const compagnonHabille = (hab, grand) =>
  `<div class="apercu-comp${grand ? ' grand' : ''}">${surPre(surDessin(artOf(comp(S), 'assis', { hab, casque: false })))}</div>`;
// Boutique › Vêtements : le nombre de vêtements et un filtre par zone (et « Noël » pendant le kit), groupés par zone ;
// chaque vêtement seul sur son petit pré, dans sa première couleur en vente, son prix dessous ; un toucher ouvre sa page.
const groupeVet = v => (v.kit ? 'noel' : v.z);
const groupesVet = L => ZONES_VET.concat([['noel', VET_TXT.noel]]).filter(([k]) => L.some(v => groupeVet(v) === k));
const caseVet = v =>
  `<button type="button" class="fa-ami obj" data-vet="${v.k}">${surPre(vetImg(v.k, couleursEnVenteDe(S, v)[0]))}<b>${v.n}</b><span class="prix">${coinI}${prixVet(v.k)}</span></button>`;
function vetementsBoutique(filtre) {
  const L = vetementsEnVente(S),
    G = groupesVet(L);
  return (
    ligneChoix(
      nb(L.filter(v => filtre === 'tous' || groupeVet(v) === filtre).length, MOTS.vet),
      VET_TXT.zone,
      [['tous', VET_TXT.toutes]].concat(G),
      filtre
    ) + parGroupe(G, L, filtre, groupeVet, caseVet)
  );
}
// Mon sac › Vêtements, la cabine d'essayage : le compagnon en grand avec ce qu'il porte, un filtre par zone, ses
// vêtements seuls (le nom de leur couleur dessous) ; un toucher le lui met aussitôt (case bordée de vert), un autre
// l'enlève, sans rien à valider (retour du 19/12).
function cabineHtml(zone) {
  const L = mesVets(S);
  if (!L.length) return `<p class="note">${SAC.vide}</p>`;
  return `${compagnonHabille(habDe(S))}${onglets([['tout', VET_TXT.tout]].concat(ZONES_VET), zone, 'zone', 'cats zones')}<div class="fa-amis objets">${L.filter(
    ([k]) => zone === 'tout' || vetement(k).z === zone
  )
    .map(
      ([k, c]) =>
        `<button type="button" class="fa-ami obj${porte(S, k, c) ? ' sel' : ''}" aria-pressed="${porte(S, k, c)}" data-essai="${k}|${c}">${surPre(vetImg(k, c))}<b>${nomVet(k)}<small>${COULEURS_VET[c].n}</small></b></button>`
    )
    .join('')}</div>`;
}
const nomVet = k => vetement(k).n;
function boutiqueHtml(k, filtre) {
  if (k === 'vet') return vetementsBoutique(filtre);
  if (k === 'food') return `<div class="fa-amis objets">${nourritures().map(caseNourriture).join('')}</div>`;
  const w = S.world,
    L = enVente(S, w).map(d => d[0]),
    n = filtre === 'tous' ? L.length : L.filter(t => rayonDe(t) === filtre).length;
  return ligneFiltre(n, w, L, filtre) + parRayon(w, L, filtre, caseDecor);
}
// Mon sac, onglet Décors, pour le monde affiché seulement (retour du 28/11) : le nombre de décors et le filtre ; puis les
// décors à poser (sortis, cadeaux : « Poser » ouvre leur page) et les décors posés, lieu par lieu (nom choisi du lieu), le
// lieu affiché sur la carte en premier (partie 3) ; un décor posé est plus pâle, son « Ranger » clair bordé (partie 3).
// Le filtre garde les décors de ce rayon (un cadeau, sans rayon, seulement avec « Tous les rayons »).
const caseSac = (t, c, geste, attrs, pose) =>
  `<div class="fa-ami obj${pose ? ' pose' : ''}">${surPre(decorImg(t, c), decorWorld(t) === 'lagon')}<b>${decName(t)}${couleurNom(t, c) ? `<small>${couleurNom(t, c)}</small>` : ''}</b><button type="button" class="geste-p${pose ? ' alt' : ''}" ${attrs}>${geste}</button></div>`;
function sacHtml(k, filtre, cabine) {
  if (k === 'vet') return cabineHtml(cabine.zone);
  const c = sacContenu(S, S.world, zoneVue()),
    garde = t => filtre === 'tous' || rayonDe(t) === filtre,
    tous = c.ranges
      .map(d => d.t)
      .concat(
        c.cadeaux.map(x => x.t),
        ...c.lieux.map(l => l.decors.map(d => d.t))
      ),
    ranges = c.ranges.filter(d => garde(d.t)),
    cadeaux = c.cadeaux.filter(x => garde(x.t)),
    lieux = c.lieux.map(l => ({ i: l.i, decors: l.decors.filter(d => garde(d.t)) })).filter(l => l.decors.length),
    n = ranges.length + cadeaux.length + lieux.reduce((t, l) => t + l.decors.length, 0);
  if (!tous.length) return `<p class="note">${SAC.vide}</p>`;
  const grille = l => `<div class="fa-amis objets">${l.join('')}</div>`;
  return `${ligneFiltre(n, S.world, tous, filtre)}${
    ranges.length + cadeaux.length
      ? `<h4 class="rayon-t">${SAC.aPoser}</h4>${grille(
          ranges
            .map(d => caseSac(d.t, d.c, SAC.poser, `data-poser="${d.id}"`))
            .concat(cadeaux.map(({ t, i }) => caseSac(t, 0, SAC.poser, `data-tr="${i}"`)))
        )}`
      : ''
  }${lieux.map(l => `<h4 class="rayon-t">${esc(nomDuLieu(S, l.i))}</h4>${grille(l.decors.map(d => caseSac(d.t, d.c, SAC.ranger, `data-ranger="${d.id}"`, 1)))}`).join('')}`;
}
// Objets : une section du menu, ouverte sur la Boutique, onglet Décors (fiche 18, partie 3). En haut, « Boutique » et
// « Mon sac » en marque-pages (rayon) ; sur la feuille blanche, les catégories en pastilles avec leur picto (tab), puis
// le contenu. Les pièces en haut à droite (fiche 22).
const CAT_PICTO = {
  decor: () => `<svg viewBox="-32 -40 64 48"><g>${decorArt('arbre', 0)}</g></svg>`,
  food: () => `<svg viewBox="-12 -12 24 24"><g>${PICTO.nourriture.pommes}</g></svg>`,
  vet: () => `<svg viewBox="-13 -29 26 26"><g>${VET_DESSIN.seul('tete', 'bonnet', 'foret')}</g></svg>`
};
// merci : ouverte par la bulle des cadeaux (invitationVet, bulles.js), le compagnon dit merci au premier vêtement mis.
function shop(rayon = 'boutique', tab = 'decor', merci = false) {
  let filtre = 'tous';
  // La cabine d'essayage (Mon sac › Vêtements) : la zone filtrée.
  const cabine = { zone: 'tout' };
  const cats = () => (rayon === 'sac' ? SAC.ongletsSac : SAC.ongletsBoutique);
  const p = {
    title: MENU.find(m => m[0] === 'shop')[1],
    sec: 'shop',
    bourse: true,
    html: () => {
      if (!cats().some(t => t[0] === tab)) tab = 'decor';
      return `${onglets(
        SAC.onglets.map(([k, n]) => [k, `${OBJETS_ICO[k]}<span>${n}</span>`]),
        rayon,
        'rayon',
        'marque-pages'
      )}<div class="feuille">${onglets(
        cats().map(([k, n]) => [k, `<span class="pi">${CAT_PICTO[k]()}</span><span>${n}</span>`]),
        tab,
        'tab',
        'cats'
      )}${rayon === 'sac' ? sacHtml(tab, filtre, cabine) : boutiqueHtml(tab, filtre)}</div>`;
    },
    bind: () => {
      bindOnglets(k => {
        rayon = k;
        tab = 'decor';
        filtre = 'tous';
        redraw(p);
      }, 'rayon');
      bindOnglets(z => ((cabine.zone = z), redraw(p)), 'zone');
      $$('[data-essai]').forEach(
        b =>
          (b.onclick = () => {
            const [k, c] = b.dataset.essai.split('|'),
              met = !porte(S, k, c);
            met ? porterVet(S, k, c) : retirerVet(S, k);
            save();
            render(); // il se promène habillé ainsi sur la carte
            redraw(p);
            if (met && merci) toast(VET_TXT.merci);
            if (met) merci = false;
          })
      );
      $$('svg.vet-seul').forEach(cadrerVet);
      $$('.apercu-comp svg.sur-pre').forEach(cadrerSurPre);
      $$('[data-vet]').forEach(b => (b.onclick = () => vetPage(b.dataset.vet)));
      bindOnglets(k => {
        tab = k;
        filtre = 'tous';
        cabine.essai = Object.assign({}, habDe(S));
        redraw(p);
      });
      if ($('filtre'))
        $('filtre').onchange = e => {
          filtre = e.target.value;
          redraw(p);
        };
      $$('.objets svg.sur-pre').forEach(cadrerSurPre);
      $$('.objets svg:not(.sur-pre):not(.vet-seul), .cats .pi svg').forEach(s =>
        cadrerDessin(s, s.classList.contains('nourr') ? 0.32 : 0.12)
      );
      $$('[data-d]').forEach(b => (b.onclick = () => objetPage(b.dataset.d)));
      $$('[data-poser]').forEach(b => (b.onclick = () => objetPage(null, { id: +b.dataset.poser })));
      $$('[data-tr]').forEach(b => (b.onclick = () => objetPage(null, { tr: +b.dataset.tr })));
      $$('[data-ranger]').forEach(
        b =>
          (b.onclick = () => {
            rangerDecor(S, +b.dataset.ranger);
            save();
            render();
            redraw(p);
            toast(SAC.range);
          })
      );
      $$('[data-f]').forEach(
        b =>
          (b.onclick = () => {
            if (!buyFood(S, b.dataset.f)) return;
            save();
            redraw(p);
          })
      );
    }
  };
  page(p);
}
// Page d'un objet (fiche 22) : son nom sur le panneau en bois, ses couleurs en vente, puis
// tout le lieu, des collines au bas du pré, qui prend la hauteur restante (rien à faire défiler) ; l'objet y est déjà
// posé, entouré de pointillés blancs : un toucher sur le lieu l'y déplace. En bas, le lieu choisi (une liste qui se
// déroule vers le haut s'il y a plusieurs sanctuaires dans ce monde) et le prix : un toucher l'achète et le pose là.
// Depuis Mon sac (o.id : un décor sorti ; o.tr : un cadeau), la même page, avec « Poser » à la place du prix et sa seule
// couleur.
const APERCU_H = 300 + ROAM;
// Commun aux pages d'un objet et d'un vêtement : le panneau en bois du nom ; la rangée des couleurs ([clé, image, nom],
// la choisie entourée de sauge ; plus de 3 : elles défilent, des points dessous) ; un nom long rétrécit pour que le
// panneau tienne entre Retour et Fermer (comme sur la fiche d'un animal).
const enseigne = nom =>
  `<div class="fa-enseigne" aria-hidden="true"><span class="cordes"><i></i><i></i></span><h2>${nom}</h2></div>`;
const rangeeCouleurs = (L, choisie) =>
  `<div class="couleurs${L.length > 3 ? ' defile' : ''}">${L.map(([k, img, n]) => `<button type="button" class="coul" aria-pressed="${k === choisie}" data-coul="${k}">${img}<b>${n}</b></button>`).join('')}</div>${
    L.length > 3 ? `<div class="points-c" aria-hidden="true">${L.map(() => '<i></i>').join('')}</div>` : ''
  }`;
// Plus de 3 couleurs : les points verts disent celles qu'on voit (la dernière à moitié cachée ne compte pas) ; la rangée
// garde sa place quand la page se redessine (etat.defileC).
function lierEnseigneCouleurs(etat) {
  const rang = document.querySelector('#pgBody .couleurs.defile');
  if (rang) {
    const pts = rang.nextElementSibling.children,
      vus = () => {
        const r = rang.getBoundingClientRect(),
          fin = rang.scrollLeft + rang.clientWidth >= rang.scrollWidth - 2; // au bout : plus de fondu à droite
        rang.classList.toggle('fin', fin);
        [...rang.children].forEach((b, i) => {
          const q = b.getBoundingClientRect();
          pts[i].classList.toggle('vu', q.left >= r.left - 2 && q.right <= r.right - (fin ? 0 : 20));
        });
      };
    rang.scrollLeft = etat.defileC || 0;
    rang.onscroll = () => ((etat.defileC = rang.scrollLeft), vus());
    vus();
  }
  const nom = document.querySelector('#pgBody .fa-enseigne h2');
  for (let k = 28; nom.scrollWidth > nom.clientWidth && k > 19;) nom.style.fontSize = --k + 'px';
}
function objetPage(t, o = {}) {
  const sorti = o.id != null && S.decor.find(d => d.id === o.id);
  if (sorti) t = sorti.t;
  if (o.tr != null) t = S.tresors[o.tr];
  if (!t) return;
  const w = decorWorld(t),
    achat = o.id == null && o.tr == null,
    L = S.zones.map((x, i) => i).filter(i => S.zones[i].w === w),
    autres = L.length > 1;
  let c = sorti ? sorti.c || 0 : 0,
    z = L.includes(zoneVue()) ? zoneVue() : S.zone[w],
    pos = [180, w === 'ferme' ? 250 : 300],
    defile = 0; // le lieu défilé dans son cadre, gardé quand la page se redessine (choix d'une couleur, d'un lieu)
  const etat = { defileC: 0 }; // de même, la rangée des couleurs quand elle défile
  const couleurs = () => (achat ? couleursEnVente(t, aujourdhui(S), S.kitTest) : COULEURS_DECOR[t] ? [c] : []);
  const objetSVG = () =>
    `<g id="objPose" transform="translate(${pos[0]} ${pos[1]})"><circle cy="-22" r="44" fill="transparent"/><ellipse rx="34" ry="11" fill="none" stroke="#fffdf9" stroke-width="2.5" stroke-dasharray="6 5"/>${aTaille(TAILLE_DECOR[t], decorArt(t, c))}</g>`;
  const P = {
    title: decName(t),
    enseigne: true,
    bourse: true,
    html: () => `${enseigne(decName(t))}
${rangeeCouleurs(
  couleurs().map(i => [i, surPre(decorImg(t, i), w === 'lagon'), couleurNom(t, i)]),
  c
)}
<div class="apercu"><svg viewBox="0 0 360 ${APERCU_H}" id="apercu" role="img" aria-label="${OBJETS.aide}">${suffixeIds(carteSVG(z, CARTE_H), '-ap')}${objetSVG()}</svg></div>`,
    foot: () =>
      `<div class="pied-obj">${autres ? listeLieux(z, L) : ''}<button type="button" class="lieu-mini" id="lieuObj"${autres ? ' aria-expanded="false"' : ' disabled'}><span class="pic">${carteZone(z, true)}</span><b>${esc(nomDuLieu(S, z))}</b>${autres ? '<i class="chev" aria-hidden="true"></i>' : ''}</button>${
        achat
          ? `<button class="btn prix-btn" id="objOk" aria-label="${OBJETS.acheter} : ${nb(prixDecor(t), MOTS.piece)}"${S.coins < prixDecor(t) ? ' disabled' : ''}>${coin(22)}<b>${prixDecor(t)}</b></button>`
          : `<button class="btn prix-btn" id="objOk">${SAC.poser}</button>`
      }</div>`,
    bind: () => {
      $$('.couleurs svg.sur-pre').forEach(cadrerSurPre);
      $$('[data-coul]').forEach(b => (b.onclick = () => ((c = +b.dataset.coul), redraw(P))));
      lierEnseigneCouleurs(etat);
      if (autres) bindListeLieux('lieuObj', i => ((z = i), redraw(P)));
      // Le lieu, en entier sur toute la largeur, dans un cadre qui prend la hauteur qui reste au-dessus du pied (mesuré page
      // remise en haut : sa taille ne change plus ensuite) ; s'il est plus haut que le cadre, il y défile (retour du 3/12 :
      // le bas du pré doit rester accessible sur un petit téléphone).
      const ap = $('apercu'),
        cadre = ap.parentNode,
        feuille = $('page');
      feuille.scrollTop = 0;
      cadre.style.height = ap.getBoundingClientRect().height + 'px';
      const trop = feuille.scrollHeight - feuille.clientHeight;
      if (trop > 0) cadre.style.height = Math.max(120, cadre.clientHeight - trop) + 'px';
      cadre.scrollTop = defile;
      cadre.onscroll = () => (defile = cadre.scrollTop);
      // Un toucher sur le lieu y pose l'objet ; un glissé qui part de l'objet le déplace (seulement là où il peut aller),
      // un glissé ailleurs fait défiler le lieu.
      const objet = $('objPose'),
        placer = e => {
          const q = pt(e, ap);
          if (!canPlace(w, q.x, q.y)) return;
          pos = [Math.round(q.x), Math.round(q.y)];
          objet.setAttribute('transform', `translate(${pos[0]} ${pos[1]})`);
        };
      let tient = false,
        glisse = false;
      ap.onclick = e => !glisse && placer(e);
      ap.onpointerdown = () => (glisse = false);
      // Le doigt posé sur l'objet ne fait pas défiler le lieu.
      objet.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
      objet.onpointerdown = e => {
        tient = true;
        try {
          ap.setPointerCapture(e.pointerId);
        } catch (_) {}
      };
      ap.onpointermove = e => {
        if (!tient) return;
        glisse = true;
        placer(e);
        // Près du bord du cadre, le lieu défile pour suivre l'objet.
        const r = cadre.getBoundingClientRect();
        if (e.clientY > r.bottom - 36) cadre.scrollTop += 8;
        else if (e.clientY < r.top + 36) cadre.scrollTop -= 8;
      };
      // Le clic qui suit un glissé ne repose pas l'objet (glisse, remis à zéro au geste suivant) ; un toucher sur l'objet
      // lui-même (pas de clic au doigt, le défilement y est bloqué) le pose là aussi.
      ap.onpointerup = ap.onpointercancel = e => {
        if (tient && !glisse && e.type === 'pointerup') placer(e);
        tient = false;
      };
      $('objOk').onclick = () => {
        if (achat && S.coins < prixDecor(t)) return;
        placeDecor(
          S,
          achat ? { t, c, p: prixDecor(t) } : sorti ? { t, p: 0, id: sorti.id } : { t, p: 0, tr: o.tr },
          pos[0],
          pos[1],
          z
        );
        save();
        voirLieu(z);
        home();
        render(); // la carte se redessine avec le nouveau décor, même si le lieu affiché ne change pas
        missionDone('decor');
      };
    }
  };
  page(P);
}
// Page d'un vêtement (fiche 26 B ; maquette validée le 19/12) : son nom sur le panneau en bois, ses couleurs (le vêtement
// seul : celles en vente et celles déjà à soi), puis le compagnon en grand qui l'essaie avec ce qu'il porte déjà ; toucher
// une couleur change l'essai. En bas, le prix : un toucher achète la couleur et la lui met ; déjà à soi : « Porter » ou
// « Retirer ».
// cadeau : la couleur offerte, quand la page est ouverte par la bulle des cadeaux (invitationVet, bulles.js) : « Porter »
// ramène alors sur la carte, où le compagnon dit merci (retour du 19/12).
function vetPage(k, cadeau) {
  const v = vetement(k),
    couleurs = () => [
      ...new Set(
        couleursEnVenteDe(S, v).concat(
          mesVets(S)
            .filter(e => e[0] === k)
            .map(e => e[1])
        )
      )
    ],
    etat = { defileC: 0 };
  let c = cadeau || couleurs().find(x => porte(S, k, x)) || couleurs()[0];
  const P = {
    title: v.n,
    enseigne: true,
    bourse: true,
    html: () => `${enseigne(v.n)}
${rangeeCouleurs(
  couleurs().map(x => [x, surPre(vetImg(k, x)), COULEURS_VET[x].n]),
  c
)}
${compagnonHabille(Object.assign({}, habDe(S), { [v.z]: [k, c] }), true)}`,
    foot: () =>
      `<div class="pied-obj">${
        aVet(S, k, c)
          ? `<button class="btn wide" id="vetOk">${porte(S, k, c) ? VET_TXT.retirer : VET_TXT.porter}</button>`
          : `<button class="btn prix-btn wide" id="vetOk" aria-label="${OBJETS.acheter} : ${nb(prixVet(k), MOTS.piece)}"${S.coins < prixVet(k) ? ' disabled' : ''}>${coin(22)}<b>${prixVet(k)}</b></button>`
      }</div>`,
    bind: () => {
      $$('svg.vet-seul').forEach(cadrerVet);
      $$('.apercu-comp svg.sur-pre').forEach(cadrerSurPre);
      $$('[data-coul]').forEach(b => (b.onclick = () => ((c = b.dataset.coul), redraw(P))));
      lierEnseigneCouleurs(etat);
      $('vetOk').onclick = () => {
        if (aVet(S, k, c)) porte(S, k, c) ? retirerVet(S, k) : porterVet(S, k, c);
        else if (!acheterVet(S, k, c)) return;
        save();
        render(); // il se promène habillé ainsi sur la carte
        if (cadeau && porte(S, k, cadeau)) return (fermer(), toast(VET_TXT.merci));
        redraw(P);
      };
    }
  };
  page(P);
}
// Nourrir depuis la fiche d'un animal, stock vide (fiche 22) : un panneau par-dessus la fiche, avec sa seule nourriture
// (la même carte que dans la Boutique) ; chaque toucher sur le prix en achète une ; « Fermer » ou un toucher sur le
// voile ramène à la fiche (fini : elle se redessine, le stock à jour).
function panneauNourriture(f, nom, fini) {
  const d = document.createElement('div');
  d.className = 'panneau';
  const carte = () => `<div class="fa-amis objets">${caseNourriture(f)}</div>`;
  d.innerHTML = `<div class="voile"></div><section class="feuille-bas" role="dialog" aria-label="${cap(FOOD[f])}"><div class="tete"><h3>${OBJETS.pour(cap(FOOD[f]), esc(nom))}</h3>${bourseP('id="bourseN"')}</div><div id="carteN">${carte()}</div><button type="button" class="btn alt wide" id="fermeN">${OBJETS.fermer}</button></section>`;
  document.body.appendChild(d);
  const lier = () => {
    d.querySelectorAll('svg.nourr').forEach(s => cadrerDessin(s, 0.32));
    d.querySelector('[data-f]').onclick = () => {
      if (!buyFood(S, f)) return;
      save();
      $('carteN').innerHTML = carte();
      $('bourseN').outerHTML = bourseP('id="bourseN"');
      lier();
    };
  };
  lier();
  $('fermeN').onclick = d.querySelector('.voile').onclick = () => {
    d.remove();
    fini();
  };
  $('fermeN').focus();
}
