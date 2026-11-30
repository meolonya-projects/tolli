// Soirée « Ma journée » : la question, la grille, puis la soirée de célébration (jauges, découvertes, nom, réussite).
// Message de palier pour la bulle du compagnon : { m, coins }.
const palMsg = p => ({
  m: `Palier${p.length > 1 ? 's' : ''} ${p.map(x => x[0]).join(', ')} soirs !${p.some(x => x[2]) ? ' Un décor vous attend dans vos cadeaux.' : ''}`,
  coins: palCoins(p)
});
const plantTxt = w => `Une plante a poussé ${esc(dansLieu(S, S.zone[w]))} !`;
// Texte d'une surprise du soir (surprise(), regles.js), avec l'icône de pièce pour un gain.
const SURPRISE_TXT = {
  objet: r =>
    r.l
      ? `${esc(r.who)} revient de balade : ${esc(BALADE.objet.replace('{l}', r.l))} ${r.d} (dans vos cadeaux)`
      : `Surprise : ${esc(r.who)} a trouvé un objet ! ${r.d} (dans vos cadeaux)`,
  graine: () => 'Surprise : une graine a germé, une plante a poussé !',
  visiteur: r => `Surprise : ${un(r.t)} ${SPEC[r.t].n.toLowerCase()} passe la nuit chez vous !`,
  souvenir: r => `Surprise : un souvenir pour ${esc(r.who)} : « ${r.txt.toLowerCase()} » (dans son journal)`,
  amitie: r => `Surprise : une nouvelle amitié entre ${esc(r.a)} et ${esc(r.b)} !`,
  pieces: r => `Surprise : ${esc(r.who)} a trouvé des pièces ! ${gain(r.n)}`
};
const surpriseTxt = r => SURPRISE_TXT[r.k](r);
// « Ma journée » : hier d'abord s'il se rattrape, puis aujourd'hui ; tout est fait : « À demain soir ! ».
function evening() {
  guideWait('soir');
  nextEvening();
}
// Tout est enregistré : la soirée de célébration s'il y en a une en cours (hier rattrapé), sinon « À demain soir ! ».
function nextEvening(replace) {
  const k = aRaconter(S);
  if (k) eveningPage(k === 'veille', replace);
  else if (S.soiree) soireeReprend();
  else donePage(replace);
}
// Soir déjà enregistré : les jauges telles qu'elles sont et le prochain rendez-vous, sans second enregistrement.
function donePage(replace) {
  page(
    {
      title: 'Ma journée',
      html: () => `${say(COMP_DEMAIN)}<div class="bars">${CATS.map(c => barRow(c, pctOf(S, c.k), pctOf(S, c.k))).join('')}</div>`
    },
    replace
  );
}
// hi0 : phrase du compagnon imposée (après le rattrapage d'hier).
function eveningPage(veille, replace, hi0) {
  let open = false;
  const marks = new Set();
  // Toute première soirée (rien d'enregistré encore) : hier fait partie de la découverte, rien n'a été oublié ;
  // bulle du tutoriel, hier obligatoire.
  const st = guideStep(),
    tuto = veille && (!!(st && st.wait === 'soiree') || !S.jours.length),
    hi = tuto
      ? TUTOS.monde.find(x => x.wait === 'soiree').t
      : hi0 ||
        (veille
          ? VEILLE.bulle
          : retour(S)
            ? nouvelleRetour(S)
            : COMP_HI[S.soirs % COMP_HI.length]);
  const p = {
    title: veille ? VEILLE.titre : JOUR_TITRE,
    html: () => `${say(hi)}<h3>${SOIR_QUESTION}</h3><div class="yesno"><button class="btn" id="oui">Oui !</button><button class="btn alt" id="pastout" aria-pressed="${open}">Pas tout à fait</button></div>
   ${
     open
       ? `<div class="grid" style="--n:${gridCats(S).length}"><span></span>${gridCats(S)
           .map(c => `<span class="gh"><svg viewBox="-16 -30 36 36">${catIcon(c)}</svg>${c.s}</span>`)
           .join('')}
    ${MOMENTS.map(
      ([m, l]) =>
        `<span class="gm">${l}</span>${gridCats(S)
          .map(
            c =>
              `<button class="cell" data-mo="${m}" data-c="${c.k}" aria-pressed="${marks.has(m + '|' + c.k)}" aria-label="${l} : ${c.s}"><svg viewBox="-16 -30 36 36">${catIcon(c)}</svg></button>`
          )
          .join('')}`
    ).join('')}</div>
    `
       : ''
   }${veille && !tuto ? `<button class="link center" id="skip">${VEILLE.passer}</button>` : ''}`,
    foot: () => (open ? `<button class="btn wide" id="ok">Valider</button>` : ''),
    bind: () => {
      const validate = meals => {
        const r = soireeJour(S, meals, veille);
        if (!r) return nextEvening(true);
        mesurer('soiree');
        // Tutoriel : la première soirée enregistre seulement hier, puis la célébration (pas de page de plus).
        if (veille && !tuto && aRaconter(S)) {
          save();
          return eveningPage(false, true, VEILLE.apres);
        }
        soireePrete(S);
        save();
        soireeSuite();
      };
      $('oui').onclick = () => validate(allDay());
      $('pastout').onclick = () => {
        open = !open;
        redraw(p);
      };
      $$('[data-mo]').forEach(
        b =>
          (b.onclick = () => {
            const k = b.dataset.mo + '|' + b.dataset.c;
            marks.has(k) ? marks.delete(k) : marks.add(k);
            b.setAttribute('aria-pressed', marks.has(k));
          })
      );
      const ok = $('ok');
      if (ok) ok.onclick = () => validate(mealsFromMarks(marks));
      if (veille && !tuto)
        $('skip').onclick = () => {
          S.passe = aujourdhui(S) - 1;
          save();
          nextEvening(true);
        };
    }
  };
  page(p, replace);
}
/* ================= soirée de célébration (fiche 07) ================= */
// L'affichage lit l'étape en cours (s.soiree, regles.js) : jauges, découverte, fête du lagon, écran de réussite.
// Chaque page de la soirée remplace la précédente ; aucune ne se quitte avant « Fermer », en bas de la réussite.
function soireeSuite() {
  const e = soireeEtape(S);
  if (!e) return;
  pages.length = 0;
  page(e.t === 'animal' ? decouverte(e.k) : e.t === 'lagon' ? lagonParty() : jaugesPage());
}
// Soirée en cours (app rouverte, ou page du jour fermée après le rattrapage d'hier) : elle reprend où elle en était.
function soireeReprend() {
  if (!S.soiree.etapes) {
    soireePrete(S);
    save();
  }
  soireeSuite();
}
// Animation en cours sur la page des jauges : un jeton par affichage, pour arrêter celle d'une page quittée.
let jaugeTok = 0;
// Chaque jauge a son tour de même durée, quelle que soit la distance (ralenti à la fin), puis une courte pause.
const JAUGE_MS = 1000,
  JAUGE_PAUSE = 250;
