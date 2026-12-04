// Accueil : bienvenue, compagnon, célébration, règle du jeu, habitudes.
// Bienvenue → compagnon → la règle (un écran) → habitudes (détail par catégorie) → nom du lieu → « Créer mon monde » →
// le monde.
function onboarding() {
  pages.length = 0;
  const draft = { t: 'chat', name: '' };
  page({
    title: '',
    must: true,
    cls: 'hello',
    html: () =>
      `<h1 class="app"><img src="${LOGO}" alt="${APP}"></h1><div class="hello-in"><div class="hero">${['poule', 'vache', 'saumon'].map(t => `<svg viewBox="-20 -30 44 36">${ART[t]()}</svg>`).join('')}</div><p class="slogan">${SLOGAN}</p><p class="sans-compte">${SANS_COMPTE}</p></div>${
        store.misesDeCote().length
          ? `<div class="abri"><p>${PARTIE.misDeCote}</p><button class="btn alt wide" id="abri">${PARTIE.retrouver}</button></div>`
          : ''
      }`,
    foot: () => `<button class="btn wide" id="go1">Commencer</button>`,
    bind: () => {
      $('go1').onclick = () => compPage(draft);
      if ($('abri')) $('abri').onclick = retrouverPartie;
    }
  });
}
// Choix du compagnon. À l'accueil, le choix est gardé jusqu'à « Créer mon monde » ; sinon (ancienne sauvegarde) créé
// tout de suite.
function compPage(draft, alone) {
  const p = {
    title: 'Votre compagnon',
    cls: 'aere',
    close: false,
    must: !!alone,
    html: () =>
      `<div><h3>${COMP_INTRO[0]}</h3>${COMP_INTRO.slice(1)
        .map(t => `<p>${t}</p>`)
        .join('')}</div><div class="pick">${['chat', 'chien'].map(k => `<button class="item" data-comp="${k}" aria-pressed="${draft.t === k}">${surPre(surDessin(ART[k]()))}<b>${SPEC[k].n}</b></button>`).join('')}</div>${nameField(draft.t, draft.name)}`,
    foot: () => `<button class="btn wide" id="compOk">Suivant</button>`,
    bind: () => {
      bindName();
      $$('#pgBody .pick svg.sur-pre').forEach(cadrerSurPre);
      // Changer d'animal propose un nom de son espèce, sauf si le nom a été modifié à la main.
      $$('[data-comp]').forEach(
        b =>
          (b.onclick = () => {
            draft.name = $('nm').readOnly ? '' : $('nm').value;
            draft.t = b.dataset.comp;
            redraw(p);
          })
      );
      $('compOk').onclick = () => {
        const name = takeName();
        if (!name) return;
        draft.name = name;
        if (!alone) return celebration(draft);
        addCompanion(S, draft);
        save();
        render();
        home();
        toast(`Quelle joie pour ${name} !`);
      };
    }
  };
  page(p);
}
// La règle du jeu en un écran (règles §5) : le compagnon une fois ; titre et 3 consignes (lune, patte, maison) dans sa
// bulle.
function rulePage(draft, replace) {
  page(
    {
      title: 'La règle du jeu',
      close: false,
      cls: 'regle',
      html: () =>
        say(
          `<span class="regle-t">${REGLE_TITRE}</span><ol class="rules">${REGLE.map(([i, t]) => `<li><span class="ri ri-${i}">${ruleIcon(i)}</span><span>${phrases(t)}</span></li>`).join('')}</ol>`,
          draft,
          true
        ),
      foot: () => `<button class="btn wide" id="regleOk">Suivant</button>`,
      bind: () => ($('regleOk').onclick = () => habitsPage(draft))
    },
    replace
  );
}
// Célébration du choix (≈ 5,5 s, un toucher pour passer) : les silhouettes d'animaux arrivent doucement des bords et se
// rangent en cercle autour du compagnon, sans jamais aller vers lui ; une à une, elles deviennent de petites lumières
// qui montent et forment la couronne de cœurs au-dessus de sa tête ; puis « Bravo ! » et le feu d'artifice des
// libérations.
// Dessins existants (ART) en silhouette ; tout le mouvement est en CSS.
function celebration(draft) {
  let tm = null;
  // Fin de l'animation (ou toucher pendant) : tout se pose à l'état final et « Suivant » apparaît ; jamais de passage
  // automatique.
  const finish = () => {
    clearTimeout(tm);
    const c = $('celeb');
    if (c) c.classList.add('skip');
    const b = $('celebOk');
    if (b) b.hidden = false;
  };
  const n = CELEB.length,
    step = 0.4,
    m0 = 2,
    rise = 0.9,
    end = m0 + (n - 1) * step + rise + 0.1;
  const items = CELEB.map((t, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2,
      cx = Math.cos(a) * 54,
      cy = Math.sin(a) * 38 - 12,
      sx = Math.cos(a) * 120,
      sy = Math.sin(a) * 95 - 12,
      h = Math.PI * (1.08 + (i * 0.84) / (n - 1)),
      hx = Math.cos(h) * 26,
      hy = Math.sin(h) * 13 - 38,
      m = (m0 + i * step).toFixed(2),
      px = v => `${v.toFixed(0)}px`;
    return `<g class="gath" style="--sx:${px(sx)};--sy:${px(sy)};--cx:${px(cx)};--cy:${px(cy)};--d:${(i * 0.12).toFixed(2)}s"><g class="fade" style="--m:${m}s"><g class="sil"><g transform="scale(.72)">${ART[t]()}</g></g></g></g>
   <g class="light" style="--cx:${px(cx)};--cy:${px(cy - 10)};--hx:${px(hx)};--hy:${px(hy)};--m:${m}s"><circle r="3.2" class="dot"/><g class="hrt"><g transform="scale(.75)">${HEART}</g></g></g>`;
  }).join('');
  page({
    title: '',
    must: true,
    cls: 'celeb',
    html: () =>
      `<p class="celeb-t">${CELEB_TXT}</p><div class="celebox" id="celeb" style="--end:${end.toFixed(2)}s;--fwd:${(end - 1.4).toFixed(2)}s"><svg viewBox="-80 -80 160 120"><g class="fw">${fireworks()}</g>${items}<g class="comp"><circle r="16" cy="-12" class="glow"/>${ART[draft.t]()}</g><text class="bravo" y="30">Bravo !</text></svg></div>`,
    foot: () => `<button class="btn wide" id="celebOk" hidden>Suivant</button>`,
    bind: () => {
      $('celeb').onclick = finish;
      $('celebOk').onclick = () => rulePage(draft, true);
    }
  });
  tm = setTimeout(finish, reducedMotion() ? 300 : (end + 0.8) * 1000);
}
// Habitudes (fiche 01, temps 2 ; maquettes validées le 3/12) : une carte par catégorie, teintée (t-oeufs…), « J'en mange »
// (combien par semaine) ou « Plus du tout » ; le détail montre toutes les lignes, les rares sous « Plus rares ». Les
// compteurs passent par des crans : sous « 1 », les fréquences par mois puis par an, « 0 » après « 1/an » (cranSuivant).
function bindSteps(p) {
  $$('.step button').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.s,
          d = +b.dataset.d,
          s = SUBS[id];
        if (s && S.mode[s.cat] === 'd') setSub(S, id, cranSuivant(S.base[id], d, 21));
        else setTotal(S, id, cranSuivant(S.total[id], d, 30));
        redraw(p);
      })
  );
}
// Total d'une catégorie, en clair : « 4 repas par semaine », « environ 8 portions par semaine », « 2 fois par mois ».
function totalHabitude(c, v) {
  if (v > 0 && v < 1) {
    const [x, par] = enMoisOuAn(v);
    return `${x} ${FREQUENCE_MOT[par][1]}`;
  }
  const n = Math.round(v);
  return `${Math.abs(v - n) < 1e-9 ? '' : 'environ '}${fmt(n)} ${c.uu} par semaine`;
}
// En-tête teinté d'une catégorie : l'animal de sa jauge dans une pastille blanche, puis le titre.
const enteteHabitude = (c, titre) => `<i class="hab-ico"><svg viewBox="-16 -30 36 36">${gaugeIcon(c)}</svg></i><b>${titre}</b>`;
// Une ligne-lien de la carte (« Détailler », « Voir le détail » avec un chevron ; « Revenir à un total » sans).
const ligneLien = (attr, texte, chevron = true) =>
  `<button type="button" class="hab-lien${chevron ? '' : ' doux'}" ${attr}><span>${texte}</span>${chevron ? '<i aria-hidden="true">›</i>' : ''}</button>`;
