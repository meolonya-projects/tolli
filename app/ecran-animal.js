// Fiche d'un animal : humeur (ses cœurs, fiche 20), caresse, nourrir, sa robe et ses trois cartes, amis, journal (fiche 23).
function hearts(box, x, y, n = 1) {
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div');
    h.className = 'heart';
    h.style.left = x - 9 + (Math.random() * 30 - 15) + 'px';
    h.style.top = y - 9 + (Math.random() * 16 - 8) + 'px';
    h.innerHTML = HEART_SVG;
    box.appendChild(h);
    setTimeout(() => h.remove(), 1300);
  }
}
// Réaction d'un animal (fiche 13, reaction() dans regles.js) : sa phrase dans la bulle, une courte animation du portrait
// (aucune en mouvement réduit : style.css), des étincelles pour une réaction rare.
// Réaction à une caresse ou à un repas : le portrait sourit (fiche 14), sa petite animation, le message.
function reagit(r, box, a) {
  const svg = box.querySelector('svg');
  svg.innerHTML = artOf(a, 'sourit');
  svg.classList.remove(...[...svg.classList].filter(c => c.startsWith('re-')));
  void svg.getBoundingClientRect();
  svg.classList.add('re-' + r.anim);
  if (r.rare) etincelles(box, 10, 40);
  toast(r.t);
}
function pet(a, box, p) {
  const r = box.getBoundingClientRect();
  hearts(box, r.width / 2, r.height / 2, 5);
  // Des câlins à l'infini (décision du 2/12) : une réaction à chaque fois ; la fiche ne se redessine qu'au premier câlin du
  // jour (son cœur), pour que l'animal continue de réagir quand on en refait.
  const re = petAnimal(S, a);
  save();
  reagit(re, box, a);
  missionDone('pet', a.id);
  if (re.premier) setTimeout(() => redraw(p), 900);
}
// Un dessin d'animal centré sur sa silhouette dans son cadre (mesuré une fois dessiné, sans changer sa taille) : les
// dessins ne sont pas tous posés au milieu de leur boîte (fiche 23).
function centrerDessin(svg) {
  const b = svg.getBBox(),
    v = svg.viewBox.baseVal;
  if (b.width) svg.setAttribute('viewBox', `${r2(b.x + b.width / 2 - v.width / 2)} ${v.y} ${v.width} ${v.height}`);
}
function info(id) {
  const a = S.animals.find(x => x.id == id);
  if (!a) return;
  const sp = SPEC[a.t],
    f = sp.food;
  // Tutoriel : « Essayez avec moi ! » — une friandise offerte, « Nourrir » mis en lumière.
  const tuto = isComp(a) && guideWait('compagnon');
  if (tuto) {
    S.food[f] = (S.food[f] || 0) + 1;
    save();
  }
  const p = {
    title: a.name,
    enseigne: true,
    html: () => {
      const stock = S.food[f] || 0,
        y = yearsWith(S, a),
        m = coeurs(S, a) - 1,
        plein = comble(S, a),
        calin = actif(S, a) && a.lastPet === aujourdhui(S),
        robe = robeDe(a.t, a.robe),
        friends = a.friends.map(i => S.animals.find(x => x.id == i)).filter(Boolean),
        mer = x => SPEC[x.t].w === 'lagon' || (isComp(x) && scaphandre(S)),
        tuile = (cls, lb, pic, v, bouton) =>
          `<${bouton ? `button type="button" ${bouton}` : 'div'} class="fa-tuile ${cls}"><span class="lb">${lb}</span><i class="pic">${pic}</i><span class="vl">${v}</span></${bouton ? 'button' : 'div'}>`;
      // Fiche d'un animal (fiche 23, maquettes validées le 2/12) : son nom sur un panneau en bois suspendu ; l'animal sur son pré, ses cœurs, son humeur dessous,
      // « Frottez du doigt… », Nourrir et Caresser ; sa robe et ses trois cartes (caractère, ce qu'il adore, arrivée) ;
      // la partie « Mission » du compagnon ; son foyer (« Changer » à côté) ; ses amis (un toucher ouvre leur fiche) ; son journal.
      return `<div class="fa-enseigne" aria-hidden="true"><span class="cordes"><i></i><i></i></span><h2>${esc(a.name)}</h2></div>
 <section class="card fa"><div class="fa-pre${mer(a) ? ' mer' : ''}"><div class="portrait" id="por"><svg viewBox="-24 -34 52 42">${artOf(a)}</svg></div></div>
 <div class="fa-pied"><div class="humeur" role="img" aria-label="Humeur : ${cap(MOODS[m])}"><span>${MOODS.map((_, i) => coeurHumeur(i <= m)).join('')}</span><b>${cap(MOODS[m])}</b></div><p class="hint">${FICHE.frotter}</p>
 <div class="fa-gestes"><button type="button" class="fa-past" id="feedB"${plein ? ' disabled' : ''}><i>${picto('nourriture', f)}</i><span>Nourrir<small>${plein ? SOINS.pleins : `${cap(FOOD[f])} : ${stock}`}</small></span></button><button type="button" class="fa-past caresser" id="petB"><i>${picto('autres', 'coeur')}</i><span>Caresser${calin ? `<small>${SOINS.calinRecu}</small>` : ''}</span></button></div></div></section>
 <section class="card fa"><div class="fa-robe">${picto('autres', 'pelage')}<span>${nomRobe(a)}</span>${robe.d ? `<button type="button" class="fa-race" id="raceB" aria-label="${FICHE.race}">${picto('autres', 'livre')}</button>` : ''}</div>
 <div class="fa-tuiles">${tuile('fa-car', `${FICHE.caractere}${picto('autres', 'info')}`, picto('caractere', TRAITS[a.trait].n), cap(TRAITS[a.trait].n), 'id="carB" aria-expanded="false" aria-controls="carInfo"')}${tuile('fa-ado', FICHE.adore, picto('nourriture', f), cap(FOOD[f]))}${tuile('fa-lib', isComp(a) ? FICHE.compagnon : a.saved ? FICHE.liberation : FICHE.adoption, picto('autres', 'pousse'), dateChiffres(a.day))}<p class="fa-bulle" id="carInfo" hidden>${TRAITS[a.trait].info}</p></div>
 ${y >= 1 ? `<p class="fa-an"><span class="pill gold">${y} an${y > 1 ? 's' : ''} de liberté</span></p>` : ''}</section>
 ${isComp(a) && missionDue() ? `<section class="mission"><h4>${MISSION_SOIR}</h4><p>${esc(S.mission.txt)} ${gain(COINS.mission)}</p></section>` : ''}${isComp(a) || a.z == null ? '' : blocFoyer(a.z, lieuxPour(S, a))}
 <h4 class="fa-titre">${picto('autres', 'coeur')}${FICHE.amis}</h4><section class="card fa">${
   friends.length
     ? `<div class="fa-amis">${friends.map(x => `<button type="button" class="fa-ami" data-ami="${x.id}"><span class="fa-pre${mer(x) ? ' mer' : ''}"><svg viewBox="-24 -34 52 42">${artOf(x)}</svg></span><b>${esc(x.name)}</b></button>`).join('')}</div>`
     : `<p class="fa-vide">${FICHE.sansAmi}</p>`
 }</section>
 <h4 class="fa-titre">${picto('autres', 'pousse')}${FICHE.journal}</h4><section class="card fa"><ul class="jr">${a.journal.map(j => `<li><time>${dateTxt(j.d, true)}</time><p>${esc(ligneJournal(S, j))}</p></li>`).join('')}</ul></section>`;
    },
    bind: () => {
      const box = $('por');
      document.querySelectorAll('#pgBody .fa-pre svg').forEach(centrerDessin);
      // Un nom long rétrécit pour que le panneau tienne entre Retour et Fermer (19 px au plus petit : texte en grand, contraste 3:1 sur le bois clair).
      const nom = document.querySelector('#pgBody .fa-enseigne h2');
      for (let t = 28; nom.scrollWidth > nom.clientWidth && t > 19; ) nom.style.fontSize = --t + 'px';
      // Caractère : une bulle par-dessus la page (elle ne pousse rien), la pointe sous le milieu de la carte ; un toucher
      // n'importe où la referme.
      const bulle = $('carInfo'),
        car = $('carB'),
        fermer = e => {
          if (e && car.contains(e.target)) return;
          bulle.hidden = true;
          car.setAttribute('aria-expanded', 'false');
          document.removeEventListener('pointerdown', fermer, true);
        };
      car.onclick = () => {
        if (!bulle.hidden) return fermer();
        bulle.hidden = false;
        car.setAttribute('aria-expanded', 'true');
        const t = car.getBoundingClientRect();
        bulle.style.setProperty('--pointe', `${t.left + t.width / 2 - bulle.getBoundingClientRect().left}px`);
        document.addEventListener('pointerdown', fermer, true);
      };
      // Un ami touché : sa fiche, par-dessus (« Retour » ramène ici).
      document.querySelectorAll('#pgBody [data-ami]').forEach(b => (b.onclick = () => info(+b.dataset.ami)));
      if ($('raceB')) $('raceB').onclick = () => page({ title: FICHE.race, html: () => `<h3>${nomRobe(a)}</h3><p>${esc(robeDe(a.t, a.robe).d)}</p>` });
      let dist = 0,
        lx = null,
        ly = null,
        done = false;
      box.onpointerdown = e => {
        lx = e.clientX;
        ly = e.clientY;
        try {
          box.setPointerCapture(e.pointerId);
        } catch (_) {}
      };
      box.onpointermove = e => {
        if (lx == null) return;
        const d = Math.hypot(e.clientX - lx, e.clientY - ly);
        dist += d;
        lx = e.clientX;
        ly = e.clientY;
        const r = box.getBoundingClientRect();
        if (d > 4 && Math.random() < 0.25) hearts(box, e.clientX - r.left, e.clientY - r.top);
        if (dist > 240 && !done) {
          done = true;
          pet(a, box, p);
        }
      };
      box.onpointerup = box.onpointercancel = () => {
        lx = null;
      };
      $('petB').onclick = () => pet(a, box, p);
      // Son foyer (fiche 18, fiche 23 : le même bloc que sur l'écran du nom) : « Changer » ouvre la liste ; un toucher le
      // déplace, la carte montre son nouveau lieu ; s'il complète pour la première fois le lieu en cours, la fête s'ouvre.
      bindFoyer(i => {
          if (i === a.z || !changerDeLieu(S, a.id, i)) return;
          save();
          voirLieu(i);
          render();
          if (aFeter(S).length) {
            home();
            feteDue();
          } else redraw(p);
        });
      // Nourrir : un plaisir, jamais une obligation ; grisé quand tous ses cœurs sont remplis (sanctuaire complet compris,
      // fiche 20) ; stock vide : le panneau de sa seule nourriture, par-dessus la fiche (fiche 22).
      $('feedB').onclick = () => {
        if (comble(S, a)) return;
        const re = feedAnimal(S, a, f);
        if (!re) return panneauNourriture(f, a.name, () => redraw(p));
        save();
        missionDone('feed', a.id);
        const r = box.getBoundingClientRect();
        hearts(box, r.width / 2, r.height / 2, 4);
        reagit(re, box, a);
        setTimeout(() => redraw(p), 900);
      };
    }
  };
  page(p);
  if (tuto) lightOn('nourrir');
}
