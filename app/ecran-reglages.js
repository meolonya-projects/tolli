// Réglages (roue crantée en haut du monde, fiche 05) : carte postale, « Comment ça marche », boutons de test.
// Mode photo : une page « Carte postale » avec une copie du monde (sans le ciel allongé).
const postcard = () =>
  page({
    title: 'Carte postale',
    html: () =>
      `<div class="postcard"><div class="pic" id="pic"></div><p><span>${APP} · ${esc(nomEnCours(S, S.world))}</span><small>${dateTxt(aujourdhui(S))}</small></p></div><p class="tip">Fais une capture d'écran pour garder ta carte postale</p>`,
    bind: () => {
      const c = svg.cloneNode(true);
      c.removeAttribute('id');
      c.setAttribute('viewBox', `0 0 360 ${300 + ROAM}`);
      $('pic').style.aspectRatio = `360/${300 + ROAM}`;
      // Ni bulles d'eau ni bulle « … » de la mission : ce n'est qu'un souvenir.
      c.querySelectorAll('#bubbles, .mbulle').forEach(e => e.remove());
      c.innerHTML = suffixeIds(c.innerHTML, '-carte');
      $('pic').appendChild(c);
    }
  });
// Guide d'ajout à l'écran d'accueil (fiche 11, point 2) : une seule fois, au retour sur le monde juste après le
// tutoriel du monde (S.installVu, facultatif : false à la fin du tutoriel, true une fois montré ; absent pour une partie
// commencée avant), jamais quand l'app tourne déjà en mode installé ; retrouvable dans les Réglages.
const modeInstalle = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Android (Chrome) : son invitation à installer est gardée pour le bouton « Installer » du guide.
let invitationInstall = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  invitationInstall = e;
});
let ongletInstall = /Android/i.test(navigator.userAgent) ? 'android' : 'iphone';
const installDu = () => S.installVu === false && !S.guide && !S.soiree && !modeInstalle() && !pages.length;
function guideInstall() {
  S.installVu = true;
  save();
  const qui = [...S.animals].reverse().find(a => !isComp(a)) || comp(S);
  const p = {
    title: INSTALL.titre,
    cls: 'aere',
    html: () =>
      `<div class="illus">${surPre(`<span class="portrait"><svg viewBox="-24 -34 52 42">${artOf(qui)}</svg></span>`, SPEC[qui.t].w === 'lagon')}<h3>${INSTALL.phrase.replace('{n}', esc(qui.name))}</h3></div><div class="seg" role="tablist">${INSTALL.onglets
        .map(([k, l]) => `<button role="tab" data-os="${k}" aria-selected="${ongletInstall === k}">${l}</button>`)
        .join('')}</div><ol class="gestes">${INSTALL[ongletInstall]
        .map(t => `<li>${esc(t).replace('{partager}', PARTAGER).replace('{menu}', MENU_POINTS)}</li>`)
        .join('')}</ol>${
        ongletInstall === 'android' && invitationInstall
          ? `<button class="btn alt wide" id="installer">${INSTALL.installer}</button>`
          : ''
      }`,
    foot: () => `<button class="btn wide" id="installOk">${INSTALL.ok}</button>`,
    bind: () => {
      centrerDessin(document.querySelector('#pgBody .illus svg'));
      $$('[data-os]').forEach(
        b =>
          (b.onclick = () => {
            ongletInstall = b.dataset.os;
            redraw(p);
          })
      );
      // Depuis les Réglages : retour aux Réglages ; après le tutoriel : retour au monde.
      $('installOk').onclick = () => (pages.length > 1 ? back() : fermer());
      if ($('installer'))
        $('installer').onclick = () => {
          invitationInstall.prompt();
          invitationInstall.userChoice.finally(() => {
            invitationInstall = null;
            redraw(p);
          });
        };
    }
  };
  page(p);
}
// Invitation au questionnaire (fiche 11, point 8) : une page douce au retour sur le monde, une fois par palier de soirs
// (avisDu, regles.js ; plusieurs paliers atteints d'un coup : une seule invitation) ; « Répondre » ouvre le questionnaire
// (lien externe), « Plus tard » ramène au monde.
function invitationAvis() {
  S.avis = [...new Set([...(S.avis || []), ...AVIS.soirs.filter(n => n <= S.soirs)])];
  save();
  page({
    title: AVIS.titre,
    cls: 'aere',
    html: () => `${say(AVIS.phrase)}<p class="note center">${phrases(AVIS.note)}</p>`,
    foot: () =>
      `<div class="menu"><a class="btn wide lien" id="avisOk" href="${esc(LIENS.questionnaire)}" target="_blank" rel="noopener">${AVIS.repondre}</a><button class="btn alt wide" id="avisPlusTard">${AVIS.plusTard}</button></div>`,
    bind: () => {
      $('avisOk').addEventListener('click', () => setTimeout(fermer, 300));
      $('avisPlusTard').onclick = fermer;
    }
  });
}
// Sauvegarder ma partie (fiche 11, point 3) : le code (codePartie, sauvegarde.js), copié ou rangé dans un fichier (sur
// iPhone, la feuille de partage : « Enregistrer dans Fichiers »). Le jour de la copie est gardé (S.sauvee, facultatif) :
// le rappel doux attend un mois de plus.
function sauverPartie() {
  let msg = '',
    manuel = false;
  const code = () => codePartie(S),
    fait = m => {
      S.sauvee = aujourdhui(S);
      save();
      msg = m;
      redraw(p);
    };
  const p = {
    title: PARTIE.sauver,
    html: () =>
      `<p>${PARTIE.sauverIntro}</p><div class="menu"><button class="btn wide" id="copier">${PARTIE.copier}</button><button class="btn alt wide" id="fichier">${PARTIE.fichier}</button></div>${
        manuel
          ? `<label class="note" for="code">${PARTIE.copierMain}</label><textarea id="code" class="code" readonly rows="4">${code()}</textarea>`
          : ''
      }<p class="note center" role="status">${msg}</p>`,
    bind: () => {
      if (manuel) $('code').select();
      // Le presse-papiers peut être refusé (cadre, ancien téléphone) : le code s'affiche alors, prêt à copier.
      $('copier').onclick = () =>
        (navigator.clipboard ? navigator.clipboard.writeText(code()) : Promise.reject())
          .then(() => fait(PARTIE.copie))
          .catch(() => {
            manuel = true;
            fait('');
          });
      $('fichier').onclick = () => {
        const nom = `tolli-partie-${new Date().toISOString().slice(0, 10)}.txt`,
          f = new File([code()], nom, { type: 'text/plain' });
        if (navigator.canShare && navigator.canShare({ files: [f] }))
          return navigator
            .share({ files: [f] })
            .then(() => fait(PARTIE.fichierPret))
            .catch(() => {});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(f);
        a.download = nom;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        fait(PARTIE.fichierPret);
      };
    }
  };
  page(p);
}
// Résumé d'une partie retrouvée : « 12 animaux · 30 soirs ».
const resumePartie = s => {
  const n = s.animals.filter(a => !isComp(a)).length;
  return `${n} animal${n > 1 ? 'x' : ''} · ${s.soirs} soir${s.soirs > 1 ? 's' : ''}`;
};
// Retrouver ma partie (fiche 11, point 3) : un code collé, un fichier, ou une partie gardée à l'abri (mise de côté par
// la partie A : illisible, réparée, remplacée…) ; chacune relue par lireCode, sans rien toucher, puis « Reprendre ».
function retrouverPartie() {
  let erreur = '';
  const essayer = texte => {
    const r = lireCode(texte);
    if (r.erreur) {
      erreur = PARTIE.invalide;
      return redraw(p);
    }
    reprendrePartie(r.s);
  };
  const abri = store
    .misesDeCote()
    .map(m => ({ m, r: lireCode(m.texte) }))
    .reverse();
  const p = {
    title: PARTIE.retrouver,
    html: () =>
      `<label for="colle"><h4>${PARTIE.coller}</h4></label><textarea id="colle" class="code" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="note" role="alert">${erreur}</p><div class="menu"><button class="btn wide" id="collerOk">${PARTIE.reprendre}</button><label class="btn alt wide fichier">${PARTIE.choisir}<input type="file" id="choisir" accept=".txt,.json,text/plain,application/json"></label></div>${
        abri.length
          ? `<h4>${PARTIE.abri}</h4><ul class="abris">${abri
              .map(
                ({ m, r }, i) =>
                  `<li><span><b>${m.quand ? dateTxt(jourDe(Date.parse(m.quand))) : '—'}</b><small>${r.erreur ? PARTIE.illisible : resumePartie(r.s)}</small></span>${r.erreur ? '' : `<button class="btn" data-abri="${i}">${PARTIE.reprendre}</button>`}</li>`
              )
              .join('')}</ul>`
          : ''
      }`,
    bind: () => {
      $('collerOk').onclick = () => essayer($('colle').value);
      $('choisir').onchange = e => {
        const f = e.target.files[0];
        if (f) f.text().then(essayer);
      };
      $$('[data-abri]').forEach(b => (b.onclick = () => reprendrePartie(abri[+b.dataset.abri].r.s)));
    }
  };
  page(p);
}
// Avant de reprendre : un mot (la partie en cours sera gardée à l'abri) ; puis la partie retrouvée remplace celle en
// cours (store.remplacer) et le jeu repart d'elle, sur le monde.
function reprendrePartie(s) {
  page({
    title: PARTIE.retrouver,
    cls: 'aere',
    html: () => `<h3 class="center">${resumePartie(s)}</h3><p class="center">${PARTIE.remplace}</p>`,
    foot: () => `<button class="btn wide" id="reprendre">${PARTIE.reprendre}</button>`,
    bind: () =>
      ($('reprendre').onclick = () => {
        store.remplacer(s);
        pages.length = 0;
        prevW = {};
        demarrer(s);
        home();
        if (!S.onb) return onboarding();
        toast(PARTIE.retour);
      })
  });
}
// Vie privée (fiche 21) : ce qui est compté, par qui, et le choix de ne plus être compté (choixMesure, mesure.js),
// gardé dans la partie ; « Retour » ramène aux Réglages.
function viePrivee() {
  const p = {
    title: VIE_PRIVEE.titre,
    html: () =>
      `<p>${phrases(VIE_PRIVEE.phrase)}</p><h4>${VIE_PRIVEE.compte}</h4><ul class="aide">${VIE_PRIVEE.moments
        .map(t => `<li>${t}</li>`)
        .join('')}</ul><p class="note">${VIE_PRIVEE.qui}</p>${
        S.compter === false
          ? `<p class="center" role="status">${VIE_PRIVEE.refuse}</p><button class="btn wide" id="recompter">${VIE_PRIVEE.recompter}</button>`
          : `<button class="btn alt wide" id="refuser">${VIE_PRIVEE.refuser}</button>`
      }`,
    bind: () => {
      const choisir = compter => () => {
        choixMesure(compter);
        save();
        redraw(p);
      };
      if ($('refuser')) $('refuser').onclick = choisir(false);
      if ($('recompter')) $('recompter').onclick = choisir(true);
    }
  };
  page(p);
}
// Menu de test (fiche 11, point 4) : visible d'office là où l'on travaille (fichier local, petit serveur, maquette
// claude.ai dans son cadre) ; caché sur l'adresse publique, pour les testeurs. 5 touchers sur le numéro de version (en
// moins de 3 s) l'ouvrent ou le referment, partout ; le choix est gardé dans la partie (S.test, facultatif).
const TEST_ICI =
  location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || window.self !== window.top;
