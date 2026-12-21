// Soirée « Ma journée » : la question, la grille, puis la soirée de célébration (jauges, découvertes, nom, réussite).
// Message de palier pour la bulle du compagnon : { m, coins }.
const palMsg = p => ({
  m: `Palier${p.length > 1 ? 's' : ''} ${p.map(x => x[0]).join(', ')} soirs !${p.some(x => x[2]) ? " Un décor t'attend dans tes cadeaux." : ''}`,
  coins: palCoins(p)
});
const plantTxt = w => `Une plante a poussé ${esc(dansLieu(S, S.zone[w]))} !`;
// Texte d'une surprise du soir (surprise(), regles.js), avec l'icône de pièce pour un gain.
const SURPRISE_TXT = {
  objet: r =>
    r.l
      ? `${esc(r.who)} revient de balade : ${esc(BALADE.objet.replace('{l}', r.l))} ${r.d} (dans tes cadeaux)`
      : `Surprise : ${esc(r.who)} a trouvé un objet ! ${r.d} (dans tes cadeaux)`,
  graine: () => 'Surprise : une graine a germé, une plante a poussé !',
  visiteur: r => `Surprise : ${un(r.t)} ${SPEC[r.t].n.toLowerCase()} passe la nuit chez toi !`,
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
// Soir déjà enregistré : les jauges telles qu'elles sont et le prochain rendez-vous, sans second enregistrement ; même
// titre que la page du jour (porteuse, 20/12).
// La nuit est tombée (fiche 29) : le compagnon dort en boule, sous la lune.
function donePage(replace) {
  const mot = paquet(S, 'demain', COMP_DEMAIN);
  page(
    {
      title: JOUR_TITRE,
      ciel: 'nuit',
      html: () =>
        `${scene(mot, SCENE.demain)}<div class="fl"><div class="bars">${CATS.map(c => barRow(c, pctOf(S, c.k), pctOf(S, c.k))).join('')}</div></div>`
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
        (veille ? VEILLE.bulle : retour(S) && !retourFete(S) ? nouvelleRetour(S) : COMP_HI[S.soirs % COMP_HI.length]);
  const cats = gridCats(S),
    // Page d'hier (fiche 29) : « Oups ! » en tête de la bulle, le petit calendrier d'hier à côté de la question.
    oups = hi === VEILLE.bulle ? `<b class="oups">${VEILLE.oups}</b>` : '',
    [jour, mois] = dateCalendrier(aujourdhui(S) - 1),
    q = VEILLE.question,
    question = veille
      ? `<div class="cal-ligne"><span class="calendrier" aria-hidden="true"><b>${VEILLE.calendrier}</b><span>${jour}</span><i>${mois}</i></span><h3>${q[0]}<em>${q[1]}</em>${q[2]}<br>${q[3]}</h3></div>`
      : `<h3>${SOIR_QUESTION}</h3>`;
  // La grille (fiche 29) : une colonne teintée par catégorie, son icône en tête ; un picto par moment ; chaque case à
  // sa place (ligne, colonne).
  const grille = () =>
    `<div class="grid" style="--n:${cats.length}">${cats
      .map(
        (c, i) =>
          `<span class="col t-${c.k}" style="grid-column:${i + 2}"></span><span class="gh" style="grid-column:${i + 2}"><i><svg viewBox="-16 -30 36 36">${catIcon(c)}</svg></i>${c.s}</span>`
      )
      .join('')}${MOMENTS.map(
      ([m, l], r) =>
        `<span class="gm" style="grid-row:${r + 2}"><svg viewBox="0 0 24 24" aria-hidden="true">${PICTO_MOMENT[m]}</svg>${l}</span>${cats
          .map(
            (c, i) =>
              `<button class="cell" style="grid-row:${r + 2};grid-column:${i + 2}" data-mo="${m}" data-c="${c.k}" aria-pressed="${marks.has(m + '|' + c.k)}" aria-label="${l} : ${c.s}"><svg viewBox="-16 -30 36 36">${catIcon(c)}</svg></button>`
          )
          .join('')}`
    ).join('')}</div>`;
  const p = {
    title: veille ? VEILLE.titre : JOUR_TITRE,
    ciel: veille ? 'hier' : 'soir',
    html: () =>
      `${scene(hi, SCENE.question, oups)}<div class="fl">${question}<div class="yesno choix${open ? ' mini' : ''}"><button class="oui" id="oui"${
        open ? ' data-eteint' : ''
      }>${PICTO_OUI}Oui !</button><button class="pas" id="pastout" aria-pressed="${open}">${PICTO_PAS}Pas tout à fait</button></div>${open ? grille() : ''}${
        veille && !tuto ? `<button class="link center" id="skip">${VEILLE.passer}</button>` : ''
      }</div>`,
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
  page(e.t === 'animal' ? decouverte(arrivee(e)) : e.t === 'lagon' ? lagonParty() : jaugesPage());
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
    ciel: 'soir',
    must: true,
    html: () => {
      const v = soireeJauges(S);
      return `${scene(mot, SCENE.bilan)}<div class="fl"><div class="bars">${CATS.map(c => barRow(c, v[c.k], v[c.k])).join('')}</div>
   <button class="link center" id="aide">ⓘ Comment ça marche</button></div>`;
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
// Jauge pleine : elle s'illumine, son icône fait un petit bond, quelques étincelles, « Un animal arrive ! » ; le
// compagnon saute de joie (fiche 29 ; sa phrase reste celle du tutoriel pendant la première soirée).
function plein(r) {
  const st = guideStep();
  scenePose(SCENE.plein, st && st.wait === 'bilan' ? '' : paquet(S, 'arrive', SOIR_COMP.arrive));
  r.classList.add('plein');
  jouerSon('jauge');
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
    merci =
      L.length === 1
        ? paquet(S, 'merci1', SOIR_COMP.merci1).replace('{n}', esc(L[0].name))
        : L.length
          ? paquet(S, 'merci', SOIR_COMP.merci)
          : R.mots[1],
    total = soireeGains(R),
    // Pièces trouvées en balade (fiche 13) : une ligne des gains (« Biscotte a trouvé des pièces sous un buisson »).
    poste = k =>
      k === 'surprise' && sp
        ? esc(BALADE.pieces.replace('{n}', sp.who).replace(' {l}', sp.l ? ' ' + sp.l : ''))
        : SOIREE.pieces[k],
    apres = nouvelles(R),
    [id, txt] = apres.length ? ['suite', 'Suivant'] : boutonFin();
  const p = {
    title: SOIREE.reussite,
    ciel: 'fete',
    must: true,
    // Fiche 29 : le compagnon saute de joie sous les rayons ; les gains sur un ticket doré, le total dedans.
    html: () =>
      `${scene(merci, SCENE.reussite)}<div class="fl">${
        L.length
          ? `<div class="sauves">${L.map(a => `<div class="sauve seq">${surPre(surDessin(artOf(arrivee(a))), SPEC[arrivee(a).t].w === 'lagon')}<b>${esc(a.name)}</b></div>`).join('')}</div>`
          : ''
      }<div class="ticket"><ul class="gains">${Object.entries(R.pieces)
        .filter(([k, n]) => n && k !== 'sanct')
        .map(([k, n]) => `<li class="seq"><span>${poste(k)}</span>${gain(n)}</li>`)
        .join('')}</ul><p class="total seq" id="total">${gain(0)}</p></div></div>`,
    foot: () => `<button class="btn wide" id="${id}" hidden>${txt}</button>`,
    bind: () => {
      const on = el => el.classList.add('on'),
        tot = $('total');
      $$('#pgBody svg.sur-pre').forEach(cadrerSurPre);
      $(id).onclick = apres.length ? () => page(nouvellesPage(apres), true) : versFin;
      // Fiche 30 : les clochettes de « Belle soirée ! », puis la pluie de pièces quand le compteur monte (pas s'il est passé).
      jouerSon('soiree');
      enchaine(p, [
        ...[...$$('.seq')].filter(el => el !== tot).map((el, i) => [i ? 450 : 150, () => on(el)]),
        [
          500,
          vite => (
            on(tot),
            vite || jouerSon('pieces'),
            compte(tot.querySelector('.gainc').lastChild, 0, total, vite ? 0 : 1200, n => '+' + n)
          )
        ],
        [1300, () => (tot.classList.add('fete'), etincelles(tot, 12, 48))],
        [600, () => ($(id).hidden = false)]
      ]);
    }
  };
  return p;
}
// Ce qui suit les gains : la surprise du soir (sauf les pièces, déjà comptées), le palier, un vêtement offert (fiche 26 B),
// les plantes ; chacun avec son image, sur le fond de son monde : [dessin, texte, mer]. Un vêtement offert se découvre
// comme une plante, seul sur son pré (le compagnon propose ensuite qu'on le lui mette : invitationVet, bulles.js).
function nouvelles(R) {
  const sp = R.surprise,
    animal = n => S.animals.find(a => a.name === n),
    art = a => (a ? artOf(a) : ART.fleurs()),
    merDe = n => !!animal(n) && SPEC[animal(n).t].w === 'lagon',
    MERS = {
      objet: () => decorWorld(sp.t) === 'lagon',
      graine: () => S.world === 'lagon',
      visiteur: () => SPEC[sp.t].w === 'lagon',
      souvenir: () => merDe(sp.who),
      amitie: () => merDe(sp.a) && merDe(sp.b)
    },
    ARTS = {
      objet: () => (ART[sp.t] || ART.coffre)(),
      graine: () => ART.fleurs(),
      visiteur: () => ART[sp.t](),
      souvenir: () => art(animal(sp.who)),
      amitie: () =>
        `<g transform="translate(-11 0) scale(.72)">${art(animal(sp.a))}</g><g transform="translate(12 0) scale(-.72 .72)">${art(animal(sp.b))}</g>`
    },
    deco = (R.pals.filter(x => x[2]).pop() || [])[2],
    vets = R.vets || [];
  return [
    sp && sp.k !== 'pieces' && [ARTS[sp.k](), surpriseTxt(sp), MERS[sp.k]()],
    R.pals.length && [(ART[deco] || ART.coffre)(), esc(palMsg(R.pals).m), !!deco && decorWorld(deco) === 'lagon'],
    ...vets.map(([k, c]) => [
      VET_DESSIN.seul(vetement(k).z, k, c),
      esc(VET_TXT.cadeau.replace('{n}', comp(S).name).replace('{v}', vetement(k).palier.cadeau)),
      S.world === 'lagon'
    ]),
    ...R.plantes.map(w => [(w === 'lagon' ? ART.corail : ART.fleurs)(), plantTxt(w), w === 'lagon'])
  ].filter(Boolean);
}
// Fiche 29 : le compagnon sautille de joie au-dessus des cadeaux, chacun sur une carte d'une couleur douce.
const TEINTES_NOUV = ['rose', 'miel', 'lagon'];
function nouvellesPage(apres) {
  const surprise = S.soiree.surprise && S.soiree.surprise.k !== 'pieces',
    mot = surprise ? paquet(S, 'surprise', SOIR_COMP.surprise) : SOIR_COMP.nouvelles[0];
  const p = {
    title: surprise ? SOIREE.surprise : SOIREE.nouvelles,
    ciel: 'soir',
    must: true,
    html: () =>
      `${scene(mot, SCENE.nouvelles)}<div class="fl">${apres
        .map(
          ([a, t, m], i) =>
            `<div class="nouv seq ${TEINTES_NOUV[i % TEINTES_NOUV.length]}">${surPre(surDessin(a), m)}<p>${t}</p></div>`
        )
        .join('')}</div>`,
    foot: () => `<button class="btn wide" id="${boutonFin()[0]}">${boutonFin()[1]}</button>`,
    bind: () => {
      $(boutonFin()[0]).onclick = versFin;
      $$('#pgBody svg.sur-pre').forEach(cadrerSurPre);
      enchaine(
        p,
        [...$$('.seq')].map((el, i) => [i ? 500 : 150, () => el.classList.add('on')])
      );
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
  page({
    title: 'Comment ça marche',
    html: () => `<ul class="aide">${AIDE.map(t => `<li>${phrases(t)}</li>`).join('')}</ul>`
  });
// Confettis de la découverte (CONFETTIS, data.js) : semés sur toute la scène, chacun tombe de sa hauteur au temps --d.
const confettis = (niv, combien) => {
  const cols = CONFETTIS.couleurs[niv];
  return Array.from({ length: combien }, (_, i) => {
    const x = 3 + Math.random() * 94,
      y = 3 + Math.random() * 90;
    return `<i class="conf${i % 3 ? '' : ' rond'}" style="left:${r2(x)}%;top:${r2(y)}%;background:${cols[i % cols.length]};--rot:${Math.round(Math.random() * 360)}deg;--d:${r2(DECOUVERTE.eclat + Math.random() * 0.3)}s;--h:${Math.round(160 + y * 4)}px"></i>`;
  }).join('');
};
// Grandes étoiles des robes rares et légendaires, l'une après l'autre à partir de delai (s).
const etoilesNiveau = (niv, delai) =>
  (CONFETTIS.etoiles[niv] || [])
    .map(
      ([x, y, t], i) =>
        `<svg class="conf-etoile" viewBox="-7 -7 14 14" style="left:${x}%;top:${y}%;width:${t}px;height:${t}px;fill:${CONFETTIS.couleursEtoiles[niv][i % CONFETTIS.couleursEtoiles[niv].length]};--d:${r2(delai + i * 0.25)}s">${SYMBOLE_NIVEAU.r}</svg>`
    )
    .join('');
// Le ruban de la robe : « Robe » en petit devant son nom (découverte, Bienvenue).
const rubanRobe = (r, niv, cls = '', style = '') =>
  `<p class="ruban ${cls}" data-niv="${niv}"${style ? ` style="${style}"` : ''}><span><small>${DECOUVERTE.robe}</small>${r.n}</span></p>`;
// Découverte (règles §3 ; fiche 01, temps 2, maquettes validées le 4/12) : un seul écran (DECOUVERTE, data.js). La caisse
// remue ; « Vous avez sauvé un animal ! » dans la bulle du compagnon, au-dessus de « Libérer ». Libérée : le cadenas
// tremble, la caisse s'envole, l'animal sort et saute ; puis tout éclate ensemble, sur tout l'écran (couche « decouv-plein »,
// sous la page) : rayons, couleur du niveau, confettis, étoiles, halo d'une légendaire ; au temps F (selon le niveau),
// le cadre et « Félicitations ! » d'un coup, puis l'espèce, la robe et sa pastille, la carte de la vignette (« Voir → »
// ouvre « Sa robe » ; tampon « Nouveau » quand elle est nouvelle), et « Suivant ». Rien ne trahit l'animal ni le niveau
// de sa robe avant qu'il sorte (le reste de la page n'est écrit qu'à la libération). Un toucher passe l'animation ;
// mouvement réduit : l'état final aussitôt ; animations rapides : déjà révélée.
function decouverte(a) {
  const r = robeCollection(a),
    niv = r ? r.niv : 'c',
    n = vignetteDe(a),
    neuve = n != null && !S.animals.some(x => x.saved && vignetteDe(x) === n),
    v = n != null ? vignettesAlbum(S)[n - 1] : null,
    T = DECOUVERTE.temps[niv],
    E = DECOUVERTE.eclat,
    t = x => `--d:${r2(T.F + x)}s`,
    // « Suivant » une demi-seconde après le dernier élément (le tampon, sinon la vignette, sinon la robe).
    suivant = T.F + (neuve ? 2.6 : v ? 2.1 : 1.5),
    combien = Math.round(CONFETTIS.niveau[niv] * (neuve ? CONFETTIS.neuve : 1));
  let libere = !!S.rapide;
  // Le compagnon de la bulle sautille avec la caisse, puis saute de joie à la libération (fiche 29).
  const mot = paquet(S, 'caisse', SOIR_COMP.caisse);
  const oterPlein = () => {
    const e = $('decouvPlein');
    if (e) e.remove();
  };
  const ici = () => pgTop() === p;
  const finir = () => {
    if (!ici()) return;
    $('pgBody').classList.add('fin');
    if ($('before')) $('before').hidden = true;
    if ($('decouvPlein')) $('decouvPlein').classList.add('fin');
    $('next').hidden = false;
  };
  const revele = () =>
    `<p class="apres congrats decouv-t" style="${t(0.5)}">C'est ${nomMembre(a)} !</p>${
      r
        ? `${rubanRobe(r, niv, 'apres', t(1))}<p class="apres decouv-niv" style="${t(1)}">${pastilleNiveau(niv)}</p>`
        : ''
    }${
      v
        ? `<button type="button" class="apres decouv-album${neuve ? ' neuve' : ''}" id="histoire" style="${t(1.6)}"><span class="vig colle">${dessinVignette(v)}</span><span class="da-t"><b>${DECOUVERTE.saVignette}</b><em>${DECOUVERTE.voir}</em></span>${
            neuve
              ? `<span class="tampon"><i class="eclat"></i><span class="tampon-c"><svg viewBox="-7 -7 14 14" aria-hidden="true">${SYMBOLE_NIVEAU.r}</svg><b>${DECOUVERTE.nouveau}</b></span></span>`
              : ''
          }</button>`
        : ''
    }`;
  const p = {
    title: DECOUVERTE.titre,
    cls: 'decouv-page',
    must: true,
    html: () =>
      `<div class="decouv-haut" id="bravo"></div><div class="decouv anime" data-niv="${niv}"><div class="decouv-rayons"></div>${ceremony(a, libere ? '' : caisse(), libere, !libere, true)}</div><div id="revele"></div>`,
    foot: () =>
      `${libere ? '' : `<div id="before">${say(mot, comp(S), false, true)}</div>`}<button class="btn wide" id="free"${libere ? ' hidden' : ''}>Libérer</button><button class="btn wide" id="next" hidden>Suivant</button>`,
    bind: () => {
      const corps = $('pgBody'),
        lib = $('lib');
      corps.dataset.niv = niv;
      corps.style.cssText = `--F:${T.F}s;--E:${E}s`;
      // L'animal au centre de son cadre (sa silhouette mesurée), la caisse aussi ; les rayons partent de lui.
      centrerDessin(lib, lib.querySelector('.ani'), true);
      const vb = lib.viewBox.baseVal,
        pos = lib.querySelector('.caisse-pos');
      if (pos)
        pos.setAttribute('transform', `translate(${r2(vb.x + vb.width / 2)} ${r2(vb.y + vb.height / 2 + 19.5)})`);
      oterPlein();
      const c = lib.getBoundingClientRect(),
        couche = document.createElement('div');
      couche.id = 'decouvPlein';
      couche.className = 'decouv-plein';
      couche.dataset.niv = niv;
      couche.style.cssText = `--F:${T.F}s;--E:${E}s;--chute:${T.chute}s;--tour:${T.tour}s;--cx:${Math.round(c.left + c.width / 2)}px;--cy:${Math.round(c.top + c.height / 2)}px`;
      couche.innerHTML = `<div class="decouv-rayons"></div>${confettis(niv, combien)}${etoilesNiveau(niv, E)}`;
      document.body.appendChild(couche);
      const reveler = () => {
        $('bravo').innerHTML = `<p class="apres decouv-bravo" style="${t(0)}">${DECOUVERTE.bravo}</p>`;
        $('revele').innerHTML = revele();
        corps.classList.add('libre');
        couche.classList.add('libre');
        if ($('histoire'))
          $('histoire').onclick = e => (e.stopPropagation(), finir(), oterPlein(), ficheRobe(r, membreDe(a)));
      };
      // Déjà libérée (animations rapides, ou retour depuis « Sa robe ») : l'état final, directement.
      if (libere) {
        reveler();
        corps.classList.add('decouv-fond');
        finir();
      }
      $('free').onclick = () => {
        libere = true;
        jouerSon('liberer');
        lib.classList.add('free');
        $('free').hidden = true;
        reveler();
        if (reducedMotion()) {
          corps.classList.add('decouv-fond');
          return finir();
        }
        const b = $('before');
        b.className = 'dec-joie';
        b.querySelector('.pose').innerHTML = sautOf(comp(S), { sourit: true });
        b.querySelector('.dit').innerHTML = phrases(paquet(S, 'libere', SOIR_COMP.libere));
        setTimeout(() => ici() && (b.hidden = true), E * 1000);
        // La couleur du niveau seulement une fois l'animal sorti : rien ne la trahit avant.
        setTimeout(() => ici() && corps.classList.add('decouv-fond'), E * 1000);
        setTimeout(finir, suivant * 1000);
        // Un toucher passe l'animation (règles §3).
        corps.addEventListener('click', finir, { once: true });
      };
      $('next').onclick = () => (oterPlein(), namePage(a));
    }
  };
  return p;
}
// L'écran du nom, juste après la libération (règles §3) ; puis la soirée reprend. Aussi joli que la découverte
// (maquettes validées le 4/12) : l'animal dans sa scène à rayons qui tourne lentement, quelques confettis, le ruban de sa
// robe dessous.
// « Son foyer : » (fiche 18) puis le lieu, comme dans la liste des lieux (petite image, nom, habitants), d'office le lieu
// en cours de son monde, et sur sa carte, à droite, « Changer » s'il y a d'autres lieux pour l'accueillir (accueille,
// regles.js) : blocFoyer, commun avec la fiche d'un animal.
function namePage(a) {
  const w = SPEC[a.t].w,
    L = accueille(S, w),
    r = robeCollection(a),
    niv = r ? r.niv : 'c';
  let z = S.zone[w];
  proposeLieu(S, z);
  page(
    {
      title: 'Bienvenue !',
      cls: 'decouv-page',
      must: true,
      html: () =>
        `<div class="decouv bienvenue" data-niv="${niv}"><div class="decouv-rayons"></div>${confettis(niv, Math.round(CONFETTIS.niveau[niv] / 3))}${etoilesNiveau(niv, 0)}<svg class="decouv-ani" viewBox="-24 -34 50 42">${artOf(a)}</svg></div>${
          r ? rubanRobe(r, niv, 'petit') : ''
        }${nameField(a.t, '', membreDe(a))}${blocFoyer(z, L)}`,
      foot: () => `<button class="btn wide" id="wel">Suivant</button>`,
      bind: () => {
        const corps = $('pgBody'),
          ani = corps.querySelector('.decouv-ani');
        corps.dataset.niv = niv;
        corps.classList.add('decouv-fond');
        centrerDessin(ani, ani, true);
        bindName();
        bindFoyer(i => {
          z = i;
          $('foyerC').innerHTML = lieuContenu(z);
        });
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
    html: () => `${ceremony({ t: 'saumon' }, '', true)}<p class="congrats">${LAGON_OPEN}</p>`,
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
