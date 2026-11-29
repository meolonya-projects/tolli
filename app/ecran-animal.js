// Fiche d'un animal : humeur (ses cœurs, fiche 20), caresse, nourrir, amis, journal.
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
  const re = petAnimal(S, a);
  if (!re) {
    toast(`${a.name} a déjà eu son câlin du jour`);
    return;
  }
  save();
  reagit(re, box, a);
  missionDone('pet', a.id);
  setTimeout(() => redraw(p), 900);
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
  // « Son histoire » : repliée à l'ouverture de la fiche ; elle reste ouverte quand la fiche se redessine (caresse).
  let ouvert = false;
  const p = {
    title: a.name,
    html: () => {
      const stock = S.food[f] || 0,
        y = yearsWith(S, a),
        m = coeurs(S, a) - 1,
        plein = comble(S, a),
        calin = actif(S, a) && a.lastPet === aujourdhui(S),
        friends = a.friends.map(i => S.animals.find(x => x.id == i)).filter(Boolean);
      // Fiche épurée (retours du 25/11) : la partie « Mission » du compagnon, tant qu'elle n'est pas faite ; puis
      // l'essentiel (portrait, humeur en 4 petits cœurs, gestes) ; le reste replié derrière « Son histoire ».
      return `${isComp(a) && missionDue() ? `<section class="mission"><h4>${MISSION_SOIR}</h4><p>${esc(S.mission.txt)} ${gain(COINS.mission)}</p></section>` : ''}<div class="portrait${sp.w === 'lagon' || (isComp(a) && scaphandre(S)) ? ' sea' : ''}" id="por"><svg viewBox="-24 -34 52 42">${artOf(a)}</svg></div><p class="hint">Frottez du doigt pour caresser</p>
 <p class="humeur" role="img" aria-label="Humeur : ${cap(MOODS[m])}">${MOODS.map((_, i) => coeurHumeur(i <= m)).join('')}<b>${cap(MOODS[m])}</b></p>
 <div class="actions"><button class="btn" id="feedB"${plein ? ' disabled' : ''}>Nourrir<small>${plein ? SOINS.pleins : `${cap(FOOD[f][0])} : ${stock}`}</small></button><button class="btn alt" id="petB">Caresser${calin ? `<small>${SOINS.calinRecu}</small>` : ''}</button></div>${
   lieuxPour(S, a).length ? `<button class="btn alt wide" id="lieuBtn" aria-expanded="false">${CHANGER_LIEU}</button>${listeLieux(a.z, lieuxPour(S, a))}` : ''
 }
 <details class="histoire" id="histoire"${ouvert ? ' open' : ''}><summary>${HISTOIRE}</summary>
 <div class="meta"><span class="pill">${nomRobe(a)}</span><span class="pill">Caractère : ${TRAITS[a.trait].n}</span><span class="pill">Adore : ${FOOD[f][0]}</span><span class="pill">${isComp(a) ? `Votre compagnon depuis le ${dateTxt(a.day)}` : a.saved ? `Libération : ${dateTxt(a.day)}` : `Adoption : ${dateTxt(a.day)}`}</span>${y >= 1 ? `<span class="pill gold">${y} an${y > 1 ? 's' : ''} de liberté</span>` : ''}</div>
 <h4>Amis</h4><p style="margin:0">${friends.length ? friends.map(x => esc(x.name)).join(', ') : "Pas encore d'ami."}</p>
 <h4>Journal</h4><ul class="jr">${a.journal.map(j => `<li><b>${dateTxt(j.d, true)}</b>${esc(ligneJournal(S, j))}</li>`).join('')}</ul></details>`;
    },
    bind: () => {
      $('histoire').ontoggle = () => (ouvert = $('histoire').open);
      const box = $('por');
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
      // Changer de lieu (fiche 18) : la même liste que « Changer » sur l'écran du nom ; un toucher le déplace, la carte
      // montre son nouveau lieu ; s'il complète pour la première fois le lieu en cours, la fête s'ouvre.
      if ($('lieuBtn'))
        bindListeLieux('lieuBtn', i => {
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
      // fiche 20), la boutique s'ouvre quand le stock est vide.
      $('feedB').onclick = () => {
        if (comble(S, a)) return;
        const re = feedAnimal(S, a, f);
        if (!re) return shop('boutique', 'food');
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