// Page des jauges : elles montent l'une après l'autre (œufs, laitiers, viande, poisson) ; pleine, elle s'illumine,
// « Un animal arrive ! », puis la découverte s'ouvre d'elle-même ; à la fin, « Suivant » vers l'écran de réussite.
// Sans chiffre ; la règle derrière ⓘ.
function jaugesPage() {
  // Première soirée, pendant le tutoriel : la bulle dit l'étape des jauges (fiche 17), jusqu'au retour sur le monde.
  guideWait('soiree');
  const st = guideStep(),
    mot = st && st.wait === 'bilan' ? st.t : S.soiree.mots[0];
  const p = {
    title: SOIREE.jauges,
    must: true,
    html: () => {
      const v = soireeJauges(S);
      return `${say(mot)}<div class="bars">${CATS.map(c => barRow(c, v[c.k], v[c.k])).join('')}</div>
   <button class="link center" id="aide">ⓘ Comment ça marche</button>`;
    },
    foot: () => `<button class="btn wide" id="cont" hidden>Suivant</button>`,
    bind: () => {
      $('aide').onclick = aide;
      $('cont').onclick = () => page(reussitePage(), true);
      animeJauges(p);
    }
  };
  return p;
}
function animeJauges(p) {
  const tok = ++jaugeTok;
  let vite = reducedMotion(),
    stop = null;
  const vu = () => tok === jaugeTok && pgTop() === p,
    row = c => $('pgBody').querySelector(`[data-cat="${c}"]`),
    // Moins d'animations, ou un toucher : plus d'attente entre les étapes, l'état final tout de suite.
    later = (f, ms) => setTimeout(() => vu() && f(), vite ? 0 : ms),
    tour = c => $$('.row').forEach(r => r.classList.toggle('cur', r.dataset.cat === c));
  // Un toucher : les jauges qui restent montent tout de suite (jusqu'au prochain animal, ou jusqu'à la fin).
  passable(p, () => {
    vite = true;
    stop && stop();
  });
  const pas = () => {
    const e = soireeEtape(S);
    if (e.t === 'jauge') {
      const i = row(e.c).querySelector('.bar i');
      tour(e.c);
      i.style.transition = 'none';
      stop = anime(
        vite ? 0 : JAUGE_MS,
        k => (i.style.width = (e.de + (e.a - e.de) * k).toFixed(2) + '%'),
        () => {
          stop = null;
          later(() => {
            soireeAvance(S);
            save();
            pas();
          }, JAUGE_PAUSE);
        }
      );
    } else if (e.t === 'animal') {
      plein(row(S.soiree.etapes[S.soiree.i - 1].c));
      later(soireeSuite, 1500);
    } else {
      tour(null);
      $('pgBody').onclick = null;
      $('cont').hidden = false;
    }
  };
  later(pas, 350);
}
// Jauge pleine : elle s'illumine, son icône fait un petit bond, quelques étincelles, « Un animal arrive ! ».
function plein(r) {
  r.classList.add('plein');
  r.querySelector('.lab').insertAdjacentHTML('beforeend', `<span class="pill gold">${SOIREE.arrive}</span>`);
  etincelles(r.querySelector('.bar').parentNode);
}
// Écran de réussite « Belle soirée ! », chaque élément l'un après l'autre : le merci du compagnon et les animaux
// sauvés ce soir, les gains ligne par ligne, puis le compteur de pièces qui monte et sa petite fête ; « Suivant »
// mène à la surprise du soir (page à elle), ou « Fermer » s'il n'y en a pas.
function reussitePage() {
  const R = S.soiree,
    L = R.libres,
    sp = R.surprise,
    merci = L.length === 1 ? SOIREE.merci1.replace('{n}', esc(L[0].name)) : L.length ? SOIREE.merci : R.mots[1],
    total = soireeGains(R),
    // Pièces trouvées en balade (fiche 13) : une ligne des gains (« Biscotte a trouvé des pièces sous un buisson »).
    poste = k =>
      k === 'surprise' && sp ? esc(BALADE.pieces.replace('{n}', sp.who).replace(' {l}', sp.l ? ' ' + sp.l : '')) : SOIREE.pieces[k],
    apres = nouvelles(R),
    [id, txt] = apres.length ? ['suite', 'Suivant'] : boutonFin();
  const p = {
    title: SOIREE.reussite,
    cls: 'aere',
    must: true,
    html: () => `<div class="seq">${say(merci)}</div>${
      L.length
        ? `<div class="sauves">${L.map(a => `<div class="sauve seq"><svg viewBox="-24 -34 52 42">${ART[a.k]()}</svg><b>${esc(a.name)}</b></div>`).join('')}</div>`
        : ''
    }<ul class="gains">${Object.entries(R.pieces)
      .filter(([k, n]) => n && k !== 'sanct')
      .map(([k, n]) => `<li class="seq"><span>${poste(k)}</span>${gain(n)}</li>`)
      .join('')}</ul><p class="total seq" id="total">${gain(0)}</p>`,
    foot: () => `<button class="btn wide" id="${id}" hidden>${txt}</button>`,
    bind: () => {
      const on = el => el.classList.add('on'),
        tot = $('total');
      $(id).onclick = apres.length ? () => page(nouvellesPage(apres), true) : versFin;
      enchaine(p, [
        ...[...$$('.seq')].filter(el => el !== tot).map((el, i) => [i ? 450 : 150, () => on(el)]),
        [500, vite => (on(tot), compte(tot.querySelector('.gainc').lastChild, 0, total, vite ? 0 : 1200, n => '+' + n))],
        [1300, () => (tot.classList.add('fete'), etincelles(tot, 12, 48))],
        [600, () => ($(id).hidden = false)]
      ]);
    }
  };
  return p;
}
// Ce qui suit les gains : la surprise du soir (sauf les pièces, déjà comptées), le palier, les plantes ; chacun avec
// son image : [dessin, texte].
function nouvelles(R) {
  const sp = R.surprise,
    animal = n => S.animals.find(a => a.name === n),
    art = a => (a ? artOf(a) : ART.fleurs()),
    ARTS = {
      objet: () => (ART[sp.t] || ART.coffre)(),
      graine: () => ART.fleurs(),
      visiteur: () => ART[sp.t](),
      souvenir: () => art(animal(sp.who)),
      amitie: () =>
        `<g transform="translate(-11 0) scale(.72)">${art(animal(sp.a))}</g><g transform="translate(12 0) scale(-.72 .72)">${art(animal(sp.b))}</g>`
    },
    deco = (R.pals.filter(x => x[2]).pop() || [])[2];
  return [
    sp && sp.k !== 'pieces' && [ARTS[sp.k](), surpriseTxt(sp)],
    R.pals.length && [(ART[deco] || ART.coffre)(), esc(palMsg(R.pals).m)],
    ...R.plantes.map(w => [(w === 'lagon' ? ART.corail : ART.fleurs)(), plantTxt(w)])
  ].filter(Boolean);
}
function nouvellesPage(apres) {
  const p = {
    title: S.soiree.surprise && S.soiree.surprise.k !== 'pieces' ? SOIREE.surprise : SOIREE.nouvelles,
    cls: 'aere',
    must: true,
    html: () =>
      apres.map(([a, t]) => `<div class="nouv seq"><svg viewBox="-30 -44 60 50">${a}</svg><p>${t}</p></div>`).join(''),
    foot: () => `<button class="btn wide" id="${boutonFin()[0]}">${boutonFin()[1]}</button>`,
    bind: () => {
      $(boutonFin()[0]).onclick = versFin;
      enchaine(p, [...$$('.seq')].map((el, i) => [i ? 500 : 150, () => el.classList.add('on')]));
    }
  };
  return p;
}
// Dernier bouton de la soirée : « Fermer », ou « Suivant » si un sanctuaire attend sa fête (règles §9), qui vient
// alors, avant le retour au monde.
const boutonFin = () => (aFeter(S).length ? ['versFete', 'Suivant'] : ['fin', 'Fermer']);
const versFin = () => fetes(finSoiree);
// Fin de la soirée : retour au monde, où les pièces gagnées s'envolent vers le bouton Boutique.
function finSoiree() {
  const de = S.coins - soireePieces(S.soiree);
  soireeFin(S);
  save();
  render();
  home();
  cagnotte(de);
}
const aide = () =>
  page({ title: 'Comment ça marche', html: () => `<ul class="aide">${AIDE.map(t => `<li>${phrases(t)}</li>`).join('')}</ul>` });