const testVisible = () => S.test ?? TEST_ICI;
// Un interrupteur (id du bouton, libellé, état ; classe en plus : « reglage » pour une ligne en carte, comme « Sons »).
const interrupteur = (id, l, on, classe = '') =>
  `<div class="inter ${classe}"><span>${l}</span><button role="switch" id="${id}" aria-checked="${!!on}" aria-label="${l}"><i></i></button></div>`;
let touchersVersion = [];
// Réglages : un moment à part (plein écran, Fermer) ; la section « Test » n'y est que si testVisible().
let passVege = true; // « +7 jours », « +14 jours », « +1 mois » : journées végétales, ou au hasard selon les habitudes
function settings() {
  const p = {
    title: 'Réglages',
    html: () =>
      `<div class="menu">${interrupteur('sons', 'Sons', sonsActifs(), 'reglage')}<button class="btn alt wide" id="cam">Carte postale</button><button class="btn alt wide" id="plusAide">ⓘ Comment ça marche</button><button class="btn alt wide" id="sauver">${PARTIE.sauver}</button><button class="btn alt wide" id="retrouver">${PARTIE.retrouver}</button>${
        LIENS.contact
          ? `<a class="btn alt wide lien" id="contact" href="mailto:${LIENS.contact}?subject=${encodeURIComponent(APP + ' ' + VERSION)}">${CONTACT_BOUTON}</a>`
          : ''
      }<button class="btn alt wide" id="viePrivee">${VIE_PRIVEE.titre}</button>${
        modeInstalle() ? '' : `<button class="btn alt wide" id="installGuide">${INSTALL.titre}</button>`
      }</div>${
        testVisible()
          ? `<h4>Test</h4><p class="note">${dateTxt(aujourdhui(S))}</p><div class="seg" role="tablist">${[
              [true, 'Végétales'],
              [false, 'Au hasard']
            ]
              .map(([v, l]) => `<button role="tab" data-vege="${v}" aria-selected="${passVege === v}">${l}</button>`)
              .join('')}</div><div class="demo">${Object.entries(DEMO)
              .map(([k, [l]]) => `<button id="${k}">${l}</button>`)
              .join(
                ''
              )}</div><p class="note viv">Vivacité</p><div class="seg viv" role="tablist" aria-label="Vivacité">${Object.entries(
              VIVACITE
            )
              .map(([k, v]) => `<button role="tab" data-viv="${k}" aria-selected="${niveau(S) === v}">${v.n}</button>`)
              .join(
                ''
              )}</div>${interrupteur('rapide', 'Animations rapides', S.rapide)}${interrupteur('kitTest', 'Kit de Noël', S.kitTest)}`
          : ''
      }<p class="version" id="version">${APP} ${VERSION}</p>`,
    bind: () => {
      // Sons (fiche 30) : allumés au départ ; coupés, plus aucun son (champ facultatif S.sons).
      $('sons').onclick = () => {
        S.sons = !sonsActifs();
        save();
        redraw(p);
      };
      $('cam').onclick = postcard;
      $('plusAide').onclick = aide;
      if ($('installGuide')) $('installGuide').onclick = guideInstall;
      $('sauver').onclick = sauverPartie;
      $('retrouver').onclick = retrouverPartie;
      $('viePrivee').onclick = viePrivee;
      $('version').onclick = () => {
        const t = Date.now();
        touchersVersion = [...touchersVersion.filter(x => t - x < 3000), t];
        if (touchersVersion.length < 5) return;
        touchersVersion = [];
        S.test = !testVisible();
        save();
        redraw(p);
      };
      if (!testVisible()) return;
      $$('[data-vege]').forEach(
        b =>
          (b.onclick = () => {
            passVege = b.dataset.vege === 'true';
            redraw(p);
          })
      );
      // Vivacité de la carte (VIVACITE, data.js) : gardée dans la sauvegarde ; la carte la suit aussitôt.
      $$('[data-viv]').forEach(
        b =>
          (b.onclick = () => {
            S.vivacite = b.dataset.viv;
            save();
            redraw(p);
          })
      );
      // Animations rapides : chaque écran s'affiche dans son état final, comme en mouvement réduit (majCalme, pages.js).
      $('rapide').onclick = () => {
        S.rapide = !S.rapide;
        save();
        majCalme();
        redraw(p);
      };
      // Kit de Noël : la Boutique le montre en dehors de ses dates (kitOuvert, regles.js), pour l'essayer dans la maquette.
      $('kitTest').onclick = () => {
        S.kitTest = !S.kitTest;
        save();
        redraw(p);
      };
      for (const k in DEMO)
        $(k).onclick = () => {
          home();
          DEMO[k][1]();
        };
    }
  };
  page(p);
}
// Avancer l'horloge du jeu (Jour suivant, +6 heures) : la carte suit, un mot dans la bulle, et la veille à rattraper
// s'ouvre si la date a changé.
function plusTard(avance, mot) {
  avance();
  save();
  render();
  toast(mot);
  setTimeout(() => {
    if (veilleDue()) evening();
  }, 700);
}
// Boutons de test (Réglages → Test) : ils ramènent au monde puis agissent ; la date passe par aujourdhui().
const DEMO = {
  jour: ['Jour suivant', () => plusTard(() => avancer(S), `Nouveau jour : ${dateTxt(aujourdhui(S) + 1, true)}`)],
  // Cœurs des soins (fiche 20) : un cœur se perd toutes les 6 heures.
  h6: [
    '+6 heures',
    () =>
      plusTard(
        () => avancerHeures(S, 6),
        `6 heures plus tard : ${new Date(heureJeu(S) + 6 * 36e5).toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' })}`
      )
  ],
  ...Object.fromEntries(
    [
      [7, '+7 jours'],
      [14, '+14 jours'],
      [30, '+1 mois']
    ].map(([n, l]) => [
      'p' + n,
      [
        l,
        () => {
          passDays(S, n, passVege);
          save();
          soireeSuite();
        }
      ]
    ])
  ),
  ...Object.fromEntries(
    [
      ['ferme', 'Terre', 'terre'],
      ['lagon', 'Mer', 'mer']
    ].map(([w, k, l]) => [
      'presque' + k,
      [
        `Presque complet (${l})`,
        () => {
          presqueSanctuaire(S, w);
          save();
          render();
          lagonIntro();
        }
      ]
    ])
  ),
  // Essai du sac : un sanctuaire terrestre perd deux animaux, le prochain animal aura le choix du lieu.
  pasPleins: [
    'Deux lieux pas pleins',
    () => {
      deuxLieuxPasPleins(S);
      save();
      render();
      toast('Prêt : touche « Jour suivant »');
    }
  ],
  year: [
    "Avancer d'un an",
    () => {
      avancer(S, 365);
      save();
      render();
      toast('Un an plus tard… regarde les fiches de tes animaux');
    }
  ],
  reset: [
    'Recommencer',
    () => {
      const test = S.test;
      S = fresh();
      if (test != null) S.test = test; // le menu de test reste comme il était
      prevW = {};
      save();
      render();
      onboarding();
    }
  ]
};