function habitsPage(draft) {
  const p = {
    title: 'Vos habitudes',
    close: false,
    html: () =>
      `<p class="soft">Où en êtes-vous ?</p>${CATS.map(c => {
        const eats = stillEats(S, c.k);
        return `<section class="hab t-${c.k}"><h3 class="hab-t">${enteteHabitude(c, c.l)}</h3><div class="hab-c"><div class="hab-choix"><button class="chip" data-eat="${c.k}" aria-pressed="${eats}">J'en mange</button><button class="chip" data-no="${c.k}" aria-pressed="${!eats}">Plus du tout</button></div>${
          !eats
            ? ''
            : S.mode[c.k] === 'd'
              ? `<p class="hab-det">Détaillé<small>${totalHabitude(c, catTotal(c.k, S.base))}</small></p>${ligneLien(`data-det="${c.k}"`, 'Voir le détail')}${ligneLien(`data-simple="${c.k}"`, 'Revenir à un total', false)}`
              : stepper(c.k, S.total[c.k], 'Combien ?', frequenceRare(S.total[c.k]) ? c.uu : c.u) +
                (c.subs.length > 1 ? ligneLien(`data-det="${c.k}"`, 'Détailler') : '')
        }</div></section>`;
      }).join('')}`,
    foot: () => `<button class="btn wide" id="go">Suivant</button>`,
    bind: () => {
      bindSteps(p);
      $$('[data-eat]').forEach(
        b =>
          (b.onclick = () => {
            const k = b.dataset.eat;
            if (!stillEats(S, k)) setTotal(S, k, catOf(k).def);
            redraw(p);
          })
      );
      $$('[data-no]').forEach(
        b =>
          (b.onclick = () => {
            setTotal(S, b.dataset.no, 0);
            redraw(p);
          })
      );
      $$('[data-det]').forEach(b => (b.onclick = () => habitDetail(b.dataset.det)));
      $$('[data-simple]').forEach(
        b =>
          (b.onclick = () => {
            const k = b.dataset.simple;
            setTotal(S, k, auCran(catTotal(k, S.base), 30));
            redraw(p);
          })
      );
      // Le premier sanctuaire reçoit son nom (fiche 10), puis « Créer mon monde » (Retour : les habitudes).
      $('go').onclick = () =>
        page({
          ...nomLieu(S.zone.ferme, LIEU.creer, () => {
            S.onb = true;
            S.tuto = true;
            addCompanion(S, draft);
            save();
            render();
            home();
            guideStart('monde');
          }, LIEU.intro),
          must: false,
          close: false
        });
    }
  };
  page(p);
}
function habitDetail(k) {
  const c = catOf(k);
  if (S.mode[k] !== 'd') {
    S.mode[k] = 'd';
    c.subs.forEach(s => (S.base[s.k] = auCran(S.base[s.k])));
  }
  const lignes = L => L.map(b => stepper(b.k, S.base[b.k], b.l)).join(''),
    rares = c.subs.filter(b => b.rare);
  const p = {
    title: c.l,
    close: false,
    cls: `t-${k}`,
    html: () =>
      `<div class="hab-ban">${enteteHabitude(c, 'Combien par semaine ?')}</div><section class="card hab-l">${lignes(lignesCourantes(c))}</section>${
        rares.length
          ? `<h4 class="hab-rares"><i aria-hidden="true"><svg viewBox="-7 -7 14 14">${SYMBOLE_NIVEAU.r}</svg></i>Plus rares</h4><section class="card hab-l rares">${lignes(rares)}</section>`
          : ''
      }`,
    foot: () =>
      `<p class="hab-total t-${k}" id="habTotal">Total : ${totalHabitude(c, catTotal(k, S.base))}</p><button class="btn wide" id="detOk">C'est noté</button>`,
    bind: () => {
      bindSteps(p);
      $('detOk').onclick = back;
    }
  };
  page(p);
}
