// Objets (fiche 18) : Boutique (Vêtements, Décors, Nourriture) puis Mon sac (Décors, Vêtements).
const decName = t => EXCL[t] || (DECOR.ferme.concat(DECOR.lagon).find(d => d[0] === t) || [0, t])[1];
const coinI = '<i class="coin" style="width:13px;height:13px"></i>';
const placeMode = pl => {
  placing = pl;
  home();
  $('place').classList.add('on');
};
// Une carte d'objet (boutique, sac) : attributs du bouton, dessin, nom, ligne du dessous ; cls : classe en plus (pose).
const objet = (attrs, art, n, ligne, cls = '') =>
  `<button class="item${cls && ' ' + cls}" ${attrs}>${art}<b>${n}</b><span>${ligne}</span></button>`;
const decorImg = (t, vb = '-32 -40 64 48') => `<svg viewBox="${vb}">${decorArt(t)}</svg>`;
// Geste d'une carte du sac, en pastille : « Poser » sauge plein ; « Ranger » (cls alt) clair bordé (partie 3).
const geste = (t, cls = '') => `<i class="geste${cls && ' ' + cls}">${t}</i>`;
// Vêtements du compagnon : exemples d'essai (VETEMENTS_ESSAI), ni achetables ni portés ; les mêmes dans le sac et la
// boutique.
const vetementsHtml = () =>
  `<div class="shop">${VETEMENTS_ESSAI.map(v => objet('disabled', `<svg viewBox="-20 -18 40 32">${VET_ART[v.k]}</svg>`, v.n, SAC.essai)).join('')}</div>`;
// Boutique : onglet Décors, Nourriture ou Vêtements.
function boutiqueHtml(k) {
  const w = S.world;
  if (k === 'vet') return vetementsHtml();
  if (k === 'food') {
    const used = new Set(S.animals.map(a => SPEC[a.t].food));
    Object.keys(FOOD).forEach(f => {
      if (S.food[f]) used.add(f);
    });
    const foods = Object.keys(FOOD).filter(
      f => used.has(f) || Object.values(SPEC).some(s => s.w === w && s.food === f)
    );
    return `<p class="note">Un plaisir, jamais une obligation.</p><div class="shop">${foods
      .map(k => {
        const f = FOOD[k];
        return objet(
          `data-f="${k}" ${S.coins < f[1] ? 'disabled' : ''}`,
          `<svg viewBox="-12 -12 24 24" style="width:40px;height:40px"><circle r="9" fill="${f[2]}"/><circle cx="-3" cy="-3" r="2.5" fill="#fff" opacity=".45"/></svg>`,
          cap(f[0]),
          `${coinI}${f[1]} · stock ${S.food[k] || 0}`
        );
      })
      .join('')}</div>`;
  }
  return `<div class="shop">${DECOR[w].map(([t, n, pr]) => objet(`data-d="${t}" data-p="${pr}" data-n="${n}" ${S.coins < pr ? 'disabled' : ''}`, decorImg(t, '-32 -36 64 44'), n, `${coinI}${pr}`)).join('')}</div>`;
}
// Mon sac, onglet Décors, pour le monde affiché seulement (retour du 28/11) : en tête le compte ; puis les décors à
// poser (rangés, cadeaux : « Poser », dans le lieu affiché) et les décors posés, lieu par lieu (nom choisi du lieu), le
// lieu affiché sur la carte en premier (partie 3) ; un décor posé est un peu grisé, son « Ranger » clair (partie 3).
// Onglet Vêtements : les exemples d'essai.
function sacHtml(k) {
  if (k === 'vet') return vetementsHtml();
  const c = sacContenu(S, S.world, zoneVue()),
    a = c.ranges.length + c.cadeaux.length,
    n = a + c.lieux.reduce((t, l) => t + l.decors.length, 0);
  return `${enTete(n ? `${nb(n, MOTS.decor)} · ${nb(a, MOTS.range)}` : SAC.vide)}${
    a
      ? `<h4>${SAC.aPoser}</h4><div class="shop">${c.ranges
          .map(d => objet(`data-poser="${d.id}"`, decorImg(d.t), decName(d.t), geste(SAC.poser)))
          .concat(c.cadeaux.map(({ t, i }) => objet(`data-tr="${i}"`, decorImg(t), decName(t), geste(SAC.poser))))
          .join('')}</div>`
      : ''
  }${c.lieux
    .map(
      l =>
        `<h4>${esc(nomDuLieu(S, l.i))}</h4><div class="shop">${l.decors.map(d => objet(`data-ranger="${d.id}"`, decorImg(d.t), decName(d.t), geste(SAC.ranger, 'alt'), 'pose')).join('')}</div>`
    )
    .join('')}`;
}
// Gestes du sac ; refaire : redessine la page après « Ranger ».
function bindSac(refaire) {
  $$('[data-tr]').forEach(
    b =>
      (b.onclick = () => {
        const i = +b.dataset.tr,
          d = S.tresors[i];
        placeMode({ t: d, p: 0, n: decName(d), tr: i });
      })
  );
  $$('[data-ranger]').forEach(
    b =>
      (b.onclick = () => {
        rangerDecor(S, +b.dataset.ranger);
        save();
        render();
        refaire();
        toast(SAC.range);
      })
  );
  $$('[data-poser]').forEach(
    b =>
      (b.onclick = () => {
        const d = S.decor.find(e => e.id === +b.dataset.poser);
        if (d) placeMode({ t: d.t, p: 0, n: decName(d.t), id: d.id });
      })
  );
}
// Objets : une section du menu, ouverte sur la Boutique, onglet Décors (fiche 18, partie 3) ; rayon (onglets du haut :
// boutique, sac) et son onglet (tab). Le total des pièces en haut (fiche 17).
function shop(rayon = 'boutique', tab = 'decor') {
  const onglets2 = () => (rayon === 'sac' ? SAC.ongletsSac : SAC.ongletsBoutique);
  const p = {
    title: MENU.find(m => m[0] === 'shop')[1],
    sec: 'shop',
    html: () => {
      if (!onglets2().some(t => t[0] === tab)) tab = 'decor';
      return `<p class="gain"><span class="coin"></span><b>${S.coins}</b></p>${onglets(SAC.onglets, rayon, 'rayon')}${sousOnglets(onglets2(), tab)}${
        rayon === 'sac' ? sacHtml(tab) : boutiqueHtml(tab)
      }`;
    },
    bind: () => {
      bindOnglets(k => {
        rayon = k;
        tab = 'decor';
        redraw(p);
      }, 'rayon');
      bindOnglets(k => {
        tab = k;
        redraw(p);
      });
      bindSac(() => redraw(p));
      $$('[data-f]').forEach(
        b =>
          (b.onclick = () => {
            const k = b.dataset.f;
            if (!buyFood(S, k)) return;
            save();
            render();
            redraw(p);
            toast(`+1 ${FOOD[k][0]}`);
          })
      );
      $$('[data-d]').forEach(
        b =>
          (b.onclick = () => {
            const pr = +b.dataset.p;
            if (S.coins < pr) return;
            placeMode({ t: b.dataset.d, p: pr, n: b.dataset.n });
          })
      );
    }
  };
  page(p);
}