// Découverte : cage « ? » (filet pour un animal marin), « Libérer », révélation, puis l'écran du nom.
// « Animations rapides » (Réglages → Test) : la découverte s'ouvre déjà révélée, un toucher sur « Suivant » suffit.
function decouverte(k) {
  const sp = SPEC[k],
    sea = sp.w === 'lagon',
    vu = !!S.rapide;
  return {
    title: 'Une nouvelle arrivée',
    cls: 'aere',
    must: true,
    html: () => `<div id="before"${vu ? ' style="visibility:hidden"' : ''}><h3>Vous avez sauvé un animal !</h3><p>Libérez-le pour l'accueillir.</p></div>${ceremony(k, sea ? net() : cage(), vu, !vu, true)}
 <p class="later congrats${vu ? ' on' : ''}" id="after">C'est ${nomMembre(k)} !</p>`,
    foot: () =>
      `<button class="btn wide" id="free"${vu ? ' hidden' : ''}>Libérer</button><button class="btn wide" id="next"${vu ? '' : ' hidden'}>Suivant</button>`,
    bind: () => {
      $('free').onclick = () => {
        $('lib').classList.add('free');
        $('before').style.visibility = 'hidden';
        $('free').hidden = true;
        setTimeout(
          () => {
            $('after').classList.add('on');
            $('next').hidden = false;
          },
          reducedMotion() ? 100 : 2100
        );
      };
      $('next').onclick = () => namePage(k);
    }
  };
}
// L'écran du nom, juste après la libération (règles §3) ; puis la soirée reprend.
// « Son foyer : » (fiche 18) puis le lieu, comme dans la liste des lieux (petite image, nom, habitants), d'office le lieu
// en cours de son monde, et sur sa carte, à droite, « Changer » s'il y a d'autres lieux pour l'accueillir (accueille,
// regles.js) : la liste (listeLieux) prend la place de la carte ; un toucher choisit et la referme.
function namePage(k) {
  const w = SPEC[k].w,
    L = accueille(S, w);
  let z = S.zone[w];
  proposeLieu(S, z);
  page(
    {
      title: 'Bienvenue !',
      cls: 'aere',
      must: true,
      html: () =>
        `<div class="gift grand"><svg viewBox="-24 -34 52 42">${ART[k]()}</svg></div>${nameField(k)}<div class="lieuchoix"><p class="foyer">${SAC.lieu}</p><div class="lieu-l" id="foyerL"><span class="contenu" id="foyerC">${lieuContenu(z)}</span>${
          L.length > 1 ? `<button class="btn alt" id="lieuBtn" aria-expanded="false">${SAC.changer}</button>` : ''
        }</div>${L.length > 1 ? listeLieux(z, L) : ''}</div>`,
      foot: () => `<button class="btn wide" id="wel">Suivant</button>`,
      bind: () => {
        bindName();
        if (L.length > 1)
          bindListeLieux(
            'lieuBtn',
            i => {
              z = i;
              $('foyerC').innerHTML = lieuContenu(z);
            },
            'foyerL'
          );
        $('wel').onclick = () => {
          const name = takeName();
          if (!name) return;
          soireeLibere(S, name, z);
          mesurer('animal');
          // De retour sur le monde, la carte montre son foyer.
          voirLieu(z);
          save();
          soireeSuite();
        };
      }
    },
    true
  );
}
// Présentation du lagon (première visite) : sur le monde, une fois les libérations en attente terminées.
function lagonIntro() {
  if (pages.length || !S.lagonIntro || S.guide) return;
  S.lagonIntro = 0;
  if (S.world !== 'lagon') {
    S.world = 'lagon';
    render();
  }
  guideStart('lagon');
}
// Le lagon s'ouvre (fiche 04) : une petite fête, une seule fois ; il reste ouvert pour toujours.
// Dans la soirée, juste après le nom du premier animal marin, puis on nomme ce sanctuaire (fiche 10) ; la
// présentation du lagon suit la soirée. Une soirée reprise avant le nom rouvre la fête.
function lagonParty() {
  return {
    title: LIEU.mer,
    cls: 'aere',
    must: true,
    html: () => `${ceremony('saumon', '', true)}<p class="congrats">${LAGON_OPEN}</p>`,
    foot: () => `<button class="btn wide" id="fete">Découvrir</button>`,
    bind: () =>
      ($('fete').onclick = () =>
        page(
          nomLieu(S.zone.lagon, 'Suivant', () => {
            S.lagonIntro = 1;
            soireeAvance(S);
            save();
            soireeSuite();
          }),
          true
        ))
  };
}
