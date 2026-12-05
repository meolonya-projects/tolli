// Accueil : bienvenue, compagnon (espèce, silhouette, robe et nom), « Félicitations ! », règle du jeu, habitudes (une page
// par catégorie), nom du premier lieu, « Créer mon monde », le monde. Aussi : « Du nouveau ! », proposée une fois aux
// parties commencées avant la fiche 26.
function onboarding() {
  pages.length = 0;
  const draft = brouillonCompagnon('chat');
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
      $('go1').onclick = () => compEspece(draft, { nom: true, fin: felicitations });
      if ($('abri')) $('abri').onclick = retrouverPartie;
    }
  });
}
// Choix du compagnon (règles §5 ; fiche 26, maquettes validées le 4/12) : des pages où il parle déjà dans sa bulle
// (sans dessin ni nom : il n'en a pas encore), « Retour » sur chacune. suite : { nom : une 4ᵉ page pour son nom, et
// l'avancement « 1/4 » à « 4/4 » (inscription, retour du 4/12) ; ok : libellé du dernier bouton ; must : sans retour
// possible (ancienne sauvegarde sans compagnon) ; fin(d) }.
// Le brouillon d : { t : chat ou chien, m : silhouette (SILHOUETTES), robe : indice dans ROBES[t], name }.
const brouillonCompagnon = (t, c = {}) => ({ t, m: c.m || ALIAS[t], robe: c.robe || 0, name: c.name || '' });
// Le compagnon debout, sur son pré (fonds des cases, règles §7).
const compagnonSurPre = (m, robe) => surPre(surDessin(animalSVG(m, 'debout', robe)));
// Un toucher choisit : le bouton touché marqué, ses voisins non (sans redessiner la page : la liste garde sa place).
const choisirBouton = b => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
const pageCompagnon = (suite, etape, html, foot, bind) => ({
  title: COMPAGNON.titre,
  cls: 'aere',
  close: false,
  must: !!suite.must,
  html: () => (suite.nom ? avancement(etape, 4, COMPAGNON.titre) : '') + html(),
  foot: () => `<button class="btn wide" id="${foot}">${foot === 'compOk' && suite.ok ? suite.ok : 'Suivant'}</button>`,
  bind: () => {
    $$('#pgBody .fa-pre svg.sur-pre').forEach(cadrerSurPre);
    bind();
  }
});
// 1. Chat ou chien ; changer d'espèce reprend sa silhouette d'office et sa première robe, et un nom de son espèce (sauf
// un nom écrit à la main).
function compEspece(d, suite) {
  page(
    pageCompagnon(
      suite,
      1,
      () =>
        `${say(COMPAGNON.espece, null)}<div class="pick choix-comp">${['chat', 'chien']
          .map(k => `<button class="item" data-esp="${k}" aria-pressed="${d.t === k}">${compagnonSurPre(ALIAS[k], 0)}<b>${SPEC[k].n}</b></button>`)
          .join('')}</div>`,
      'compEsp',
      () => {
        $$('[data-esp]').forEach(
          b =>
            (b.onclick = () => {
              choisirBouton(b);
              if (d.t !== b.dataset.esp) Object.assign(d, brouillonCompagnon(b.dataset.esp, d.nomMain ? { name: d.name } : {}));
            })
        );
        $('compEsp').onclick = () => compForme(d, suite);
      }
    )
  );
}
// 2. Sa forme : poil court ou long (chat) ; petit, moyen ou grand (chien), dans sa robe du moment.
function compForme(d, suite) {
  const L = SILHOUETTES[d.t];
  page(
    pageCompagnon(
      suite,
      2,
      () =>
        `${say(COMPAGNON.forme, null)}<div class="pick choix-comp${L.length === 3 ? ' p3' : ''}">${L.map(
          ([m, n]) => `<button class="item" data-sil="${m}" aria-pressed="${d.m === m}">${compagnonSurPre(m, d.robe)}<b>${n}</b></button>`
        ).join('')}</div>`,
      'compForme',
      () => {
        $$('[data-sil]').forEach(b => (b.onclick = () => (choisirBouton(b), (d.m = b.dataset.sil))));
        $('compForme').onclick = () => compRobe(d, suite);
      }
    )
  );
}
// 3. Sa robe : le compagnon en grand, ses robes en petits carrés de pelage, un toucher l'habille (autant d'essais qu'on
// veut) ; puis son nom (suite.nom), sinon la fin.
const apercuCompagnon = d => `${compagnonSurPre(d.m, d.robe)}<b>${ROBES[d.t][d.robe].n}</b>`;
function compRobe(d, suite) {
  const fin = suite.nom ? 'compRobe' : 'compOk';
  page(
    pageCompagnon(
      suite,
      3,
      () =>
        `${say(COMPAGNON.robe, null)}<div class="apercu-comp" id="apercu">${apercuCompagnon(d)}</div><div class="robes-comp">${ROBES[d.t]
          .map((r, i) => `<button data-robe="${i}" aria-pressed="${i === d.robe}">${carreRobe(r)}<i>${r.n}</i></button>`)
          .join('')}</div>`,
      fin,
      () => {
        $$('[data-robe]').forEach(
          b =>
            (b.onclick = () => {
              choisirBouton(b);
              d.robe = +b.dataset.robe;
              $('apercu').innerHTML = apercuCompagnon(d);
              cadrerSurPre($('apercu').querySelector('svg.sur-pre'));
            })
        );
        $(fin).onclick = () => (suite.nom ? compNom(d, suite) : suite.fin(d));
      }
    )
  );
}
// 4. Son nom : le compagnon dans sa robe, le nom proposé d'office (un nom écrit à la main est gardé en revenant).
function compNom(d, suite) {
  page(
    pageCompagnon(
      suite,
      4,
      () => `${say(COMPAGNON.nom, null)}<div class="apercu-comp">${apercuCompagnon(d)}</div>${nameField(d.t, d.name, d.m, '')}`,
      'compOk',
      () => {
        bindName();
        d.name = $('nm').value;
        $('nm').oninput = () => ((d.name = $('nm').value), (d.nomMain = true));
        $('compOk').onclick = () => {
          const name = takeName();
          if (name) suite.fin(Object.assign(d, { name }));
        };
      }
    )
  );
}
// Ancienne sauvegarde sans compagnon : les quatre pages, puis le monde.
function compagnonManquant() {
  compEspece(brouillonCompagnon('chat'), {
    nom: true,
    must: true,
    fin: d => {
      addCompanion(S, d);
      save();
      render();
      home();
      toast(`Quelle joie pour ${d.name} !`);
    }
  });
}
// « Félicitations ! » (maquettes validées le 4/12 : le moment de l'attachement) : la scène de la découverte, ses rayons
// sur toute la page (couche « decouv-plein ») ; le compagnon apparaît et réagit comme à une caresse (il sourit, bondit,
// des cœurs) ; ses phrases l'une après l'autre (COMPAGNON) ; pendant la 4e, les animaux viennent doucement autour de lui
// et deviennent une couronne de cœurs au-dessus de sa tête ; une dernière réaction, puis « Allons-y ! » vers la règle du
// jeu. Un toucher passe l'animation ; mouvement réduit ou animations rapides : l'état final aussitôt.
function felicitations(d) {
  const T = COMPAGNON.temps,
    niv = 'c',
    n = CELEB.length,
    px = v => `${v.toFixed(0)}px`,
    items = CELEB.map((t, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2,
        h = Math.PI * (1.08 + (i * 0.84) / (n - 1)),
        cx = Math.cos(a) * 64,
        cy = Math.sin(a) * 42 - 34,
        m = (T.couronne + 1.6 + i * 0.32).toFixed(2);
      return `<g class="gath" style="--sx:${px(Math.cos(a) * 120)};--sy:${px(Math.sin(a) * 100 - 22)};--cx:${px(cx)};--cy:${px(cy)};--d:${(T.couronne + i * 0.12).toFixed(2)}s"><g class="fade" style="--m:${m}s"><g class="sil"><g transform="scale(.66)">${ART[t]()}</g></g></g></g><g class="light" style="--cx:${px(cx)};--cy:${px(cy - 10)};--hx:${px(Math.cos(h) * 30)};--hy:${px(Math.sin(h) * 12 - 80)};--m:${m}s"><circle r="3.2" class="dot"/><g class="hrt"><g transform="scale(.85)">${HEART}</g></g></g>`;
    }).join(''),
    dessin = pose => `<g transform="scale(2.3)">${artOf(d, pose)}</g>`,
    oterPlein = () => document.querySelectorAll('.decouv-plein.entier').forEach(x => x.remove());
  let tm = [];
  page({
    title: COMPAGNON.bravo,
    cls: 'decouv-page bravo-comp',
    must: true,
    html: () =>
      `<div class="decouv bienvenue" data-niv="${niv}" id="bravoScene" style="--arrive:${T.arrive}s;--halo:${T.couronne + 2.4}s"><div class="decouv-rayons"></div>${confettis(niv, Math.round(CONFETTIS.niveau[niv] / 2))}<div class="celebox"><svg viewBox="-66 -100 132 132"><ellipse class="halo-comp" cx="0" cy="-30" rx="38" ry="34"/>${items}<g class="comp-arrive"><g id="bravoComp">${dessin('debout')}</g></g></svg></div></div><div class="say big"><div class="bub" style="--bulle:${T.bulle}s">${COMPAGNON.phrases
        .map((t, i) => `<span class="phr-comp" style="--d:${T.phrases[i]}s">${insecables(t.replace('{n}', esc(d.name)))}</span>`)
        .join('')}</div></div>`,
    foot: () => `<button class="btn wide" id="bravoOk" hidden>${COMPAGNON.allonsY}</button>`,
    bind: () => {
      const corps = $('pgBody'),
        sc = $('bravoScene'),
        g = $('bravoComp'),
        rc = sc.getBoundingClientRect(),
        couche = document.createElement('div');
      corps.dataset.niv = niv;
      corps.classList.add('decouv-fond');
      // Les rayons sur toute la page, partis du compagnon.
      oterPlein();
      couche.className = 'decouv-plein entier';
      couche.dataset.niv = niv;
      couche.style.cssText = `--cx:${Math.round(rc.left + rc.width / 2)}px;--cy:${Math.round(rc.top + rc.height / 2)}px`;
      couche.innerHTML = `<div class="decouv-rayons"></div>${confettis(niv, CONFETTIS.niveau[niv])}`;
      document.body.appendChild(couche);
      // Réaction de joie, comme à une caresse (reagit, fiche d'un animal) : il sourit, son animation, des cœurs.
      const joie = (anim, retour) => {
        g.innerHTML = dessin('sourit');
        g.classList.remove('re-saut', 're-fretille');
        void g.getBoundingClientRect();
        g.classList.add('re-' + anim);
        const r = sc.getBoundingClientRect();
        hearts(sc, r.width / 2, r.height * 0.42, 6);
        if (retour) tm.push(setTimeout(() => (g.innerHTML = dessin('debout')), 1300));
      };
      const fin = () => {
        tm.forEach(clearTimeout);
        corps.classList.add('skip');
        g.innerHTML = dessin('sourit');
        $('bravoOk').hidden = false;
      };
      if (reducedMotion() || S.rapide) fin();
      else {
        tm.push(setTimeout(() => joie('saut', true), T.reagit * 1000));
        tm.push(setTimeout(() => (joie('fretille'), ($('bravoOk').hidden = false)), T.fin * 1000));
        corps.onclick = e => !e.target.closest('button') && fin();
      }
      $('bravoOk').onclick = () => (tm.forEach(clearTimeout), oterPlein(), delete corps.dataset.niv, rulePage(d, true));
    }
  });
}
// La règle du jeu en un écran (règles §5) : le compagnon choisi, plus grand, debout, son nom sur sa bulle ; « Voici
// comment ça marche ! », le titre et 3 consignes à la première personne (lune, patte, maison).
function rulePage(d, replace) {
  page(
    {
      title: 'La règle du jeu',
      close: false,
      cls: 'regle',
      html: () =>
        say(
          `<span class="regle-intro">${REGLE_INTRO}</span><span class="regle-t">${REGLE_TITRE}</span><ol class="rules">${REGLE.map(([i, t]) => `<li><span class="ri ri-${i}">${ruleIcon(i)}</span><span>${phrases(t)}</span></li>`).join('')}</ol>`,
          d,
          true
        ),
      foot: () => `<button class="btn wide" id="regleOk">Suivant</button>`,
      bind: () => ($('regleOk').onclick = () => habitPage(d))
    },
    replace
  );
}
// Page proposée une fois aux parties commencées avant la fiche 26 (allureDue, regles.js) : un chat reste un chat, un
// chien un chien ; « Choisir » ouvre sa forme, puis sa robe, sans le nom (gardé), « Valider » ; « Plus tard » ne la
// remontre jamais.
function pageAllure() {
  const c = comp(S),
    A = COMPAGNON.allure,
    L = SILHOUETTES[c.t],
    vue = () => ((S.allure = true), save());
  page({
    title: A.titre,
    cls: 'aere',
    close: false,
    must: true,
    html: () => `${say(A.bulle, c)}<div class="allures n${L.length}">${L.map(([m]) => compagnonSurPre(m, A.apercu[m])).join('')}</div>`,
    foot: () => `<button class="btn wide" id="choisir">${A.choisir}</button><button class="btn alt wide" id="tard">${A.tard}</button>`,
    bind: () => {
      $$('#pgBody .fa-pre svg.sur-pre').forEach(cadrerSurPre);
      $('choisir').onclick = () =>
        compForme(brouillonCompagnon(c.t, c), {
          ok: A.valider,
          fin: d => {
            changeAllure(S, d.m, d.robe);
            save();
            render();
            home();
          }
        });
      $('tard').onclick = () => (vue(), home());
    }
  });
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
// Une page par catégorie (fiche 26, maquettes validées le 4/12) : l'avancement (« 1/4 »…), la question du compagnon
// dans sa bulle, la carte de la catégorie (« J'en mange » et combien, ou « Plus du tout » ; « Détailler »). Puis le nom
// du premier sanctuaire (fiche 10) et « Créer mon monde » (Retour : les habitudes).
const avancement = (i, n, titre) =>
  `<div class="avance" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i}" aria-label="${titre} : ${i} sur ${n}"><div class="avance-traits">${Array.from({ length: n }, (_, j) => `<i${j < i ? ' class="on"' : ''}></i>`).join('')}</div><span>${i}/${n}</span></div>`;
const HABITUDES_TITRE = 'Vos habitudes';
function habitPage(draft, i = 0) {
  const c = CATS[i],
    eats = () => stillEats(S, c.k);
  const p = {
    title: HABITUDES_TITRE,
    cls: 'aere',
    close: false,
    html: () =>
      `${avancement(i + 1, CATS.length, HABITUDES_TITRE)}${say(HABITUDES_Q[c.k], draft)}<section class="hab t-${c.k}"><h3 class="hab-t">${enteteHabitude(c, c.l)}</h3><div class="hab-c"><div class="hab-choix"><button class="chip" data-eat="${c.k}" aria-pressed="${eats()}">J'en mange</button><button class="chip" data-no="${c.k}" aria-pressed="${!eats()}">Plus du tout</button></div>${
        !eats()
          ? ''
          : S.mode[c.k] === 'd'
            ? `<p class="hab-det">Détaillé<small>${totalHabitude(c, catTotal(c.k, S.base))}</small></p>${ligneLien(`data-det="${c.k}"`, 'Voir le détail')}${ligneLien(`data-simple="${c.k}"`, 'Revenir à un total', false)}`
            : stepper(c.k, S.total[c.k], 'Combien ?', frequenceRare(S.total[c.k]) ? c.uu : c.u) + (c.subs.length > 1 ? ligneLien(`data-det="${c.k}"`, 'Détailler') : '')
      }</div></section>`,
    foot: () => `<button class="btn wide" id="go">Suivant</button>`,
    bind: () => {
      bindSteps(p);
      $$('[data-eat]').forEach(
        b =>
          (b.onclick = () => {
            if (!eats()) setTotal(S, c.k, c.def);
            redraw(p);
          })
      );
      $$('[data-no]').forEach(
        b =>
          (b.onclick = () => {
            setTotal(S, c.k, 0);
            redraw(p);
          })
      );
      $$('[data-det]').forEach(b => (b.onclick = () => habitDetail(c.k)));
      $$('[data-simple]').forEach(
        b =>
          (b.onclick = () => {
            setTotal(S, c.k, auCran(catTotal(c.k, S.base), 30));
            redraw(p);
          })
      );
      $('go').onclick = () =>
        i + 1 < CATS.length
          ? habitPage(draft, i + 1)
          : page({
              ...nomLieu(
                S.zone.ferme,
                LIEU.creer,
                () => {
                  S.onb = true;
                  S.tuto = true;
                  addCompanion(S, draft);
                  save();
                  render();
                  home();
                  guideStart('monde');
                },
                LIEU.intro
              ),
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
