// Dessins : textes SVG des animaux, décors, sol, ciel et cérémonies (aucun accès à la page).
const rnd = s => () => {
  s = (s * 9301 + 49297) % 233280;
  return s / 233280;
};
/* ================= dessins ================= */
const sh = (rx = 10) => `<ellipse cx="0" cy="2" rx="${rx}" ry="${(rx * 0.35).toFixed(1)}" fill="#000" opacity=".13"/>`;
/* ================= animaux (fiche 14 ; guide : docs/style.md ; planches validées : docs/style/) ================= */
// Tous les animaux suivent la même construction : de profil, la tête tournée vers la personne, une grande tête ronde,
// les mêmes yeux et les mêmes joues, un contour doux plus foncé que la robe, une ombre très transparente.
// Quatre bases (quadrupède : préréglages vache et cochon ; oiseau : poule ; poisson : saumon), plus quelques dessins
// simples (fruits de mer, grenouille, escargot, visiteurs) qui gardent le même visage. Chaque espèce ne règle que ce
// qui la distingue (FAMILLES, plus bas) ; ses couleurs sont sa robe (ROBES, data.js).
// Dessinés dans les unités des planches ; ECH les ramène à la taille de la carte.
const ECH = 0.55;
const ENCRE = '#3e3a32';
let nClip = 0;
const r2 = n => Math.round(n * 100) / 100;
const tr = (c, w = 1.2) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ell = (cx, cy, rx, ry) => `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx)}" ry="${r2(ry)}"`;
// Chemin transformé : chaque paire de nombres passe par f (chemins en coordonnées absolues, sans H ni V).
function chemin(d, f) {
  let x = null;
  return d.replace(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)/g, k => {
    if (/[A-Za-z]/.test(k)) return k;
    if (x === null) return (x = +k), '';
    const [a, b] = f(x, +k);
    x = null;
    return `${r2(a)} ${r2(b)} `;
  });
}
// Contour ondulé (laine, plumes de la poule soie, duvet).
function fuzzy(cx, cy, rx, ry, n = 20, a = 0.9) {
  const p = [];
  for (let i = 0; i <= 360; i += 5) {
    const t = (i * Math.PI) / 180,
      k = 1 + (a / rx) * Math.sin(n * t);
    p.push(`${r2(cx + rx * k * Math.cos(t))},${r2(cy + ry * k * Math.sin(t))}`);
  }
  return `<path d="M${p.join(' L')}Z"`;
}
// Une forme remplie de la robe, ses motifs découpés dedans, puis son contour par-dessus.
function rempli(sh, fill, motifs, l, w) {
  if (!motifs) return `${sh} fill="${fill}" ${tr(l, w)}/>`;
  const id = 'cl' + ++nClip;
  return `<clipPath id="${id}">${sh}/></clipPath>${sh} fill="${fill}"/><g clip-path="url(#${id})">${motifs}</g>${sh} fill="none" ${tr(l, w)}/>`;
}
// Yeux : ouverts (un grand reflet en haut à droite, un petit en bas à gauche), fermés de bonheur (arc vers le haut),
// repos (arc vers le bas). Robe sombre : fin contour clair, yeux fermés en clair.
const yeux = (xs, y, k, dark, e = 1) =>
  xs
    .map(x =>
      k === 'ouvert'
        ? `${ell(x, y, 2.5 * e, 3.1 * e)} fill="${dark ? '#1f1a1e' : ENCRE}"${dark ? ' stroke="#fff4ee" stroke-width=".7"' : ''}/><circle cx="${r2(x + 0.85 * e)}" cy="${r2(y - 1.1 * e)}" r="${r2(e)}" fill="#fff"/><circle cx="${r2(x - 0.75 * e)}" cy="${r2(y + 1.1 * e)}" r="${r2(0.45 * e)}" fill="#fff" opacity=".85"/>`
        : `<path d="M${r2(x - 2.4 * e)} ${r2(y + (k === 'repos' ? -0.2 : 0.6))}q${r2(2.4 * e)} ${r2((k === 'repos' ? 2.6 : -3) * e)} ${r2(4.8 * e)} 0" fill="none" stroke="${dark ? '#fff4ee' : ENCRE}" stroke-width="1.4" stroke-linecap="round"/>`
    )
    .join('');
const joues = (xs, y, dark, rx = 2.6, ry = 1.6) =>
  xs.map(x => `${ell(x, y, rx, ry)} fill="${dark ? '#e58aa0' : '#ffaebd'}" opacity="${dark ? 0.55 : 0.75}"/>`).join('');
const sourire = (x, y, c, w = 4.8) =>
  `<path d="M${r2(x - w / 2)} ${r2(y)}q${r2(w / 2)} ${r2(w * 0.4)} ${r2(w)} 0" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" opacity=".85"/>`;
// Ombre portée : brune sur terre, bleu-vert sous la mer.
const ombre = (rx, mer, cx = 0) =>
  `${ell(cx, 1.2, rx, rx * 0.2)} class="ombre" fill="${mer ? '#3e5a50' : ENCRE}" opacity="${mer ? 0.12 : 0.13}"/>`;
const bulles = (x, y) =>
  [[0, 0, 1.4], [2.5, -6, 2], [0.5, -13, 2.6]]
    .map(([dx, dy, r]) => `<circle cx="${r2(x + dx)}" cy="${r2(y + dy)}" r="${r}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width=".8"/>`)
    .join('');
const herbe = xs => xs.map(x => `<path d="M${r2(x)} 0l1.4-5 1.4 5" fill="#9fb27e"/>`).join('');
// Une bouchée de trèfle au coin de la bouche (geste de ceux qui broutent ou grignotent).
const bouchee = (x, y) =>
  `<path d="M${r2(x - 1)} ${r2(y)}q2-1 3.4-4" stroke="#7fa36a" stroke-width="1" fill="none" stroke-linecap="round"/>` +
  [[0, -2.2], [-2, 0.6], [2, 0.6]].map(([dx, dy]) => `<circle cx="${r2(x + 3 + dx)}" cy="${r2(y - 5.4 + dy)}" r="1.8" fill="#9fc27e" stroke="#7fa36a" stroke-width=".6"/>`).join('');
// Points d'accroche des vêtements des mascottes (tête, cou, dos ; fiche 15) : vides pour l'instant ; la planche les montre.
let voirAccroches = false;
const accroche = (p, x, y) =>
  voirAccroches ? `<circle class="acc" data-acc="${p}" cx="${r2(x)}" cy="${r2(y)}" r="1.6" fill="#e0564f" stroke="#fff" stroke-width=".6"/>` : '';

/* ---------- motifs de robe (r.pat sur le corps, r.head sur le visage) ---------- */
// Petits outils des motifs peints (robes légendaires) : un motif dessiné en unités du corps (−17 à 17 de large) ; une
// fleur à cinq pétales ; une volute ; des points.
const corpsK = (cx, cy, rx, inner) => `<g transform="translate(${r2(cx)} ${r2(cy)}) scale(${r2(rx / 17)})">${inner}</g>`;
const fleurL = (x, y, s, c, ctr = '#f6cf5a') =>
  [0, 1, 2, 3, 4].map(a => `<circle cx="${r2(x + s * 0.72 * Math.cos(a * 1.2566 - 1.57))}" cy="${r2(y + s * 0.72 * Math.sin(a * 1.2566 - 1.57))}" r="${r2(s * 0.52)}" fill="${c}"/>`).join('') + `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(s * 0.36)}" fill="${ctr}"/>`;
const volute = (x, y, s, c, w = 0.7) => `<path d="M${r2(x - s)} ${r2(y)}c${r2(s * 0.3)} ${r2(-s)} ${r2(s * 1.4)} ${r2(-s)} ${r2(s * 1.4)} ${r2(-s * 0.1)}c0 ${r2(s * 0.6)} ${r2(-s * 0.8)} ${r2(s * 0.6)} ${r2(-s * 0.7)} ${r2(s * 0.05)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const points = (L, rr, c) => L.map(([x, y]) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${rr}" fill="${c}"/>`).join('');
const MOTIF = {
  taches: (cx, cy, rx, ry, r) => {
    const k = rx / 17;
    return `<g transform="translate(${r2(cx)} ${r2(cy)}) scale(${r2(k)})"><path d="M-14 -6q5-6 10-3 2 6-3 8-7 1-7-5z" fill="${r.sp}"/><path d="M3 3q5-4 9 0 0 5-5 6-5 0-4-6z" fill="${r.sp}"/><circle cx="7" cy="-7" r="2.4" fill="${r.sp}"/></g>`;
  },
  grandes: (cx, cy, rx, ry, r) =>
    `<g transform="translate(${r2(cx)} ${r2(cy)}) scale(${r2(rx / 17)})"><path d="M-20 -10h14q3 8-2 14-6 3-12-1z" fill="${r.sp}"/><path d="M1 -12q8-1 11 5-2 6-8 5-5-3-3-10z" fill="${r.sp}"/></g>`,
  arriere: (cx, cy, rx, ry, r) => `<path d="M${r2(cx - rx)} ${r2(cy - ry)}h${r2(rx * 0.75)}q3 ${r2(ry)} -2 ${r2(2 * ry)}h-${r2(rx)}z" fill="${r.sp}"/>`,
  // Petits points clairs (daim, faon) ou sombres.
  points: (cx, cy, rx, ry, r) =>
    [[-0.55, -0.5], [-0.25, -0.65], [0.05, -0.55], [0.35, -0.6], [-0.4, -0.15], [-0.1, -0.25], [0.2, -0.2], [0.5, -0.3]]
      .map(([x, y]) => `<circle cx="${r2(cx + x * rx)}" cy="${r2(cy + y * ry)}" r="1.25" fill="${r.sp}"/>`)
      .join(''),
  // Rayures claires dans la longueur (marcassin, cailleteau).
  rayures: (cx, cy, rx, ry, r) =>
    [-0.55, -0.15, 0.25]
      .map(y => `<path d="M${r2(cx - rx)} ${r2(cy + y * ry)}Q${r2(cx)} ${r2(cy + y * ry - 3)} ${r2(cx + rx)} ${r2(cy + y * ry)}" stroke="${r.sp}" stroke-width="1.6" fill="none" opacity=".8"/>`)
      .join(''),
  // Rayures du chat tigré : arcs verticaux.
  tigre: (cx, cy, rx, ry, r) =>
    [-0.6, -0.3, 0, 0.3]
      .map(x => `<path d="M${r2(cx + x * rx)} ${r2(cy - ry)}q-2 ${r2(ry * 0.6)} 1 ${r2(ry * 1.1)}" stroke="${r.sp}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`)
      .join(''),
  // Petites plumes en arc (caille, faisane, cane, perdrix).
  mouchetes: (cx, cy, rx, ry, r) =>
    [[-0.6, -0.3], [-0.3, -0.55], [0, -0.3], [0.3, -0.5], [-0.45, 0.15], [-0.1, 0.1], [0.25, 0.05], [0.55, -0.1]]
      .map(([x, y]) => `<path d="M${r2(cx + x * rx - 1.5)} ${r2(cy + y * ry)}q1.5 1.6 3 0" stroke="${r.sp}" stroke-width="1" fill="none" stroke-linecap="round"/>`)
      .join(''),
  // Perles blanches de la pintade.
  perles: (cx, cy, rx, ry, r) => {
    let h = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) h += `<circle cx="${r2(cx - rx + 3 + i * rx * 0.42 + (j % 2) * 2)}" cy="${r2(cy - ry + 2.5 + j * ry * 0.5)}" r=".8" fill="${r.sp}"/>`;
    return h;
  },
  barres: (cx, cy, rx, ry, r) =>
    Array.from({ length: Math.floor(rx / 2) + 2 }, (_, i) => `<path d="M${r2(cx - rx + i * 4)} ${r2(cy - ry - 2)}l-3 ${r2(2 * ry + 4)}" stroke="${r.sp}" stroke-width="1.3" opacity=".55"/>`).join(''),
  // Poitrine ou ventre clair (chat, chien, renard, pigeon).
  plastron: (cx, cy, rx, ry, r) => `${ell(cx + rx * 0.7, cy + ry * 0.35, rx * 0.4, ry * 0.75)} fill="${r.sp2 || r.sp}"/>`,
  // Robes légendaires (planches du 3/12, docs/style/legendaires.html). Vache Pastel : taches en couleurs de peinture douces.
  pastel: (cx, cy, rx) =>
    corpsK(cx, cy, rx, [[-15, -5, '#f7b7c8'], [-3, 2, '#b9d8f2'], [4, -8, '#f6dc8a'], [-9, 4, '#c9e4b8']].map(([dx, dy, c]) => `<path d="M${dx} ${dy}q4-4 8-1 1 5-3 6-5 0-5-5z" fill="${c}"/>`).join('')),
  // Poule Myrtille : petits pois blancs.
  pois: (cx, cy) => {
    let h = '';
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) h += `<circle cx="${r2(cx + i * 4.4 + (j % 2 ? 2.2 : 0))}" cy="${r2(cy + j * 3.8)}" r="1" fill="#fffdf9"/>`;
    return h;
  },
  // Cochon Fleuri : fleurs, volutes et petits points bleus peints, double filet sous le ventre.
  faience: (cx, cy, rx) =>
    corpsK(cx, cy, rx, fleurL(-8, -3, 3.6, '#3f6fb5', '#f6c443') + fleurL(2, 3, 2.4, '#3f6fb5', '#fffaf3') + volute(-14, 4, 2.6, '#3f6fb5', 1) + volute(-3, -8, 2.2, '#3f6fb5', 1) + volute(4, -5, 1.8, '#6e96cf', 0.9) + points([[-12, -6], [-4, 5], [-15, -1], [5, 8]], 0.8, '#3f6fb5') + `<path d="M-18 8.6Q0 5.2 18 8.6" stroke="#3f6fb5" stroke-width="1.3" fill="none"/><path d="M-18 10.4Q0 7 18 10.4" stroke="#6e96cf" stroke-width=".7" fill="none"/>`),
  // Compagnon (fiche 26) : tricolore, deux couleurs de taches (r.sp, r.sp3) ; selle sombre sur le dos (r.sp3) ; écaille
  // de tortue, marbrures rousses et brunes sur fond sombre.
  calico: (cx, cy, rx, ry, r) =>
    corpsK(cx, cy, rx, `<path d="M-16 -9q6-6 11-2 2 6-4 9-7 1-7-7z" fill="${r.sp}"/><path d="M2 -12q7-2 10 4-2 5-8 4-4-2-2-8z" fill="${r.sp3}"/><path d="M-8 -3q5-3 8 1-1 5-5 5-4-1-3-6z" fill="${r.sp3}"/><path d="M6 2q6-2 8 3-2 5-6 4-3-2-2-7z" fill="${r.sp}"/>`),
  selle: (cx, cy, rx, ry, r) => `${ell(cx - rx * 0.12, cy - ry * 0.72, rx * 0.78, ry * 0.62)} fill="${r.sp3}"/>`,
  ecaille: (cx, cy, rx, ry, r) =>
    corpsK(
      cx,
      cy,
      rx,
      [[-13, -6, 4, r.sp], [-6, -9, 3, r.sp3], [1, -5, 4.2, r.sp], [8, -9, 3, r.sp3], [-9, 2, 3.4, r.sp3], [4, 3, 3.6, r.sp], [11, -2, 2.6, r.sp], [-2, 6, 2.4, r.sp]]
        .map(([x, y, k, c]) => `<path d="M${x - k} ${y}q${k * 0.4} ${-k} ${k} ${-k * 0.9}t${k} ${k * 0.8}q-${k * 0.3} ${k} -${k} ${k}t-${k} -${k * 0.9}z" fill="${c}"/>`)
        .join('')
    )
};
const VISAGE = {
  tache: (hx, hy, hr, ey, r) => `<path d="M${r2(hx - hr)} ${r2(hy - 6)}q3-9 10-7 3 5-1 10-6 3-9-3z" fill="${r.sp}"/>`,
  lunettes: (hx, hy, hr, ey, r) => [-1, 1].map(s => `${ell(hx + s * 5, ey, 4.6, 4.9)} fill="${r.sp}"/>`).join(''),
  ombre: (hx, hy, hr, ey, r) => [-1, 1].map(s => `${ell(hx + s * 5, ey, 4.4, 4.7)} fill="${r.face}" opacity=".45"/>`).join(''),
  cernes: (hx, hy, hr, ey, r) => [-1, 1].map(s => `${ell(hx + s * 5, ey, 4.4, 4.7)} fill="${r.face}" opacity=".6"/>`).join(''),
  meche: (hx, hy, hr, ey, r) => `<path d="M${r2(hx - 8)} ${r2(hy - 7)}q2-7 8-7 6 0 8 7l-2 1.8-1.6-2-2 2.6-1.6-2.4-2 2.6-1.6-2.6-1.6 2z" fill="${r.l}"/>`,
  // Tache sur l'oreille et le front (cochon de Bayeux).
  front: (hx, hy, hr, ey, r) => `<path d="M${r2(hx + 3)} ${r2(hy - 14)}q8-1 11 6-3 6-9 3-4-3-2-9z" fill="${r.sp}"/>`,
  noire: (hx, hy, hr, ey, r) => `<rect x="${r2(hx - hr)}" y="${r2(hy - hr)}" width="${r2(2 * hr)}" height="${r2(hr * 0.95)}" fill="${r.sp}"/><path d="M${r2(hx - 4)} ${r2(hy - hr)}h8l-1.5 ${r2(hr)}h-5z" fill="${r.b}"/>`,
  // Liste : bande claire (ou sombre) sur le chanfrein.
  liste: (hx, hy, hr, ey, r) => `<path d="M${r2(hx - 2.6)} ${r2(hy - hr)}h5.2l-1 ${r2(hr)}h-3.2z" fill="${r.sp}"/>`,
  // Masque du renard, du chat et du chien : bas du visage clair.
  masque: (hx, hy, hr, ey, r) => `<path d="M${r2(hx - hr)} ${r2(hy + 1)}Q${r2(hx - 4)} ${r2(hy - 3)} ${r2(hx)} ${r2(hy + 1.5)}Q${r2(hx + 4)} ${r2(hy - 3)} ${r2(hx + hr)} ${r2(hy + 1)}V${r2(hy + hr)}H${r2(hx - hr)}z" fill="${r.sp2 || '#fffaf3'}"/>`,
  // Rayures du chat sur le front.
  tigre: (hx, hy, hr, ey, r) => [-3, 0, 3].map(d => `<path d="M${r2(hx + d)} ${r2(hy - hr)}v${r2(hr * 0.42)}" stroke="${r.sp}" stroke-width="1.6" stroke-linecap="round"/>`).join(''),
  // Petite fleur bleue sur le front (cochon Fleuri).
  fleurFaience: (hx, hy, hr) => fleurL(hx + 5, hy - hr * 0.62, 2.2, '#3f6fb5', '#f6c443'),
  // Compagnon (fiche 26) : bande claire sur le chanfrein (r.sp2) ; masque sombre des « points » du siamois (r.pt) ;
  // sourcils feu (r.sp2) ; visage partagé en deux de l'écaille de tortue.
  listeB: (hx, hy, hr, ey, r) => `<path d="M${r2(hx - 1.6)} ${r2(hy - hr)}h3.2l1.6 ${r2(hr * 0.8)}h-6.4z" fill="${r.sp2}"/>`,
  points: (hx, hy, hr, ey, r) => `${ell(hx, hy + 4.4, hr * 0.62, hr * 0.5)} fill="${r.pt}" opacity=".28"/>${ell(hx, hy + 5.4, hr * 0.42, hr * 0.36)} fill="${r.pt}" opacity=".8"/>`,
  sourcils: (hx, hy, hr, ey, r) => [-1, 1].map(s => `${ell(hx + s * 5.2 * (hr / 13), ey - 4.8, 1.7, 1.2)} fill="${r.sp2}"/>`).join(''),
  ecaille: (hx, hy, hr, ey, r) => `<path d="M${r2(hx - hr)} ${r2(hy - hr)}H${r2(hx - 0.4)}V${r2(hy + hr)}H${r2(hx - hr)}z" fill="${r.sp}"/>${ell(hx + 6, hy - hr * 0.6, 3, 2)} fill="${r.sp3}"/>`
};

/* ---------- base quadrupède (préréglages vache et cochon) ---------- */
// Cornes et bois : partent du haut de la tête, de chaque côté, avec une légère courbe vers l'extérieur.
const paire = (hx, motif) => motif + `<g transform="translate(${r2(2 * hx)} 0) scale(-1 1)">${motif}</g>`;
const CORNES = {
  vache: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 5.2)} ${r2(hy - 8.6)}Q${r2(hx + 8 * k)} ${r2(hy - 8.6 - 5.6 * k)} ${r2(hx + 5.2 + 6.2 * k)} ${r2(hy - 8.6 - 7.2 * k)}Q${r2(hx + 5.4 + 5.2 * k)} ${r2(hy - 8.6 - 2.4 * k)} ${r2(hx + 5 + 5.2 * k)} ${r2(hy - 6.4)}Z" fill="#f2dfb4" ${S}/>`),
  // Bouc, chèvre : cornes vers l'arrière.
  chevre: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 3)} ${r2(hy - 10)}Q${r2(hx + 3 + 3 * k)} ${r2(hy - 10 - 8 * k)} ${r2(hx + 3 + 8 * k)} ${r2(hy - 10 - 6 * k)}Q${r2(hx + 3 + 3.5 * k)} ${r2(hy - 10 - 4.5 * k)} ${r2(hx + 6.5)} ${r2(hy - 8.4)}Z" fill="#d9c49a" ${S}/>`),
  // Bélier : corne enroulée sur le côté de la tête.
  belier: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 4)} ${r2(hy - 9)}c${r2(5 * k)} ${r2(-4 * k)} ${r2(11 * k)} ${r2(-1 * k)} ${r2(10 * k)} ${r2(5 * k)}c${r2(-0.6 * k)} ${r2(4 * k)} ${r2(-5 * k)} ${r2(5 * k)} ${r2(-6 * k)} ${r2(2 * k)}c${r2(-0.6 * k)} ${r2(-2 * k)} ${r2(1.6 * k)} ${r2(-3 * k)} ${r2(2.6 * k)} ${r2(-1.2 * k)}" fill="none" stroke="#c9ad7c" stroke-width="${r2(2.6 * k)}" stroke-linecap="round"/>`),
  // Buffle : larges cornes qui partent vers l'arrière et remontent.
  buffle: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 4)} ${r2(hy - 9.6)}Q${r2(hx + 12 * k)} ${r2(hy - 12 - 2 * k)} ${r2(hx + 6 + 10 * k)} ${r2(hy - 9 - 7 * k)}Q${r2(hx + 6 + 7 * k)} ${r2(hy - 9 - 2 * k)} ${r2(hx + 7)} ${r2(hy - 6.8)}Z" fill="#6b625c" ${S}/>`),
  // Bois du cerf : une tige et des andouillers ; du daim : une palme ; du chevreuil : petits bois.
  cerf: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 4)} ${r2(hy - 10)}q${r2(3 * k)} ${r2(-7 * k)} ${r2(8 * k)} ${r2(-12 * k)}M${r2(hx + 4 + 1.6 * k)} ${r2(hy - 10 - 4 * k)}l${r2(-2.6 * k)} ${r2(-4 * k)}M${r2(hx + 4 + 4 * k)} ${r2(hy - 10 - 8 * k)}l${r2(-1 * k)} ${r2(-4.5 * k)}M${r2(hx + 4 + 6 * k)} ${r2(hy - 10 - 10 * k)}l${r2(3 * k)} ${r2(-1 * k)}" stroke="#a88a62" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  daim: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 4)} ${r2(hy - 10)}q${r2(2 * k)} ${r2(-4 * k)} ${r2(4 * k)} ${r2(-6 * k)}l${r2(-1.5 * k)} ${r2(-4 * k)}l${r2(2.6 * k)} ${r2(1.5 * k)}l${r2(1 * k)} ${r2(-3 * k)}l${r2(2 * k)} ${r2(2 * k)}l${r2(2 * k)} ${r2(-2 * k)}q${r2(1 * k)} ${r2(5 * k)} ${r2(-3 * k)} ${r2(8 * k)}q${r2(-3 * k)} ${r2(1 * k)} ${r2(-5 * k)} ${r2(4 * k)}z" fill="#c9ad86" ${S}/>`),
  renne: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 4)} ${r2(hy - 10)}q${r2(6 * k)} ${r2(-4 * k)} ${r2(7 * k)} ${r2(-13 * k)}q${r2(0.4 * k)} ${r2(-4 * k)} ${r2(-3 * k)} ${r2(-6 * k)}M${r2(hx + 4 + 6.6 * k)} ${r2(hy - 10 - 9 * k)}l${r2(4 * k)} ${r2(-2.6 * k)}M${r2(hx + 4 + 6.4 * k)} ${r2(hy - 10 - 5 * k)}l${r2(4 * k)} ${r2(-0.6 * k)}M${r2(hx + 5)} ${r2(hy - 11)}q${r2(-1 * k)} ${r2(-4 * k)} ${r2(-4.6 * k)} ${r2(-4 * k)}" stroke="#b39a74" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  chevreuil: (hx, hy, k, S) => paire(hx, `<path d="M${r2(hx + 3.6)} ${r2(hy - 10)}q${r2(1 * k)} ${r2(-4 * k)} ${r2(1.6 * k)} ${r2(-8 * k)}M${r2(hx + 3.6 + 1.2 * k)} ${r2(hy - 10 - 4 * k)}l${r2(2.6 * k)} ${r2(-1.6 * k)}" stroke="#a88a62" stroke-width="1.8" fill="none" stroke-linecap="round"/>`)
};
// Oreilles : [derrière la tête, devant la tête].
const OREILLES = {
  vache: (hx, hy, hr, r, S) => [
    [-1, 1].map(s => { const x = hx + s * (hr + 0.5); return `<g transform="rotate(${s * 18} ${r2(x)} ${r2(hy - 3)})">${ell(x, hy - 3, 4.8, 2.5)} fill="${r.ear || r.b}" ${S}/>${ell(x, hy - 3, 2.6, 1.1)} fill="#f3c1bf"/></g>`; }).join(''),
    ''
  ],
  // Chèvre et mouton : oreilles plus longues, un peu tombantes.
  chevre: (hx, hy, hr, r, S) => [
    [-1, 1].map(s => { const x = hx + s * (hr + 1.5); return `<g transform="rotate(${s * 30} ${r2(x)} ${r2(hy - 2)})">${ell(x, hy - 2, 6, 2.4)} fill="${r.ear || r.b}" ${S}/>${ell(x, hy - 2, 3.6, 1)} fill="#f3c1bf"/></g>`; }).join(''),
    ''
  ],
  cochon: (hx, hy, hr, r, S) => [
    paire(hx, `<path d="M${r2(hx + 4)} ${r2(hy - 10.5)}Q${r2(hx + 9)} ${r2(hy - 17)} ${r2(hx + 14)} ${r2(hy - 16)}Q${r2(hx + 13.5)} ${r2(hy - 10)} ${r2(hx + 11)} ${r2(hy - 6)}Z" fill="${r.ear || r.b}" ${S}/><path d="M${r2(hx + 6.5)} ${r2(hy - 10.5)}Q${r2(hx + 9.5)} ${r2(hy - 14)} ${r2(hx + 12.2)} ${r2(hy - 14)}Q${r2(hx + 12)} ${r2(hy - 10.5)} ${r2(hx + 10.5)} ${r2(hy - 8)}Z" fill="#f4a9ae" opacity=".7"/>`),
    ''
  ],
  // Chat, renard (plus grandes, dos sombre), cheval : droites et pointues ; petits plumets au bout pour le chat à poil
  // long (F.plumets).
  pointues: (hx, hy, hr, r, S, F) => {
    const g = F.oreille || 1,
      x = hx + 6 + 4 * g,
      y = hy - hr - 8 * g;
    return [
      paire(
        hx,
        `<path d="M${r2(hx + 3)} ${r2(hy - hr * 0.8)}L${r2(x)} ${r2(y)}L${r2(hx + hr * 0.95)} ${r2(hy - hr * 0.35)}Z" fill="${r.ear || r.b}" ${S}/><path d="M${r2(hx + 5)} ${r2(hy - hr * 0.78)}L${r2(hx + 6.4 + 3.6 * g)} ${r2(hy - hr - 5.6 * g)}L${r2(hx + hr * 0.82)} ${r2(hy - hr * 0.45)}Z" fill="${r.earIn || '#f4b1b4'}" opacity=".8"/>` +
          (F.plumets ? `<path d="M${r2(x)} ${r2(y + 0.6)}l-.3-2M${r2(x)} ${r2(y + 0.6)}l.9-1.8M${r2(x)} ${r2(y + 0.6)}l1.6-1" stroke="${r.l}" stroke-width="1" stroke-linecap="round"/>` : '')
      ),
      ''
    ];
  },
  // Grand chien : mi-dressées, le bout replié vers l'avant.
  semi: (hx, hy, hr, r, S) => [
    paire(
      hx,
      `<path d="M${r2(hx + 3)} ${r2(hy - hr * 0.8)}L${r2(hx + 8.6)} ${r2(hy - hr - 4.6)}L${r2(hx + hr * 0.95)} ${r2(hy - hr * 0.35)}Z" fill="${r.ear || r.b}" ${S}/><path d="M${r2(hx + 5)} ${r2(hy - hr * 0.78)}L${r2(hx + 8.4)} ${r2(hy - hr - 2.4)}L${r2(hx + hr * 0.82)} ${r2(hy - hr * 0.45)}Z" fill="${r.earIn || '#f4b1b4'}" opacity=".7"/><path d="M${r2(hx + 6.4)} ${r2(hy - hr - 2.2)}L${r2(hx + 8.6)} ${r2(hy - hr - 4.6)}L${r2(hx + 12.6)} ${r2(hy - hr - 0.6)}Q${r2(hx + 10.2)} ${r2(hy - hr + 0.6)} ${r2(hx + 6.4)} ${r2(hy - hr - 2.2)}Z" fill="${r.earTip || r.ear || r.b}" ${S}/>`
    ),
    ''
  ],
  // Petit chien : grandes oreilles droites, larges, au bout arrondi, un peu écartées.
  chauve: (hx, hy, hr, r, S) => [
    paire(
      hx,
      `<path d="M${r2(hx + 2.4)} ${r2(hy - hr * 0.78)}Q${r2(hx + 4)} ${r2(hy - hr - 9.5)} ${r2(hx + hr * 0.9)} ${r2(hy - hr - 8)}Q${r2(hx + hr * 1.3)} ${r2(hy - hr - 6.5)} ${r2(hx + hr * 0.96)} ${r2(hy - hr * 0.25)}Z" fill="${r.ear || r.b}" ${S}/><path d="M${r2(hx + 4.6)} ${r2(hy - hr * 0.76)}Q${r2(hx + 5.6)} ${r2(hy - hr - 6.6)} ${r2(hx + hr * 0.86)} ${r2(hy - hr - 5.4)}Q${r2(hx + hr * 1.1)} ${r2(hy - hr - 4)} ${r2(hx + hr * 0.84)} ${r2(hy - hr * 0.42)}Z" fill="${r.earIn || '#f4b1b4'}" opacity=".75"/>`
    ),
    ''
  ],
  // Chien : oreilles tombantes, devant la tête.
  tombantes: (hx, hy, hr, r, S) => [
    '',
    paire(hx, `<path d="M${r2(hx + hr * 0.45)} ${r2(hy - hr * 0.85)}Q${r2(hx + hr * 1.25)} ${r2(hy - hr * 0.9)} ${r2(hx + hr * 1.1)} ${r2(hy + 2)}Q${r2(hx + hr * 0.95)} ${r2(hy + 5)} ${r2(hx + hr * 0.75)} ${r2(hy + 2)}Q${r2(hx + hr * 0.8)} ${r2(hy - 5)} ${r2(hx + hr * 0.4)} ${r2(hy - hr * 0.55)}Z" fill="${r.ear || r.b}" ${S}/>`)
  ],
  // Lapin, lièvre, âne : longues oreilles droites (bout sombre pour le lièvre).
  // F.oreilleA : inclinaison de chaque oreille (le lapin en penche une ; couché, il les rabat en arrière) ; F.oreilleW : largeur.
  longues: (hx, hy, hr, r, S, F) => {
    const L = F.oreille || 1,
      A = F.oreilleA || [-12, 12],
      W = F.oreilleW || 1;
    return [
      [-1, 1].map((s, i) => `<g transform="rotate(${A[i]} ${r2(hx + s * 4.5)} ${r2(hy - hr * 0.8)})">${ell(hx + s * 4.5, hy - hr * 0.8 - 8 * L, 3.6 * W, 9 * L)} fill="${r.ear || r.b}" ${S}/>${ell(hx + s * 4.5, hy - hr * 0.8 - 7.4 * L, 1.8 * W, 6.6 * L)} fill="${r.earIn || '#f4b1b4'}" opacity=".8"/>${r.bout ? `<path d="M${r2(hx + s * 4.5 - 3.3)} ${r2(hy - hr * 0.8 - 13.5 * L)}Q${r2(hx + s * 4.5)} ${r2(hy - hr * 0.8 - 20 * L)} ${r2(hx + s * 4.5 + 3.3)} ${r2(hy - hr * 0.8 - 13.5 * L)}Q${r2(hx + s * 4.5)} ${r2(hy - hr * 0.8 - 15 * L)} ${r2(hx + s * 4.5 - 3.3)} ${r2(hy - hr * 0.8 - 13.5 * L)}Z" fill="${r.bout}"/>` : ''}</g>`).join(''),
      ''
    ];
  }
};
// Museau (rose ou sombre, deux narines discrètes) ; sourire juste dessous. Retourne [dessin, y du sourire, couleur].
const MUSEAU = {
  vache: (hx, hy, f, r, S) => {
    const my = hy + 6.2 * f,
      rose = r.muz !== 'noir',
      nc = rose ? '#8a4b55' : '#241b18';
    let h = rose ? `${ell(hx, my, 8, 5)} fill="${r.muzC || '#ffc6cf'}" ${S}/>` : `${ell(hx, my, 8, 5.2)} fill="#f5e9d6"/>${ell(hx, my + 0.3, 5.8, 3.6)} fill="#55453f"/>`;
    h += [-1, 1].map(s => `${ell(hx + s * 2.4, my - 0.3, 1, 1.35)} fill="${nc}" opacity=".6"/>`).join('');
    return [h, my + 2.4, nc];
  },
  // Cheval, âne : museau plus grand et plus bas.
  cheval: (hx, hy, f, r, S) => {
    const my = hy + 7.2 * f,
      nc = '#3a2c28';
    return [`${ell(hx, my, 9, 5.8)} fill="${r.muzC || mix(r.b, '#fff4ea', 0.45)}" ${S}/>` + [-1, 1].map(s => `${ell(hx + s * 3, my - 0.6, 1.1, 1.6)} fill="${nc}" opacity=".55"/>`).join(''), my + 3, nc];
  },
  groin: (hx, hy, f, r, S) => {
    const sy = hy + 5.6,
      nc = r.dark ? '#3a2a30' : '#8a4b55';
    return [`${ell(hx, sy, 6.8, 4.6)} fill="${r.sn}" ${S}/>` + [-1, 1].map(s => `${ell(hx + s * 2.2, sy, 1.1, 1.7)} fill="${nc}" opacity=".65"/>`).join(''), sy + 5.6, nc];
  },
  // Chat, lapin : petit nez rose, bouche en « w », moustaches pour le chat.
  chat: (hx, hy, f, r, S, F) => {
    const ny = hy + 4.2;
    let h = `<path d="M${r2(hx - 1.8)} ${r2(ny - 0.8)}h3.6l-1.8 2.2z" fill="${r.nez || '#f08a9a'}" stroke="${r.nez ? r.l : '#d96a7c'}" stroke-width=".7" stroke-linejoin="round"/><path d="M${r2(hx)} ${r2(ny + 1.4)}v1.2M${r2(hx - 2.4)} ${r2(ny + 2.2)}q1.2 1.4 2.4.4q1.2 1 2.4-.4" stroke="${r.l}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    if (F.moustaches) h += [-1, 1].map(s => `<path d="M${r2(hx + s * 5)} ${r2(ny + 1)}l${s * 5} -1.4M${r2(hx + s * 5)} ${r2(ny + 2.2)}l${s * 5} .6" stroke="${r.l}" stroke-width=".6" opacity=".7"/>`).join('');
    return [h, ny + 4.6, r.l];
  },
  // Lapin, lièvre : deux coussinets clairs et ronds, petit nez rose posé dessus, bouche en « y », moustaches.
  lapin: (hx, hy, f, r, S) => {
    const ny = hy + 3.6,
      c = r.sp2 || mix(r.b, '#fffaf3', 0.6);
    let h = [-1, 1].map(s => `${ell(hx + s * 2.5, ny + 2.6, 3, 2.4)} fill="${c}" ${tr(r.l, 0.8)}/>`).join('');
    h += `<path d="M${r2(hx - 2)} ${r2(ny - 0.2)}q2-1 4 0q-.4 1.8-2 2.4q-1.6-.6-2-2.4z" fill="#f08a9a" stroke="#d96a7c" stroke-width=".7" stroke-linejoin="round"/><path d="M${r2(hx)} ${r2(ny + 2.2)}v1.6" stroke="${r.l}" stroke-width=".8" stroke-linecap="round"/>`;
    h += [-1, 1].map(s => `<path d="M${r2(hx + s * 5)} ${r2(ny + 2)}l${s * 5} -1.6M${r2(hx + s * 5.2)} ${r2(ny + 3.2)}l${s * 5} .6" stroke="${r.l}" stroke-width=".6" opacity=".7"/>`).join('');
    return [h, ny + 5.6, r.l];
  },
  // Chien, renard : museau clair et truffe sombre.
  chien: (hx, hy, f, r, S) => {
    const my = hy + 5.2;
    return [`${ell(hx, my, 6.4, 4.4)} fill="${r.sp2 || '#fffaf3'}" ${S}/>${ell(hx, my - 2, 2.6, 1.8)} fill="#3a2f33"/><circle cx="${r2(hx + 0.8)}" cy="${r2(my - 2.6)}" r=".6" fill="#fff" opacity=".8"/>`, my + 1.6, '#6b4a42'];
  },
  // Mouton : petit museau.
  mouton: (hx, hy, f, r, S) => {
    const my = hy + 5.6 * f,
      nc = '#8a4b55';
    return [`${ell(hx, my, 5.6, 3.8)} fill="${r.muzC || '#f6d0cc'}" ${S}/>` + [-1, 1].map(s => `${ell(hx + s * 1.8, my - 0.4, 0.8, 1.1)} fill="${nc}" opacity=".6"/>`).join(''), my + 2.2, nc];
  }
};
// Mèche : touffe (vache), boucle (cochon), toupet de crin (cheval), laine (mouton), aucune.
const MECHE = {
  touffe: (hx, hy, hr, ry, r, S) => `<path d="M${r2(hx - 3)} ${r2(hy - hr * 0.9)}q1-4 3-1.6q1.4-3.6 3 .2q2-2.4 2.4 1" fill="${r.b}" ${S}/>`,
  boucle: (hx, hy, hr, ry, r) => `<path d="M${r2(hx - 2.6)} ${r2(hy - ry + 0.6)}q.6-3.6 2.6-1.6q1.2-3.4 2.8 0" fill="none" stroke="${r.l}" stroke-width="1.2" stroke-linecap="round"/>`,
  crin: (hx, hy, hr, ry, r, S) => `<path d="M${r2(hx - 5)} ${r2(hy - ry + 3)}q1-6 5-6q5 0 6 5q-2-1.5-3 .5q-1.5-2-3 0q-1.5-2-5 .5z" fill="${r.crin}" ${S}/>`,
  // Toupet frisé du taureau.
  boucles: (hx, hy, hr, ry, r, S) => `${fuzzy(hx, hy - ry * 0.8, 6.4, 3.8, 10, 1.1)} fill="${r.toupet || r.b}" ${S}/>`,
  laine: (hx, hy, hr, ry, r, S) => `${fuzzy(hx, hy - ry * 0.85, 7, 4.2, 12, 0.9)} fill="${r.laine || r.b}" ${S}/>`,
  // Petite touffe du chat et du chien.
  poil: (hx, hy, hr, ry, r) => `<path d="M${r2(hx - 2)} ${r2(hy - ry + 0.4)}l1-2.6 1 1.6 1.2-2.2.8 2.6" fill="none" stroke="${r.l}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`
};
// Queue du compagnon : un trait épais (le contour), un trait intérieur (r.queueC, sinon le pelage) ; rayures d'une robe
// tigrée en pointillé sur le trait intérieur (même tracé, même largeur) : elles restent toujours dans la queue.
const queueTrait = (d, r, w1, w2) =>
  `<path d="${d}" fill="none" stroke="${r.l}" stroke-width="${w1}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${r.queueC || r.b}" stroke-width="${w2}" stroke-linecap="round" stroke-linejoin="round"/>` +
  (r.pat === 'tigre' && !r.queueC ? `<path d="${d}" fill="none" stroke="${r.sp}" stroke-width="${w2}" stroke-dasharray="1.5 3.6" stroke-dashoffset="-2.4" stroke-linecap="butt"/>` : '');
// Queue (cx, cy : centre du corps ; rx, ry : sa taille).
const QUEUE = {
  vache: (cx, cy, rx, ry, r) => `<path d="M${r2(cx - rx + 2)} ${r2(cy - 1)}q-6 1-5 8" fill="none" stroke="${r.l}" stroke-width="1.7" stroke-linecap="round"/>${ell(cx - rx - 3, cy + 8, 2.1, 2.6)} fill="${r.tail || r.l}"/>`,
  // Cochon, sanglier : queue en tire-bouchon (une boucle bien ronde, puis le bout).
  tire: (cx, cy, rx, ry, r) => {
    const d = `M${r2(cx - rx + 1)} ${r2(cy - 1)}c-3-1-6.4 1-5.6 4.4c.8 3.4 5.6 2.6 5-.6c-.5-2.6-4.4-2.4-5.2.4c-.6 2.2-2 3.2-3.4 3.4`;
    return `<path d="${d}" fill="none" stroke="${r.l}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${r.b}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  },
  // Crins : longue queue (cheval) ; touffe au bout (âne).
  cheval: (cx, cy, rx, ry, r, S) => `<path d="M${r2(cx - rx + 2)} ${r2(cy - 3)}q-7 0-8 6-1 6 1 10 1-5 3-7 2 3 3 6 0-6 1-9z" fill="${r.crin}" ${S}/>`,
  pompon: (cx, cy, rx, ry, r, S) => `${fuzzy(cx - rx, cy - 1, 3.6, 3.6, 9, 0.6)} fill="${r.queue || '#fffaf3'}" ${S}/>`,
  // Compagnon (fiche 26) : chat à poil court, queue relevée ; à poil long, grosse queue en panache ; petit chien, queue
  // fine en faucille ; chien moyen, queue relevée (frangée : r.plumes) ; grand chien, touffue, portée bas, le bout clair.
  chatC: (cx, cy, rx, ry, r) => queueTrait(`M${r2(cx - rx + 2)} ${r2(cy)}q-9-2-8-12q.4-4 3-5`, r, 5.4, 3.6),
  panache: (cx, cy, rx, ry, r) => {
    const x = cx - rx + 3;
    return (
      queueTrait(`M${r2(x)} ${r2(cy)}q-8-2-7-12q.4-4 3.6-5.4`, r, 10.4, 8.6) +
      [[-5.6, -2], [-8, -7], [-7.6, -12.6], [-4.4, -16.8]].map(([dx, dy]) => `<path d="M${r2(x + dx)} ${r2(cy + dy)}l-2.2 -.6" stroke="${r.l}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`).join('')
    );
  },
  faucille: (cx, cy, rx, ry, r) => queueTrait(`M${r2(cx - rx + 2)} ${r2(cy - 2)}q-5-1-5-6q.4-3 3-3`, r, 4.2, 2.6),
  chienC: (cx, cy, rx, ry, r) => {
    const x = cx - rx + 2,
      y = cy - 2;
    return (r.plumes ? queueTrait(`M${r2(x - 0.6)} ${r2(y + 1.2)}q-6.4-2-6.8-9`, Object.assign({}, r, { queueC: r.plumes }), 7.8, 6.2) : '') + queueTrait(`M${r2(x)} ${r2(y)}q-6-2-6-9`, r, 4.4, 2.8);
  },
  berger: (cx, cy, rx, ry, r) => {
    const x = cx - rx + 2;
    // Queue qui part près du sol (couché) : elle se pose par terre et s'enroule vers l'avant.
    if (cy > -8) return queueTrait(`M${r2(x + 2)} ${r2(cy)}q-5 3-1 4.2q4 .4 7.6-.6`, r, 8, 6.2) + (r.bout ? `${ell(x + 8.6, cy + 3.4, 2.6, 2.2)} fill="${r.bout}"/>` : '');
    return queueTrait(`M${r2(x)} ${r2(cy - 1)}q-6 1-7.6 8.4q-.4 2.6 .8 4`, r, 8.4, 6.6) + (r.bout ? `${ell(x - 7, cy + 10.4, 3, 2.6)} fill="${r.bout}"/>` : '');
  },
  // Renard : grosse queue touffue au bout blanc.
  renard: (cx, cy, rx, ry, r, S) => {
    const id = 'cl' + ++nClip,
      sh = `<path d="M${r2(cx - rx + 2)} ${r2(cy - 3)}C${r2(cx - rx - 8)} ${r2(cy - 8)} ${r2(cx - rx - 16)} ${r2(cy - 2)} ${r2(cx - rx - 14)} ${r2(cy + 6)}C${r2(cx - rx - 8)} ${r2(cy + 6)} ${r2(cx - rx - 3)} ${r2(cy + 4)} ${r2(cx - rx + 2)} ${r2(cy + 3)}Z"`;
    return `<clipPath id="${id}">${sh}/></clipPath>${sh} fill="${r.b}"/><g clip-path="url(#${id})">${ell(cx - rx - 14, cy + 4, 4.6, 5)} fill="#fffaf3"/></g>${sh} fill="none" ${S}/>`;
  },
  // Cerf, daim, chevreuil, chèvre : petite queue relevée.
  courte: (cx, cy, rx, ry, r, S) => `${ell(cx - rx, cy - ry * 0.55, 2.4, 3.4)} fill="${r.queue || r.b}" ${S} transform="rotate(-30 ${r2(cx - rx)} ${r2(cy - ry * 0.55)})"/>`
};
// Une patte : jambe de la couleur du pelage, sabot sombre, ou patte ronde (chat, chien, lapin).
function patte(F, r, x, top, bot = 0) {
  const S = tr(r.l),
    w = F.lw,
    c = r.chaussette || r.b;
  let h = `<rect x="${r2(x)}" y="${r2(top)}" width="${w}" height="${r2(bot - top)}" rx="${r2(w / 2 - 0.1)}" fill="${r.b}" ${S}/>`;
  if (r.chaussette) h += `<rect x="${r2(x)}" y="${r2(bot - 4)}" width="${w}" height="4" rx="2" fill="${c}"/>`;
  if (F.pied === 'sabot') h += `<rect x="${r2(x)}" y="${r2(bot - 2.4)}" width="${w}" height="2.4" rx="1.1" fill="${r.sabot || '#5b4a42'}"/>`;
  if (F.pied === 'onglon') h += `<rect x="${r2(x)}" y="${r2(bot - 2)}" width="${w}" height="2" rx="1" fill="${r.sabot || '#6b5552'}"/>`;
  return h;
}
// Corps d'un quadrupède (laine ondulée pour le mouton), ses motifs et la lumière douce sous le ventre.
// Poil long (chat à poil long) : contour doux et ondulé, moins frisé que la laine.
// M (facultatif) : le vêtement du dos du compagnon (M.hab), découpé dans le corps, selon sa pose (M.pose).
function corpsQ(F, r, cx, cy, rx, ry, rot, M = {}) {
  const sh = F.laine ? fuzzy(cx, cy, rx, ry, 26, 1.1) : F.poil ? fuzzy(cx, cy, rx, ry, 16, 0.95) : ell(cx, cy, rx, ry),
    m = (r.pat ? MOTIF[r.pat](cx, cy, rx, ry, r) : '') + (r.pat2 ? MOTIF[r.pat2](cx, cy, rx, ry, r) : '') + `${ell(cx, cy + ry * 0.75, rx * 0.7, ry * 0.35)} fill="#fff" opacity=".18"/>`,
    vd = M.hab && VET_DESSIN.de(M.hab, 'dos'),
    h = rempli(sh, F.laine ? r.laine : r.b, m, r.l) + (vd ? VET_DESSIN.dosCorps(sh, cx, cy, rx, ry, M.pose, vd) : '');
  return rot ? `<g transform="rotate(${rot} ${r2(cx)} ${r2(cy)})">${h}</g>` : h;
}
// Crinière (cheval, âne) : sur le haut du cou, de la tête au garrot.
const criniere = (F, r, hx, hy, cx, cy, ry) =>
  F.criniere ? `<path d="M${r2(hx - 4)} ${r2(hy - F.hr * 0.6)}Q${r2(hx - 12)} ${r2(hy - 4)} ${r2(cx + 2)} ${r2(cy - ry + 1)}L${r2(cx + 8)} ${r2(cy - ry + 3)}Q${r2(hx - 6)} ${r2(hy + 2)} ${r2(hx - 1)} ${r2(hy - F.hr * 0.3)}Z" fill="${r.crin}" ${tr(r.l)}/>` : '';
// Tête d'un quadrupède en (hx, hy) : cornes ou bois, oreilles, visage et ses motifs, mèche, yeux, museau, joues.
function teteQ(F, r, hx, hy, yk, smile, M) {
  const S = tr(r.l),
    hr = F.hr,
    ry = hr * (F.hry || 0.93),
    f = hr / 13,
    ey = hy + (F.oy != null ? F.oy : -1.5 + (hr - 13) * 0.5),
    dark = r.dark;
  const [oDerriere, oDevant] = OREILLES[F.oreilles](hx, hy, hr, r, S, F);
  let h = (M.cornes ? CORNES[M.cornes](hx, hy, M.cornesK || 1, S) : '') + oDerriere;
  // Fanon de la lapine : un pli de fourrure sous le menton ; collerette du renne : fourrure claire sous la tête.
  if (M.fanon) h += `${fuzzy(hx - 1, hy + ry * 0.85, 6.4, 3.8, 11, 0.7)} fill="${r.b}" ${S}/>`;
  if (M.collerette) h += `${fuzzy(hx - 2, hy + ry * 0.8, 9 * M.collerette, 5.6 * M.collerette, 14, 1)} fill="${r.sp2 || '#fffaf3'}" ${S}/>`;
  h += rempli(ell(hx, hy, hr, ry), r.b, (r.head ? VISAGE[r.head](hx, hy, hr, ey, r) : '') + (r.head2 ? VISAGE[r.head2](hx, hy, hr, ey, r) : ''), r.l);
  if (M.toupet || F.meche) h += MECHE[M.toupet ? 'boucles' : F.meche](hx, hy, hr, ry, r, S);
  h += oDevant;
  h += yeux([hx - 5 * f, hx + 5 * f], ey, yk, dark);
  // Vêtements du compagnon (M.hab) : les lunettes derrière le museau ; sous la mer, le scaphandre remplace tête et yeux.
  const V = M.hab && VET_DESSIN,
    vy = V && !M.casque && V.de(M.hab, 'yeux'),
    vt = V && !M.casque && V.de(M.hab, 'tete'),
    vc = V && V.de(M.hab, 'cou');
  if (vy) h += V.yeux[vy.f](hx, yk === 'ouvert' ? ey : ey - 0.6, hr, f, vy.c);
  const [mz, sy, nc] = MUSEAU[F.museau](hx, hy, f, r, S, F);
  h += mz;
  if (smile) h += sourire(hx, sy, nc);
  if (M.barbe) h += `<path d="M${r2(hx - 2.4 * M.barbe)} ${r2(hy + ry - 1)}q${r2(2.4 * M.barbe)} ${r2(8 * M.barbe)} ${r2(4.8 * M.barbe)} 0z" fill="${r.barbe || r.l}" ${S}/>`;
  if (M.defenses) h += [-1, 1].map(s => `<path d="M${r2(hx + s * 5)} ${r2(hy + 7.5)}q${s * 1.6} -2.6 ${s * 1} -4.4" stroke="#fffaf0" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('');
  h += joues([hx - 9.6 * f, hx + 9.6 * f], ey + 4, dark);
  // Coiffe, puis le cou sur la ligne du cou, juste sous le menton.
  if (vt) h += V.tete[vt.f](hx, hy, hr, vt.c);
  if (vc) h += V.cou[vc.f](hx, hy, hr, vc.c, 0);
  return h;
}
// Scaphandre du compagnon dans le lagon : une bulle de verre autour de la tête, son reflet et son col ; sa taille selon la
// silhouette (F.casqueK : les grandes oreilles y tiennent). Plus haute et plus grande depuis les vêtements (fiche 26 B,
// retour du 19/12) : les oreilles restent dedans ; elle prend le pas sur ce qu'il porte sur la tête et les yeux.
const SCAPHANDRE = { r: 1.42, haut: 0.36 };
const casque = (x, y0, hr) => {
  const r = hr * SCAPHANDRE.r,
    y = y0 - hr * SCAPHANDRE.haut;
  return `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="#cdeffd" fill-opacity=".35" stroke="#eefaff" stroke-width="1.6"/><path d="M${r2(x - r * 0.6)} ${r2(y - r * 0.35)}a${r2(r * 0.7)} ${r2(r * 0.7)} 0 0 1 ${r2(r * 0.55)} ${r2(-r * 0.45)}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/><rect x="${r2(x - r * 0.62)}" y="${r2(y + r * 0.86)}" width="${r2(r * 1.24)}" height="3.4" rx="1.7" fill="#9aa6ad"/>`;
};
const casqueDe = (F, M, hx, hy) => (M.casque ? casque(hx, hy, F.hr * (F.casqueK || 1)) : '');
// Un quadrupède dans une pose. M : ce qui distingue le membre de la famille (cornes, barbe, défenses…) et l'option casque.
// Poses de tous : debout, sourit, couche, geste (broute, fouille ou renifle). Poses des mascottes en plus : assis, boule, etire,
// joue, saute, beau.
function quad(F, r, pose, M) {
  // Le compagnon assis et qui s'étire : ses poses à lui (fiche 26).
  if (F.compagnon && pose === 'assis') return assisC(F, r, M);
  if (F.compagnon && pose === 'etire') return etireC(F, r, M);
  // Un petit : corps et pattes plus courts, la tête garde sa taille (elle paraît plus grande une fois réduit).
  if (M.petit) F = Object.assign({}, F, { corps: [F.corps[0] * 0.8, F.corps[1] * 0.82], patte: F.patte * 0.9 });
  // Un mâle peut avoir une tête plus large (M.tete).
  if (M.tete) F = Object.assign({}, F, { hr: F.hr * M.tete });
  const S = tr(r.l),
    [rx, ry] = F.corps,
    lg = F.patte,
    cx = -4,
    k = rx / 17,
    cy = -(lg + ry - 5),
    w = F.lw,
    q = (x, y) => QUEUE[F.queue](x, y, rx, ry, r, S, F);
  let h = '',
    hx = cx + rx * 0.76,
    hy = cy - F.hr * 0.97,
    yk = 'ouvert',
    smile = false,
    dos = [cx - 2, cy - ry];
  const tete = () => criniere(F, r, hx, hy, cx, cy, ry) + teteQ(F, r, hx, hy, M.yeux || yk, smile, M) + accroche('tete', hx, hy - F.hr * 0.93) + accroche('cou', hx - F.hr * 0.35, hy + F.hr * 0.85) + casqueDe(F, M, hx, hy);
  // Ce qui distingue le mâle et la femelle, sur le corps : garrot musclé et cou épais (taureau, étalon…), crête de poils
  // sur le dos (bouc, sanglier) ; pis rose entre les pattes arrière, comme en réalité (vache, chèvre, brebis…), tétines
  // (truie, laie).
  const garrot = (x, y) =>
    (M.garrot ? `${ell(x + rx * 0.22, y - ry * 0.5, rx * 0.52, ry * 0.72)} fill="${r.b}" ${S}/>${ell(x + rx * 0.22, y - ry * 0.1, rx * 0.48, ry * 0.5)} fill="${r.b}"/>` : '') +
    (M.dos ? `<path d="M${r2(x - rx * 0.7)} ${r2(y - ry * 0.72)}l1.6-3.4 1.4 2.4 1.6-3.6 1.4 2.8 1.6-3.8 1.4 3 1.6-3.4 1.4 2.6 1.6-3" fill="none" stroke="${r.crin || r.l}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>` : '');
  const pis = x => x - 6.5 * k + w / 2,
    ventre = (x, y) =>
    (M.pis ? `${ell(pis(x), y + ry - 1.4, 4.8 * M.pis, 3.4 * M.pis)} fill="#ffc6cf" ${tr('#e3a0aa')}/>` + [-2.4, 0, 2.4].map(d => `<rect x="${r2(pis(x) - 0.6 + d * M.pis)}" y="${r2(y + ry - 1.4 + 2.4 * M.pis)}" width="1.3" height="${r2(2.4 * M.pis)}" rx=".65" fill="#ffb3c0" ${tr('#e3a0aa', 0.6)}/>`).join('') : '') +
    (M.tetines ? [-0.5, -0.2, 0.1, 0.4].map(d => `<circle cx="${r2(x + d * rx)}" cy="${r2(y + ry - 1.6)}" r="1" fill="#f59cad" ${tr('#e3a0aa', 0.5)}/>`).join('') : '');
  const debout = () => {
    h += ombre(19 * k + 2);
    h += patte(F, r, cx - 6.5 * k, -lg) + patte(F, r, cx + 9.5 * k, -lg);
    h += q(cx, cy);
    h += corpsQ(F, r, cx, cy, rx, ry, 0, M) + garrot(cx, cy) + ventre(cx, cy);
    h += patte(F, r, cx - 11 * k, -lg) + patte(F, r, cx + 5 * k, -lg);
  };
  switch (pose) {
    case 'couche': {
      const ryc = Math.min(ry * 0.85, 9),
        rxc = rx * 1.12;
      h += ombre(rxc + 1) + q(cx - 2, -ryc + 2) + corpsQ(F, r, cx, -ryc, rxc, ryc, 0, M) + garrot(cx, -ryc);
      h += `<rect x="0" y="-4.6" width="10" height="4.6" rx="2.3" fill="${r.b}" ${S}/>`;
      if (F.pied !== 'patte') h += `<rect x="7" y="-4.6" width="3" height="4.6" rx="1.2" fill="${r.sabot || '#5b4a42'}"/>`;
      hx = cx + rx * 0.82;
      hy = -2 * ryc - 3 - (F.hr - 13) * 0.4;
      dos = [cx - 2, -2 * ryc];
      h += tete();
      break;
    }
    case 'geste': {
      debout();
      h += `<path d="M${r2(cx + 8)} ${r2(cy - 6)}q6-1 8 6l-5 5q-3-5-5-4z" fill="${r.b}" ${S}/>`;
      h += F.geste === 'fouille' ? [14, 19, 24].map(x => `${ell(x, -0.4, 1.6, 0.9)} fill="#a88a68" opacity=".7"/>`).join('') : F.geste === 'renifle' ? fleur(31, 0, 1.6) : herbe([12, 17, 22]);
      hx = cx + 20;
      hy = -F.hr * 0.83;
      h += `<g transform="rotate(10 ${r2(hx)} ${r2(hy)})">${teteQ(F, r, hx, hy, 'ferme', false, M)}${F.geste === 'broute' ? bouchee(hx + 4, hy + F.hr * 0.95) : ''}${casqueDe(F, M, hx, hy)}</g>`;
      break;
    }
    // Mascottes : assis sur son arrière-train, pattes avant droites.
    case 'assis':
    case 'beau': {
      const beau = pose === 'beau',
        bx = cx + 1,
        by = -ry * (beau ? 1.25 : 1.05),
        brx = ry * (beau ? 1.05 : 1.15),
        bry = rx * (beau ? 0.72 : 0.62);
      h += ombre(15 * k + 2) + q(bx - 2, -4);
      h += corpsQ(F, r, bx, by, brx, bry, beau ? -8 : -18, M);
      h += `${ell(bx - 4, -4.4, 7, 4.6)} fill="${r.b}" ${S}/>`;
      if (beau) h += [0, 5].map(d => `<rect x="${r2(bx + 4 + d)}" y="${r2(by - 3)}" width="${w}" height="8" rx="${r2(w / 2)}" fill="${r.b}" ${S} transform="rotate(-50 ${r2(bx + 6 + d)} ${r2(by - 2)})"/>`).join('');
      else h += patte(F, r, bx + 4, by + 2) + patte(F, r, bx + 9, by + 2);
      h += `${ell(bx + 8, 0.6 - 1.4, 3.6, 1.8)} fill="${r.b}" ${S}/>`;
      hx = bx + 5;
      hy = by - bry * 0.8 - F.hr * 0.55;
      smile = beau;
      dos = [bx - brx * 0.6, by - bry * 0.4];
      h += tete();
      break;
    }
    // Couché en boule : la queue enroule le corps, la tête posée devant, yeux au repos.
    case 'boule': {
      h += ombre(rx + 2) + corpsQ(F, r, cx + 2, -9, rx * 0.95, 9.5, 0, M);
      hx = cx + rx * 0.7;
      hy = -F.hr * 0.78;
      yk = 'repos';
      dos = [cx, -18.5];
      h += tete();
      h += queueTrait(`M${r2(cx - rx * 0.8)} -3q4 4 ${r2(rx * 0.8)} 3`, r, F.poil ? 9.4 : 5.6, F.poil ? 7.6 : 3.8);
      break;
    }
    // S'étire ou joue : l'arrière en l'air, les pattes avant allongées ; pour jouer, yeux ouverts et un jouet.
    case 'etire':
    case 'joue': {
      const joue = pose === 'joue';
      h += ombre(rx + 4);
      h += patte(F, r, cx - 10 * k, -lg - 2) + q(cx, cy - 3);
      h += corpsQ(F, r, cx + 1, cy + 1, rx, ry * 0.9, 20, M);
      h += patte(F, r, cx - 6 * k, -lg - 2);
      h += [0, 5].map(d => `<rect x="${r2(cx + 9 + d)}" y="-4.6" width="${r2(rx + 4)}" height="4.6" rx="2.3" fill="${r.b}" ${S}/>`).join('');
      hx = cx + rx * 1.05;
      hy = -F.hr * 0.95;
      yk = joue ? 'ouvert' : 'ferme';
      smile = true;
      dos = [cx - 6, cy - ry + 1];
      h += tete();
      if (joue) h += F.jouet === 'pelote' ? `<circle cx="${r2(hx + 15)}" cy="-4.4" r="4.4" fill="#e7b99b" ${tr('#c9906c')}/><path d="M${r2(hx + 12)} -6.4q3 2 6-1M${r2(hx + 11.6)} -3.4q3 2 6.6-1" stroke="#c9906c" stroke-width=".8" fill="none"/>` : `<circle cx="${r2(hx + 15)}" cy="-4.4" r="4.4" fill="#f2c862" ${tr('#c99a2e')}/><path d="M${r2(hx + 11)} -4.4q4 2.4 8 0" stroke="#e0564f" stroke-width="1.2" fill="none"/>`;
      break;
    }
    // Saute de joie : les quatre pattes en l'air, yeux fermés de bonheur, petits traits de joie.
    case 'saute': {
      h += ombre(13 * k + 2);
      h += `<g transform="translate(0 -8)">`;
      h += patte(F, r, cx - 7 * k, -lg + 1, -1) + patte(F, r, cx + 9 * k, -lg + 1, -1) + q(cx, cy) + corpsQ(F, r, cx, cy, rx, ry, 0, M) + patte(F, r, cx - 12 * k, -lg + 1, -1) + patte(F, r, cx + 5 * k, -lg + 1, -1);
      yk = 'ferme';
      smile = true;
      h += tete() + `</g>`;
      h += [-1, 1].map(s => `<path d="M${r2(hx + s * 16)} ${r2(hy - 16)}l${s * 3} -3M${r2(hx + s * 18)} ${r2(hy - 9)}l${s * 4} -1" stroke="#e7a96b" stroke-width="1.4" stroke-linecap="round"/>`).join('');
      dos = [cx - 2, cy - ry - 8];
      break;
    }
    default:
      debout();
      if (pose === 'sourit') (yk = 'ferme'), (smile = true);
      h += tete();
  }
  return h + accroche('dos', dos[0], dos[1]);
}

// Compagnon assis (fiche 26, planches validées le 3/12) : de profil, la tête vers nous. Le corps = l'arrière-train rond
// posé au sol et le poitrail dressé, fondus en une seule forme (un seul contour) ; les deux pattes avant droites sous le
// poitrail (on n'en voit que le bas) ; la cuisse ronde sur le côté et le pied arrière devant elle ; la queue part du bas
// du dos et se pose au sol, son bout relevé devant les pattes avant (chats, grand chien), ou reste derrière (petit et
// moyen chien). Le poil long garde un contour lisse ; il se lit à la collerette, au panache et à quelques mèches.
const forme = (cx, cy, rx, ry, rot = 0) => ell(cx, cy, rx, ry) + (rot ? ` transform="rotate(${rot} ${r2(cx)} ${r2(cy)})"` : '');
function unionSh(L, fill, l, motifs) {
  // L : formes (« <ellipse … ») ; un seul contour autour de leur union, les motifs découpés dedans.
  const id = 'un' + ++nClip;
  return (
    L.map(f => `${f} fill="${l}" stroke="${l}" stroke-width="2.4" stroke-linejoin="round"/>`).join('') +
    L.map(f => `${f} fill="${fill}"/>`).join('') +
    (motifs ? `<clipPath id="${id}">${L.map(f => f + '/>').join('')}</clipPath><g clip-path="url(#${id})">${motifs}</g>` : '')
  );
}
function assisC(F, r, M) {
  const S = tr(r.l),
    kx = F.corps[0] / 15,
    ky = Math.min(F.corps[1] / 9.5, 1.04),
    w = F.lw,
    tq = F.queue;
  const H = { cx: -3 * kx, cy: -8 * ky, rx: 9.6 * kx, ry: 8 * ky },
    P = { cx: 4.4 * kx, cy: -16.6 * ky, rx: 6.9 * kx, ry: 8.8 * ky },
    T = { cx: H.cx - 1.2 * kx, cy: -5.6 * ky, rx: 6.2 * kx, ry: 5.2 * ky },
    B = { cx: 0.5 * kx, cy: -12 * ky, rx: 12 * kx, ry: 12 * ky }; // ellipse englobante, pour les motifs de la robe
  const bib = r.pat === 'plastron' || r.pat2 === 'plastron' ? `${ell(P.cx + 2.6 * kx, P.cy + 1.6 * ky, 4.2 * kx, 7.4 * ky)} fill="${r.sp2 || r.sp}"/>` : '';
  const raie = (x, y, d, e) => `<path d="M${r2(x)} ${r2(y)}${d}" stroke="${r.sp}" stroke-width="${e}" fill="none" stroke-linecap="round"/>`;
  const tigreDos = () =>
    [-0.55, -0.2, 0.15].map(t => raie(H.cx + t * H.rx, H.cy - H.ry - 1, `q${r2(-1.4 * kx)} ${r2(H.ry * 0.45)} ${r2(0.2 * kx)} ${r2(H.ry * 0.85)}`, 1.8)).join('') +
    [0.15, 0.5].map(t => raie(P.cx - P.rx * 0.9, P.cy - P.ry * t, `q${r2(2 * kx)} .6 ${r2(3.2 * kx)} 2`, 1.6)).join('');
  const motif = m => (m === 'tigre' ? tigreDos() : m && m !== 'plastron' ? MOTIF[m](B.cx, B.cy, B.rx, B.ry, r) : '');
  const xL1 = P.cx - 2.6 * kx,
    xL2 = P.cx + 1.3 * kx;
  let h = ombre(14 * kx + 2);
  // Queue derrière (petit et moyen chien) : avant le corps, sa base est cachée.
  const x0 = H.cx - H.rx + 2.2,
    y0 = -3.2;
  if (tq === 'faucille') h += queueTrait(`M${r2(x0 + 2)} ${r2(y0)}q-6-1-6.6-6q.2-3 3-3`, r, 4.2, 2.6);
  if (tq === 'chienC')
    h += (r.plumes ? queueTrait(`M${r2(x0 + 2)} ${r2(y0 + 0.4)}q-6 3.4-9 -1.6`, Object.assign({}, r, { queueC: r.plumes }), 7.4, 5.8) : '') + queueTrait(`M${r2(x0 + 2)} ${r2(y0)}q-6 3.4-9 -1.8`, r, 4.4, 2.8);
  // Queue au sol (chats, grand chien) : derrière le corps, les pattes et la cuisse ; son arc à l'arrière, son bout devant.
  if (tq === 'chatC' || tq === 'panache' || tq === 'berger') {
    const g = tq === 'chatC' ? [5.2, 3.6] : tq === 'panache' ? [8.4, 6.8] : [7.6, 6],
      fin = 10.4,
      rec = 1.6;
    h +=
      queueTrait(`M${r2(H.cx - H.rx * 0.55)} -2.2C${r2(H.cx - H.rx * 1.25 - rec)} .4 ${r2(H.cx - 2 - rec)} 2.2 ${r2(P.cx - 2 - rec)} 1.2S${r2(P.cx + (fin - 1.6) * kx)} 1 ${r2(P.cx + fin * kx)} -2.4`, r, g[0], g[1]) +
      (r.bout ? `${ell(P.cx + (fin - 0.4) * kx, -2, 2.6, 2.2)} fill="${r.bout}"/>` : '');
  }
  // Pattes avant, derrière le poitrail ; la plus lointaine un peu plus sombre.
  h += patte(F, Object.assign({}, r, { b: r.patteLoin || r.b }), xL2, P.cy, 0) + patte(F, r, xL1, P.cy, 0);
  h += unionSh([forme(H.cx, H.cy, H.rx, H.ry), forme(P.cx, P.cy, P.rx, P.ry, -8)], r.b, r.l, motif(r.pat) + motif(r.pat2) + bib + `${ell(P.cx + 1, -3 * ky, 9 * kx, 3 * ky)} fill="#fff" opacity=".16"/>`);
  // Cuisse et pied arrière, devant le corps.
  const rayCuisse = r.pat === 'tigre' ? [-0.35, 0.15].map(t => `<path d="M${r2(T.cx + t * T.rx)} ${r2(T.cy - T.ry - 0.5)}q1.6 ${r2(T.ry * 0.5)} .4 ${r2(T.ry * 0.9)}" stroke="${r.sp}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`).join('') : '';
  h += rempli(forme(T.cx, T.cy, T.rx, T.ry, -10), r.b, rayCuisse + (r.cuisse ? `${ell(T.cx, T.cy, T.rx, T.ry)} fill="${r.cuisse}"/>` : ''), r.l);
  h += `${ell(T.cx + T.rx * 0.95, -1.7, 3.8 * kx, 1.9)} fill="${r.chaussette || r.b}" ${S}/>`;
  if (F.poil)
    h += [[P.cx + P.rx * 0.95, P.cy + 1], [P.cx + P.rx * 0.85, P.cy + 4.4], [T.cx - T.rx * 0.95, T.cy - 1.4], [H.cx - H.rx * 0.98, H.cy - 2]]
      .map(([x, y], i) => `<path d="M${r2(x)} ${r2(y - 1.6)}l${i < 2 ? 1.4 : -1.4} 1.6l${i < 2 ? -1.4 : 1.4} 1.6" fill="${r.b}" ${tr(r.l, 1)}/>`)
      .join('');
  // Petits doigts sur les pattes avant.
  h += [xL1, xL2].map(x => `<path d="M${r2(x + w * 0.35)} -1.6v1.4M${r2(x + w * 0.65)} -1.6v1.4" stroke="${r.l}" stroke-width=".6" opacity=".55" stroke-linecap="round"/>`).join('');
  const hx = P.cx + 0.6 * kx,
    hy = P.cy - P.ry - F.hr * 0.28;
  // Le vêtement du dos (M.hab), sur le dos et le haut de la cuisse, sous la tête.
  const vd = M.hab && VET_DESSIN.de(M.hab, 'dos');
  if (vd) h += VET_DESSIN.dosAssis(H, P, T, B, kx, vd);
  // Option sourit (bulles du tutoriel, retour du 19/12) : le même dessin, les yeux plissés de bonheur et le sourire.
  return h + teteQ(F, r, hx, hy, M.sourit ? 'ferme' : M.yeux || 'ouvert', !!M.sourit, M) + casqueDe(F, M, hx, hy);
}
// Compagnon qui s'étire (révérence du chat) : l'arrière-train haut sur une grande patte arrière tendue (l'autre cachée
// derrière le corps), le poitrail bas, les pattes avant allongées à plat devant, la tête posée juste au-dessus (yeux
// fermés, sourire), la queue dressée qui part du haut de l'arrière-train.
function etireC(F, r, M) {
  const S = tr(r.l),
    rx = F.corps[0],
    ry = F.corps[1] * 0.92,
    w = F.lw,
    rot = 40,
    a = (rot * Math.PI) / 180,
    cx = -2,
    cy = -(rx * 0.9 * Math.sin(a) + ry * 0.3 * Math.cos(a)) - 4.5,
    P = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  const hx = cx + rx * 0.98 + 1,
    hy = -F.hr - 2.6,
    avant0 = cx + rx * 0.35;
  const [qx, qy] = P(-rx * 0.86, -ry * 0.5),
    [tx, ty] = P(-rx * 0.6, ry * 0.25);
  let h = ombre(rx + 6) + QUEUE[F.queue](qx + rx - 2, qy + 0.6, rx, ry, r, S, F);
  h += `<rect x="${r2(avant0)}" y="-4.6" width="${r2(hx + 9 - avant0)}" height="4.6" rx="2.3" fill="${r.patteLoin || r.b}" ${S}/>`;
  h += patte(F, r, tx - w / 2, ty, 0);
  h += corpsQ(F, r, cx, cy, rx, ry, rot, M);
  const x1 = avant0 + 3;
  h += `<rect x="${r2(x1)}" y="-4.6" width="${r2(hx + 11 - x1)}" height="4.6" rx="2.3" fill="${r.chaussette || r.b}" ${S}/><rect x="${r2(x1)}" y="-4.6" width="${r2(hx + 7 - x1)}" height="4.6" rx="2.3" fill="${r.b}"/><path d="M${r2(x1)} -4.6h${r2(hx + 7 - x1)}" stroke="${r.l}" stroke-width="1.2"/>`;
  return h + teteQ(F, r, hx, hy, 'ferme', true, M) + casqueDe(F, M, hx, hy);
}

// Lapin, lièvre (petit animal rond) : ramassé en boule, grosse cuisse et long pied arrière posés au sol, petites pattes
// avant, grande tête aux oreilles arrondies (l'une un peu penchée), queue en pompon, plastron clair. Même tête que les
// autres quadrupèdes (teteQ). Poses : debout (ramassé, attentif), couche (allongé, oreilles rabattues), sourit,
// geste (grignote un trèfle).
function lapin(F, r, pose, M) {
  if (M.petit) F = Object.assign({}, F, { corps: [F.corps[0] * 0.82, F.corps[1] * 0.85] });
  const S = tr(r.l),
    [rx, ry] = F.corps,
    couche = pose === 'couche',
    by = couche ? -ry * 0.72 : -ry,
    bry = couche ? ry * 0.72 : ry,
    brx = couche ? rx * 1.15 : rx;
  let h = ombre(brx + 3) + QUEUE.pompon(-3 + 2, by + 1, brx + 1, bry, r, S);
  h += corpsQ(F, r, -3, by, brx, bry);
  // Cuisse arrière et long pied.
  h += `${ell(-8, by + bry * 0.25, bry * 0.66, bry * 0.62)} fill="${r.b}" ${S}/>${ell(-4.4, -1.6, 6.4, 2.2)} fill="${r.b}" ${S}/>${ell(-1.8, -1.4, 2.6, 1.2)} fill="${r.sp2 || '#fff4ea'}" opacity=".7"/>`;
  // Petites pattes avant.
  if (!couche) h += [5, 8.6].map(x => `${ell(x, -1.8, 2.4, 2)} fill="${r.b}" ${S}/>`).join('');
  const hx = couche ? 7.4 : pose === 'geste' ? 8.4 : 6,
    hy = couche ? -15.5 : pose === 'geste' ? -17 : -21,
    Fo = couche ? Object.assign({}, F, { oreilleA: [-70, -56] }) : F,
    yk = pose === 'sourit' || pose === 'geste' ? 'ferme' : M.yeux || 'ouvert';
  h += teteQ(Fo, r, hx, hy, yk, pose === 'sourit', M);
  if (pose === 'geste') h += bouchee(hx + 5, hy + 12);
  return h;
}

/* ---------- base oiseau (poule) ---------- */
// Crête (poule, coq), pompon (poule soie), casque (pintade), caroncule (dindon), huppe (caille, perdrix), aucune.
const CRETE = {
  // La crête prend la couleur de la robe quand elle en a une (creteC, creteL : poule Myrtille).
  poule: (hx, hy, hr, r = {}) => `<path d="M${r2(hx - 5)} ${r2(hy - hr + 2.6)}q-.6-4.6 2.6-4.2q.6-4 3.4-3q2.6-1.6 3.6 2.2q3.2.2 1.4 4.6z" fill="${r.creteC || '#e8574d'}" stroke="${r.creteL || '#c4433b'}" stroke-width="1" stroke-linejoin="round"/>`,
  coq: (hx, hy, hr, r = {}) => `<path d="M${r2(hx - 6.5)} ${r2(hy - hr + 3)}q-1.6-6.4 2.4-6q.2-5.4 4-4.2q2-3.6 4.4 0q4.4-1.4 3.4 4.2q3.2 1.4 .6 6z" fill="${r.creteC || '#e8574d'}" stroke="${r.creteL || '#c4433b'}" stroke-width="1" stroke-linejoin="round"/>`,
  pompon: (hx, hy, hr, r) => `${fuzzy(hx, hy - hr + 1, 6.5, 4.5, 14, 0.9)} fill="${r.b}" ${tr(r.l)}/>`,
  casque: (hx, hy, hr) => `<path d="M${r2(hx - 2.4)} ${r2(hy - hr + 2)}q1.4-6 4.6-5q.6 3-1 5z" fill="#d9a46a" stroke="#b07a42" stroke-width=".9" stroke-linejoin="round"/>`,
  huppe: (hx, hy, hr, r) => `<path d="M${r2(hx - 1)} ${r2(hy - hr + 1)}q1-4 4-4.4q-1 2.4-1.6 4.6z" fill="${r.huppe || r.l}" stroke="${r.l}" stroke-width=".8" stroke-linejoin="round"/>`,
  aucune: () => ''
};
// Queue d'oiseau (x, y : naissance de la queue).
const QUEUE_O = {
  poule: (x, y, r, S) => (r.soie ? `${fuzzy(x, y - 3, 4.5, 5.5, 10, 0.9)} fill="${r.tail}" ${S}/>` : `<path d="M${r2(x + 3)} ${r2(y + 3)}C${r2(x - 4)} ${r2(y)} ${r2(x - 6)} ${r2(y - 7)} ${r2(x - 3)} ${r2(y - 11)}C${r2(x - 1)} ${r2(y - 6)} ${r2(x + 1)} ${r2(y - 6)} ${r2(x + 1)} ${r2(y - 10)}C${r2(x + 3)} ${r2(y - 6)} ${r2(x + 5)} ${r2(y - 4)} ${r2(x + 6)} ${r2(y)}Z" fill="${r.tail}" ${S}/>`),
  // Coq : grandes faucilles recourbées.
  coq: (x, y, r, S) => `<path d="M${r2(x + 4)} ${r2(y + 3)}C${r2(x - 6)} ${r2(y + 2)} ${r2(x - 10)} ${r2(y - 8)} ${r2(x - 5)} ${r2(y - 15)}C${r2(x - 4)} ${r2(y - 9)} ${r2(x - 1)} ${r2(y - 8)} ${r2(x)} ${r2(y - 13)}C${r2(x + 2)} ${r2(y - 8)} ${r2(x + 5)} ${r2(y - 6)} ${r2(x + 7)} ${r2(y)}Z" fill="${r.tail}" ${S}/><path d="M${r2(x - 1)} ${r2(y - 3)}q-6-4-4-11" fill="none" stroke="${r.tail2 || r.l}" stroke-width="1.6" stroke-linecap="round"/>`,
  // Dindon : roue en éventail derrière le corps (plus petite pour la dinde).
  eventail: (x, y, r, S, k = 1) => Array.from({ length: 7 }, (_, i) => -60 + i * 20).map(a => `${ell(x + 4, y - 9 * k, 3.6 * k, 11 * k)} fill="${r.tail}" ${S} transform="rotate(${a} ${r2(x + 4)} ${r2(y + 1)})"/>${ell(x + 4, y - 17.5 * k, 2.4 * k, 1.6 * k)} fill="${r.tail2 || '#fffaf3'}" opacity=".85" transform="rotate(${a} ${r2(x + 4)} ${r2(y + 1)})"/>`).join(''),
  courte: (x, y, r, S) => `<path d="M${r2(x + 3)} ${r2(y + 2)}L${r2(x - 4)} ${r2(y - 3)}Q${r2(x - 3)} ${r2(y + 2)} ${r2(x + 3)} ${r2(y + 5)}Z" fill="${r.tail}" ${S}/>`,
  // Faisan : longue queue fine ; pigeon : queue droite.
  longue: (x, y, r, S) => `<path d="M${r2(x + 3)} ${r2(y + 1)}L${r2(x - 20)} ${r2(y - 9)}L${r2(x - 19)} ${r2(y - 6)}L${r2(x + 3)} ${r2(y + 4)}Z" fill="${r.tail}" ${S}/><path d="M${r2(x - 4)} ${r2(y - 2)}l-1 1.4M${r2(x - 10)} ${r2(y - 4.6)}l-1 1.4M${r2(x - 15)} ${r2(y - 6.8)}l-1 1.4" stroke="${r.l}" stroke-width=".8"/>`,
  droite: (x, y, r, S) => `<path d="M${r2(x + 3)} ${r2(y)}L${r2(x - 9)} ${r2(y - 1)}L${r2(x - 9)} ${r2(y + 4)}L${r2(x + 3)} ${r2(y + 5)}Z" fill="${r.tail}" ${S}/><path d="M${r2(x - 9)} ${r2(y - 1)}v5" stroke="${r.tail2 || r.l}" stroke-width="1.6"/>`
};
// Pattes d'oiseau (L : leur hauteur ; longues pour l'autruche), palmées pour le canard et l'oie.
const pattesO = (xs, c, palme, L = 5) =>
  xs
    .map(x => (palme ? `<path d="M${x} -${L}v${r2(L - 0.6)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/><path d="M${r2(x - 2.4)} 0l2.4-1 3 .2z" fill="${c}" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/>` : `<path d="M${x} -${L}v${r2(L - 0.4)}M${x} -.4l-2.4.6M${x} -.4l2.6.4M${x} -.4l.4 .9" stroke="${c}" stroke-width="${L > 5 ? 2.4 : 1.5}" stroke-linecap="round" fill="none"/>`))
    .join('');
// Tête d'oiseau : crête, tête ronde (peau nue colorée pour le faisan, la perdrix, le dindon), yeux, bec, barbillons.
function teteO(F, r, hx, hy, yk, smile, M) {
  const S = tr(r.l),
    hr = F.hr,
    soie = r.soie,
    e = hr / 12;
  const shape = soie ? fuzzy(hx, hy, hr, hr * 0.95, 22, 0.7) : ell(hx, hy, hr, hr * 0.95);
  let h = CRETE[M.crete || F.crete](hx, hy, hr, r);
  const visage = (r.face ? `${ell(hx, hy - 1, hr * 0.62, hr * 0.5)} fill="${r.face}"/>` : '') + (r.col ? `<rect x="${r2(hx - hr)}" y="${r2(hy + hr * 0.55)}" width="${r2(2 * hr)}" height="2" fill="${r.col}"/>` : '') + (r.fer ? `${ell(hx, hy + hr * 0.95, hr * 0.5, hr * 0.32)} fill="${r.fer}"/>` : '');
  h += rempli(shape, r.tete || r.b, visage, r.l);
  const ey = hy - 1.5 * e,
    ex = 4.4 * e;
  h += yeux([hx - ex, hx + ex], ey, yk, r.dark && !r.face, 0.92 * e);
  if (F.bec === 'plat') h += `<path d="M${r2(hx - 3.4)} ${r2(hy + 2)}q3.4-1.4 6.8 0q.4 2.6-3.4 3.2-3.8-.6-3.4-3.2z" fill="${r.bec || '#f2b23d'}" stroke="#d08a24" stroke-width=".8" stroke-linejoin="round"/>`;
  if (M.bosse) h += `${ell(hx, hy + 0.6, 2.2, 1.8)} fill="${r.bec || '#f2b23d'}" stroke="#d08a24" stroke-width=".8"/>`;
  if (F.bec !== 'plat') h += `<path d="M${r2(hx - 2)} ${r2(hy + 1.6)}h4l-2 3.6z" fill="${r.bec || '#f2b23d'}" stroke="#d08a24" stroke-width=".8" stroke-linejoin="round"/>`;
  const b = M.barbillons;
  if (b) h += [-1, 1].map(s => `${ell(hx + s, hy + 6.4 * b, 1.3 * b, 1.9 * b)} fill="${r.barb || '#e8574d'}"/>`).join('');
  if (M.caroncule) h += `<path d="M${r2(hx + 1.6)} ${r2(hy + 2.4)}q2.6 3 .6 7" stroke="#e8574d" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  if (smile) h += `<path d="M${r2(hx - 1.6)} ${r2(hy + 5.6)}q1.6 1.2 3.2 0" fill="none" stroke="#d08a24" stroke-width=".9" stroke-linecap="round"/>`;
  h += joues([hx - 7.6 * e, hx + 7.6 * e], ey + 3.6 * e, r.dark, 2.3 * e, 1.4 * e);
  return h;
}
function corpsO(r, cx, cy, rx, ry) {
  const S = tr(r.l),
    shape = r.soie ? fuzzy(cx, cy, rx, ry, 26, 1) : `<path d="M${r2(cx - rx)} ${r2(cy - ry * 0.3)}C${r2(cx - rx)} ${r2(cy - ry * 1.1)} ${r2(cx + rx * 0.9)} ${r2(cy - ry * 1.15)} ${r2(cx + rx)} ${r2(cy + ry * 0.1)}C${r2(cx + rx)} ${r2(cy + ry)} ${r2(cx - rx * 0.6)} ${r2(cy + ry * 1.1)} ${r2(cx - rx)} ${r2(cy - ry * 0.3)}Z"`;
  let g = r.pat ? MOTIF[r.pat](cx, cy, rx, ry, r) : '';
  if (r.neck) g += `${ell(cx + rx * 0.75, cy - ry * 0.75, rx * 0.42, ry * 0.5)} fill="${r.neck}"/>`;
  if (r.poitrine) g += `${ell(cx + rx * 0.8, cy + ry * 0.1, rx * (r.jabot ? 0.5 : 0.35), ry * (r.jabot ? 0.85 : 0.7))} fill="${r.poitrine}"/>`;
  g += `${ell(cx + 1, cy, rx * 0.6, ry * 0.5)} fill="${r.wing}"/><path d="M${r2(cx - rx * 0.6 + 1)} ${r2(cy + 1)}q2 3 4 0q2 3 4 0q2 3 4 0" fill="none" stroke="${r.l}" stroke-width=".9" opacity=".6"/>`;
  return rempli(shape, r.b, g, r.l);
}
// Un oiseau dans une pose : debout, sourit, couche, geste (picore).
function oiseau(F, r, pose, M) {
  if (M.petit) F = Object.assign({}, F, { corps: [F.corps[0] * 0.82, F.corps[1] * 0.85], cou: 0 });
  const S = tr(r.l),
    [rx, ry] = F.corps,
    cou = F.cou || 0,
    qo = (x, y) => QUEUE_O[M.queue || F.queue](x, y, r, S, M.queueK || 1),
    cxs = M.long ? 2 : 0;
  let h = ombre(rx + 2, false);
  if (pose === 'couche') {
    const ryc = Math.min(ry * 0.85, 8);
    h += qo(-rx - 1, -ryc - 2) + corpsO(r, -3, -ryc, rx * 1.08, ryc);
    if (cou) h += `<path d="M${r2(rx * 0.5)} ${r2(-ryc * 1.6)}q2 ${r2(-cou)} 6 ${r2(-cou - 2)}l2 ${r2(cou + 4)}z" fill="${r.tete || r.b}" ${S}/>`;
    return h + teteO(F, r, 6, -ryc * 2 - 3 - cou * 0.6 - (F.hr - 11) * 0.5, M.yeux || 'ouvert', false, M);
  }
  // Les longues pattes (autruche) soulèvent tout l'oiseau, cou et tête compris.
  const L = F.jambes || 5,
    up = L - 5;
  h += pattesO(F.pattesX || [-3, 2], r.patte || '#e9a23b', F.palme, L) + `<g transform="translate(0 ${-up})">`;
  h += qo(-rx - 1, -ry - 4) + corpsO(r, -3, -ry - 3.5, rx, ry);
  // Canard mâle : la petite bouclette relevée au bout de la queue.
  if (M.bouclette) h += `<path d="M${r2(-rx - 3)} ${r2(-ry - 4)}q-1-4 2-4.6q2 0 1.4 2" fill="none" stroke="${r.tail2 || r.l}" stroke-width="1.4" stroke-linecap="round"/>`;
  if (pose === 'geste') {
    // Il picore : le long cou de l'autruche se penche jusqu'au sol.
    const hx = 13 + (cou ? 4 : 0),
      hy2 = -10 + up;
    if (cou) h += `<path d="M${r2(rx * 0.4)} ${r2(-ry * 1.7)}Q${r2(hx - 2)} ${r2(-ry * 1.6)} ${r2(hx - 3)} ${r2(hy2 - 2)}L${r2(hx + 3)} ${r2(hy2 - 1)}Q${r2(hx + 2)} ${r2(-ry * 1.2)} ${r2(rx * 0.6)} ${r2(-ry * 0.9)}Z" fill="${r.tete || r.b}" ${S}/>`;
    h += `</g>` + [13, 16, 19].map(x => `<circle cx="${x + (cou ? 6 : 0)}" cy="-.6" r=".9" fill="#d9b06a"/>`).join('');
    return h + `<g transform="translate(0 ${-up}) rotate(18 ${hx} ${hy2})">${teteO(F, r, hx, hy2, 'ferme', false, M)}</g>`;
  }
  const hy = -ry * 2 - 6 - cou - (F.hr - 11) * 0.6;
  if (cou) h += `<path d="M${r2(cxs + 1)} ${r2(-ry * 2 + 1)}Q${r2(cxs + 3)} ${r2(hy + 4)} ${r2(cxs + 4)} ${r2(hy + 6)}L${r2(cxs + 10)} ${r2(hy + 6)}Q${r2(cxs + 9)} ${r2(-ry * 1.6)} ${r2(cxs + 9)} ${r2(-ry * 1.4)}Z" fill="${r.tete || r.b}" ${S}/>`;
  return h + teteO(F, r, 6 + cxs, hy, pose === 'sourit' ? 'ferme' : M.yeux || 'ouvert', pose === 'sourit', M) + `</g>`;
}

/* ---------- base poisson (saumon) ---------- */
// Le dessin validé du saumon, étiré en longueur (lx) et en hauteur (hy) selon l'espèce ; le visage garde sa taille.
const POISSON_MOTIF = {
  points: (cy, r, p) => [[-12, -2.5, 0.8], [-8, -4.5, 1], [-4, -6.5, 1], [-1, -3, 0.9], [1, -8, 1], [-6, -1, 0.8]].map(([x, y, rr]) => `<circle cx="${r2(p(x, 0)[0])}" cy="${r2(cy + y * p.sy)}" r="${rr}" fill="${r.sp}" opacity=".8"/>`).join(''),
  rouges: (cy, r, p) => [[-11, -2.5], [-7, -5], [-3, -2], [0, -7], [-5, 1]].map(([x, y]) => `<circle cx="${r2(p(x, 0)[0])}" cy="${r2(cy + y * p.sy)}" r="1.3" fill="#fff6e6"/><circle cx="${r2(p(x, 0)[0])}" cy="${r2(cy + y * p.sy)}" r=".8" fill="${r.sp}"/>`).join(''),
  // Rayures du maquereau : vagues sombres sur le dos.
  vagues: (cy, r, p) => [-12, -7, -2, 3].map(x => `<path d="${chemin(`M${x} -11C${x + 1} -8 ${x - 1} -6 ${x + 1} -3`, p)}" stroke="${r.sp}" stroke-width="1.3" fill="none"/>`).join(''),
  // Grandes écailles en arcs (carpe).
  ecailles: (cy, r, p) => [-10, -5, 0, 5].flatMap(x => [-6, -1].map(y => `<path d="${chemin(`M${x} ${y - 2}Q${x + 2.5} ${y} ${x} ${y + 2}`, p)}" stroke="${r.sp}" stroke-width=".9" fill="none" opacity=".7"/>`)).join(''),
  // Ligne sombre sur le flanc et tache noire sous la nageoire du dos (églefin).
  tache: (cy, r, p) => `<path d="${chemin('M-18 -1C-6 -3 6 -4 18 -3', p)}" stroke="${r.sp}" stroke-width="1.1" fill="none" opacity=".8"/>${ell(p(2, 0)[0], cy - 5 * p.sy, 1.8, 1.5)} fill="${r.sp}"/>`,
  // Taches sombres (cabillaud, bar jeune).
  marbre: (cy, r, p) => [[-12, -3], [-7, -6], [-3, -2], [1, -7], [-9, 0], [3, -3]].map(([x, y]) => `${ell(p(x, 0)[0], cy + y * p.sy, 1.4, 1)} fill="${r.sp}" opacity=".55"/>`).join(''),
  // Reflets blancs de la nacre (saumon Nacré).
  nacre: (cy, r, p) => `<path d="${chemin('M-12 -7C-4 -10 6 -10 14 -7', p)}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".85" stroke-linecap="round"/><path d="${chemin('M-8 -3C0 -4.5 6 -4.5 12 -3', p)}" stroke="#fff" stroke-width=".9" fill="none" opacity=".6" stroke-linecap="round"/>`,
  // Saumon Nacré « opale » : rubans de couleurs tendres qui ondulent sur la nacre.
  opale: (cy, r, p) => [['#f9b8cf', -10], ['#ffd1b0', -7], ['#c9eccf', -4], ['#bcd8f6', -1], ['#d9c6f3', 2]].map(([c, y]) => `<path d="${chemin(`M-20 ${y}C-6 ${y - 1.2} 6 ${y - 1.2} 20 ${y}`, p)}" stroke="${c}" stroke-width="3" fill="none" opacity=".85"/>`).join('') + POISSON_MOTIF.nacre(cy, r, p)
};
function poisson(F, r, pose, M) {
  const S = tr(r.l),
    lx = F.lx * (M.petit ? 0.72 : 1),
    hy = F.hy * (M.petit ? 0.85 : 1);
  const nage = pose !== 'couche',
    cy = pose === 'couche' ? -9 * hy : pose === 'geste' ? -18 : -20,
    eyk = pose === 'couche' ? 'repos' : pose === 'sourit' ? 'ferme' : 'ouvert',
    up = pose === 'couche' ? -13.8 : -15.5;
  const p = (x, y) => [x * lx, cy + y * hy];
  p.sy = hy;
  const P = d => chemin(d, p);
  const ray = `stroke="${r.l}" stroke-width=".7" opacity=".45" fill="none" stroke-linecap="round"`;
  let h = ombre(14 * lx * (pose === 'couche' ? 1.25 : 1), true, pose === 'couche' ? -2 : 0);
  let b = '';
  // Queue : deux lobes arrondis, ou fourchue (thon, maquereau, sardine…).
  b += F.queue === 'fourche' ? `<path d="${P('M-16.5 0C-20 -1 -23 -6 -28.5 -11.5C-26 -5 -25 -2 -23.6 0C-25 2 -26 5 -28.5 11.5C-23 6 -20 1 -16.5 0Z')}" fill="${r.fin}" ${S}/>` : `<path d="${P('M-16.5 0C-20 -2 -24 -8 -28.5 -10.5C-27.2 -6 -26.6 -3 -24.6 0C-26.6 3 -27.2 6 -28.5 10.5C-24 8 -20 2 -16.5 0Z')}" fill="${r.fin}" ${S}/>` + [[-26.5, -8], [-25.6, -4], [-25.6, 4], [-26.5, 8]].map(([x, y]) => `<path d="${P(`M-18 0L${x} ${y}`)}" ${ray}/>`).join('');
  // Nageoire du dos en éventail (la mèche des poissons).
  b += `<path d="${P(`M-7.5 -8C-6.5 ${up + 2} -2 ${up} 3 ${up + 0.6}C4.2 ${up + 1.6} 3.6 ${up + 2.6} 5 -11.6Z`)}" fill="${r.fin}" ${S}/>` + [[-4.5, -3.6], [-1.5, 0], [1.5, 2.6]].map(([a, c]) => `<path d="${P(`M${a} -8.6Q${a + 0.6} ${up + 3} ${c} ${up + 1.4}`)}" ${ray}/>`).join('');
  if (F.pinnules) b += [-14, -11.5, -9].map(x => `<path d="${P(`M${x} -5.4L${x - 1} -8L${x + 1.4} -6Z`)}" fill="${r.pin || '#f2c94c'}"/>`).join('');
  b += `<path d="${P('M-4 7.2C-3 11 1 12 3.4 10.6C2 9.6 1.4 8.6 1.6 7.6Z')}" fill="${r.fin}" ${S}/>`;
  const shape = `<path d="${P('M19 0C19 -13 2 -14 -7 -7C-12 -3 -16 -1.5 -19 0C-16 1.5 -12 3 -7 6C2 12 19 11 19 0Z')}"`;
  let g = `<path d="${P('M-20 1C-6 3 8 2 20 0.5L20 14L-20 14Z')}" fill="${r.belly}"/>`;
  if (r.head) g += `<path d="${P('M6 -15Q2 0 7 12L22 12L22 -15Z')}" fill="${r.head}" opacity=".95"/>`;
  if (r.band) g += `<path d="${P('M-20 0.5C-6 0.2 6 -0.5 20 -1')}" stroke="${r.band}" stroke-width="${r2(3 * hy)}" opacity=".8" fill="none"/>`;
  if (r.pat) g += POISSON_MOTIF[r.pat](cy, r, p);
  // Front doré de la dorade : un trait entre les yeux.
  if (r.front) g += `<path d="${P('M9 -9Q13 -10.5 17 -8')}" stroke="${r.front}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  b += rempli(shape, r.b, g, r.l);
  b += `<path d="${P('M1.6 2.6C-1 3 -4.6 5.4 -6.6 7.6C-3.6 8 -0.6 6.4 1.6 2.6Z')}" fill="${r.fin}" ${S}/>`;
  b += `<path d="${P('M3 -7Q0.6 -1 3 5')}" fill="none" stroke="${r.l}" stroke-width="1" opacity=".55"/>`;
  // Visage : yeux, bouche, joues, à leur taille quelle que soit l'espèce.
  const fx = 11.5 * lx + (M.petit ? 1.5 : 0),
    ey = cy - 2.6 * hy,
    e = M.petit ? 1.1 : 1;
  b += yeux([fx - 3.5, fx + 3.5], ey, eyk, false, 0.96 * e);
  if (pose === 'geste') b += `${ell(fx, cy + 3.8, 1.4, 1.7)} fill="#9a4a52" stroke="${r.l}" stroke-width=".7"/>`;
  else if (pose === 'sourit') b += `<path d="M${r2(fx - 1.9)} ${r2(cy + 3)}q1.9 2.4 3.8 0" fill="#c85a62" stroke="${r.l}" stroke-width=".9" stroke-linejoin="round"/>`;
  else b += sourire(fx, cy + 3.2, r.l, 3);
  if (F.barbillon) b += [0, F.barbillon > 1 ? 2.4 : null].filter(d => d != null).map(d => `<path d="M${r2(fx + 1 - d)} ${r2(cy + 5.5)}q.4 ${r2(2.4 * (F.barbillon > 1 ? 1.3 : 1))} -.8 ${r2(3.4 * (F.barbillon > 1 ? 1.3 : 1))}" stroke="${r.barb || r.l}" stroke-width="1" fill="none" stroke-linecap="round"/>`).join('');
  b += joues([fx - 6.3, fx + 6.5], ey + 3.6, false, 2.1, 1.3);
  h += pose === 'debout' ? `<g transform="rotate(-6 0 -20)">${b}</g>` : b;
  if (pose === 'geste') h += bulles(fx + 1.5, cy - 5);
  return M.petit ? `<g transform="scale(.8)">${h}</g>` : h;
}
// Sole : poisson plat posé au fond, vu de dessus, les deux yeux du même côté, bordée d'une nageoire ondulée.
function sole(F, r, pose) {
  // Poissons plats vus de dessus, les deux yeux du même côté : sole (ovale, bordée d'une nageoire ondulée), turbot (rond,
  // F.rond), raie (losange aux ailes rondes et longue queue, F.raie). Debout : il nage un peu au-dessus du sable ;
  // couché : posé au fond ; geste : à moitié enfoui, seuls les yeux dépassent.
  const S = tr(r.l),
    dy = pose === 'couche' ? 0 : pose === 'geste' ? 2 : -4,
    [rx, ry] = F.rond ? [12.5, 9] : [16, 6.5],
    motif = POISSON_MOTIF[r.pat || 'marbre'](-2 + dy, r, Object.assign((x, y) => [x, y], { sy: 1 }));
  let h = '';
  if (F.raie) {
    h += `<path d="M-12 ${-6 + dy}Q-20 ${-6 + dy} -26 ${-3 + dy}" stroke="${r.l}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-12 ${-6 + dy}Q-20 ${-6 + dy} -26 ${-3 + dy}" stroke="${r.b}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    h += rempli(`<path d="M15 ${-6 + dy}C10 ${-16 + dy} -2 ${-17 + dy} -12 ${-6 + dy}C-2 ${5 + dy} 10 ${4 + dy} 15 ${-6 + dy}Z"`, r.b, motif, r.l);
  } else {
    h += `${fuzzy(0, -6 + dy, rx + 3, ry + 2, 30, 0.9)} fill="${r.fin}" ${S}/>`;
    h += rempli(ell(0, -6 + dy, rx, ry), r.b, motif, r.l);
    h += `<path d="M${-rx + 1} ${-6 + dy}l-6-4.5v9z" fill="${r.fin}" ${S}/>`;
  }
  if (pose === 'geste') h += `<path d="M-23 -1Q-12 -7 -2 -5Q4 -4 6 -1Q14 -6 23 -2L23 1L-23 1Z" fill="#f0dba6" stroke="#d9be84" stroke-width=".8" stroke-linejoin="round"/>` + [-16, -9, 13, 19].map(x => `<circle cx="${x}" cy="-1.4" r=".6" fill="#c9a96a"/>`).join('');
  h += yeux([7, 12.5], -8.4 + dy, yk(pose), false, 0.85) + (pose === 'sourit' ? sourire(10, -4 + dy, r.l, 3) : '') + (pose === 'geste' ? '' : joues([4.4, 15], -5.6 + dy, false, 1.8, 1.1));
  return ombre(pose === 'debout' || pose === 'sourit' ? 15 : 18, true) + h;
}

/* ---------- dessins simples, même visage (fruits de mer, grenouille, escargot, visiteurs) ---------- */
// Le visage commun : yeux selon la pose (couche : repos, sourit : fermés de bonheur), petit sourire, joues.
function visage(x, y, pose, o = {}) {
  const e = o.e || 1,
    dx = o.dx || 4.4,
    yk = pose === 'couche' ? 'repos' : pose === 'sourit' ? 'ferme' : 'ouvert';
  return yeux([x - dx * e, x + dx * e], y, yk, o.dark, 0.9 * e) + sourire(x, y + 4 * e, o.c || ENCRE, pose === 'sourit' ? 3.6 * e : 2.6 * e) + joues([x - (dx + 3.4) * e, x + (dx + 3.4) * e], y + 3.4 * e, o.dark, 2.1 * e, 1.3 * e);
}
// Yeux selon la pose (couche : repos, sourit : fermés de bonheur).
const yk = pose => (pose === 'couche' ? 'repos' : pose === 'sourit' ? 'ferme' : 'ouvert');
// Têtes de profil (crevette, hippocampe ; choix du 26/11) : un seul grand œil, une joue, un sourire au bout du museau.
const profil = (x, y, pose, e = 1.05) => yeux([x], y, yk(pose), false, e) + joues([x + 2.2], y + 3.8, false, 2.2, 1.4);
// Hippocampe : couronne, petite nageoire de l'ouïe, tête de petit cheval (crâne rond, long museau en tube, petite
// bouche ronde au bout).
const couronne = (r, S) => `<path d="M-3 -31.4Q-2.4 -34.4 -.8 -32.8Q.2 -35.6 1.6 -32.8Q3 -34.4 3.6 -31Z" fill="${r.sp}" ${S}/>`;
const ouie = (r, S) => `<path d="M-6 -23q-3 1-2.6 3.6 2-.4 3.2-2z" fill="${r.sp}" ${S}/>`;
const teteHippo = r => rempli(`<path d="M-6 -26.6C-6.4 -32 -1 -34 3 -32C5.6 -30.8 6.8 -29 7.6 -27.6L13.6 -27.2C14.8 -27 14.8 -24.4 13.6 -24.2L7.6 -23.6C6 -20.6 2 -19.6 -1.4 -20.4C-4.6 -21.2 -5.8 -23.6 -6 -26.6Z"`, r.b, `<path d="M8 -27.4L8 -23.8" stroke="${r.l}" stroke-width=".7" opacity=".45"/>`, r.l) + `${ell(14.2, -25.7, 0.8, 1.2)} fill="${r.l}" opacity=".7"/>`;
// Une fleur posée au sol (le renard la renifle, l'abeille la butine).
const fleur = (x, y, k = 1) =>
  `<path d="M${r2(x)} ${r2(y)}v${r2(-6 * k)}" stroke="#7fa36a" stroke-width="1.1"/>` +
  [0, 72, 144, 216, 288].map(a => `${ell(x, y - 6 * k - 2.2 * k, 1.5 * k, 2.2 * k)} fill="#ffb7c5" stroke="#e58aa0" stroke-width=".5" transform="rotate(${a} ${r2(x)} ${r2(y - 6 * k)})"/>`).join('') +
  `<circle cx="${r2(x)}" cy="${r2(y - 6 * k)}" r="${r2(1.3 * k)}" fill="#f2c862"/>`;
// Un membre souple (bras, pince, queue) : un trait épais de la couleur de la robe, bordé du contour.
const membre = (d, r, w = 3.4) =>
  `<path d="${d}" stroke="${r.l}" stroke-width="${w + 1.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${r.b}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const pivote = (a, x, y, h) => `<g transform="rotate(${a} ${x} ${y})">${h}</g>`;
// Chaque dessin simple a ses quatre poses, chacune avec sa silhouette : debout, couche (vraie position de repos), sourit
// (debout, yeux fermés de bonheur), geste (celui de l'espèce).
const SIMPLE = {
  // Crevette : de profil, le dos arqué ; tête de profil (carapace allongée en rostre dentelé, un grand œil), anneaux qui se
  // chevauchent et rétrécissent jusqu'à la queue en éventail. Couchée : posée sur le flanc, plus enroulée. Geste :
  // à moitié dépliée, les antennes en avant.
  crevette: (F, r, pose) => {
    const S = tr(r.l),
      deplie = pose === 'geste',
      C = [-4, -11],
      R = 8.8,
      pt = (a, d) => [C[0] + d * Math.cos((a * Math.PI) / 180), C[1] - d * Math.sin((a * Math.PI) / 180)],
      A = deplie ? [28, 52, 76, 100, 124, 148, 172] : [28, 62, 96, 130, 164, 198, 232],
      W = [9.6, 9, 8, 7, 5.8, 4.6, 3.6];
    let h = '';
    const [tx, ty] = pt(A[6], R),
      ta = deplie ? 60 : -30;
    h += [-38, 0, 38].map(d => `${ell(tx - 1, ty + 4, 2.4, 4.6)} fill="${r.b}" ${S} transform="rotate(${ta + d} ${r2(tx)} ${r2(ty)})"/>`).join('');
    h += A.slice(1, 5).map(a => { const [x0, y0] = pt(a, R - W[1] / 2 + 0.6), [x1, y1] = pt(a, R - W[1] / 2 - 3); return `<path d="M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}" stroke="${r.l}" stroke-width="1.1" stroke-linecap="round"/>`; }).join('');
    for (let i = A.length - 2; i >= 0; i--) {
      const a0 = A[i] - 4, a1 = A[i + 1] + 2, w0 = W[i] / 2, w1 = W[i + 1] / 2, [ox0, oy0] = pt(a0, R + w0), [ox1, oy1] = pt(a1, R + w1), [ix1, iy1] = pt(a1, R - w1), [ix0, iy0] = pt(a0, R - w0), [mx, my] = pt((a0 + a1) / 2, R + w0 + 1.2);
      h += `<path d="M${r2(ox0)} ${r2(oy0)}Q${r2(mx)} ${r2(my)} ${r2(ox1)} ${r2(oy1)}L${r2(ix1)} ${r2(iy1)}L${r2(ix0)} ${r2(iy0)}Z" fill="${i % 2 ? r.b : mix(r.b, '#ffffff', 0.12)}" ${S}/>`;
    }
    h += [4, 7, 10].map(x => `<path d="M${x} -6q.4 3-1 5" stroke="${r.l}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`).join('');
    h += deplie ? `<path d="M17 -14q8-4 18-2M17 -13q9 1 17 4" stroke="${r.l}" stroke-width=".9" fill="none" stroke-linecap="round"/>` : `<path d="M17 -14q9-12 19-9M17 -13q11-5 16 0" stroke="${r.l}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    h += rempli(`<path d="M-1 -19C4 -23.5 13 -22 17 -17.6L25 -19.4L23.2 -17.6L24.6 -16.6L18.4 -14.6C17.6 -9 12 -5.4 6 -5.4C1 -5.4 -1.6 -8.4 -1.6 -12.4Z"`, r.b, `${ell(8, -19, 5, 1.4)} fill="#fff" opacity=".3"/>`, r.l);
    h += profil(11.4, -15, pose) + sourire(16, -11.6, r.l, 2.6);
    return ombre(14, true) + (pose === 'couche' ? `<g transform="translate(0 3) rotate(16 4 -4)">${h}</g>` : h);
  },
  // Crabe : carapace ronde, deux pinces. Couché : pattes repliées, pinces posées devant. Geste : les deux pinces
  // levées bien haut (petit « coucou »).
  crabe: (F, r, pose) => {
    const S = tr(r.l),
      couche = pose === 'couche',
      haut = pose === 'geste',
      cy = couche ? -7 : -10;
    let h = ombre(17, true);
    if (!couche) h += [-1, 1].map(s => `<path d="M${s * 9} -4l${s * 5} 3M${s * 10} -7l${s * 6} 1" stroke="${r.l}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
    const pince = s =>
      couche
        ? `<path d="M${s * 9} -3q${s * 4} 1 ${s * 7} 0" stroke="${r.l}" stroke-width="1.6" fill="none"/><path d="M${s * 15} -5q${s * 5} 0 ${s * 5} 4l${-s * 4} 1z" fill="${r.b}" ${S}/>`
        : haut
          ? `<path d="M${s * 10} -14q${s * 2}-8 ${s * 4}-14" stroke="${r.l}" stroke-width="1.6" fill="none"/><path d="M${s * 12} -30q${s * 4}-4 ${s * 6} 1l${-s * 2.6} .4q${-s * .6}-2 ${-s * 3}-1zM${s * 12.6} -28.6q${s * 4} 4 ${s * 5.6} 1" fill="${r.b}" ${S}/>`
          : `<path d="M${s * 10} -12q${s * 4}-5 ${s * 6}-9" stroke="${r.l}" stroke-width="1.6" fill="none"/><path d="M${s * 16} -24q${s * 6} 1 ${s * 5} 7l${-s * 3}-3z" fill="${r.b}" ${S}/>`;
    h += pince(-1) + pince(1);
    h += `${ell(0, cy, 14, couche ? 7.4 : 9.5)} fill="${r.b}" ${S}/>${ell(0, cy + 4, 9, 2.6)} fill="#fff" opacity=".18"/>`;
    return h + visage(0, cy - 2, pose);
  },
  // Homard, langoustine, écrevisse : long corps, queue en éventail, une grosse pince (fine pour la langoustine) ; langouste :
  // sans grosses pinces, deux grandes antennes. Couché : la pince
  // posée au sol. Geste : la pince levée bien haut.
  homard: (F, r, pose) => {
    const S = tr(r.l),
      fine = F.fine,
      cy = pose === 'couche' ? -8 : -10,
      dy = pose === 'couche' ? 2 : 0;
    let h = ombre(19, true) + `<path d="M-24 ${-6 + dy}l-5-4 1 8z" fill="${r.b}" ${S}/>`;
    h += [-20, -15, -10].map((x, i) => `${ell(x, -6 + dy, 4.2, 4.2 + i * 0.4)} fill="${r.b}" ${S}/>`).join('');
    if (pose !== 'couche') h += [-4, 1, 6].map(x => `<path d="M${x} -2l-1 2.4" stroke="${r.l}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
    // Langouste (F.antennes) : pas de grosses pinces, deux grandes antennes épaisses, levées bien haut pour son geste.
    if (F.antennes) {
      const lv = pose === 'geste' ? -12 : pose === 'couche' ? 4 : 0;
      h += [0, 3].map(d => membre(`M${9 + d} ${cy - 5}Q${18 + d} ${cy - 16 + lv} ${30 + d} ${cy - 18 + lv * 1.6}`, r, 1.4)).join('');
    } else {
      h += `<path d="M10 ${cy - 6}q10-14 22-12M9 ${cy - 5}q12-6 22-1" stroke="${r.l}" stroke-width=".8" fill="none"/>`;
      const [bras, px, py, rot] = pose === 'geste' ? ['M10 -10q6-8 8-18', 18, -30, -80] : pose === 'couche' ? ['M10 -4q6 2 12 1', 24, -3, 0] : ['M12 -6q6-1 10-5', 25, -13, -35];
      h += `<path d="${bras}" stroke="${r.l}" stroke-width="1.6" fill="none"/>`;
      h += fine ? `${ell(px, py, 4.4, 1.8)} fill="${r.b}" ${S} transform="rotate(${rot} ${px} ${py})"/>` : pivote(rot, px, py, `<path d="M${px - 4} ${py}q2-6 8-4 2 3-2 5l-2-2-.6 3q-3.4 0-3.4-2z" fill="${r.b}" ${S}/>`);
    }
    h += `${ell(2, cy, 11, pose === 'couche' ? 6.6 : 8)} fill="${r.b}" ${S}/>${ell(2, cy + 4, 7, 2.4)} fill="#fff" opacity=".18"/>`;
    return h + visage(3, cy - 2, pose);
  },
  // Coquillages : moule, huître, coquille Saint-Jacques, coque (deux valves), bulot (spirale), oursin (piquants) ; le visage
  // sur la coquille. Couché : coquille bien fermée, plus basse. Geste : la coquille s'entrouvre (une perle pour
  // l'huître), le bulot sort de sa coquille, l'oursin se dresse sur ses piquants.
  coquille: (F, r, pose) => {
    const S = tr(r.l),
      f = F.coquille,
      couche = pose === 'couche',
      ouvre = pose === 'geste';
    const VALVE = {
      moule: ['M-14 -3q2-12 16-11 12 2 10 10-12 5-26 1z', '<path d="M-10 -5q8-7 18-4" stroke="SP" stroke-width="1" fill="none"/>', -7],
      huitre: ['M-15 -2q0-13 15-13 15 1 14 13-14 4-29 0z', '<path d="M-11 -5q11-9 22 0M-7 -9q7-4 14 0" stroke="SP" stroke-width="1" fill="none"/>', -7],
      stjacques: ['M-14 -3q0-14 14-14t14 14q-14 3-28 0z', [-9, -4.5, 0, 4.5, 9].map(x => `<path d="M0 -16L${x * 1.3} -3" stroke="SP" stroke-width="1" opacity=".7"/>`).join(''), -8],
      palourde: ['M-14 -2q0-12 14-12 13 0 14 12-14 3-28 0z', '<path d="M-10 -4q10-8 20 0M-6 -7q6-4 12 0" stroke="SP" stroke-width=".9" fill="none" opacity=".8"/>', -7],
      coque: ['M-12 -2q-2-13 12-14 14 1 12 14-12 3-24 0z', [-7, -3.5, 0, 3.5, 7].map(x => `<path d="M${x * 0.6} -15Q${x * 1.2} -9 ${x * 1.4} -2" stroke="SP" stroke-width=".9" fill="none" opacity=".7"/>`).join(''), -8]
    };
    let h = ombre(13, true);
    if (VALVE[f]) {
      const [d, stries, vy] = VALVE[f],
        valve = rempli(`<path d="${d}"`, r.b, stries.replace(/SP/g, r.sp), r.l);
      if (couche) return h + `<g transform="translate(0 -.6) scale(1 .78)">${valve}</g>` + visage(0, vy * 0.78 - 1.8, pose, { e: 0.68, dark: r.dark, dx: 3.6 });
      if (ouvre) {
        // La valve du haut se soulève autour de la charnière ; dedans, un intérieur nacré (et une perle pour l'huître).
        h += pivote(-24, -13, -3, `<g transform="translate(0 -1)">${rempli(`<path d="${d}"`, r.b, stries.replace(/SP/g, r.sp), r.l)}</g>`);
        h += `${ell(0, -3.4, 11, 3.4)} fill="#fbf1ec" ${tr(r.l, 0.8)}/>` + (f === 'huitre' ? `<circle cx="2" cy="-4.4" r="2.4" fill="#fffaf6" ${tr('#d9cfc6', 0.7)}/><circle cx="1.3" cy="-5.1" r=".7" fill="#fff"/>` : '');
        return h + `<g transform="translate(0 3) scale(1 .55)">${valve}</g>` + visage(-1, -7, pose, { e: 0.8, dark: r.dark, dx: 3.8 });
      }
      return h + valve + visage(0, vy, pose, { e: 0.85, dark: r.dark });
    }
    if (f === 'bulot') {
      // Il sort de sa coquille : son pied clair et sa petite trompe.
      if (ouvre) h += `<path d="M2 -2q8-1 14-4 3 0 2 3-6 4-16 4z" fill="#f3e3cf" ${S}/><path d="M14 -6q4-4 7-3" stroke="${r.l}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      const coq = `<path d="M-14 -2q2-6 10-6l-2-4q4-8 9-12 3 8 3 12 8 2 8 10-14 4-28 0z" fill="${r.b}" ${S}/><path d="M-6 -12q5-3 10 0M-1 -18q3-2 5 0" stroke="${r.sp}" stroke-width=".9" fill="none"/>`;
      return h + (couche ? `<g transform="translate(-2 0) rotate(-14 -2 0) scale(1 .9)">${coq}</g>` : coq) + visage(ouvre ? -1 : couche ? -2 : 0, couche ? -7.6 : -5, pose, { e: couche ? 0.7 : 0.85 });
    }
    // Oursin : couché, piquants rabattus ; geste, dressé sur ses piquants du bas.
    const lev = ouvre ? -4 : 0,
      L = couche ? 3 : 6;
    let pq = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.05 + (0.9 * i) / 12); return `<path d="M${r2(Math.cos(a) * 9)} ${r2(lev - 8 - Math.sin(a) * 8)}l${r2(Math.cos(a) * L)} ${r2(-Math.sin(a) * L)}" stroke="${r.sp}" stroke-width="1.6" stroke-linecap="round"/>`; }).join('');
    if (ouvre) pq += [-6, -2, 2, 6].map(x => `<path d="M${x} -3l${x * 0.3} 3" stroke="${r.sp}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
    return h + pq + `${ell(0, lev - 7, 11, couche ? 6.6 : 8)} fill="${r.b}" ${S}/>` + visage(0, lev - 8, pose, { e: 0.85 });
  },
  // Céphalopodes : poulpe (bras souples), calamar (debout, nageoires en haut), seiche (manteau bordé). Couché : posé sur le
  // sable, bras étalés (le calamar s'allonge). Geste : le poulpe ondule et lâche un petit nuage d'encre en cœur ; le
  // calamar et la seiche tendent les bras en avant pour attraper.
  poulpe: (F, r, pose) => {
    const S = tr(r.l),
      f = F.cepha,
      couche = pose === 'couche',
      geste = pose === 'geste';
    let h = ombre(14, true);
    if (f === 'poulpe') {
      const by = couche ? -11 : -16;
      h += [-10, -5, 0, 5, 10].map((x, i) =>
        membre(couche ? `M${x * 0.6} -6q${x * 0.6} 3 ${x * 1.5} 5q${x * 0.2} 0 ${x * 0.3} -1` : geste ? `M${x * 0.7} -8q${x * 0.6} ${i % 2 ? -2 : 6} ${x * 1.2} ${i % 2 ? 1 : 6}q${x * 0.3} ${i % 2 ? -3 : 1} ${x * 0.5} ${i % 2 ? -5 : -1}` : `M${x * 0.7} -8q${x * 0.3} 6 ${x} 7q${x * 0.2} 1 ${x * 0.35} -1`, r, 2.6)
      ).join('');
      if (geste) h += `<g opacity=".55"><path d="M-17 -28c-3-4-9-1-6 4l6 5 6-5c3-5-3-8-6-4z" fill="${mix(r.l, '#5a3a5a', 0.5)}"/></g>`;
      h += `${ell(0, by, 12, couche ? 9 : 11)} fill="${r.b}" ${S}/>` + [[-6, by - 6], [5, by - 8], [7, by - 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${r.sp}" opacity=".7"/>`).join('');
      return h + visage(0, by + 2, pose);
    }
    if (f === 'calamar') {
      const tent = geste ? [-1, 1].map(s => membre(`M${s * 3} -10q${s * 4} 4 ${s * 3} 9q${s * 4} 1 ${s * 9} -1`, r, 1.6)).join('') : '';
      const corps = [-6, -3.6, -1.2, 1.2, 3.6, 6].map((x, i) => membre(geste ? `M${x} -9q${x * 0.4} 3 ${x * 0.9} 6` : `M${x} -9q${i % 2 ? 1.6 : -1.6} 4 ${x * 0.2} 8`, r, 2)).join('') + tent +
        `<path d="M-5 -30q-7 2-7 7 4 0 7-3zM5 -30q7 2 7 7-4 0-7-3z" fill="${r.sp}" ${S}/>` +
        rempli(`<path d="M0 -36C6 -32 9 -20 8.6 -12C8 -7 -8 -7 -8.6 -12C-9 -20 -6 -32 0 -36Z"`, r.b, [[-3, -26], [3, -29], [2, -22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${r.sp}" opacity=".8"/>`).join(''), r.l) +
        visage(0, -14, pose, { e: 0.8, dx: 3.2 });
      // Couché : allongé sur le sable ; geste : penché en avant, les bras tendus.
      return h + (couche ? `<g transform="translate(8 -2) rotate(-78 0 -10) translate(0 6)">${corps}</g>` : geste ? `<g transform="rotate(38 0 -6)">${corps}</g>` : corps);
    }
    const cy = couche ? -7 : -10,
      bras = geste ? [-3, 0, 3].map(y => membre(`M13 ${cy + y}q6 ${y * 0.4} 11 ${y * 0.6}`, r, 1.6)).join('') + membre(`M13 ${cy}q8 -1 14 3`, r, 1.4) : [-3, 0, 3].map(y => `<path d="M13 ${cy + y}q4 ${y * 0.6} 7 ${y}" stroke="${r.l}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
    h += `${fuzzy(0, cy, 16, couche ? 7 : 8.4, 26, 0.8)} fill="${r.sp}" ${S}/>${ell(0, cy, 13.5, couche ? 5.8 : 7)} fill="${r.b}" ${S}/>` + bras;
    h += `<path d="M-9 ${cy - 3}q4-2 8 0" stroke="${r.l}" stroke-width=".9" fill="none" opacity=".5"/>`;
    return h + visage(5, cy - 1, pose, { e: 0.85, dx: 3.6 });
  },
  // Grenouille assise, gros yeux sur le dessus ; gorge claire chez le mâle. Couchée : aplatie, pattes étalées. Geste :
  // elle saute, pattes arrière tendues. Têtard : tête ronde et queue ; il frétille dans sa geste.
  grenouille: (F, r, pose, M) => {
    const S = tr(r.l),
      yy = pose === 'couche' ? 'repos' : pose === 'sourit' ? 'ferme' : 'ouvert';
    if (M.petit) {
      const q = pose === 'geste' ? 'M-4 -8q-4-4-8 0t-8 0' : pose === 'couche' ? 'M-4 -6q-8 0-14 3' : 'M-4 -8q-8-4-14 1';
      return ombre(10, false) + membre(q, r, 2.6) + `${ell(2, pose === 'couche' ? -6 : -8, 7.6, pose === 'couche' ? 5.6 : 6.4)} fill="${r.b}" ${S}/>` + visage(3, pose === 'couche' ? -7 : -9, pose, { e: 0.75, dx: 3.4 }) + (pose === 'geste' ? bulles(10, -18) : '');
    }
    // Corps et pattes d'une seule silhouette (choix du 26/11) : les pattes font partie du contour et ne peuvent pas se
    // détacher. Les genoux forment deux bosses arrondies à mi-hauteur, les pieds se posent devant ; des traits doux à
    // l'intérieur dessinent les cuisses et les bras.
    const c = pose === 'couche',
      saut = pose === 'geste',
      trait = d => `<path d="${d}" stroke="${r.l}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>`,
      bras = [-1, 1].map(s => trait(`M${s * 3.6} -6Q${s * 4.2} -3 ${s * 3.2} .4M${s * 2.2} .4l${s * 0.4} -1.4`)).join('');
    const ASSISE = 'M-8 -15C-4 -18 4 -18 8 -15C10 -13.4 10.6 -11 10.6 -9.6C13.6 -9.4 15 -6.6 13.6 -4C13 -2.6 11.4 -2 10 -2C12.4 -1.6 15 -1.2 15 0C15 1 12 1 9 .8L-9 .8C-12 1 -15 1 -15 0C-15 -1.2 -12.4 -1.6 -10 -2C-11.4 -2 -13 -2.6 -13.6 -4C-15 -6.6 -13.6 -9.4 -10.6 -9.6C-10.6 -11 -10 -13.4 -8 -15Z',
      CUISSES = trait('M-10.6 -9.6Q-8 -6 -10 -2') + trait('M10.6 -9.6Q8 -6 10 -2') + bras;
    // En plein saut : une seule silhouette aussi, les pattes arrière tendues vers le sol, les bras écartés vers le haut.
    const SAUT = 'M-8 -16C-4 -19 4 -19 8 -16C10 -15 11 -13 11.4 -11L15 -14C16 -15 17.4 -14 16.6 -12.6L12 -8C12 -6 11 -4.6 9.6 -3.6L13 1C14 2 18 2 18 3.4C18 4.6 14 4.6 11.6 4L6 -2C3 -1 -3 -1 -6 -2L-11.6 4C-14 4.6 -18 4.6 -18 3.4C-18 2 -14 2 -13 1L-9.6 -3.6C-11 -4.6 -12 -6 -12 -8L-16.6 -12.6C-17.4 -14 -16 -15 -15 -14L-11.4 -11C-11 -13 -10 -15 -8 -16Z';
    // En plein saut, le ventre et la gorge restent sous la bouche.
    const [d, dedans] = saut ? [SAUT, ''] : [ASSISE, CUISSES],
      ventre = `${ell(0, saut ? -5.4 : -6, 7, saut ? 3.4 : 5)} fill="${r.belly}"/>` + (M.male ? `${ell(0, saut ? -5.6 : -7.4, 3.2, saut ? 1.8 : 2.4)} fill="${r.gorge || '#fff6d8'}" ${tr(r.l, 0.8)}/>` : ''),
      ey = saut ? -17 : -17.4;
    let g = rempli(`<path d="${d}"`, r.b, ventre + dedans, r.l);
    g += [-1, 1].map(s => `<circle cx="${s * 5}" cy="${ey}" r="5" fill="${r.b}" ${S}/>`).join('');
    g += yeux([-5, 5], ey, saut ? 'ferme' : yy, false, 0.9) + sourire(0, ey + 6, r.l, pose === 'sourit' || saut ? 6 : 4.4) + joues([-8, 8], ey + 5.4, false, 2, 1.2);
    if (saut) return ombre(9, false) + `<g transform="translate(0 -7)">${g}</g>`;
    // Couchée : la même silhouette, aplatie contre le sol.
    return ombre(c ? 18 : 16, false) + (c ? `<g transform="translate(0 .2) scale(1.1 .72)">${g}</g>` : g);
  },

  // Escargot : coquille en spirale, cornes au bout des yeux. Couché : rentré dans sa coquille, seul le visage dépasse.
  // Geste : il s'étire en avant et sort ses cornes bien haut.
  escargot: (F, r, pose) => {
    const S = tr(r.l),
      L = pose === 'geste' ? 4 : 0,
      x = pose === 'geste' ? 3 : 0,
      coq = (y = -12) => `<circle cx="-2" cy="${y}" r="9.5" fill="${r.sp}" ${S}/><path d="M-2 ${y}m-1.5 0a1.5 1.5 0 1 1 3 0a3.5 3.5 0 1 1 -6 1a5.5 5.5 0 1 1 10 1" stroke="${r.l}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    if (pose === 'couche') return ombre(11, false) + `${ell(5, -3, 6, 3)} fill="${r.b}" ${S}/>` + coq(-10.6) + visage(5.6, -4.4, pose, { e: 0.6, dx: 3 });
    // Le pied le long du sol, la tête ronde au bout, les deux antennes sur le dessus de la tête.
    let h = ombre(14, false) + `<path d="M-14 0q-2-4 4-5h${18 + x}q5 0 5 5z" fill="${r.b}" ${S}/>`;
    h += [-1, 1].map(s => `<path d="M${13 + x + s * 2.2} -14.4l${s * 2} ${-5 - L}" stroke="${r.l}" stroke-width="1.3" stroke-linecap="round"/><circle cx="${13 + x + s * 4.2}" cy="${-20 - L}" r="1.3" fill="${r.b}" ${S}/>`).join('');
    h += `${ell(13 + x, -8.6, 6.4, 6.4)} fill="${r.b}" ${S}/>`;
    return h + coq() + visage(13.6 + x, -8.8, pose, { e: 0.7, dx: 3 });
  },

  // Abeille : une boule de duvet doré, rayures brun doux, petites ailes claires, antennes à bout rond. Couchée : posée au sol,
  // ailes repliées. Geste : elle butine une fleur.
  abeille: (F, r, pose) => {
    const S = tr(r.l),
      dy = pose === 'couche' ? 5 : pose === 'geste' ? -4 : 0,
      ail = pose === 'couche' ? [[-6, -16, 60], [-3, -16, 40]] : [[-5.6, -21, -24], [-0.4, -21, 24]];
    let h = ombre(10, false) + `<g transform="translate(0 ${dy})">`;
    h += ail.map(([x, y, a]) => `${ell(x, y, 4.2, 5.4)} fill="#fff" fill-opacity=".85" ${tr('#cfdde2', 0.9)} transform="rotate(${a} ${x} ${y + 4})"/>`).join('');
    h += rempli(fuzzy(-4, -11, 9, 7.6, 18, 0.6), r.b, [-8.5, -3.5].map(x => `<path d="M${x} -20q-2 9 0 18" stroke="${r.sp}" stroke-width="2.6" fill="none" opacity=".8"/>`).join(''), r.l);
    h += [-1, 1].map(s => `<path d="M${5 + s * 2.6} -20q${s} -4 ${s * 3} -5" stroke="${r.l}" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="${5 + s * 2.6 + s * 3}" cy="-25.2" r="1.3" fill="${r.sp}"/>`).join('');
    h += `${fuzzy(6, -13, 8, 7.6, 16, 0.5)} fill="${r.b}" ${S}/>`;
    return h + visage(6, -13, pose === 'geste' ? 'sourit' : pose, { e: 0.78, dx: 3.4 }) + `</g>` + (pose === 'geste' ? fleur(15, 0, 1.5) : '');
  },
  // Tortue de mer : carapace en dôme à grandes écailles, grosse tête ronde tournée vers vous, nageoires en palette.
  // Couchée : posée sur le sable, nageoires à plat, tête posée. Geste : elle nage, nageoires grandes ouvertes, tête tendue.
  tortue: (F, r, pose) => {
    const S = tr(r.l),
      c = pose === 'couche',
      p = pose === 'geste',
      dy = c ? 3 : p ? -4 : 0;
    let h = ombre(17, true) + `<g transform="translate(0 ${dy})">`;
    // Nageoires d'abord : elles sortent de sous la carapace (arrière, puis avant : à plat, au repos, ou levée pour nager).
    h += c ? `<path d="M-10 -7Q-17 -6 -21 -2Q-15 0 -9 -4Z" fill="${r.b}" ${S}/>` : p ? `<path d="M-10 -8Q-19 -8 -26 -3Q-17 -1 -8 -5Z" fill="${r.b}" ${S}/>` : `<path d="M-10 -8Q-16 -6 -19 -1Q-13 0 -8 -5Z" fill="${r.b}" ${S}/>`;
    h += c ? `<path d="M3 -7Q10 -6 17 -2Q9 0 2 -4Z" fill="${r.b}" ${S}/>` : p ? `<path d="M2 -9Q14 -8 25 -1Q12 2 1 -4Z" fill="${r.b}" ${S}/>` : `<path d="M2 -8Q9 -6 14 0Q6 1 1 -4Z" fill="${r.b}" ${S}/>`;
    const hx = c ? 16 : p ? 19 : 17,
      hy = c ? -9 : p ? -15 : -14;
    // Cou qui relie la tête à la carapace.
    h += `<path d="M7 -12Q${hx - 6} ${hy - 1} ${hx - 3} ${hy - 3}L${hx - 1} ${hy + 4}Q${hx - 7} ${hy + 6} 8 -7Z" fill="${r.b}" ${S}/>`;
    h += rempli(`<path d="M-16 -7C-16 -21 10 -22 11 -7Z"`, r.sp, `<path d="M-9 -7L-6 -14L3 -14L6 -7M-6 -14L-3 -19M3 -14L1 -19M-12 -10L-6 -14M6 -7L10 -10" stroke="${r.l}" stroke-width="1" fill="none" opacity=".5" stroke-linejoin="round"/>`, r.l);
    h += `<path d="M-17 -7Q-3 -2 12 -7Q-3 -5 -17 -7Z" fill="${r.belly || '#f3ecd0'}" ${S}/>`;
    h += `${ell(hx, hy, 8.4, 7.8)} fill="${r.b}" ${S}/>`;
    return h + visage(hx, hy - 1, pose, { e: 0.8, dx: 3.2 }) + `</g>`;
  },

  // Hippocampe : debout, tête de profil (couronne, museau en tube, un grand œil), ventre bombé, dos crénelé, queue en
  // spirale. Couché : penché contre le sol. Geste : il déroule sa queue.
  hippocampe: (F, r, pose) => {
    const S = tr(r.l),
      ventre = r.belly || mix(r.b, '#fff6e0', 0.45),
      deroule = pose === 'geste';
    let h = '';
    const q = deroule ? 'M-3 -4C-4 0 -7 3 -12 3.4C-15 3.6 -16 1.6 -14.4 .6' : 'M-3 -4C-5 0 -4 3 -1 3.6C2 4 3.4 1.6 2 0C1 -1 -0.6 -0.4 0 1';
    h += membre(q, r, 3.2);
    h += `<path d="M-6.4 -15C-12 -17 -13 -11 -11 -8C-9 -9 -7.6 -10 -6.4 -11Z" fill="${r.sp}" ${S}/><path d="M-7 -14l-4-1.6M-7 -12.6l-4.6.4M-7 -11.4l-3.6 1.6" stroke="${r.l}" stroke-width=".6" opacity=".5"/>`;
    const corps = `<path d="M-2 -21C3 -21 5 -18 5 -15C9 -13 9 -7 5 -5C3 -4 0 -4 -1.4 -3.4L-4.6 -3.6Q-6.4 -5 -5.6 -6.4Q-7.6 -7.6 -6.6 -9.4Q-8.4 -11 -7.2 -12.8Q-8.6 -14.8 -7 -16.4Q-7.6 -18.8 -5 -19.6Z"`;
    h += rempli(corps, r.b, `${ell(4, -10, 4.2, 5.6)} fill="${ventre}"/>` + [-12.6, -10.2, -7.8].map(y => `<path d="M1 ${y}q2.6 1 5.6 0" stroke="${r.l}" stroke-width=".7" fill="none" opacity=".5"/>`).join(''), r.l);
    h += couronne(r, S) + teteHippo(r) + ouie(r, S) + profil(1.6, -27.4, pose) + sourire(5.4, -23.2, r.l, 2.4);
    return ombre(7, true) + (pose === 'couche' ? `<g transform="rotate(-38 0 2) translate(2 4)">${h}</g>` : h);
  },
  // Lotte (baudroie) : une grande tête ronde et plate, un large sourire doux, la queue qui s'affine, une petite canne sur le
  // front avec sa lumière ; elle l'allume pour son geste. Couchée : posée à plat au fond.
  lotte: (F, r, pose) => {
    const S = tr(r.l),
      c = pose === 'couche',
      by = c ? -6 : -9;
    let h = ombre(16, true) + `<path d="M-8 ${by}Q-16 ${by - 2} -22 ${by - 5}L-22 ${by + 5}Q-16 ${by + 2} -8 ${by + 3}Z" fill="${r.fin}" ${S}/>`;
    h += rempli(ell(2, by, 13, c ? 6.4 : 8.6), r.b, `${ell(2, by + 5, 10, 3)} fill="${r.belly}"/>` + [[-4, by - 4], [6, by - 5], [0, by - 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${r.sp}" opacity=".6"/>`).join(''), r.l);
    h += `<path d="M6 ${by - 8}q2-7 7-8" stroke="${r.l}" stroke-width="1.1" fill="none" stroke-linecap="round"/>` + (pose === 'geste' ? `<circle cx="13" cy="${by - 16}" r="5" fill="#fff6c8" opacity=".55"/>` : '') + `<circle cx="13" cy="${by - 16}" r="1.8" fill="${pose === 'geste' ? '#ffe58a' : '#f6e7b8'}" ${tr('#d9b85a', 0.7)}/>`;
    h += yeux([4, 9.6], by - 2.4, yk(pose), false, 0.82) + `<path d="M2 ${by + 2}q5 4.4 10 0" fill="none" stroke="${r.l}" stroke-width="1.1" stroke-linecap="round"/>` + joues([1.6, 12.6], by + 1, false, 1.8, 1.1);
    return h;
  },
  // Étoile de mer : cinq bras dodus aux bouts ronds, petits points clairs, le visage au centre. Couchée : à plat sur le
  // sable. Geste : elle lève un bras pour saluer.
  etoile: (F, r, pose) => {
    const salut = pose === 'geste';
    const pts = Array.from({ length: 10 }, (_, i) => {
      let a = -Math.PI / 2 + (i * Math.PI) / 5,
        R = i % 2 ? 6.4 : 13;
      if (salut && i === 2) (a -= 0.55), (R = 14.5);
      return [Math.cos(a) * R, -9 + Math.sin(a) * R];
    });
    const P = pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(' ');
    let h = `<polygon points="${P}" fill="${r.l}" stroke="${r.l}" stroke-width="8.4" stroke-linejoin="round"/><polygon points="${P}" fill="${r.b}" stroke="${r.b}" stroke-width="6" stroke-linejoin="round"/>`;
    h += [0, 2, 4, 6, 8].map(i => [0.78, 0.52].map(k => `<circle cx="${r2(pts[i][0] * k)}" cy="${r2(-9 + (pts[i][1] + 9) * k)}" r=".9" fill="${r.sp}"/>`).join('')).join('');
    h += visage(0, -9.6, pose, { e: 0.72, dx: 3 });
    return ombre(13, true) + (pose === 'couche' ? `<g transform="translate(0 -1.6) scale(1.12 .6) translate(0 3)">${h}</g>` : h);
  }
};

/* ---------- les familles ---------- */
// Une famille = une base, ses réglages (forme) et ses membres (m : mâle, f : femelle, p : petit ; pour un animal marin,
// a : adulte, p : bébé ; un visiteur : un seul). Un membre précise sa taille (k) et ce qui le distingue : cornes ou bois,
// barbe, défenses, crête, barbillons, queue… (jamais d'anneau au nez). Les couleurs : ROBES[famille] (data.js), un
// membre pouvant y avoir ses retouches (m, p).
const VACHE = { base: quad, forme: { hr: 14.5, corps: [17, 10], patte: 9, lw: 5.2, pied: 'sabot', oreilles: 'vache', museau: 'vache', meche: 'touffe', queue: 'vache', geste: 'broute' } };
const COCHON = { base: quad, forme: { hr: 14.5, hry: 0.9, oy: -2.5, corps: [16.5, 11], patte: 7, lw: 5.4, pied: 'onglon', oreilles: 'cochon', museau: 'groin', meche: 'boucle', queue: 'tire', geste: 'fouille' } };
const POULE = { base: oiseau, forme: { hr: 11, corps: [13, 9.5], crete: 'poule', queue: 'poule' } };
const SAUMON = { base: poisson, forme: { lx: 1, hy: 1 } };
const BASE_COMPAGNON = { base: quad, forme: { pied: 'patte', meche: 'poil', geste: 'renifle', mascotte: 1, compagnon: 1 } };
const famille = (B, forme, membres) => ({ base: B.base, forme: Object.assign({}, B.forme, forme), membres });
const PETIT = { k: 0.72, petit: 1 };
const FAMILLES = {
  // Ferme
  poule: famille(POULE, {}, { coq: { k: 1.15, crete: 'coq', queue: 'coq', barbillons: 1.3 }, poule: { k: 1.15, barbillons: 1 }, poussin: { k: 0.6, petit: 1, crete: 'aucune', queue: 'courte' } }),
  caille: famille(POULE, { hr: 10, corps: [11, 8.5], crete: 'huppe', queue: 'courte' }, { cailleM: { k: 0.8 }, caille: { k: 0.8 }, cailleteau: { k: 0.5, petit: 1, crete: 'aucune' } }),
  dinde: famille(POULE, { corps: [15, 10.5], crete: 'aucune', queue: 'eventail' }, { dindon: { k: 1.2, caroncule: 1, barbillons: 1.2 }, dinde: { k: 1.2, queueK: 0.7, barbillons: 0.8 }, dindonneau: { k: 0.62, petit: 1, queue: 'courte' } }),
  canard: famille(POULE, { crete: 'aucune', queue: 'courte', bec: 'plat', palme: 1 }, { canard: { k: 1.02, bouclette: 1 }, cane: { k: 1.02 }, caneton: { k: 0.6, petit: 1 } }),
  autruche: famille(POULE, { hr: 9, corps: [15, 10], crete: 'aucune', queue: 'courte', cou: 13, jambes: 13 }, { autrucheM: { k: 1.2 }, autruche: { k: 1.2 }, autruchon: { k: 0.66, petit: 1 } }),
  oie: famille(POULE, { corps: [14, 10], crete: 'aucune', queue: 'courte', bec: 'plat', palme: 1, cou: 7 }, { jars: { k: 1.22, bosse: 1 }, oie: { k: 1.22 }, oison: { k: 0.62, petit: 1, cou: 0 } }),
  pintade: famille(POULE, { corps: [13, 10], crete: 'casque', queue: 'courte' }, { pintadeM: { k: 1.02, barbillons: 1.3 }, pintade: { k: 1.02, barbillons: 1 }, pintadeau: { k: 0.58, petit: 1, crete: 'aucune' } }),
  vache: famille(VACHE, {}, { taureau: { k: 1.16, cornes: 'vache', cornesK: 1.15, garrot: 1, toupet: 1 }, vache: { k: 1.16, cornes: 'vache', pis: 1 }, veau: PETIT }),
  buffle: famille(VACHE, {}, { buffle: { k: 1.16, cornes: 'buffle', cornesK: 1.2, garrot: 1 }, bufflonne: { k: 1.16, cornes: 'buffle', cornesK: 0.85, pis: 1 }, bufflon: PETIT }),
  chevre: famille(VACHE, { corps: [15, 9], patte: 9, oreilles: 'chevre', queue: 'courte', museau: 'mouton', hr: 13.5 }, { bouc: { k: 1.1, cornes: 'chevre', cornesK: 1.5, barbe: 1.6, dos: 1 }, chevre: { k: 1.1, cornes: 'chevre', cornesK: 0.75, barbe: 0.8, pis: 1 }, chevreau: PETIT }),
  mouton: famille(VACHE, { corps: [16, 11], patte: 8, laine: 1, oreilles: 'chevre', museau: 'mouton', meche: 'laine', queue: 'courte', hr: 13.5 }, { belier: { k: 1.1, cornes: 'belier', cornesK: 1, garrot: 1 }, brebis: { k: 1.1, pis: 1 }, agneau: PETIT }),
  cochon: famille(COCHON, {}, { verrat: { k: 1.16, garrot: 1, defenses: 1 }, truie: { k: 1.16, tetines: 1 }, porcelet: { k: 0.66, petit: 1 } }),
  lapin: famille({ base: lapin, forme: COCHON.forme }, { corps: [11.5, 9.5], lw: 5, pied: 'patte', oreilles: 'longues', oreille: 1.05, oreilleW: 1.2, oreilleA: [-10, 26], museau: 'lapin', meche: 'poil', queue: 'pompon', hr: 14, hry: 0.9, oy: -1.6, plastron: 1 }, { lapin: { k: 0.84 }, lapine: { k: 0.84, fanon: 1, tetines: 1 }, lapereau: { k: 0.62, petit: 1 } }),
  cheval: famille(VACHE, { corps: [17, 10], patte: 13, oreilles: 'pointues', oreille: 0.7, museau: 'cheval', meche: 'crin', queue: 'cheval', criniere: 1 }, { etalon: { k: 1.14, garrot: 1 }, jument: { k: 1.14, pis: 0.8 }, poulain: { k: 0.74, petit: 1 } }),
  ane: famille(VACHE, { corps: [15.5, 9.5], patte: 10, oreilles: 'longues', oreille: 1.05, museau: 'cheval', meche: 'crin', queue: 'cheval', criniere: 1 }, { ane: { k: 1, garrot: 1 }, anesse: { k: 1, pis: 0.8 }, anon: { k: 0.66, petit: 1 } }),
  grenouille: { base: SIMPLE.grenouille, forme: {}, membres: { grenouilleM: { k: 1.02, male: 1 }, grenouille: { k: 1.02 }, tetard: { k: 0.8, petit: 1 } } },
  escargot: { base: SIMPLE.escargot, forme: {}, membres: { escargot: { k: 0.95 }, escargotP: { k: 0.62, petit: 1 } } },
  // Gibier à poil (sabots : base vache ; lièvre : base cochon)
  cerf: famille(VACHE, { museau: 'mouton', corps: [15.5, 9], patte: 13, oreilles: 'chevre', queue: 'courte', meche: null, hr: 13.5 }, { cerf: { k: 1.14, cornes: 'cerf', cornesK: 1.2, garrot: 1 }, biche: { k: 1.14, pis: 0.7 }, faonCerf: { k: 0.7, petit: 1 } }),
  daim: famille(VACHE, { museau: 'mouton', corps: [15, 9], patte: 12, oreilles: 'chevre', queue: 'courte', meche: null, hr: 13.5 }, { daim: { k: 1.05, cornes: 'daim', cornesK: 1.1 }, daine: { k: 1.05, pis: 0.7 }, faonDaim: { k: 0.66, petit: 1 } }),
  chevreuil: famille(VACHE, { museau: 'mouton', corps: [13.5, 8.5], patte: 12, oreilles: 'chevre', queue: 'courte', meche: null, hr: 13 }, { chevreuil: { k: 0.92, cornes: 'chevreuil', cornesK: 1 }, chevrette: { k: 0.92, pis: 0.7 }, faonChevreuil: { k: 0.62, petit: 1 } }),
  // Renne : le mâle et la femelle ont des bois (plus grands chez le mâle, avec une collerette plus fournie).
  renne: famille(VACHE, { museau: 'mouton', corps: [15.5, 9.5], patte: 11, oreilles: 'chevre', queue: 'courte', meche: null, hr: 13.5 }, { renne: { k: 1.12, cornes: 'renne', cornesK: 1.25, collerette: 1.15, garrot: 1 }, renneF: { k: 1.12, cornes: 'renne', cornesK: 0.8, collerette: 0.85, pis: 0.7 }, faonRenne: { k: 0.68, petit: 1 } }),
  sanglier: famille(VACHE, { corps: [16, 11], patte: 7, lw: 5.4, pied: 'onglon', oreilles: 'cochon', museau: 'groin', meche: 'crin', queue: 'tire', geste: 'fouille', hry: 0.9 }, { sanglier: { k: 1.12, defenses: 1, dos: 1, garrot: 1 }, laie: { k: 1.12, tetines: 1 }, marcassin: { k: 0.62, petit: 1 } }),
  lievre: famille({ base: lapin, forme: COCHON.forme }, { corps: [12.5, 9.5], lw: 5, pied: 'patte', oreilles: 'longues', oreille: 1.3, oreilleW: 1.1, oreilleA: [-6, 14], museau: 'lapin', meche: 'poil', queue: 'pompon', hr: 13.5, hry: 0.9, oy: -1.6 }, { lievre: { k: 0.86 }, hase: { k: 0.86, fanon: 1, tetines: 1 }, levraut: { k: 0.62, petit: 1 } }),
  // Gibier à plume (base poule)
  faisan: famille(POULE, { corps: [13, 9], crete: 'aucune', queue: 'longue' }, { faisan: { k: 1.05 }, faisane: { k: 1.05 }, faisandeau: { k: 0.55, petit: 1, queue: 'courte' } }),
  perdrix: famille(POULE, { hr: 10.5, corps: [12, 9.5], crete: 'aucune', queue: 'courte' }, { perdrixM: { k: 0.88 }, perdrix: { k: 0.88 }, perdreau: { k: 0.52, petit: 1 } }),
  pigeon: famille(POULE, { hr: 10, corps: [13, 9], crete: 'aucune', queue: 'droite', bec: 'pointu' }, { pigeonM: { k: 0.88 }, pigeon: { k: 0.88 }, pigeonneau: { k: 0.55, petit: 1 } }),
  // Mer : adulte et bébé (alevin, petit)
  saumon: famille(SAUMON, {}, { saumon: {}, alevinSaumon: { petit: 1 } }),
  truite: famille(SAUMON, { lx: 0.95 }, { truite: {}, alevinTruite: { petit: 1 } }),
  thon: famille(SAUMON, { lx: 1.15, hy: 1.12, queue: 'fourche', pinnules: 1 }, { thon: {}, alevinThon: { petit: 1 } }),
  sardine: famille(SAUMON, { lx: 0.85, hy: 0.72, queue: 'fourche' }, { sardine: {}, alevinSardine: { petit: 1 } }),
  maquereau: famille(SAUMON, { lx: 1, hy: 0.78, queue: 'fourche', pinnules: 1 }, { maquereau: {}, alevinMaquereau: { petit: 1 } }),
  hareng: famille(SAUMON, { lx: 0.9, hy: 0.78, queue: 'fourche' }, { hareng: {}, alevinHareng: { petit: 1 } }),
  anchois: famille(SAUMON, { lx: 0.8, hy: 0.62, queue: 'fourche' }, { anchois: {}, alevinAnchois: { petit: 1 } }),
  cabillaud: famille(SAUMON, { lx: 1.05, hy: 1.05, barbillon: 1 }, { cabillaud: {}, alevinCabillaud: { petit: 1 } }),
  lieu: famille(SAUMON, { lx: 1.05, hy: 0.92 }, { lieu: {}, alevinLieu: { petit: 1 } }),
  merlu: famille(SAUMON, { lx: 1.1, hy: 0.82 }, { merlu: {}, alevinMerlu: { petit: 1 } }),
  sole: { base: sole, forme: {}, membres: { sole: {}, alevinSole: { k: 0.6, petit: 1 } } },
  turbot: { base: sole, forme: { rond: 1 }, membres: { turbot: {}, alevinTurbot: { k: 0.6, petit: 1 } } },
  raie: { base: sole, forme: { raie: 1 }, membres: { raie: {}, raieP: { k: 0.6, petit: 1 } } },
  merlan: famille(SAUMON, { lx: 1, hy: 0.84 }, { merlan: {}, alevinMerlan: { petit: 1 } }),
  lotte: { base: SIMPLE.lotte, forme: {}, membres: { lotte: {}, alevinLotte: { k: 0.6, petit: 1 } } },
  eglefin: famille(SAUMON, { lx: 1.05, hy: 0.95 }, { eglefin: {}, alevinEglefin: { petit: 1 } }),
  rouget: famille(SAUMON, { lx: 0.88, hy: 0.92, barbillon: 2 }, { rouget: {}, alevinRouget: { petit: 1 } }),
  panga: famille(SAUMON, { lx: 1.1, hy: 0.85, barbillon: 2 }, { panga: {}, alevinPanga: { petit: 1 } }),
  tilapia: famille(SAUMON, { lx: 0.9, hy: 1.18 }, { tilapia: {}, alevinTilapia: { petit: 1 } }),
  carpe: famille(SAUMON, { lx: 1, hy: 1.12, barbillon: 2 }, { carpe: {}, alevinCarpe: { petit: 1 } }),
  bar: famille(SAUMON, { lx: 1, hy: 1 }, { bar: {}, alevinBar: { petit: 1 } }),
  dorade: famille(SAUMON, { lx: 0.88, hy: 1.22 }, { dorade: {}, alevinDorade: { petit: 1 } }),
  crevette: { base: SIMPLE.crevette, forme: {}, membres: { crevette: { k: 1.05 }, crevetteP: { k: 0.65, petit: 1 } } },
  crabe: { base: SIMPLE.crabe, forme: {}, membres: { crabe: {}, crabeP: { k: 0.55, petit: 1 } } },
  homard: { base: SIMPLE.homard, forme: {}, membres: { homard: {}, homardP: { k: 0.55, petit: 1 } } },
  langoustine: { base: SIMPLE.homard, forme: { fine: 1 }, membres: { langoustine: { k: 0.82 }, langoustineP: { k: 0.5, petit: 1 } } },
  langouste: { base: SIMPLE.homard, forme: { antennes: 1 }, membres: { langouste: {}, langousteP: { k: 0.55, petit: 1 } } },
  ecrevisse: { base: SIMPLE.homard, forme: {}, membres: { ecrevisse: { k: 0.8 }, ecrevisseP: { k: 0.5, petit: 1 } } },
  palourde: { base: SIMPLE.coquille, forme: { coquille: 'palourde' }, membres: { palourde: { k: 1.2 }, palourdeP: { k: 0.7, petit: 1 } } },
  moule: { base: SIMPLE.coquille, forme: { coquille: 'moule' }, membres: { moule: { k: 1.3 }, mouleP: { k: 0.75, petit: 1 } } },
  huitre: { base: SIMPLE.coquille, forme: { coquille: 'huitre' }, membres: { huitre: { k: 1.3 }, huitreP: { k: 0.75, petit: 1 } } },
  stjacques: { base: SIMPLE.coquille, forme: { coquille: 'stjacques' }, membres: { stjacques: { k: 1.3 }, stjacquesP: { k: 0.75, petit: 1 } } },
  coque: { base: SIMPLE.coquille, forme: { coquille: 'coque' }, membres: { coque: { k: 1.2 }, coqueP: { k: 0.7, petit: 1 } } },
  bulot: { base: SIMPLE.coquille, forme: { coquille: 'bulot' }, membres: { bulot: { k: 1.3 }, bulotP: { k: 0.75, petit: 1 } } },
  oursin: { base: SIMPLE.coquille, forme: { coquille: 'oursin' }, membres: { oursin: { k: 1.3 }, oursinP: { k: 0.75, petit: 1 } } },
  poulpe: { base: SIMPLE.poulpe, forme: { cepha: 'poulpe' }, membres: { poulpe: {}, poulpeP: { k: 0.55, petit: 1 } } },
  calamar: { base: SIMPLE.poulpe, forme: { cepha: 'calamar' }, membres: { calamar: {}, calamarP: { k: 0.55, petit: 1 } } },
  seiche: { base: SIMPLE.poulpe, forme: { cepha: 'seiche' }, membres: { seiche: {}, seicheP: { k: 0.55, petit: 1 } } },
  // Visiteurs (un seul dessin)
  renard: famille(COCHON, { corps: [15, 9], patte: 8, lw: 4.6, pied: 'patte', oreilles: 'pointues', oreille: 1.25, museau: 'chien', meche: 'poil', queue: 'renard', hr: 13.5, geste: 'renifle' }, { renard: { k: 0.95 } }),
  oiseau: famille(POULE, { hr: 10, corps: [10, 8], crete: 'aucune', queue: 'droite' }, { oiseau: { k: 0.85 } }),
  abeille: { base: SIMPLE.abeille, forme: {}, membres: { abeille: { k: 0.95 } } },
  tortue: { base: SIMPLE.tortue, forme: {}, membres: { tortue: { k: 1.05 } } },
  hippo: { base: SIMPLE.hippocampe, forme: {}, membres: { hippo: { k: 1.3 } } },
  etoile: { base: SIMPLE.etoile, forme: {}, membres: { etoile: { k: 1 } } },
  // Compagnon (fiche 26, planches validées le 3/12 : docs/style/compagnons.html) : cinq silhouettes, dessin plus riche
  // (rayures, plastron, moustaches), toutes les poses des mascottes, ses poses propres (assis, s'étire). Ce qui change
  // d'une silhouette à l'autre : corps, pattes, oreilles, queue, poil, collerette, taille (k) ; leurs robes : ROBES.chat
  // et ROBES.chien (data.js), les mêmes pour toutes les silhouettes d'une espèce (SILHOUETTES).
  chatCourt: famille(BASE_COMPAGNON, { corps: [15, 9.5], patte: 8, lw: 4.8, oreilles: 'pointues', oreille: 0.85, museau: 'chat', moustaches: 1, queue: 'chatC', hr: 14, jouet: 'pelote', casqueK: 1.12 }, { chatCourt: {} }),
  chatLong: famille(BASE_COMPAGNON, { corps: [15.5, 10.5], patte: 7.5, lw: 5, oreilles: 'pointues', oreille: 0.9, museau: 'chat', moustaches: 1, queue: 'panache', hr: 14.5, poil: 1, plumets: 1, jouet: 'pelote', casqueK: 1.15 }, { chatLong: { k: 1.04, collerette: 1 } }),
  chienPetit: famille(BASE_COMPAGNON, { corps: [12.5, 8.5], patte: 6.5, lw: 4.4, oreilles: 'chauve', museau: 'chien', queue: 'faucille', hr: 14, jouet: 'balle', casqueK: 1.2 }, { chienPetit: { k: 0.86 } }),
  chienTombant: famille(BASE_COMPAGNON, { corps: [16, 10], patte: 9, lw: 5.2, oreilles: 'tombantes', museau: 'chien', queue: 'chienC', hr: 14.5, jouet: 'balle' }, { chienTombant: {} }),
  chienBerger: famille(BASE_COMPAGNON, { corps: [17, 10.5], patte: 9.5, lw: 5.2, oreilles: 'semi', oreille: 1, museau: 'chien', queue: 'berger', hr: 14.5, jouet: 'balle', casqueK: 1.08 }, { chienBerger: { k: 1.06, collerette: 1.05 } })
};
// Les silhouettes d'une espèce portent les robes de l'espèce (une seule liste par espèce, data.js).
Object.entries(SILHOUETTES).forEach(([e, L]) => L.forEach(([f]) => (ROBES[f] = ROBES[e])));
// Poses : de tous (debout, couche, sourit, geste : celui de l'espèce) ; des mascottes en plus.
const POSES = ['debout', 'couche', 'sourit', 'geste'];
const POSES_MASCOTTE = ['assis', 'boule', 'etire', 'joue', 'saute', 'beau'];
// Où trouver chaque dessin : membre → [famille, réglages du membre].
const MEMBRE = {};
Object.entries(FAMILLES).forEach(([f, F]) => Object.entries(F.membres).forEach(([m, M]) => (MEMBRE[m] = [f, M])));
// Les espèces du jeu dont le nom n'est pas celui d'un membre (ALIAS, data.js) dessinent leur membre par défaut.
Object.entries(ALIAS).forEach(([a, m]) => (MEMBRE[a] = MEMBRE[m]));
// Robe d'un membre : la robe i de sa famille (la première par défaut), avec les retouches du mâle ou du petit.
function robeDe(t, i) {
  const [f, M] = MEMBRE[t],
    R = ROBES[f][i || 0] || ROBES[f][0];
  return Object.assign({}, R, (M.petit && R.p) || (MALE.has(t) && R.m) || {});
}
// Les mâles (pour leurs retouches de robe : tête verte du canard, couleurs du faisan…).
const MALE = new Set(['coq', 'cailleM', 'dindon', 'canard', 'jars', 'pintadeM', 'taureau', 'buffle', 'bouc', 'belier', 'verrat', 'lapin', 'etalon', 'ane', 'grenouilleM', 'cerf', 'daim', 'chevreuil', 'sanglier', 'lievre', 'faisan', 'perdrixM', 'pigeonM', 'autrucheM']);
// Dessin d'un animal : son membre, sa pose (debout par défaut), sa robe (indice, la première par défaut), options
// (casque : scaphandre du compagnon ; mer : ombre bleu-vert). Ramené à la taille de la carte (ECH).
function animalSVG(t, pose = 'debout', robe, o = {}) {
  const [f, M] = MEMBRE[t],
    F = FAMILLES[f],
    k = (M.k || 1) * ECH,
    p = POSES.includes(pose) || (F.forme.mascotte && POSES_MASCOTTE.includes(pose)) ? pose : 'debout';
  const MO = Object.assign({}, M, o, { pose: p });
  let corps = F.base(F.forme, robeDe(t, robe), p, MO);
  // Le vêtement de la queue du compagnon (o.hab), sur le tracé de sa queue.
  const vq = o.hab && VET_DESSIN.de(o.hab, 'queue');
  if (vq) corps += VET_DESSIN.queue(corps, p, vq, F.forme.poil);
  const lg = legendaire(t, robe) ? auraLegendaire(corps, `${t}|${p}|${robe}`, o.carte) : ['', ''];
  return avecDegrades(`<g transform="scale(${r2(k)})">${lg[0]}${corps}${lg[1]}</g>`);
}
// Robe légendaire (niveau « l » dans COLLECTION) : un halo doré derrière l'animal et des étoiles autour, placés d'après la
// taille du dessin (mesurée une fois par membre, pose et robe). Sur la carte, petites et immobiles, sur les côtés
// seulement : rien au-dessus de la tête (nuage du câlin, signes de caractère). Ailleurs, elles scintillent, sauf en
// mouvement réduit (style.css).
const legendaire = (t, i) => {
  const f = MEMBRE[t][0],
    R = ROBES[f][i || 0];
  return !!R && COLLECTION.some(c => c.niv === 'l' && c.n === R.n && robesDe(c.e) === ROBES[f]);
};
const etoileLeg = (x, y, s, c = '#f2c862') =>
  `<path class="leg-etoile" d="M${r2(x)} ${r2(y - s)}Q${r2(x + s * 0.18)} ${r2(y - s * 0.18)} ${r2(x + s)} ${r2(y)}Q${r2(x + s * 0.18)} ${r2(y + s * 0.18)} ${r2(x)} ${r2(y + s)}Q${r2(x - s * 0.18)} ${r2(y + s * 0.18)} ${r2(x - s)} ${r2(y)}Q${r2(x - s * 0.18)} ${r2(y - s * 0.18)} ${r2(x)} ${r2(y - s)}Z" fill="${c}" stroke="#c99a2e" stroke-width=".5" stroke-opacity=".5"/>`;
const AURAS = {};
function auraLegendaire(corps, cle, carte) {
  let b = AURAS[cle];
  if (!b && typeof document !== 'undefined') {
    avecDegrades('url(#leg-');
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    document.getElementById('leg-degrades').appendChild(g);
    g.innerHTML = corps;
    const k = g.getBBox();
    g.remove();
    if (k.width) b = AURAS[cle] = { x: k.x, y: k.y, w: k.width, h: k.height };
  }
  if (!b) return ['', ''];
  const u = Math.max(b.w, b.h) / 40,
    halo = `<ellipse class="leg-halo" cx="${r2(b.x + b.w / 2)}" cy="${r2(b.y + b.h * 0.45)}" rx="${r2(b.w * 0.66)}" ry="${r2(b.h * 0.66)}" fill="url(#leg-halo)" pointer-events="none"/>`,
    etoiles = carte
      ? etoileLeg(b.x - u, b.y + b.h * 0.35, 1.8 * u) + etoileLeg(b.x + b.w + u, b.y + b.h * 0.55, 1.4 * u, '#fff')
      : etoileLeg(b.x - 2 * u, b.y + b.h * 0.25, 2.6 * u) +
        etoileLeg(b.x + b.w + u, b.y - u, 2 * u) +
        etoileLeg(b.x + b.w + 2 * u, b.y + b.h * 0.6, 1.6 * u, '#fff') +
        etoileLeg(b.x + b.w * 0.2, b.y - 2 * u, 1.4 * u, '#fff');
  return [halo, `<g class="leg-etoiles${carte ? '' : ' scintille'}" pointer-events="none">${etoiles}</g>`];
}

// Petits motifs des décors : flocon, étoile, halo d'une couleur lumineuse (c.lueur), paillettes (c.paillettes), nœud.
const flocon = (x, y, r, col) =>
  `<path d="M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * 0.7} ${y - r * 0.7}l${r * 1.4} ${r * 1.4}M${x + r * 0.7} ${y - r * 0.7}l${-r * 1.4} ${r * 1.4}" stroke="${col}" stroke-width=".7" stroke-linecap="round"/>`;
const etoile = (x, y, r, col) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2,
      q = i % 2 ? r * 0.45 : r;
    p.push(`${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`);
  }
  return `<path d="M${p.join('L')}z" fill="${col}"/>`;
};
const lueur = (c, cx, cy, rx, ry) => (c.lueur ? `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c.lueur}" opacity=".3"/>` : '');
const paillettes = (c, P) => (c.paillettes ? semis(P, 0.8, c.paillettes) : '');
const noeud = (x, y, col) =>
  `<path d="M${x} ${y}q-4-3-4.5 0t4.5 0q4-3 4.5 0t-4.5 0z" fill="${col}"/><path d="M${x} ${y}l-2 3.5M${x} ${y}l2 3.5" stroke="${col}" stroke-width="1.2" stroke-linecap="round"/>`;

// Un champignon seul, pied à l'origine (champignons, rond de champignons).
const champiSeul = c =>
  `<rect x="-1.5" y="-6" width="3" height="6" rx="1.5" fill="${c.pied}"/><path d="M-6-6a6 5 0 0 1 12 0z" fill="${c.chapeau}"/>` +
  (c.pois ? `<circle cx="-2" cy="-8" r="1" fill="${c.pois}"/><circle cx="2" cy="-9" r=".8" fill="${c.pois}"/>` : '');
// Ombre d'un objet sur le sable ; reflet clair.
const ombreMer = (rx, ry = rx * 0.22) => `<ellipse cx="0" cy="1" rx="${rx}" ry="${ry.toFixed(1)}" fill="#1d6b70" opacity=".14"/>`;
const reflet = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".4"/>`;
// Bande horizontale d'un triangle (tipi) de sommet (0, -h) et de demi-base b, entre y1 et y2.
const bande = (h, b, y1, y2, col) => {
  const w = y => (b * (y + h)) / h;
  return `<path d="M${-w(y1)} ${y1}L${w(y1)} ${y1}L${w(y2)} ${y2}L${-w(y2)} ${y2}z" fill="${col}"/>`;
};

// Coussin de mousse sur le haut d'une forme ronde (centre cx, cy ; demi-axes rx, ry) : bord du bas en festons, petits
// points plus foncés (c.mousse, c.mousse2).
const mousseSur = (c, cx, cy, rx, ry, n = 5) => {
  let d = `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
  const pas = (2 * rx) / n;
  for (let i = 0; i < n; i++) d += `q${(-pas / 2).toFixed(2)} ${(ry * (i % 2 ? 0.55 : 0.3)).toFixed(2)} ${(-pas).toFixed(2)} 0`;
  const P = [[-0.5, -0.5], [0.1, -0.75], [0.55, -0.35], [-0.2, -0.2], [0.3, -0.05]].map(([u, v]) => [cx + u * rx, cy + v * ry]);
  return `<path d="${d}z" fill="${c.mousse}"/>` + semis(P, Math.max(0.5, Math.min(rx, ry) * 0.14), c.mousse2);
};

// Chemin de pierres (fiche 22, 20/12) : de grandes pierres plates aux bords ronds qui s'emboîtent, posées à plat dans
// l'herbe. Une bande de sol (u le long du chemin, v en travers) est découpée autour de graines (une pierre par graine,
// joint d'herbe entre elles), puis posée en perspective. Six morceaux (CHEMINS, data.js) : horizontal, vertical et
// quatre coins, qui se raccordent bout à bout. Maquettes : docs/style/objets-20-12/chemin-final.js.
const CHEMIN = (() => {
  const r1 = v => +v.toFixed(2),
    bruit = (a, b) => {
      const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
      return s - Math.floor(s) - 0.5;
    },
    // Garde la part du polygone P où a·x + b·y <= k.
    coupe = (P, a, b, k) => {
      const R = [],
        f = p => a * p[0] + b * p[1] - k;
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length],
          fp = f(p),
          fq = f(q);
        if (fp <= 0) R.push(p);
        if (fp * fq < 0) {
          const t = fp / (fp - fq);
          R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      });
      return R;
    },
    centre = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length],
    rond = S =>
      S.map((p, k) => {
        const q = S[(k + 1) % S.length],
          z = S[(k + 2) % S.length];
        return (k ? '' : `M${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`) + `Q${q[0]} ${q[1]} ${r1((q[0] + z[0]) / 2)} ${r1((q[1] + z[1]) / 2)}`;
      }).join('') + 'z',
    // Distance d'un point au bord d'un polygone (négative dehors).
    dedans = (S, [x, y]) => {
      let ins = false,
        m = 1e9;
      S.forEach((p, i) => {
        const q = S[(i + 1) % S.length];
        if (p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]) ins = !ins;
        const dx = q[0] - p[0],
          dy = q[1] - p[1],
          t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)));
        m = Math.min(m, Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy));
      });
      return ins ? m : -m;
    },
    L = 46,
    W = 15,
    JOINT = 1.3,
    GRAINES = [[3, 0.5], [9, -3.4], [10, 3.8], [16, 0], [22, -3.6], [23, 3.4], [29, 0.4], [35, -3.2], [35.6, 4], [42, 0]],
    // Tracé : part dans la direction cap (radians, sur le sol), tourne de virage en douceur au milieu.
    trace = (cap, virage) => {
      const N = 92,
        th = u => {
          const t = Math.max(0, Math.min(1, (u / L - 0.15) / 0.7));
          return cap + virage * t * t * (3 - 2 * t);
        },
        C = [[0, 0]];
      for (let i = 1; i <= N; i++) {
        const a = th(((i - 0.5) * L) / N);
        C.push([C[i - 1][0] + (Math.cos(a) * L) / N, C[i - 1][1] + (Math.sin(a) * L) / N]);
      }
      const pt = u => {
          const x = (u / L) * N,
            i = Math.max(0, Math.min(N - 1, Math.floor(x))),
            t = x - i;
          return [C[i][0] + (C[i + 1][0] - C[i][0]) * t, C[i][1] + (C[i + 1][1] - C[i][1]) * t];
        },
        m = [C[N][0] / 2, C[N][1] / 2];
      return ([u, v]) => {
        const a = th(u),
          c = pt(u),
          X = c[0] - m[0] - Math.sin(a) * v,
          Y = c[1] - m[1] + Math.cos(a) * v;
        return [r1(X * 0.9 + Y * 0.36), r1(-X * 0.4 + Y * 0.62)];
      };
    },
    dessin = (c, T) => {
      const h = W / 2,
        bord = [];
      for (let u = 0; u <= L; u += L / 16) bord.push([u, -h + bruit(u, 1) * 2.2]);
      for (let u = L; u >= 0; u -= L / 16) bord.push([u, h + bruit(u, 2) * 2.2]);
      let s = '';
      GRAINES.forEach((g, i) => {
        let P = bord.slice();
        GRAINES.forEach((q, j) => {
          if (i === j) return;
          const a = q[0] - g[0],
            b = q[1] - g[1];
          P = coupe(P, a, b, (q[0] * q[0] + q[1] * q[1] - g[0] * g[0] - g[1] * g[1]) / 2 - (JOINT / 2) * Math.hypot(a, b));
        });
        const [cx, cy] = centre(P);
        P = P.map(([u, v]) => {
          const d = Math.hypot(u - cx, v - cy) || 1;
          return [u - ((u - cx) / d) * JOINT * 0.35, v - ((v - cy) / d) * JOINT * 0.35];
        });
        const P2 = [];
        P.forEach((p, k) => {
          const q = P[(k + 1) % P.length];
          P2.push(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
        });
        const S = P2.map(T),
          C = T([cx, cy]);
        s += `<path d="${rond(S)}" fill="${c.pierre}" stroke="${c.pierre}" stroke-width="1" stroke-linejoin="round"/>`;
        // Mousse : une plaque sur un bord de la pierre (deux pierres sur trois), points plus foncés.
        if (c.mousse && i % 3 !== 2) {
          const an = (bruit(i, 7) + 0.5) * Math.PI * 2,
            a = Math.cos(an),
            b = Math.sin(an),
            pr = P.map(p => a * p[0] + b * p[1]),
            lo = Math.min(...pr),
            M = coupe(P, a, b, lo + (Math.max(...pr) - lo) * 0.55);
          if (M.length > 2) {
            const SM = M.map(T),
              [mx, my] = centre(SM);
            s += `<path d="${rond(SM)}" fill="${c.mousse}" stroke="${c.mousse}" stroke-width="1.2" stroke-linejoin="round"/>`;
            [[-0.9, -0.2], [0.8, 0.3], [0, 0.7]].forEach(([dx, dy]) => {
              const q = [r1(mx + dx), r1(my + dy)];
              if (dedans(SM, q) > 0.3) s += `<circle cx="${q[0]}" cy="${q[1]}" r=".45" fill="${c.mousse2}"/>`;
            });
          }
        }
        // Reflet : un petit trait gardé tout entier dans la pierre.
        for (let e = 1; e > 0.2; e -= 0.2) {
          const a = [C[0] - 1.6 * e, C[1] - 0.9 * e],
            b = [a[0] + 1.6 * e, a[1]];
          if (dedans(S, a) > 0.7 && dedans(S, b) > 0.7) {
            s += `<path d="M${r1(a[0])} ${r1(a[1])}h${r1(1.6 * e)}" stroke="#fff" stroke-width=".55" opacity=".5" stroke-linecap="round"/>`;
            break;
          }
        }
        if (c.paillettes) s += `<circle cx="${r1(C[0] + 1)}" cy="${r1(C[1] + 0.4)}" r=".55" fill="${c.paillettes}"/>`;
      });
      return s;
    };
  // Un morceau : direction de départ, virage, retournement (sx, sy). data-cadre : la boîte commune aux six morceaux
  // (largeur du chemin horizontal, hauteur du vertical), pour qu'ils aient tous la même échelle dans leur vignette.
  return ({ cap, virage = 0, sx = 1, sy = 1 }) => {
    const T = trace(cap, virage),
      g = sx !== 1 || sy !== 1 ? ` transform="scale(${sx},${sy})"` : '';
    return c => `<g class="sol plat" data-cadre="46 35"${g}>${dessin(c, T)}</g>`;
  };
})();

const ART = {
  arbre: c =>
    sh(14) +
    `<rect x="-2.5" y="-14" width="5" height="14" rx="2" fill="${c.tronc}"/><circle cx="0" cy="-24" r="12" fill="${c.f}"/><circle cx="-8" cy="-18" r="8" fill="${c.f2}"/><circle cx="8" cy="-18" r="8" fill="${c.f3}"/><circle cx="-3" cy="-28" r="4" fill="${c.reflet}" opacity=".7"/>` +
    (c.fleurs ? semis([[-6, -27], [4, -31], [8, -22], [-10, -19], [1, -20], [-3, -34], [10, -15], [-6, -14]], 1.5, c.fleurs) : ''),
  buisson: c =>
    sh(11) +
    `<circle cx="-5" cy="-5" r="6" fill="${c.f2}"/><circle cx="5" cy="-5" r="6" fill="${c.f3}"/><circle cx="0" cy="-9" r="6.5" fill="${c.f}"/>` +
    semis(c.fleuri ? [[3, -8], [-4, -11], [-7, -4], [6, -3], [0, -4], [2, -13]] : [[3, -8]], 1.3, c.fleur),
  fleurs: c =>
    `<ellipse cx="0" cy="8.4" rx="10" ry="2.8" fill="#000" opacity=".13"/>` +
    [
      [-6, 0],
      [0, -3],
      [6, 0],
      [-2, 3]
    ]
      .map(
        ([x, y], i) =>
          `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 5}" stroke="${c.tige}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2.6" fill="${c.p[i]}"/><circle cx="${x}" cy="${y}" r="1" fill="${c.coeur}"/>`
      )
      .join(''),
  champi: c => sh(6) + (c.lueur ? `<circle cx="0" cy="-6" r="10" fill="${c.lueur}" opacity=".3"/>` : '') + champiSeul(c),
  banc: c =>
    sh(12) +
    `<rect x="-11" y="-9" width="22" height="3" rx="1.5" fill="${c.assise}"/><rect x="-11" y="-14" width="22" height="3" rx="1.5" fill="${c.dossier}"/><rect x="-9" y="-6" width="2" height="6" fill="${c.pied}"/><rect x="7" y="-6" width="2" height="6" fill="${c.pied}"/>` +
    (c.coussin
      ? `<rect x="-8" y="-11.5" width="9" height="3" rx="1.5" fill="#fffdf9"/><path d="M-6-11.5v3M-3.5-11.5v3M-1-11.5v3M-8-10h9" stroke="${c.coussin}" stroke-width="1"/>`
      : ''),
  clot: c =>
    sh(13) +
    `<rect x="-12" y="-8" width="24" height="2" fill="${c.barre}"/><rect x="-12" y="-4" width="24" height="2" fill="${c.barre}"/>` +
    [-11, -3, 5].map(x => `<rect x="${x}" y="-11" width="3.5" height="11" rx="1.5" fill="${c.piquet}"/>`).join('') +
    (c.fleurs ? semis([[-9.3, -11], [-1.3, -11], [6.7, -11], [-5, -8.5], [3, -8.5]], 1.4, c.fleurs) : '') +
    (c.guirlande
      ? `<path d="M-12-9q4 4 8 0t8 0 8 0" stroke="#5fae55" stroke-width="1.4" fill="none"/>` + semis([[-8, -7.2], [0, -7.2], [8, -7.2]], 1.1, c.guirlande)
      : ''),
  // L'eau est posée au sol (class="sol" : vignettes, cadrerSurPre).
  mare: c =>
    '<g class="sol">' +
    `<ellipse cx="0" cy="0" rx="31" ry="16" fill="${c.bord}"/><ellipse cx="0" cy="-1" rx="27" ry="12.5" fill="${c.eau}"/><ellipse cx="-9" cy="-4" rx="7" ry="2" fill="#fff" opacity=".45"/><circle cx="14" cy="4" r="3" fill="${c.feuille}"/>` +
    (c.nenuphars
      ? [[-14, 2], [6, -5], [16, -2]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="${c.feuille}"/><circle cx="${x + 1}" cy="${y - 1}" r="1.5" fill="${c.nenuphars}"/>`).join('')
      : '') +
    (c.joncs
      ? `<path d="M-24 2v-12M-21 3v-16M-18 3v-10M20 1v-13M23 2v-9" stroke="${c.joncs}" stroke-width="1.6" stroke-linecap="round"/><path d="M-21-13v-3M20-12v-3" stroke="#8a6a4a" stroke-width="2.6" stroke-linecap="round"/>`
      : '') +
    (c.etoiles ? semis([[-15, -3], [-4, 3], [8, -6], [17, 1], [2, -8]], 0.9, c.etoiles) : '') +
    '</g>',
  touffe: () =>
    `<path d="M-4 0q1-6 2 0q1-7 2 0q1-6 2 0" stroke="#77a36c" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
  algue: c =>
    (c.lueur ? `<ellipse cx="0" cy="-18" rx="11" ry="22" fill="${c.lueur}" opacity=".25"/>` : '') +
    `<g transform="scale(1.5)"><path d="M-4 0q-4-8 0-14t0-14M2 0q4-7 0-12t0-11M6 0q-3-5 0-9" stroke="${c.c}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  corail: c =>
    (c.lueur ? `<ellipse cx="0" cy="-12" rx="14" ry="15" fill="${c.lueur}" opacity=".25"/>` : '') +
    `<g transform="scale(1.4)"><path d="M0 0v-12M0-6l-6-6M-6-12v-5M0-9l6-5M6-14v-4M0-12l-2-6M3-4l5-2" stroke="${c.c}" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>`,
  rocher: c =>
    `<path d="M-14 0q-2-9 6-12 6-4 12 1 8 3 8 11z" fill="${c.pierre}"/><path d="M-6-9q4-2 8 0" stroke="${c.reflet}" stroke-width="1.5" fill="none"/>` +
    (c.mousse ? `<path d="M-13-4q1-6 6-8 4-1 6 1-4 0-6 3-3 2-6 4z" fill="${c.mousse}"/><path d="M5-10q5 1 6 5-4-2-7-2z" fill="${c.mousse}"/>` : '') +
    (c.paillettes ? semis([[-7, -6], [1, -9], [7, -4], [-2, -3]], 0.9, c.paillettes) : ''),
  coquille: c =>
    `<g transform="scale(1.7)"><path d="M-7 0q0-9 7-9t7 9z" fill="${c.fond}"/><path d="M0-9v9M-4-7l2 7M4-7l-2 7" stroke="${c.strie}" stroke-width="1"/></g>`,
  ancre: c =>
    `<g stroke="${c.c}" stroke-width="2.4" fill="none" stroke-linecap="round"><circle cx="0" cy="-22" r="3"/><path d="M0-19v18M-6-14h12M-10-6q2 6 10 6 8 0 10-6"/></g>`,
  coffre: c =>
    sh(12) +
    `<rect x="-12" y="-12" width="24" height="12" rx="2" fill="${c.bois}"/><path d="M-12-12q12-9 24 0z" fill="${c.couvercle}"/><rect x="-12" y="-13" width="24" height="2" fill="${c.metal}"/><rect x="-2" y="-11" width="4" height="5" rx="1" fill="${c.metal}"/><circle cx="7" cy="-15" r="1.4" fill="${c.eclat}"/>`,
  oeuf: () =>
    `<g transform="translate(0 -12)"><ellipse cx="0" cy="0" rx="8" ry="10.5" fill="#fff7e8" stroke="#e8d7bd" stroke-width="1.2"/><ellipse cx="-2.5" cy="-4" rx="2" ry="3" fill="#fff" opacity=".8"/></g>`,
  lanterne: () =>
    sh(7) +
    `<rect x="-1" y="-30" width="2" height="30" fill="#6f6670"/><path d="M-1-30h8v3" stroke="#6f6670" stroke-width="2" fill="none"/><rect x="3" y="-27" width="8" height="10" rx="2" fill="#ffd34d" stroke="#c99a2e"/><circle cx="7" cy="-22" r="7" fill="#ffe58a" opacity=".35"/>`,
  nichoir: () =>
    sh(6) +
    `<rect x="-1.5" y="-24" width="3" height="24" fill="#a77450"/><rect x="-8" y="-38" width="16" height="15" rx="2" fill="#7ab8e8"/><path d="M-10-37l10-8 10 8z" fill="#ff7a6b"/><circle cx="0" cy="-31" r="3" fill="#3a2f3f"/><rect x="-1" y="-27" width="2" height="2.5" fill="#a77450"/>`,
  balancoire: () =>
    sh(14) +
    `<path d="M-14 0l4-32M14 0l-4-32M-11-32h22" stroke="#c4875a" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-4-32v20M4-32v20" stroke="#8a7f6a" stroke-width="1"/><rect x="-6" y="-13" width="12" height="3" rx="1.5" fill="#ff8fa3"/>`,
  // Cadeaux de bienvenue des zones (fiche 05).
  epouvantail: () =>
    sh(9) +
    `<rect x="-1.2" y="-30" width="2.4" height="30" fill="#8a6a4a"/><rect x="-12" y="-22" width="24" height="2.4" rx="1" fill="#8a6a4a"/><path d="M-7-22h14l-2 12h-10z" fill="#c9824f"/><circle cx="0" cy="-27" r="5" fill="#f3e2c6"/><path d="M-7-30h14l-3-5h-8z" fill="#d6b04a"/><path d="M-12-20l-3 4M12-20l3 4" stroke="#e8c867" stroke-width="1.6" stroke-linecap="round"/>`,
  meule: () =>
    sh(13) +
    `<path d="M-14 0q0-20 14-22 14 2 14 22z" fill="#e8c867"/><path d="M-9-4q2-10 9-13M0-2q1-9 6-14M7-3q-1-6-2-11" stroke="#c9a23f" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
  ruche: () =>
    sh(9) +
    `<rect x="-1.5" y="-8" width="3" height="8" fill="#8a6a4a"/><ellipse cx="0" cy="-10" rx="10" ry="4" fill="#d9a441"/><ellipse cx="0" cy="-15" rx="9" ry="4" fill="#e8b84f"/><ellipse cx="0" cy="-20" rx="7.5" ry="3.6" fill="#d9a441"/><ellipse cx="0" cy="-24.5" rx="5" ry="3" fill="#e8b84f"/><ellipse cx="0" cy="-11" rx="2" ry="1.6" fill="#6b4a2e"/>`,
  bouee: () =>
    `<circle cx="0" cy="-10" r="9" fill="none" stroke="#fff" stroke-width="5"/><path d="M-9-10a9 9 0 0 1 9-9M9-10a9 9 0 0 1-9 9" fill="none" stroke="#e36a5a" stroke-width="5"/>`,
  eventail: () =>
    `<path d="M0 0v-6M0-6l-12-16M0-6l-5-20M0-6l5-20M0-6l12-16M-6-14l-6 2M6-14l6 2M-3-19l-5-1M3-19l5-1" stroke="#e2789a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M0-6q-14-6-12-16 6-6 12-4 6-2 12 4 2 10-12 16z" fill="#f2a0b8" opacity=".35"/>`,
  phare: () =>
    sh(9) +
    `<path d="M-7 0l3-30h8l3 30z" fill="#fffdf8"/><path d="M-6.2-8h12.4l-.6-6h-11.2zM-5-22h10l-.4-5h-9.2z" fill="#e36a5a"/><rect x="-5" y="-36" width="10" height="6" rx="1" fill="#f6d27a"/><path d="M-6-36h12l-6-5z" fill="#e36a5a"/>`,
  moulin: () =>
    sh(10) +
    `<path d="M-7 0l3-26h8l3 26z" fill="#f3e2c6" stroke="#d6b98a"/><rect x="-2" y="-8" width="4" height="8" rx="1" fill="#a77450"/><g transform="translate(0 -26)"><path d="M0 0l-3-14h6zM0 0l14-3v6zM0 0l3 14h-6zM0 0l-14 3v-6z" fill="#fffdf8" stroke="#c4875a" stroke-width=".8"/><circle r="2" fill="#c4875a"/></g>`,
  puits: () =>
    sh(13) +
    `<rect x="-11" y="-10" width="22" height="10" rx="2" fill="#a8a29c"/><path d="M-11-6h22M-4-10v4M5-6v6" stroke="#8a847e" stroke-width="1"/><path d="M-9-10v-16M9-10v-16" stroke="#a77450" stroke-width="2.4"/><path d="M-13-25l13-8 13 8z" fill="#ff7a6b"/><path d="M0-25v8" stroke="#6f6670" stroke-width=".8"/><rect x="-2" y="-18" width="4" height="4" fill="#a77450"/>`,
  fontaine: () =>
    sh(14) +
    `<ellipse cx="0" cy="-3" rx="14" ry="5" fill="#b9b2a6"/><ellipse cx="0" cy="-4" rx="11" ry="3.4" fill="#7fd0ec"/><rect x="-2" y="-18" width="4" height="14" fill="#c9c2b6"/><ellipse cx="0" cy="-18" rx="6" ry="2" fill="#b9b2a6"/><path d="M0-19q-6-8-8 6M0-19q6-8 8 6" stroke="#9be0f2" stroke-width="1.4" fill="none"/>`,
  arcenciel: () =>
    [
      ['#ff7a6b', 22],
      ['#ffd34d', 18],
      ['#7cc46a', 14],
      ['#7ab8e8', 10]
    ]
      .map(([c, r]) => `<path d="M${-r} 0a${r} ${r} 0 0 1 ${2 * r} 0" stroke="${c}" stroke-width="4" fill="none"/>`)
      .join('') + `<circle cx="-22" cy="0" r="5" fill="#fff"/><circle cx="22" cy="0" r="5" fill="#fff"/>`,
  kiosque: () =>
    sh(16) +
    `<rect x="-14" y="-4" width="28" height="4" rx="1" fill="#e8d2b0"/><path d="M-12-4v-18M12-4v-18M0-4v-18" stroke="#fffdf8" stroke-width="2"/><path d="M-17-21l17-12 17 12z" fill="#b59cff"/><circle cx="0" cy="-34" r="2" fill="#ffd34d"/><path d="M-12-12h24" stroke="#ff8fa3" stroke-width="1.4" stroke-dasharray="2 2"/>`,
  tournesol: () =>
    sh(6) +
    `<path d="M0 0v-24" stroke="#5fae55" stroke-width="2"/><ellipse cx="-4" cy="-10" rx="4" ry="2" fill="#6fbf63"/>` +
    [0, 45, 90, 135, 180, 225, 270, 315]
      .map(a => `<ellipse cx="0" cy="-33" rx="2.6" ry="5" fill="#ffd34d" transform="rotate(${a} 0 -28)"/>`)
      .join('') +
    `<circle cx="0" cy="-28" r="4" fill="#8a5a2a"/>`,
  citrouille: () =>
    sh(10) +
    `<ellipse cx="-5" cy="-7" rx="6" ry="7" fill="#ff9a3c"/><ellipse cx="5" cy="-7" rx="6" ry="7" fill="#ff9a3c"/><ellipse cx="0" cy="-7" rx="6" ry="7.5" fill="#ffad5c"/><path d="M0-14q1-4 4-5" stroke="#5fae55" stroke-width="2" fill="none"/>`,
  bonhomme: () =>
    sh(9) +
    `<circle cx="0" cy="-8" r="8" fill="#fff"/><circle cx="0" cy="-21" r="6" fill="#fff"/><circle cx="-2" cy="-22" r=".9" fill="#3a2f3f"/><circle cx="2" cy="-22" r=".9" fill="#3a2f3f"/><path d="M0-20l4 1-4 1z" fill="#ff9a3c"/><rect x="-6" y="-17" width="12" height="2.4" rx="1" fill="#ff7a6b"/>`,
  tulipes: () =>
    [
      [-6, '#ff7a8a'],
      [0, '#ffd34d'],
      [6, '#b59cff']
    ]
      .map(
        ([x, c]) =>
          `<path d="M${x} 0v-12" stroke="#5fae55" stroke-width="1.4"/><path d="M${x - 3}-16q0 5 3 5t3-5l-1.5 1.5-1.5-2-1.5 2z" fill="${c}"/>`
      )
      .join(''),
  // Objets de la fiche 22, partie B (bêta du 9/12) : sur terre.
  trefle: c =>
    sh(9) +
    lueur(c, 0, -7, 12, 9) +
    (c.fleur ? [[-2, -14], [4, -13]].map(([x, y]) => `<path d="M${x} 0Q${x + 1} ${y / 2} ${x} ${y}" stroke="${c.tige}" stroke-width="1" fill="none"/><circle cx="${x}" cy="${y}" r="2.4" fill="${c.fleur}"/><circle cx="${x - 0.6}" cy="${y - 0.8}" r=".8" fill="#fff" opacity=".7"/>`).join('') : '') +
    [[-6, -7], [0, -10], [6, -6]]
      .map(
        ([x, y]) =>
          `<path d="M${x} 0Q${x - 1} ${y / 2} ${x} ${y}" stroke="${c.tige}" stroke-width="1.1" fill="none"/>` +
          [[-2.2, 0.5], [2.2, 0.5], [0, -2.4]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="2.5" fill="${c.f}"/>`).join('') +
          `<circle cx="${x}" cy="${y - 0.3}" r=".9" fill="${c.f2}"/>`
      )
      .join(''),
  coussin: c =>
    sh(12) +
    `<ellipse cx="0" cy="-6" rx="12.5" ry="6.6" fill="${c.ombre}"/><ellipse cx="0" cy="-7" rx="11.5" ry="5.6" fill="${c.tissu}"/><path d="M-11.5-6.4q11.5 3.4 23 0" stroke="${c.ombre}" stroke-width="1" fill="none"/><circle cx="0" cy="-8.2" r="1.3" fill="${c.ombre}"/><ellipse cx="-4.5" cy="-9.6" rx="3.6" ry="1.2" fill="#fff" opacity=".45"/>` +
    (c.flocons ? flocon(-6, -6.5, 1.6, c.flocons) + flocon(5.5, -7.5, 1.6, c.flocons) + flocon(0.5, -4.5, 1.2, c.flocons) : '') +
    (c.etoiles ? etoile(-6, -6.5, 1.6, c.etoiles) + etoile(5.5, -7.5, 1.6, c.etoiles) + etoile(0.5, -4.5, 1.2, c.etoiles) : ''),
  balle: c =>
    sh(7) +
    (c.arc
      ? c.arc.map((col, i) => `<path d="M0-6.5L${(6.5 * Math.cos((i * Math.PI) / 2)).toFixed(2)} ${(-6.5 + 6.5 * Math.sin((i * Math.PI) / 2)).toFixed(2)}A6.5 6.5 0 0 1 ${(6.5 * Math.cos(((i + 1) * Math.PI) / 2)).toFixed(2)} ${(-6.5 + 6.5 * Math.sin(((i + 1) * Math.PI) / 2)).toFixed(2)}z" fill="${col}"/>`).join('')
      : `<circle cx="0" cy="-6.5" r="6.5" fill="${c.b}"/><path d="M-6.2-8.4q6.2 3 12.4 0M-6.2-4.6q6.2 3 12.4 0" stroke="${c.bande}" stroke-width="1.6" fill="none"/>`) +
    paillettes(c, [[-3, -8], [2, -10], [3, -5], [-2, -3.5]]) +
    `<ellipse cx="-2.4" cy="-9.4" rx="1.8" ry="1.1" fill="#fff" opacity=".6"/>`,
  cadeaux: c =>
    sh(11) +
    `<rect x="-10" y="-10" width="12" height="10" rx="1" fill="${c.a}"/><rect x="2.5" y="-7" width="8" height="7" rx="1" fill="${c.b}"/><rect x="-7.5" y="-16" width="8" height="6" rx="1" fill="${c.b}"/>` +
    `<path d="M-4-10V0M-10-5h12M6.5-7V0M2.5-3.5h8M-3.5-16v6" stroke="${c.ruban}" stroke-width="1.6"/>` +
    noeud(-3.5, -16.4, c.ruban) +
    noeud(6.5, -7.4, c.ruban) +
    paillettes(c, [[-8, -7], [0, -3], [8, -2], [-6, -13]]) +
    (c.arc ? semis([[-8, -7], [0, -3], [8, -2], [-6, -13], [-1, -8]], 0.9, '#fffdf9') : ''),
  couronne: c =>
    sh(5) +
    `<rect x="-1" y="-9" width="2" height="9" fill="#8a6a4a"/><circle cx="0" cy="-15" r="6" fill="none" stroke="${c.vert}" stroke-width="3.6"/>` +
    semis([[-5, -17], [-2, -20.4], [3, -20], [5.6, -15], [-5.4, -12.6], [4, -11]], 1.1, c.vert2) +
    semis([[-4, -19], [5, -18], [-5.8, -14.6]], 0.9, c.baies) +
    noeud(0, -9.6, c.noeud),
  hortensia: c =>
    sh(13) +
    `<circle cx="-7" cy="-6" r="6.5" fill="${c.feuille2}"/><circle cx="7" cy="-6" r="6.5" fill="${c.feuille2}"/><circle cx="0" cy="-8" r="7.5" fill="${c.feuille}"/>` +
    [[-7, -11], [6, -12], [0, -16], [-2, -8], [8, -6]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${c.fl}"/>` + semis([[x - 1.6, y - 1.2], [x + 1.4, y - 1.6], [x + 1.6, y + 1.2], [x - 1.4, y + 1.4], [x, y]], 1, c.fl2))
      .join(''),
  rochers: c =>
    `<ellipse cx="0" cy="1" rx="17" ry="3" fill="#000" opacity=".12"/><path d="M-16 0q-1-8 5-10 5-2 8 2 2 3 1 8z" fill="${c.pierre}"/><path d="M-2 0q0-12 8-13 7-1 9 6 1 4 0 7z" fill="${c.pierre2}"/><path d="M9 0q0-5 4-6 4 0 4 6z" fill="${c.pierre}"/>` +
    `<path d="M-15-5q1-5 6-6 4-1 6 2-5-1-7 1-3 1-5 3zM0-9q2-4 7-4 5 0 7 4-4-2-7-1-4 0-7 1zM10-5q2-1 4 0" fill="${c.mousse}"/>` +
    paillettes(c, [[-9, -5], [5, -8], [10, -3], [-4, -2]]),
  table: c =>
    sh(15) +
    `<rect x="-15" y="-7" width="7" height="2.2" rx="1" fill="${c.bois2}"/><rect x="8" y="-7" width="7" height="2.2" rx="1" fill="${c.bois2}"/><path d="M-8-13l-4 13M-4-13l4 13M8-13l4 13M4-13l-4 13" stroke="${c.bois2}" stroke-width="1.8" stroke-linecap="round"/><path d="M-13-5v5M13-5v5" stroke="${c.bois2}" stroke-width="1.6"/><rect x="-13" y="-15.5" width="26" height="3.2" rx="1.2" fill="${c.bois}"/><path d="M-6-15.5v3.2M1-15.5v3.2M8-15.5v3.2" stroke="${c.bois2}" stroke-width=".6"/>`,
  guirlande: c =>
    sh(16) +
    [-15, 0, 15].map(x => `<rect x="${x - 1}" y="-18" width="2" height="18" rx="1" fill="${c.piquet}"/>`).join('') +
    `<path d="M-15-17q7.5 7 15 0t15 0" stroke="${c.fil}" stroke-width=".8" fill="none"/>` +
    [[-11, -14.4], [-7.5, -13.2], [-4, -14.4], [4, -14.4], [7.5, -13.2], [11, -14.4]]
      .map(([x, y], i) => {
        const col = c.lumieres[i % c.lumieres.length];
        return `<circle cx="${x}" cy="${y + 1}" r="3.4" fill="${col}" opacity=".3"/><circle cx="${x}" cy="${y + 1}" r="1.6" fill="${col}"/>`;
      })
      .join('') +
    (c.etoiles ? [-15, 0, 15].map(x => etoile(x, -19.5, 2.4, c.etoiles)).join('') : ''),
  traineau: c =>
    sh(15) +
    `<path d="M-14 0h26q4 0 4-4" stroke="${c.patin}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-9 0v-3M7 0v-3" stroke="${c.patin}" stroke-width="1.4"/>` +
    `<rect x="-6" y="-14" width="6" height="6" rx="1" fill="#f6bc34"/><rect x="-1" y="-15" width="6" height="7" rx="1" fill="#4f9a5f"/><path d="M-3-14v6M2-15v7" stroke="#fffdf9" stroke-width="1"/>` +
    `<path d="M-14-3V-12q0-3 3-3 2 0 2 3v1h14q5 0 6 4l1 4z" fill="${c.corps}"/><path d="M-11-6h20" stroke="${c.corps2}" stroke-width="1.6"/><path d="M-14-12q0-3 3-3" stroke="${c.patin}" stroke-width="1.2" fill="none"/>`,
  cabane: c =>
    sh(18) +
    `<rect x="-14" y="-21" width="28" height="21" fill="${c.mur}"/>` +
    [-16, -11, -6].map(y => `<path d="M-14 ${y}h28" stroke="${c.mur2}" stroke-width=".8"/>`).join('') +
    `<path d="M-5 0v-11q5-5 10 0V0z" fill="${c.porte}"/><circle cx="3" cy="-5" r=".8" fill="#f6bc34"/><rect x="7" y="-16" width="5" height="5" rx=".8" fill="#bfefe1" stroke="${c.mur2}" stroke-width="1"/>` +
    `<path d="M-18-20L0-34 18-20z" fill="${c.toit}"/><path d="M-18-20L0-34 18-20" stroke="${c.toit2}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>` +
    (c.fleurs ? semis([[-10, -23], [-4, -27], [3, -29], [9, -24], [0, -24]], 1.4, c.fleurs) : '') +
    (c.neige ? `<path d="M-18-20L0-34 18-20q-3 2-5 0-3 2-5 0-3 2-5 0-3 2-5 0-3 2-5 0-3 2-5 0-3 2-4 0z" fill="#fffdf9"/><path d="M-12-25L0-34l12 9" stroke="#fffdf9" stroke-width="2.4" fill="none"/>` : '') +
    (c.couronne ? `<circle cx="0" cy="-8" r="2.6" fill="none" stroke="#2f7a3e" stroke-width="1.6"/>${semis([[-1.6, -9.6], [1.8, -9.2]], 0.6, '#e0564f')}` : ''),
  mareNen: c =>
    '<g class="sol">' +
    lueur(c, 0, -1, 34, 18) +
    `<ellipse cx="0" cy="0" rx="30" ry="15" fill="#8fd0e8"/><ellipse cx="0" cy="-1" rx="26.5" ry="12" fill="#6dbfe0"/><ellipse cx="-12" cy="-6" rx="6" ry="1.6" fill="#fff" opacity=".45"/>` +
    [[-15, 1], [-3, -5], [10, -6], [17, 2], [3, 4], [-8, 7]]
      .map(([x, y]) => `<path d="M${x} ${y}m-6.5 0a6.5 3.2 0 1 0 13 0l-6.5 0z" fill="#7cc46a"/>`)
      .join('') +
    [[-15, 0], [10, -7], [3, 3], [17, 1]]
      .map(([x, y]) => `<path d="M${x - 5} ${y}q1.5-6 5-7 3.5 1 5 7q-5 2.6-10 0z" fill="${c.fleur}"/><path d="M${x - 2.4} ${y}q2.4-9 2.4-9 2.4 6 2.4 9z" fill="${c.fleur2}"/><circle cx="${x}" cy="${y - 1.6}" r="1.2" fill="${c.coeur}"/>`)
      .join('') + '</g>',
  pont: c =>
    `<g class="sol"><ellipse cx="0" cy="0" rx="22" ry="7" fill="#8fd0e8"/><ellipse cx="0" cy="-.6" rx="19" ry="5" fill="#6dbfe0"/></g>` +
    `<path d="M-26 0q26-26 52 0l-3 1q-23-21-46 0z" fill="${c.bois}"/><path d="M-23 1q23-21 46 0v2q-23-20-46 0z" fill="${c.bois2}"/>` +
    [-20, -12, -4, 4, 12, 20].map(x => `<path d="M${x} ${(-13 + (x * x) / 34).toFixed(1)}v-7" stroke="${c.rampe}" stroke-width="2" stroke-linecap="round"/>`).join('') +
    `<path d="M-21-15q21-17 42 0" stroke="${c.rampe}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    (c.fleurs ? semis([[-16, -17], [-8, -21.5], [0, -23], [8, -21.5], [16, -17]], 1.5, c.fleurs) : ''),
  sapinNoel: c =>
    sh(14) +
    `<rect x="-2.5" y="-6" width="5" height="6" fill="#8a6a4a"/><path d="M-15-6L0-19 15-6z" fill="${c.vert}"/><path d="M-12-16L0-28 12-16z" fill="${c.vert2}"/><path d="M-9-25L0-37 9-25z" fill="${c.vert}"/>` +
    `<path d="M-11-10q11 4 22 0M-8-20q8 3 16 0" stroke="${c.guirlande}" stroke-width="1" fill="none"/>` +
    semis([[-9, -8], [5, -9], [-4, -13], [9, -12], [-6, -19], [5, -20], [-2, -27], [3, -31]], 1.6, c.boules) +
    semis([[0, -9], [-10, -11], [1, -18], [-3, -32], [5, -26]], 1.3, c.boules2) +
    (c.lueur ? `<ellipse cx="0" cy="-20" rx="18" ry="20" fill="${c.lueur}" opacity=".25"/>` : '') +
    etoile(0, -38, 3.6, c.etoile),
  // Sous la mer.
  algueRouge: c =>
    lueur(c, 0, -9, 10, 12) +
    [[-5, -14, -1], [0, -18, 1], [5, -13, -1]]
      .map(([x, y, s]) => `<path d="M${x} 0q${s * 3} ${y / 3} 0 ${(2 * y) / 3}t0 ${y / 3}" stroke="${c.c2}" stroke-width="1.3" fill="none"/>` + [0.25, 0.42, 0.58, 0.74, 0.88].map((f, i) => `<circle cx="${x + (i % 2 ? -1.8 : 1.8)}" cy="${(y * f).toFixed(1)}" r="${2.2 - f}" fill="${c.c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="2" fill="${c.c}"/>`)
      .join(''),
  galets: c =>
    `<ellipse cx="0" cy="1" rx="12" ry="2.6" fill="#1d6b70" opacity=".14"/><ellipse cx="-6" cy="-2.4" rx="5.6" ry="3" fill="${c.g1}"/><ellipse cx="5" cy="-2.2" rx="5" ry="2.8" fill="${c.g2}"/><ellipse cx="-.5" cy="-6" rx="4.6" ry="2.6" fill="${c.g3}"/><ellipse cx="9" cy="-.8" rx="2.6" ry="1.6" fill="${c.g1}"/>` +
    `<ellipse cx="-7" cy="-3.6" rx="2" ry=".7" fill="#fff" opacity=".45"/><ellipse cx="-1.5" cy="-7.2" rx="1.6" ry=".6" fill="#fff" opacity=".45"/>` +
    paillettes(c, [[-5, -2], [4, -3], [0, -6]]),
  perle: c =>
    `<ellipse cx="0" cy="0" rx="9" ry="2.6" fill="#e8cf96"/><circle cx="0" cy="-6.4" r="6.4" fill="${c.perle}"/><path d="M5.54-9.6A6.4 6.4 0 0 1-5.54-3.2A8 8 0 0 0 5.54-9.6z" fill="${c.ombre}" opacity=".45"/><ellipse cx="-2.2" cy="-8.8" rx="2" ry="1.4" fill="#fff" opacity=".85"/>` +
    (c.irise ? `<path d="M-4-4q4 3 8-1" stroke="${c.irise}" stroke-width="1" fill="none" opacity=".8"/>` : ''),
  bulles: c =>
    `<ellipse cx="0" cy="0" rx="7" ry="2.4" fill="#d8bd84"/><ellipse cx="0" cy="-.3" rx="4" ry="1.3" fill="${c.fond}"/>` +
    [[0, -5, 2], [1.6, -10, 1.6], [-1.4, -14, 2.2], [1, -19, 1.4], [-0.6, -23, 1.8]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.bulle}" fill-opacity=".35" stroke="${c.bord}" stroke-width=".8"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${(r * 0.3).toFixed(2)}" fill="#fff"/>`)
      .join(''),
  coffreCadeau: c =>
    sh(9) +
    `<rect x="-8" y="-9" width="16" height="9" rx="1.6" fill="${c.bois}"/><path d="M-8-9q8-6 16 0z" fill="${c.couvercle}"/><path d="M0-13.5V0M-8-4.5h16" stroke="${c.ruban}" stroke-width="1.8"/>` +
    noeud(0, -13.8, c.ruban) +
    paillettes(c, [[-5, -6], [5, -2.5], [4, -9]]),
  herbier: c =>
    [-13, -9, -5, -1, 3, 7, 11, 14]
      .map((x, i) => `<path d="M${x} 0q${i % 2 ? 3 : -3}-${8 + (i % 3) * 3} ${i % 2 ? -1 : 1}-${14 + (i % 3) * 3}" stroke="${i % 2 ? c.c2 : c.c}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`)
      .join('') +
    lueur(c, 0, -9, 16, 10),
  coquilleGeante: c =>
    `<ellipse cx="0" cy="1" rx="15" ry="3" fill="#1d6b70" opacity=".14"/><path d="M-15 0q-2-12 8-17 9-4 16 2 6 6 4 15z" fill="${c.fond}"/><path d="M-10-2q0-10 9-12 7 0 9 6" stroke="${c.strie}" stroke-width="1.4" fill="none"/><path d="M-5-2q0-6 5-7 4 0 5 4" stroke="${c.strie}" stroke-width="1.2" fill="none"/><path d="M6 0q3-4 7-3 1 2 0 3z" fill="${c.interieur}"/><path d="M-15 0h28" stroke="${c.strie}" stroke-width="1"/>` +
    (c.noeud ? noeud(-3, -16.6, c.noeud) : ''),
  chateauSable: c =>
    `<ellipse cx="0" cy="1" rx="15" ry="3" fill="#1d6b70" opacity=".14"/><rect x="-11" y="-11" width="22" height="11" fill="${c.sable}"/><path d="M-11-11v-2h3v2h3v-2h3v2h3v-2h3v2h3v-2h3v2z" fill="${c.sable}"/>` +
    `<rect x="-15" y="-17" width="7" height="17" fill="${c.sable2}"/><rect x="8" y="-17" width="7" height="17" fill="${c.sable2}"/><path d="M-16-17l4.5-5 4.5 5zM7-17l4.5-5 4.5 5z" fill="${c.sable}"/><rect x="-4" y="-20" width="8" height="9" fill="${c.sable2}"/><path d="M-5-20l5-5 5 5z" fill="${c.sable}"/>` +
    `<path d="M-3 0v-5q3-3 6 0v5z" fill="${c.porte}"/>` +
    semis([[-12, -12], [11, -12], [0, -16], [-7, -5], [7, -4]], 0.6, c.porte),
  fauteuilCoq: c =>
    `<ellipse cx="0" cy="1" rx="14" ry="3" fill="#1d6b70" opacity=".14"/><path d="M-12-6q-3-14 12-16 15 2 12 16z" fill="${c.fond}"/>` +
    [-8, -4, 0, 4, 8].map(x => `<path d="M0-6L${x * 1.3} -${18 - Math.abs(x) * 0.5}" stroke="${c.strie}" stroke-width="1.1"/>`).join('') +
    `<path d="M-13-6h26q0 6-13 6t-13-6z" fill="${c.strie}"/><ellipse cx="0" cy="-6.5" rx="10" ry="3" fill="${c.coussin}"/>`,
  lanterneMer: c =>
    `<ellipse cx="0" cy="-10" rx="11" ry="12" fill="${c.verre}" opacity=".22"/><ellipse cx="0" cy="1" rx="7" ry="2" fill="#1d6b70" opacity=".14"/><rect x="-6" y="-3" width="12" height="3" rx="1" fill="${c.cadre}"/><rect x="-5" y="-15" width="10" height="12" rx="2" fill="${c.verre}"/><path d="M-5-9h10M0-15v12" stroke="${c.cadre}" stroke-width="1"/><path d="M-6.5-15l6.5-4 6.5 4z" fill="${c.cadre}"/><circle cx="0" cy="-21" r="1.8" fill="none" stroke="${c.cadre}" stroke-width="1"/><ellipse cx="-2.4" cy="-12" rx="1" ry="2" fill="#fff" opacity=".6"/>` +
    (c.etoiles ? semis([[-8, -17], [8, -14], [-7, -6], [8, -22]], 0.8, c.etoiles) : ''),
  arche: c =>
    `<ellipse cx="0" cy="1" rx="24" ry="4" fill="#1d6b70" opacity=".14"/><path d="M-24 0q-3-22 8-32 9-6 18-3 12 4 18 16 4 10 2 19h-11q1-9-4-14-6-6-12-1-5 5-5 15z" fill="${c.pierre}"/>` +
    `<path d="M-17-27q6-6 14-5M5-30q7 2 11 8" stroke="${c.pierre2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    (c.mousse ? `<path d="M-19-27q4-8 13-8 6 0 9 2-8-1-13 2-5 2-9 4zM8-32q8 2 11 9-4-4-11-6z" fill="${c.mousse}"/>` : '') +
    paillettes(c, [[-15, -18], [-4, -30], [12, -20], [17, -8]]),
  epave: c =>
    `<ellipse cx="0" cy="1" rx="26" ry="4" fill="#1d6b70" opacity=".14"/><path d="M5-6l2-26" stroke="${c.coque2}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M-25-12q4 12 22 12h18q8 0 10-8l2-6z" fill="${c.coque}"/><path d="M-22-8q22 4 46-2M-16-3q18 3 36-2" stroke="${c.coque2}" stroke-width="1" fill="none"/><path d="M-25-12l52-2" stroke="${c.coque2}" stroke-width="1.8"/>` +
    [[-18, -12, 13], [-13, -12, 9], [14, -14, 12], [19, -14, 8]].map(([x, y, h]) => `<path d="M${x - 1.6} ${y}q-3-${h / 2} 1-${h}q2 ${h / 2} 2.2 ${h}z" fill="#3fa66b"/>`).join('') +
    semis([[-8, -7], [10, -8]], 1.4, '#ff8fa3') +
    (c.eclat ? semis([[-20, -9], [0, -5], [20, -10]], 0.9, c.eclat) : ''),
  colonne: c =>
    `<ellipse cx="0" cy="1" rx="12" ry="3" fill="#1d6b70" opacity=".14"/><rect x="-10" y="-4" width="20" height="4" rx="1" fill="${c.pierre2}"/><rect x="-7" y="-36" width="14" height="32" fill="${c.pierre}"/>` +
    [-3.5, 0, 3.5].map(x => `<path d="M${x}-35v30" stroke="${c.pierre2}" stroke-width="1"/>`).join('') +
    `<path d="M-11-36h22q-1-3-4-4h-14q-3 1-4 4z" fill="${c.pierre2}"/><circle cx="-9" cy="-38" r="2.2" fill="${c.pierre2}"/><circle cx="9" cy="-38" r="2.2" fill="${c.pierre2}"/><path d="M2-35l-2 6 3 4-1 5" stroke="${c.pierre2}" stroke-width=".8" fill="none"/>` +
    `<path d="M-7-12q7 4 14-3M-7-22q8 5 14-1" stroke="#3fa66b" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    (c.eclat ? semis([[-4, -28], [4, -17], [-3, -8]], 0.9, c.eclat) : ''),
  maisonCoq: c =>
    `<ellipse cx="0" cy="1" rx="17" ry="3.4" fill="#1d6b70" opacity=".14"/><path d="M-16 0q-2-14 6-24 5-7 10-14 5 7 10 14 8 10 6 24z" fill="${c.fond}"/>` +
    `<path d="M-14-10q14 5 28-1M-11-20q11 4 22-1M-6-29q6 3 12 0" stroke="${c.strie}" stroke-width="1.6" fill="none"/>` +
    `<path d="M-5 0v-8q5-6 10 0v8z" fill="${c.porte}"/><circle cx="7" cy="-15" r="2.6" fill="#ffe58a" stroke="${c.strie}" stroke-width="1"/>` +
    (c.couronne ? `<circle cx="0" cy="-8.5" r="2.6" fill="none" stroke="#3fa66b" stroke-width="1.6"/>` : '') +
    (c.lumiere ? `<circle cx="7" cy="-15" r="5.5" fill="${c.lumiere}" opacity=".35"/><circle cx="7" cy="-15" r="2.2" fill="${c.lumiere}"/>` : '') +
    (c.eclat ? semis([[-8, -16], [6, -27], [10, -6]], 0.9, c.eclat) : ''),
  sapinAlgues: c =>
    (c.lueur ? `<ellipse cx="0" cy="-20" rx="16" ry="22" fill="${c.lueur}" opacity=".25"/>` : '') +
    `<path d="M0 0v-38" stroke="${c.algue2}" stroke-width="2.4" stroke-linecap="round"/>` +
    [[-6, 15], [-15, 12], [-24, 9], [-32, 6]]
      .map(([y, w]) => [-1, 1].map(k => `<path d="M0 ${y}Q${k * w * 0.5} ${y - 6} ${k * w} ${y + 2}Q${k * w * 0.45} ${y + 1} 0 ${y + 3}z" fill="${c.algue}"/>`).join(''))
      .join('') +
    semis([[-10, -3], [9, -3], [-7, -12], [8, -12], [-5, -21], [5, -21], [-3, -29], [3, -29]], 1.5, c.perles) +
    etoile(0, -40, 3.4, '#f6bc34'),
// Objets du 20/12 (lot du lancement) : sur terre.
  rondChampi: c =>
    `<ellipse cx="0" cy="0" rx="16" ry="5" fill="#000" opacity=".1"/>` +
    lueur(c, 0, -4, 18, 9) +
    [[-7, -3.4, 0.7], [7, -3.4, 0.7], [0, -4.4, 0.65], [-12.5, -0.8, 0.8], [12.5, -0.8, 0.8], [-7, 2, 0.95], [7, 2, 0.95], [0, 3, 1]]
      .map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${champiSeul(c)}</g>`)
      .join(''),
  arrosoir: c =>
    sh(10) +
    `<path d="M-8-11q-5 0-5 4t5 4" stroke="${c.corps2}" stroke-width="1.8" fill="none"/>` +
    `<path d="M5-4l9-9" stroke="${c.corps2}" stroke-width="2.4" stroke-linecap="round"/><path d="M12.4-15.4l4.2 4.2-2 2-4.2-4.2z" fill="${c.corps2}"/>` +
    `<path d="M-8-1v-10q0-2 2-2h11q2 0 2 2v10q0 1-1 1h-13q-1 0-1-1z" fill="${c.corps}"/>` +
    `<path d="M-6-13q0-6 5.5-6t5.5 6" stroke="${c.corps2}" stroke-width="1.8" fill="none"/>` +
    `<path d="M-8-10.5h15M-8-3h15" stroke="${c.corps2}" stroke-width=".9" opacity=".7"/>` +
    (c.pois ? semis([[-4, -7], [1, -8.5], [4, -6], [-1, -5]], 1, c.pois) : '') +
    `<rect x="-6" y="-9.5" width="1.8" height="5.5" rx=".9" fill="#fff" opacity=".4"/>` +
    paillettes(c, [[-3, -8], [3, -6], [9, -10]]),
  lavande: c =>
    sh(14) +
    `<ellipse cx="0" cy="-3" rx="12.5" ry="4.2" fill="${c.feuille}"/>` +
    [[-11, 13], [-8, 17], [-5, 15], [-2.5, 19], [0.5, 16], [3, 20], [5.5, 15.5], [8.5, 18], [11, 13.5]]
      .map(
        ([x, h]) =>
          `<path d="M${(x * 0.35).toFixed(1)}-3L${x} ${-h + 5}" stroke="${c.tige}" stroke-width=".9"/><ellipse cx="${x}" cy="${-h + 2}" rx="1.7" ry="4.2" fill="${c.fl}"/>` +
          semis([[x - 0.8, -h + 0.4], [x + 0.8, -h + 2.2], [x - 0.6, -h + 4]], 0.7, c.fl2)
      )
      .join('') +
    `<path d="M-9-3q2-4 4 0M-2-3q2-5 4 0M5-3q2-4 4 0" stroke="${c.tige}" stroke-width="1.2" fill="none"/>`,
  fauteuilOsier: c =>
    sh(13) +
    `<path d="M-8-5l-2.5 5M8-5l2.5 5" stroke="${c.osier2}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M-12.5-6q-4-19 12.5-21 16.5 2 12.5 21z" fill="${c.osier}"/>` +
    [-10, -5, 0, 5, 10].map(x => `<path d="M0-6L${x * 1.15} ${-24 + Math.abs(x) * 0.55}" stroke="${c.osier2}" stroke-width=".7"/>`).join('') +
    `<path d="M-10-10q10-13 20 0M-6.5-13q6.5-8 13 0" stroke="${c.osier2}" stroke-width=".8" fill="none"/>` +
    `<path d="M-12.5-6q-4-19 12.5-21 16.5 2 12.5 21" stroke="${c.osier2}" stroke-width="1.2" fill="none"/>` +
    `<ellipse cx="0" cy="-14.5" rx="6.5" ry="4.6" fill="${c.coussin}"/><path d="M-13-6h26q0 3-2.5 4.4h-21q-2.5-1.4-2.5-4.4z" fill="${c.osier2}"/><ellipse cx="0" cy="-7" rx="10" ry="3" fill="${c.coussin}"/>` +
    reflet(-3, -16, 2.4, 1) +
    (c.flocons ? flocon(-2.5, -14.5, 1.5, c.flocons) + flocon(3, -13.5, 1.2, c.flocons) + flocon(-5, -7, 1.2, c.flocons) + flocon(4.5, -7.2, 1.2, c.flocons) : ''),
  tipi: c =>
    sh(15) +
    `<path d="M-4.5-35l5 8M4.5-35l-5 8M0-36v8" stroke="${c.perche}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="M-15 0L0-28 15 0z" fill="${c.toile}"/>` +
    (c.arc ? c.arc.map((col, i) => bande(28, 15, -28 + i * 5.6, -28 + (i + 1) * 5.6, col)).join('') : '') +
    (c.rayure ? [[-21, -17], [-12, -8], [-3, 0]].map(([a, b]) => bande(28, 15, a, b, c.rayure)).join('') : '') +
    `<path d="M0-28L15 0H7z" fill="#000" opacity=".08"/>` +
    `<path d="M-5.5 0L0-13 5.5 0z" fill="${c.porte}"/><path d="M0-13L5.5 0H2.6z" fill="${c.toile}" opacity=".9"/>` +
    (c.etoiles ? [[-6, -8, 1.6], [7, -15, 1.4], [-2, -20, 1.3], [9, -5, 1.3], [-9, -3, 1.2]].map(([x, y, r]) => etoile(x, y, r, c.etoiles)).join('') : ''),
  bainOiseaux: c =>
    sh(10) +
    `<path d="M-7.5 0q0-3.5 3-3.5h9q3 0 3 3.5z" fill="${c.pierre2}"/><path d="M-2.6-3.5l-1.2-9h7.6l-1.2 9z" fill="${c.pierre}"/>` +
    `<path d="M-13.5-14q1 5.5 13.5 6 12.5-.5 13.5-6z" fill="${c.pierre}"/><ellipse cx="0" cy="-14" rx="13.5" ry="3.4" fill="${c.pierre2}"/><ellipse cx="0" cy="-14.3" rx="11.4" ry="2.4" fill="#8fd0e8"/>` +
    reflet(-4, -14.6, 3, 0.7) +
    (c.mousse
      ? `<path d="M-13.6-14.2q-.4 3.4 3 5.2 1.6-1.8 4-.6 2.6-2 5.2-.2 2.4-1.6 4.6 0 2.4-1.4 4-.2 3-1.8 2.4-4.2-1.4 1.6-4.4 1.6-2 1.4-5.4 1-3 1-6.6-.2-3.4.4-6.8-2.4z" fill="${c.mousse}"/>` +
        `<path d="M-13.6-14.6q2-3 6-2.6 3-1.2 6-.2 3-1.2 6 0 4-.6 5.2 2.4-3-1.2-6.4-.6-3.6-.8-6.2.2-3.2-.6-6.4.4-2.8-.4-4.2.4z" fill="${c.mousse}"/>` +
        mousseSur(c, 0, -2.2, 7.2, 2.6, 4) +
        `<path d="M-2.4-6q1.6-2 2.6 0 1.4-1.6 2.4.4l-.3 2.4q-1.2-1-2.2 0-1.2-1.2-2.2 0z" fill="${c.mousse}"/>` +
        semis([[-9, -10.6], [-3, -9.6], [4, -9.8], [10, -11.2], [-6, -16], [6, -15.8]], 0.7, c.mousse2)
      : '') +
    paillettes(c, [[-8, -11], [7, -10], [0, -6], [3, -1.5]]),
  sapin: c =>
    sh(12) +
    `<rect x="-2" y="-6" width="4" height="6" fill="#8a6a4a"/>` +
    [[-5, 13, 14], [-13, 11, 13], [-21, 8.8, 12.5], [-29, 6.4, 12.5]]
      .map(
        ([y, w, h]) =>
          `<path d="M${-w} ${y}L0 ${y - h}L${w} ${y}Q${w / 2} ${y + 2.2} 0 ${y}Q${-w / 2} ${y + 2.2} ${-w} ${y}z" fill="${c.vert}"/><path d="M0 ${y - h}L${w} ${y}Q${w / 2} ${y + 2.2} 0 ${y}z" fill="${c.vert2}"/>` +
          (c.neige ? `<path d="M${-w * 0.45} ${y - h * 0.55}L0 ${y - h}L${w * 0.45} ${y - h * 0.55}Q${w * 0.22} ${y - h * 0.45} 0 ${y - h * 0.55}Q${-w * 0.22} ${y - h * 0.45} ${-w * 0.45} ${y - h * 0.55}z" fill="${c.neige}"/>` : '')
      )
      .join('') +
    (c.boules ? semis([[-8, -7], [6, -8.5], [-1, -11], [-6, -16], [5, -17], [-3, -24], [3, -26], [0, -32]], 1.4, c.boules) : '') +
    paillettes(c, [[-7, -9], [5, -14], [-3, -19], [4, -25], [-1, -33]]),
  saule: c =>
    sh(18) +
    [[-11, -29, 8], [11, -29, 8], [-5, -35, 8.5], [5, -35, 8.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.f2}"/>`).join('') +
    [-16, -13, -10, -7, 7, 10, 13, 16]
      .map((x, i) => `<path d="M${x}-28Q${(x * 1.18).toFixed(1)}-17 ${(x * 1.12).toFixed(1)} ${-4 - (i % 3) * 2.4}" stroke="${c.f2}" stroke-width="3" stroke-linecap="round" fill="none"/>`)
      .join('') +
    `<path d="M-3 0q1.5-12-1.4-26h8.8q-2.9 14 1.4 26z" fill="${c.tronc}"/><path d="M-1-20q-4-4-7-5M2-22q4-3 7-3" stroke="${c.tronc}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    [[0, -38, 7], [-8, -33, 6.4], [8, -33, 6.4], [-13, -27, 5], [13, -27, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.f}"/>`).join('') +
    [-14.5, -11, -7.6, 7.6, 11, 14.5]
      .map((x, i) => `<path d="M${x}-26Q${(x * 1.14).toFixed(1)}-15 ${(x * 1.06).toFixed(1)} ${-7 - (i % 2) * 3}" stroke="${c.f}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`)
      .join('') +
    `<ellipse cx="-4" cy="-40" rx="3.6" ry="1.6" fill="#fff" opacity=".25"/>` +
    (c.fleurs ? semis([[-15, -16], [-10, -11], [-17, -9], [10, -13], [16, -10], [-4, -38], [5, -36], [-10, -31], [11, -30], [17, -19], [0, -32]], 1.3, c.fleurs) : ''),
  roulotte: c =>
    sh(20) +
    `<path d="M17-9l7 4" stroke="#8a6a4a" stroke-width="1.6" stroke-linecap="round"/><rect x="9" y="-34" width="3" height="7" fill="#6f6670"/>` +
    `<rect x="-17" y="-25" width="34" height="18" rx="2" fill="${c.corps}"/><path d="M-17-10h34" stroke="${c.toit}" stroke-width="1.2"/>` +
    `<path d="M-19.5-24q19.5-15 39 0z" fill="${c.toit}"/><path d="M-19.5-24h39" stroke="${c.corps2}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<rect x="-13" y="-22" width="7.5" height="15" rx="3.75" fill="${c.corps2}"/><circle cx="-7.4" cy="-14" r=".8" fill="#f6bc34"/>` +
    `<rect x="2" y="-21" width="10" height="7.5" rx="3.75" fill="#bfefe1" stroke="${c.toit}" stroke-width="1.4"/><path d="M7-21v7.5" stroke="${c.toit}" stroke-width=".9"/>` +
    `<path d="M-14-7h9v2h-9zM-13-5h7v2h-7z" fill="#8a6a4a"/>` +
    [-9, 11]
      .map(
        x =>
          `<circle cx="${x}" cy="-5" r="5" fill="${c.roue}" stroke="${c.corps2}" stroke-width="1.2"/><path d="M${x - 4} -5h8M${x} -9v8M${x - 2.8} -7.8l5.6 5.6M${x + 2.8} -7.8l-5.6 5.6" stroke="${c.corps2}" stroke-width=".8"/><circle cx="${x}" cy="-5" r="1.2" fill="${c.corps2}"/>`
      )
      .join('') +
    semis([[-14, -30], [-4, -33], [6, -33], [15, -28]], 0.9, c.corps),
// Sous la mer.
  lanterneEtoile: c =>
    `<circle cx="0" cy="-15" r="11" fill="${c.etoile}" opacity=".25"/>` +
    ombreMer(6) +
    `<rect x="-3.5" y="-2" width="7" height="2" rx="1" fill="${c.cadre}"/><rect x="-.8" y="-9" width="1.6" height="7" fill="${c.cadre}"/>` +
    etoile(0, -15.5, 8, c.etoile2) +
    etoile(0, -15.5, 6.6, c.etoile) +
    etoile(0, -15.5, 3.2, c.coeur) +
    reflet(-2.4, -18, 1.2, 0.8),
  pierresEmpilees: c =>
    ombreMer(10, 2.4) +
    [[0, -2.8, 9, 3, c.p1], [0.6, -7.6, 7, 2.6, c.p2], [-0.4, -11.8, 5.2, 2.2, c.p3], [0.4, -15.4, 3.4, 1.8, c.p1]]
      .map(([x, y, rx, ry, col]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"/>${reflet(x - rx * 0.35, y - ry * 0.4, rx * 0.3, 0.6)}`)
      .join('') +
    paillettes(c, [[-5, -3], [4, -8], [-2, -12], [1, -15.5]]),
  conque: c =>
    ombreMer(14, 2.6) +
    `<path d="M-17-7L1-14Q13-15 15-6Q15 1 7 1H-1Q-9 0-17-7z" fill="${c.fond}"/>` +
    `<path d="M-13-8.4l3 6M-8.6-10.2l3.4 8M-4-11.8l3 10.6" stroke="${c.strie}" stroke-width="1" fill="none" stroke-linecap="round"/>` +
    semis([[-10.6, -10.6], [-6, -12.6], [-1.4, -14.2], [3.4, -14.8]], 1.2, c.fond) +
    `<path d="M3-12Q17-16 17-3Q12 3 3-1Q7-6 3-12z" fill="${c.interieur}"/><path d="M5-10Q12-11 13-4" stroke="#fff" stroke-width=".8" fill="none" opacity=".6"/>` +
    reflet(-6, -8.4, 2.4, 0.8) +
    paillettes(c, [[-10, -6], [-3, -8], [-6, -3]]),
  ballon: c => {
    const A = c.arc || [c.b, c.bande, c.b, c.bande, c.b],
      quartier = (a, b, col) => `<path d="M0-17Q${a}-8.5 0 0Q${b}-8.5 0-17z" fill="${col}"/>`;
    return (
      ombreMer(8, 2) +
      `<circle cx="0" cy="-8.5" r="8.5" fill="${A[4]}"/><path d="M0-17A8.5 8.5 0 0 0 0 0Q-7-8.5 0-17z" fill="${A[0]}"/>` +
      quartier(-7, -2.6, A[1]) +
      quartier(-2.6, 2.6, A[2]) +
      quartier(2.6, 7, A[3]) +
      `<ellipse cx="0" cy="-16.2" rx="1.8" ry="1" fill="#fffdf9" stroke="${c.b}" stroke-width=".5"/>` +
      `<path d="M-4.6-13.4q-2 2.4-2 5.6" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".55"/>` +
      paillettes(c, [[-5, -9], [4.6, -6], [1, -13], [-2, -4]])
    );
  },
  geyser: c =>
    `<path d="M-3.4-6Q-6-20-2-34h4Q6-20 3.4-6z" fill="${c.bulle}" opacity=".25"/>` +
    ombreMer(12, 2.4) +
    `<path d="M-12 0q4-6.4 12-6.4T12 0z" fill="#d8bd84"/><ellipse cx="0" cy="-5.8" rx="4.6" ry="1.4" fill="#b89a5f"/>` +
    [[0, -9, 2.6], [-2.6, -13, 2], [2.6, -15, 2.4], [-1, -19.4, 3], [2.4, -23.4, 1.8], [-2.6, -25.6, 2.2], [0.8, -29.4, 2.6], [-1.6, -33, 1.6], [2, -34.6, 1.8]]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.bulle}" fill-opacity=".45" stroke="${c.bord}" stroke-width=".8"/>` +
          (c.irise ? `<path d="M${x - r * 0.6} ${y + r * 0.3}q${r * 0.6} ${r * 0.5} ${r * 1.2} 0" stroke="${c.irise}" stroke-width=".6" fill="none"/>` : '') +
          `<circle cx="${(x - r * 0.35).toFixed(2)}" cy="${(y - r * 0.35).toFixed(2)}" r="${(r * 0.3).toFixed(2)}" fill="#fff"/>`
      )
      .join(''),
  hamac: c =>
    lueur(c, 0, -10, 20, 10) +
    ombreMer(25, 3.2) +
    `<path d="M-25 0q-2-15 4-19 6-2 8.5 5 2 7 1 14z" fill="#8e98a3"/><path d="M25 0q2-15-4-19-6-2-8.5 5-2 7-1 14z" fill="#8e98a3"/>` +
    `<path d="M-22-15q2-3 6-1.6M17-16.6q4-1.4 5 1.6" stroke="#b3bcc5" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    `<path d="M-15-15Q0 7 15-15Q0-3-15-15z" fill="${c.c}"/>` +
    `<path d="M-12-10.6Q0 1 12-10.6M-13.6-12.8Q0-1 13.6-12.8" stroke="${c.c2}" stroke-width=".9" fill="none"/>` +
    [-9, -4.5, 0, 4.5, 9].map(x => `<path d="M${x} ${(-8.6 + (x * x) / 14).toFixed(1)}l0 ${(5 - (x * x) / 30).toFixed(1)}" stroke="${c.c2}" stroke-width=".8"/>`).join('') +
    `<path d="M-15-15l-2.4-2M15-15l2.4-2" stroke="${c.c2}" stroke-width="1.6" stroke-linecap="round"/>` +
    semis([[-15.5, -12.5], [15.5, -12.5], [-9, -5], [9, -5], [0, -3]], 1, c.c2),
  statueTortue: c =>
    ombreMer(13, 2.6) +
    `<rect x="-12" y="-4.5" width="24" height="4.5" rx="1.2" fill="${c.pierre2}"/>` +
    `<ellipse cx="-9" cy="-5.6" rx="4.2" ry="1.8" fill="${c.pierre2}"/><ellipse cx="8" cy="-5.6" rx="4.2" ry="1.8" fill="${c.pierre2}"/>` +
    `<path d="M7-8q3-2 5.4-5" stroke="${c.pierre}" stroke-width="3.4" stroke-linecap="round"/><circle cx="13" cy="-13" r="4.2" fill="${c.pierre}"/>` +
    `<path d="M-11.5-5.6q0-13 11.5-13 11.5 0 11.5 13z" fill="${c.pierre}"/>` +
    (c.mousse ? mousseSur(c, -0.6, -11, 9.6, 7.4, 5) : '') +
    `<path d="M-4-14.4l4-1.6 4 1.6v4.2l-4 1.6-4-1.6zM-4-10.2l-5.6 2.6M4-10.2l5.6 2.6M-4-14.4l-3.6-1.8M4-14.4l3.6-1.8M0-16v-2.4" stroke="${c.pierre2}" stroke-width=".9" fill="none"/>` +
    `<path d="M-11.5-5.6h23" stroke="${c.pierre2}" stroke-width="1.4"/>` +
    `<path d="M12.2-14.4q1-1.1 2 0" stroke="#3a2f3f" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M12.6-11.4q1.4 1.1 2.8-.2" stroke="#3a2f3f" stroke-width=".8" fill="none" stroke-linecap="round"/>` +
    reflet(-4, -15.6, 2.6, 1) +
    (c.mousse ? mousseSur(c, -6, -3.6, 6, 1.6, 3) + mousseSur(c, 7, -3.6, 5, 1.4, 3) : '') +
    paillettes(c, [[-6, -10], [5, -13], [13, -14], [0, -2.4]]),
  laminaire: c =>
    lueur(c, 0, -26, 16, 28) +
    ombreMer(8, 2) +
    `<path d="M-5 0q1.5-3.4 5-3.4T5 0" stroke="${c.c2}" stroke-width="1.8" fill="none"/>` +
    `<path d="M0-3Q-3-17 1-29T-1-50" stroke="${c.c2}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    [[-9, 1, -1.4], [-16, -1, 0.6], [-23, 1, 1], [-30, -1, 0.6], [-37, 1, -0.6], [-44, -1, -1]]
      .map(
        ([y, s, x]) =>
          `<path d="M${x} ${y}Q${x + s * 13} ${y - 1} ${x + s * 15} ${y - 15}Q${x + s * 4} ${y - 12} ${x} ${y}z" fill="${c.c}"/><path d="M${x} ${y}Q${x + s * 9} ${y - 3} ${x + s * 14} ${y - 13}" stroke="${c.c2}" stroke-width=".6" fill="none"/><circle cx="${x + s * 1.2}" cy="${y - 0.8}" r="1.3" fill="${c.c2}"/>`
      )
      .join('') +
    `<path d="M-1-50q-5-6 1-14 5 7-1 14z" fill="${c.c}"/>`,
  grotte: c =>
    ombreMer(26, 4) +
    `<path d="M-26 0Q-29-16-18-26Q-8-33 2-30Q14-27 20-15Q24-7 22 0z" fill="${c.pierre}"/>` +
    `<path d="M-15-24q8-6 17-4M7-26q8 3 12 10M-22-10q-1-5 1-9" stroke="${c.pierre2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    `<path d="M-11 0q0-16 11-16T11 0z" fill="#2c4a55"/><path d="M-7 0q0-11 7-11T7 0z" fill="#1f3a44"/>` +
    `<ellipse cx="-9" cy="-.6" rx="3" ry="1.6" fill="${c.pierre2}"/><ellipse cx="8.6" cy="-.8" rx="2.4" ry="1.4" fill="${c.pierre2}"/><ellipse cx="-12.6" cy="-.4" rx="1.6" ry="1" fill="${c.pierre}"/>` +
    `<path d="M16 0q-2-6 0-11M18.6 0q2-5 0-9" stroke="#3fa66b" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    (c.mousse ? mousseSur(c, -2, -17, 22.4, 13.4, 7) + mousseSur(c, -21, -3, 5, 4, 3) : '') +
    paillettes(c, [[-18, -14], [-6, -24], [12, -19], [18, -7], [-20, -5]]),
  chateauEngl: c =>
    ombreMer(22, 3.4) +
    `<rect x="-20" y="-24" width="8" height="24" fill="${c.pierre}"/><rect x="12" y="-24" width="8" height="24" fill="${c.pierre}"/>` +
    `<rect x="-13" y="-15" width="26" height="15" fill="${c.pierre}"/><path d="M-13-15v-2.4h3.2v2.4h3.2v-2.4h3.2v2.4h6.8v-2.4h3.2v2.4h3.2v-2.4h3.2v2.4z" fill="${c.pierre}"/>` +
    `<rect x="-5.5" y="-33" width="11" height="18" fill="${c.pierre}"/>` +
    `<path d="M16-24h4V0h-4zM2.5-33h3v18h-3z" fill="${c.pierre2}" opacity=".7"/>` +
    `<path d="M-21.5-24l5.5-10 5.5 10zM10.5-24l5.5-10 5.5 10zM-7-33l7-13 7 13z" fill="${c.toit}"/>` +
    `<path d="M0-46v-5" stroke="${c.pierre2}" stroke-width=".8"/><path d="M0-51l4.4 1.4L0-48.2z" fill="${c.toit}"/>` +
    `<path d="M-3.6 0v-6.4q3.6-4.4 7.2 0V0z" fill="#2c4a55"/>` +
    [[-16, -18], [16, -18], [0, -27], [-8.5, -10], [8.5, -10]].map(([x, y]) => `<path d="M${x - 1.4} ${y + 3}v-2.4q1.4-2 2.8 0v2.4z" fill="#2c4a55"/>`).join('') +
    `<path d="M-22 0q-3-5 0-9t0-8M22 0q3-5 0-9" stroke="#3fa66b" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    paillettes(c, [[-16, -8], [4, -22], [15, -12], [-2, -38], [-9, -4]]),
  // Le pommier de la Boutique, aussi dans le fond du verger (ZONES) : l'arbre et ses pommes.
  pommier: c => ART.arbre(c) + semis([[-5, -24], [5, -27], [7, -17], [-7, -15], [1, -19]], 2.2, c.pomme),
  tuft: () =>
    `<path d="M-3 0q-2-5 0-9M0 0q2-6 0-11M3 0q2-4 0-7" stroke="#4fae78" stroke-width="2" fill="none" stroke-linecap="round"/>`
};
// Couleurs de la carte avivées par la charte (CARTE_SAT, data.js) : chaque couleur d'un dessin de la carte (sol, ciel,
// collines, prairie, lagon, sable, décors, teinte de l'heure) passe par sat ; les animaux gardent leur robe.
const sat = h => (CARTE_SAT === 1 ? h : h.replace(/#[0-9a-f]{6}\b/gi, c => sature(c, CARTE_SAT)));
// Petits ronds d'une couleur aux points P (fleurs d'un arbre ou d'un buisson, lumières d'une guirlande, paillettes…).
const semis = (P, r, c) => P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
// Teinte c d'un décor (COULEURS_DECOR, data.js ; la première par défaut, comme une robe) ; un décor sans couleurs
// (paliers, cadeaux des lieux) n'en a pas.
const teinteDecor = (t, c) => {
  const T = COULEURS_DECOR[t];
  return T && (T[c || 0] || T[0]);
};
// Les six morceaux du chemin de pierres (CHEMINS, data.js).
Object.keys(CHEMINS).forEach(t => (ART[t] = CHEMIN(CHEMINS[t])));
// Sans teinte donnée (soirée, bascule, fonds des lieux), un décor a sa première couleur.
// Un objet d'un lot pas encore sorti (LOTS, data.js) peut ne pas encore avoir de dessin.
Object.keys(COULEURS_DECOR).forEach(t => {
  const dessin = ART[t];
  if (dessin) ART[t] = teinte => dessin(teinte || teinteDecor(t));
});
// Un décor dessiné dans sa couleur c (indice, la première par défaut), aux couleurs de la charte (carte, boutique, sac).
const decorArt = (t, c) => sat(ART[t](teinteDecor(t, c)));
// Ciel selon l'heure (SKY, data.js) : couleurs du haut et du bas, mélangées entre deux repères.
function skyAt(h) {
  let i = 0;
  while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++;
  const [h0, a0, b0] = SKY[i],
    [h1, a1, b1] = SKY[i + 1],
    t = (h - h0) / (h1 - h0);
  return [mix(a0, a1, t), mix(b0, b1, t)];
}
const hourNow = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};
const isNight = h => h < 6 || h >= 21.5;
// Ciel jusqu'à l'horizon hz : dégradé, soleil (ou lune et étoiles) qui monte puis descend, deux nuages.
function sky(hz, h = hourNow()) {
  const [top, bot] = skyAt(h),
    night = isNight(h),
    y0 = -VB.t,
    p = night ? ((h + 2.5) % 24) / 8.5 : (h - 6) / 15.5,
    ax = 30 + 300 * p,
    ay = y0 + 24 + (1 - 4 * p * (1 - p)) * Math.max(0, VB.t + hz - 60),
    r = rnd(4);
  const star = night
    ? Array.from(
        { length: 14 },
        () =>
          `<circle cx="${(r() * 360).toFixed(0)}" cy="${(y0 + r() * (VB.t + hz - 10)).toFixed(0)}" r="${(0.6 + r() * 0.8).toFixed(1)}" fill="#fff" opacity=".8"/>`
      ).join('')
    : '';
  const astre = night
    ? `<circle cx="${ax}" cy="${ay}" r="11" fill="#f4f1e6"/><circle cx="${ax + 5}" cy="${ay - 3}" r="9" fill="${top}"/>`
    : `<circle cx="${ax}" cy="${ay}" r="22" fill="#fff" opacity=".35"/><circle cx="${ax}" cy="${ay}" r="14" fill="${CARTE.soleil}" opacity=".9"/>`;
  const cloud = (x, y, k) =>
    `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity="${night ? 0.15 : 0.75}"><ellipse cx="0" cy="0" rx="22" ry="8"/><ellipse cx="-9" cy="-5" rx="10" ry="8"/><ellipse cx="8" cy="-7" rx="12" ry="10"/></g>`;
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect x="0" y="${y0}" width="360" height="${VB.t + hz + 10}" fill="url(#sky)"/>${star}${astre}${VB.t > 60 ? cloud(80, y0 + VB.t * 0.45, 1) + cloud(270, y0 + VB.t * 0.7, 0.8) : ''}`;
}
// Teinte de l'heure posée sur tout le monde (doré le soir, bleuté la nuit), sans gêner les touchers.
const tint = (h = hourNow()) => {
  return sat(`<rect x="0" y="${-VB.t}" width="360" height="${300 + VB.t + VB.b}" fill="${skyAt(h)[1]}" opacity="${isNight(h) ? 0.22 : 0.08}" pointer-events="none"/>`);
};
// Textures douces : brins d'herbe (couleur de la zone), grains de sable.
const TEX = {
  grass: c =>
    `<pattern id="grass" width="26" height="20" patternUnits="userSpaceOnUse"><path d="M4 15q1-5 2 0M15 6q1-4 2 0M20 18q1-4 2 0" stroke="${c}" stroke-width="1.1" fill="none" stroke-linecap="round"/></pattern>`,
  sand: '<pattern id="sand" width="18" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".8" fill="#c9a96a"/><circle cx="12" cy="9" r=".7" fill="#fff" opacity=".7"/><circle cx="15" cy="2" r=".6" fill="#b8975a"/></pattern>'
};
// Décor de fond d'une zone (ZONES[].fond, data.js) : dessins posés derrière tout le reste.
const fondDe = Z => Z.fond.map(([t, x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${ART[t]()}</g>`).join('');
// Sol d'une zone terrestre (indice i dans S.zones) : ses couleurs, son décor de fond ; verdissement à chaque journée
// enregistrée (rattrapage compris), plein au bout de 14.
function groundFarm(i, h) {
  const Z = typeZone(S.zones[i]),
    P = Z.sol,
    g = greenOf(S, i),
    r = rnd(7),
    yb = 300 + VB.b;
  let auto = '';
  const n = Math.floor(g * (22 + ROAM / 10));
  for (let i = 0; i < n; i++) {
    const x = 20 + r() * 320,
      y = 60 + r() * (230 + ROAM);
    if (inFarm(x, y, 0.95)) auto += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${ART.touffe()}</g>`;
  }
  const f = g > 0.3 ? Math.floor((g - 0.3) * (16 + ROAM / 15)) : 0,
    r2 = rnd(3);
  for (let i = 0; i < f; i++) {
    const x = 30 + r2() * 300,
      y = 70 + r2() * (210 + ROAM);
    if (inFarm(x, y, 0.9))
      auto += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.7)">${ART.fleurs()}</g>`;
  }
  const cracks = `<g stroke="${CARTE.fissure}" stroke-width="1.2" fill="none" opacity="${((1 - g) * 0.8).toFixed(2)}" stroke-linecap="round"><path d="M70 140l12 6 6-8 10 5"/><path d="M230 200l8-7 10 3 4-9"/><path d="M150 250l9 3 5-6"/><path d="M280 110l-6 8 7 6"/><path d="M40 240l10-4 4 7"/></g>`;
  const [h1, h2] = P.colline.map(c => mix(c[0], c[1], g)),
    hills = `<path d="M0 14q60-30 130-6t110-4 120 6V40H0z" fill="${h1}"/><path d="M0 26q70-16 150-2t210-6V44H0z" fill="${h2}"/>`;
  return `<defs>${TEX.grass(P.herbe)}</defs>${sky(20, h)}${hills}<rect y="30" width="360" height="${yb - 30}" fill="${mix(...P.pre, g)}"/><rect y="150" width="360" height="${yb - 150}" fill="${mix(...P.pre2, g)}" opacity=".6"/><rect y="30" width="360" height="${yb - 30}" fill="url(#grass)" opacity="${(0.2 + g * 0.25).toFixed(2)}"/>${cracks}${fondDe(Z)}${auto}`;
}
// Fond d'une zone marine (indice i dans S.zones) : mer, sable, décor de fond, verdissement.
function groundSea(i, h) {
  const Z = typeZone(S.zones[i]),
    P = Z.sol,
    g = greenOf(S, i),
    r = rnd(11),
    yb = 300 + VB.b;
  let auto = '';
  const n = Math.floor(g * 12);
  for (let i = 0; i < n; i++) {
    const x = 30 + r() * 300,
      y = 250 + r() * 30;
    auto += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${ART.tuft()}</g>`;
  }
  const k = g > 0.35 ? Math.floor((g - 0.35) * 8) : 0,
    r2 = rnd(5);
  for (let i = 0; i < k; i++) {
    const x = 40 + r2() * 280,
      y = 255 + r2() * 22;
    auto += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.6)">${ART.corail()}</g>`;
  }
  const rays = [60, 130, 210, 290]
    .map(x => `<path d="M${x} 0l24 0-40 230-24 0z" fill="#fff" opacity="${(g * 0.12).toFixed(2)}"/>`)
    .join('');
  // Eau du lagon (finitions du 19/12) : turquoise lumineux en surface qui fonce vers le fond, lueur du soleil, reflets qui
  // ondulent et quelques bulles, plus vifs à mesure que le lieu embellit.
  const reflets = `<pattern id="reflets" width="90" height="46" patternUnits="userSpaceOnUse"><path d="M4 12q10-8 20 0t20 0M50 30q10-8 20 0t20 0M-6 38q8-6 16 0M30 4q8-6 16 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></pattern>`,
    bulles = [
      [46, 205, 3.2],
      [53, 180, 2.2],
      [48, 158, 1.5],
      [302, 216, 3],
      [309, 192, 2],
      [300, 170, 1.4],
      [168, 130, 2],
      [175, 112, 1.3]
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.2" opacity="${(0.3 + g * 0.5).toFixed(2)}"/>`
      )
      .join('');
  return `<defs>${TEX.sand}${reflets}<linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="250"><stop offset="0" stop-color="${mix(...P.mer[0], g)}"/><stop offset=".5" stop-color="${mix(...P.milieu, g)}"/><stop offset="1" stop-color="${mix(...P.mer[1], g)}"/></linearGradient><radialGradient id="lueur" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${sky(0, h)}<rect y="0" width="360" height="${yb}" fill="url(#sea)"/><rect y="0" width="360" height="240" fill="url(#lueur)" opacity="${g.toFixed(2)}"/><rect y="6" width="360" height="234" fill="url(#reflets)" opacity="${(g * 0.13).toFixed(2)}"/>${bulles}<path d="M0 1q22-5 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>${rays}<path d="M0 240q45-12 90-2t90 0 90-4 90 4V${yb}H0z" fill="${mix(...P.sable, g)}"/><path d="M0 240q45-12 90-2t90 0 90-4 90 4V${yb}H0z" fill="url(#sand)" opacity=".8"/><path d="M0 250q60-8 120 0t120-2 120 2" stroke="#fff" stroke-width="1" fill="none" opacity=".3"/>${fondDe(Z)}${auto}<rect y="0" width="360" height="${yb}" fill="${CARTE.voile}" opacity="${((1 - g) * 0.28).toFixed(2)}" pointer-events="none"/>`;
}

// Plusieurs dessins de carte dans la même page (cartes postales) : leurs identifiants (dégradés, motifs) suffixés x.
// Les dégradés communs des robes (DEGRADES, préfixe « leg- ») gardent leur nom : ils sont une seule fois dans la page.
const suffixeIds = (h, x) => h.replace(/ id="(?!leg-)([\w-]+)"/g, ` id="$1${x}"`).replace(/url\(#(?!leg-)([\w-]+)\)/g, `url(#$1${x})`);
// Dégradés communs à tous les dessins d'animaux (robes légendaires, halo ; fiche 01, temps 2) : posés une seule fois dans
// la page, la première fois qu'un dessin en a besoin (avecDegrades), et lus par url(#leg-…) partout où l'animal est
// dessiné. Préfixe « leg- » obligatoire.
const DEGRADES = [
  ['halo', 'radial', [[0, '#fff3c4', 0.95], [1, '#fff3c4', 0]]],
  ['nacre', '0 0 1 0', [[0, '#f9c9dc'], [0.5, '#eadcf5'], [1, '#c6def6']]],
  ['nacreVentre', '0 0 1 0', [[0, '#fff4f8'], [1, '#f1f7fd']]],
  ['opaleFin', '0 0 1 1', [[0, '#f9b8cf'], [0.35, '#ffe0a8'], [0.7, '#bfe8cf'], [1, '#bcd5f6']]]
];
const degradesSVG = () =>
  `<svg id="leg-degrades" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEGRADES.map(([id, axe, stops]) => {
    const st = stops.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}"${op < 1 ? ` stop-opacity="${op}"` : ''}/>`).join('');
    if (axe === 'radial') return `<radialGradient id="leg-${id}">${st}</radialGradient>`;
    const [x1, y1, x2, y2] = axe.split(' ');
    return `<linearGradient id="leg-${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st}</linearGradient>`;
  }).join('')}</defs></svg>`;
// Un dessin qui lit un dégradé commun (url(#leg-…)) : les dégradés sont posés dans la page s'ils n'y sont pas encore.
const avecDegrades = h => {
  if (h.includes('url(#leg-') && typeof document !== 'undefined' && !document.getElementById('leg-degrades'))
    document.body.insertAdjacentHTML('afterbegin', degradesSVG());
  return h;
};
// Les animaux dans ART, à côté des décors : ART[t](pose, robe, options), comme animalSVG.
Object.keys(MEMBRE).forEach(t => (ART[t] = (pose, robe, o) => animalSVG(t, pose, robe, o)));
// Un animal de la partie : sa robe (a.robe, facultatif : la robe par défaut sinon), sa pose sur la carte ; le compagnon
// porte son scaphandre dans le lagon, une fois celui-ci ouvert et nommé (scaphandre, regles.js).
// Cadre du compagnon dans sa bulle (fiche 24) : le même pour le chat et le chien, assis, avec ou sans scaphandre, et la
// place d'un chapeau au-dessus de la tête (vêtements, fiche 15) ; bas du dessin sur le bas du cadre.
const CADRE_BULLE = '-18.5 -31.5 34 34';
// Le compagnon porte ses vêtements (a.hab, fiche 26 B) partout où il est dessiné.
const artOf = (a, pose, o = {}) => animalSVG(membreDe(a), pose, a.robe, Object.assign({ casque: isComp(a) && scaphandre(S), hab: isComp(a) && a.hab }, o));
// Saut de joie (fiche 29, retours du 20/12) : l'ombre reste au sol (et rétrécit quand il monte : style.css, .saut), le
// corps posé sur la même ligne de sol que les autres poses (dessin « saute » descendu de 5), qui en part et y retombe.
const sautOf = (a, o = {}) => {
  const art = artOf(a, 'saute', o),
    m = art.match(/<ellipse[^>]*class="ombre"[^>]*\/>/);
  return `<g class="ombre-sol">${m ? m[0] : ''}</g><g transform="translate(0 5)"><g class="saut">${m ? art.replace(m[0], '') : art}</g></g>`;
};
// La robe d'un animal (couleurs, nom du catalogue), avec les retouches de son membre.
const robeAnimal = a => robeDe(membreDe(a), a.robe);
// Une robe du compagnon en petit carré de pelage (sa page « Sa robe », fiche 26) : sa couleur, ses motifs, ce qui se voit
// de son visage (points du siamois, tête noire, moitié rousse de l'écaille), un coin de plastron clair.
function carreRobe(r) {
  const id = 'ca' + ++nClip,
    motif = p => (p && p !== 'plastron' ? MOTIF[p](0, 0, 17, 11, r) : ''),
    m =
      motif(r.pat) +
      motif(r.pat2) +
      (r.head === 'points' ? `<rect x="-18" y="4" width="36" height="10" fill="${r.pt}"/>` : '') +
      (r.head === 'noire' ? `<rect x="-18" y="-14" width="36" height="9" fill="${r.sp}"/>` : '') +
      (r.head === 'ecaille' ? `<rect x="-18" y="-14" width="18" height="28" fill="${r.sp}" opacity=".9"/>` : '') +
      (r.head2 === 'sourcils' || (r.pat === 'plastron' && r.dark) || r.pat2 === 'plastron' ? `<path d="M6 14q2-8 12-9v9z" fill="${r.sp2}"/>` : '');
  return `<svg viewBox="-16 -12 32 24" aria-hidden="true"><clipPath id="${id}"><rect x="-16" y="-12" width="32" height="24" rx="6"/></clipPath><g clip-path="url(#${id})"><rect x="-16" y="-12" width="32" height="24" fill="${r.b}"/>${m}</g><rect x="-15.5" y="-11.5" width="31" height="23" rx="5.6" fill="none" stroke="${r.l}" stroke-width="1"/></svg>`;
}
// Icône d'une jauge : l'animal qui représente la catégorie (CATS.jg, data.js).
const gaugeIcon = c => ART[c.jg]();
const catIcon = c => ART[c.ico || c.subs[0].sp[0]]();
/* ================= cadeaux ================= */
function fireworks() {
  const cols = ['var(--accent)', 'var(--honey)', 'var(--second)', 'var(--accent-d)', '#7ab8e8'];
  let h = '';
  [
    [-26, -36, 0],
    [26, -40, 0.25],
    [0, -52, 0.5]
  ].forEach(([cx, cy, t], b) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2,
        r = 14 + (i % 3) * 3;
      h += `<circle class="p" cx="${cx}" cy="${cy}" r="1.6" style="fill:${cols[(i + b) % 5]};--dx:${(Math.cos(a) * r).toFixed(1)};--dy:${(Math.sin(a) * r).toFixed(1)};--t:${(1.5 + t).toFixed(2)}s"/>`;
    }
  });
  return h;
}
// La caisse de transport en bois de la découverte (maquettes validées le 4/12 ; la même sur terre et en mer) : planches,
// montants aux coins, traverse en écharpe, trous d'aération, poignée découpée ; le loquet (.chain) et son cadenas
// (.lock), qui tremble puis tombe, et la caisse (.cage) s'envole. Elle remue un peu avant « Libérer » (.secoue) ;
// caisse-pos la place au milieu du cadre (ecran-soiree.js). Hors de la caisse, rien ne trahit l'animal.
function caisse() {
  const [clair, moyen, fonce] = ['#E2B47A', '#C9955A', '#9C6A3A'],
    planche = y =>
      `<rect x="-19" y="${y}" width="38" height="8.4" rx="1" fill="${clair}" stroke="${fonce}" stroke-width=".5"/><path d="M-15 ${r2(y + 2.8)}h9M2 ${r2(y + 5.6)}h11M-8 ${r2(y + 6)}h5" stroke="${moyen}" stroke-width=".55" stroke-linecap="round"/>`,
    clou = (x, y) => `<circle cx="${x}" cy="${y}" r=".75" fill="#7d7468"/>`,
    montant = x => `<rect x="${x}" y="-41" width="5.4" height="43" rx="1.4" fill="${moyen}" stroke="${fonce}" stroke-width=".6"/>`;
  return `<g class="caisse-pos"><g class="secoue"><g class="cage"><ellipse cx="0" cy="2.6" rx="25" ry="2.6" fill="#3B362D" opacity=".14"/><rect x="-22" y="-41" width="44" height="43" rx="2.4" fill="#4a3424"/>${[-37, -27.6, -18.2, -8.8].map(planche).join('')}<g fill="#2e2018">${[-13, -6.5, 0, 6.5, 13]
    .map(x => `<rect x="${r2(x - 1.6)}" y="-35.2" width="3.2" height="4.2" rx="1.6"/>`)
    .join('')}</g><path d="M-17.5-1.5 17.5-36.5" stroke="${fonce}" stroke-width="6.4" stroke-linecap="round"/><path d="M-17.5-1.5 17.5-36.5" stroke="${moyen}" stroke-width="5" stroke-linecap="round"/><path d="M-12-8.5 8-28.5" stroke="${clair}" stroke-width=".7" stroke-linecap="round" opacity=".8"/><rect x="-24" y="-43" width="48" height="6" rx="2" fill="${moyen}" stroke="${fonce}" stroke-width=".6"/><rect x="-6" y="-41.4" width="12" height="2.8" rx="1.4" fill="#2e2018"/><rect x="-24" y="-1.4" width="48" height="5" rx="1.8" fill="${moyen}" stroke="${fonce}" stroke-width=".6"/>${montant(-24)}${montant(18.6)}${clou(-21.3, -39.6)}${clou(21.3, -39.6)}${clou(-21.3, 0.8)}${clou(21.3, 0.8)}${clou(-21.3, -20)}${clou(-15, -4)}${clou(15, -34)}</g><g class="chain"><rect x="16.4" y="-24" width="10" height="5.4" rx="1.2" fill="#9a958c" stroke="#6f6a62" stroke-width=".6"/>${clou(18.6, -21.3)}<g class="lock"><path d="M24-21.6v-2.6a2.6 2.6 0 0 1 5.2 0v2.6" stroke="#B9861A" stroke-width="1.4" fill="none"/><rect x="22.2" y="-21.8" width="8.8" height="7.4" rx="2" fill="#F6BC34" stroke="#B9861A" stroke-width=".6"/><circle cx="26.6" cy="-19" r=".9" fill="#7A5A10"/><path d="M26.6-18.6v1.6" stroke="#7A5A10" stroke-width=".7"/></g></g></g></g>`;
}
// Cérémonie : feu d'artifice autour d'un animal a (une arrivée de la soirée : arrivee, regles.js ; la caisse en option ;
// free = déjà libre). cache : l'animal reste invisible jusqu'à la libération. grand : l'écran d'une nouvelle arrivée
// (fiche 18) : l'animal deux fois plus grand.
const ceremony = (a, trap, free, cache, grand) =>
  `<div class="gift"><svg class="lib${free ? ' free' : ''}${cache ? ' hide' : ''}${grand ? ' grand' : ''}" id="lib" viewBox="${grand ? '-32 -50 64 56' : '-40 -60 80 66'}"><g>${fireworks()}</g><g class="ani">${artOf(a)}</g>${trap}</svg></div>`;
// Pictos de la fiche d'un animal (fiche 23) : un par caractère (clé : TRAITS[].n), un par nourriture (clé de FOOD), et
// ceux de la fiche (libération, robe, fiche de la race, information). Dessinés sur -12 -12 24 24, couleurs propres.
const PICTO = {
  caractere: {
    gourmandise: '<path d="M-9-1H9A9 9 0 0 1-9-1Z" fill="#F2A57C"/><path d="M-9-1H9" stroke="#D9825A" stroke-width="1.6" stroke-linecap="round"/><path d="M-3-4C-5-6-1-7-3-10M3-4C1-6 5-7 3-10" fill="none" stroke="#B9A58A" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="0" cy="8.6" rx="5" ry="1.2" fill="#D9825A"/>',
    'curiosité': '<circle cx="-2" cy="-2" r="6.5" fill="#DDF5EC" stroke="#3D8C7A" stroke-width="2.4"/><circle cx="-4" cy="-4" r="1.8" fill="#fff"/><path d="M3 3 9 9" stroke="#3D8C7A" stroke-width="3.4" stroke-linecap="round"/>',
    'grande sieste': '<path d="M2-9A8.5 8.5 0 1 0 9 3 6.8 6.8 0 0 1 2-9Z" fill="#F6BC34"/><path d="M4-9H8L4-5H8" fill="none" stroke="#7A86C2" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    aventure: '<path d="M-11 9-3-4 2 3 5-1 11 9Z" fill="#5FB866"/><path d="M-3-4-5.4 0H-.6Z" fill="#fff"/><path d="M5-1V-10" stroke="#6B6152" stroke-width="1.5" stroke-linecap="round"/><path d="M5-10 10-8.2 5-6.4Z" fill="#F2A57C"/>',
    'câlins': '<path d="M-2 9C-8 5-10 2-10-1-10-4-8-6-6-6-4.5-6-3-5-2-3.6-1-5 .5-6 2-6 4-6 6-4 6-1 6 2 4 5-2 9Z" fill="#ff7a8a"/><path d="M5 5C2 3 1 1.5 1 0 1-1.5 2-2.6 3.2-2.6 4-2.6 4.6-2.1 5-1.4 5.4-2.1 6-2.6 6.8-2.6 8-2.6 9-1.5 9 0 9 1.5 8 3 5 5Z" fill="#F2A57C" stroke="#FFFDF9" stroke-width="1.4"/>',
    'rêverie': '<path d="M-7 6A4.5 4.5 0 0 1-7.6-2.9 5.8 5.8 0 0 1 3.4-4.4 4.6 4.6 0 0 1 7.6 6Z" fill="#BFEFE1" stroke="#7FC8B4" stroke-width="1.4"/><path d="M5-11 6.2-8 9.4-7.8 7-5.8 7.8-2.7 5-4.4 2.2-2.7 3-5.8.6-7.8 3.8-8Z" fill="#F6BC34"/>',
    farces: '<path d="M-9 9-3-6 6 3Z" fill="#F2A57C"/><path d="M-6.5 2.5 1-1.4M-7.8 6 3.6 1" stroke="#FFFDF9" stroke-width="1.4"/><circle cx="4" cy="-8" r="1.6" fill="#5FB866"/><circle cx="9" cy="-4" r="1.6" fill="#ff7a8a"/><circle cx="8.5" cy="-10" r="1.3" fill="#F6BC34"/><path d="M1-3C2-6 4-4 5-7" fill="none" stroke="#7A86C2" stroke-width="1.4" stroke-linecap="round"/>'
  },
  nourriture: {
    graines: '<path d="M0 11V-6" stroke="#C49A4E" stroke-width="1.8" stroke-linecap="round"/><g fill="#E8C27A" stroke="#C49A4E" stroke-width="1"><ellipse cx="-3" cy="-6" rx="2.2" ry="3.4" transform="rotate(-25 -3 -6)"/><ellipse cx="3" cy="-6" rx="2.2" ry="3.4" transform="rotate(25 3 -6)"/><ellipse cx="-3" cy="-1" rx="2.2" ry="3.4" transform="rotate(-25 -3 -1)"/><ellipse cx="3" cy="-1" rx="2.2" ry="3.4" transform="rotate(25 3 -1)"/><ellipse cx="-3" cy="4" rx="2.2" ry="3.4" transform="rotate(-25 -3 4)"/><ellipse cx="3" cy="4" rx="2.2" ry="3.4" transform="rotate(25 3 4)"/><ellipse cx="0" cy="-10" rx="2" ry="3"/></g>',
    pommes: '<path d="M0-4C-3-7-10-6-10 1-10 7-5 10-2.5 9.4-1 9-1 9 0 9 1 9 1 9 2.5 9.4 5 10 10 7 10 1 10-6 3-7 0-4Z" fill="#ff6b5e"/><path d="M0-4C0-7 .5-8.5 2-10" stroke="#8A6A4A" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M1.5-7.5C4-10.5 8-9.5 8.5-8.5 6-6 3-6.5 1.5-7.5Z" fill="#5FB866"/><ellipse cx="-5" cy="-1" rx="1.6" ry="2.6" fill="#fff" opacity=".45"/>',
    trefle: '<g transform="translate(0 1.6) scale(.92)"><g fill="#5FB866"><circle cx="-4" cy="-3" r="4"/><circle cx="4" cy="-3" r="4"/><circle cx="0" cy="-8.5" r="4"/><circle cx="0" cy="-4.6" r="3.2"/></g><path d="M0-3C0 0 .5 3 2.5 6" stroke="#3E8E47" stroke-width="2" stroke-linecap="round" fill="none"/></g>',
    foin: '<circle cx="0" cy="1" r="9.5" fill="#E6CF72" stroke="#C9AE4C" stroke-width="1.3"/><path d="M0 1m-6.5 0a6.5 6.5 0 1 1 6.5 6.5M0 1m-3.5 0a3.5 3.5 0 1 1 3.5 3.5" fill="none" stroke="#B5853A" stroke-width="1.5" stroke-linecap="round"/><path d="M-6-8.5-4-6.5M7-7 5-5.5M9.3 3 7 2.6" stroke="#C9AE4C" stroke-width="1.3" stroke-linecap="round"/>',
    carottes: '<path d="M-6-3 6-3 0 11Z" fill="#ff9a3c" stroke-linejoin="round" stroke="#ff9a3c" stroke-width="2"/><path d="M-3 1H0M-1.5 5H1" stroke="#E07B22" stroke-width="1.3" stroke-linecap="round"/><path d="M0-3C-1-7-4-9-5-10M0-3C0-7 0-9 0-11M0-3C1-7 4-9 5-10" stroke="#5FB866" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
    baies: '<g fill="#b05ad9"><circle cx="-4" cy="2" r="4"/><circle cx="4" cy="2" r="4"/><circle cx="0" cy="7" r="4"/></g><g fill="#fff" opacity=".45"><circle cx="-5" cy="0.8" r="1.1"/><circle cx="3" cy="0.8" r="1.1"/></g><path d="M0-2C-1-6-5-8-8-8-6-5-3-3 0-2Z" fill="#5FB866"/><path d="M0-2C1-6 4-9 7-9" stroke="#3E8E47" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    pollen: '<g fill="#FFFDF9" stroke="#F2A57C" stroke-width="1.2"><circle cx="0" cy="-6" r="4"/><circle cx="5.7" cy="-1.8" r="4"/><circle cx="3.5" cy="4.9" r="4"/><circle cx="-3.5" cy="4.9" r="4"/><circle cx="-5.7" cy="-1.8" r="4"/></g><circle r="3.6" fill="#ffd34d"/>',
    flocons: '<g fill="#ffad5c" stroke="#E08A36" stroke-width="1.1"><path d="M-9-2C-8-6-3-6-2-3-3 1-8 1-9-2Z"/><path d="M1-7C3-10 8-9 8-5 6-2 2-3 1-7Z"/><path d="M-3 4C-1 1 4 2 4 6 2 9-2 9-3 4Z"/></g>',
    microalgues: '<path d="M0-10C4-4 8 0 8 4A8 8 0 0 1-8 4C-8 0-4-4 0-10Z" fill="#DDF5EC" stroke="#7fd8c9" stroke-width="1.4"/><g fill="#5FB866"><circle cx="-3.2" cy="2" r="1.8"/><circle cx="2.6" cy="0" r="1.5"/><circle cx="1" cy="5.6" r="1.9"/><circle cx="4.2" cy="4.4" r="1.2"/><circle cx="-1" cy="-2.6" r="1.2"/></g>',
    spiruline: '<path d="M-9 4C-9-4 1-6 1 0S-5 4-5 0" fill="none" stroke="#2F8C7A" stroke-width="3" stroke-linecap="round"/><path d="M-1 8C6 9 10 3 8-2S1-4 2 1" fill="none" stroke="#3fa66b" stroke-width="3" stroke-linecap="round"/>',
    laitue: '<path d="M0 10C-6 8-10 3-9-3-7-1-6-6-3-5-3-9 1-11 2-7 4-10 8-8 7-4 10-3 10 3 6 6 4 9 2 10 0 10Z" fill="#7BCB6E" stroke="#4FA35A" stroke-width="1.3" stroke-linejoin="round"/><path d="M0 10C0 4 1-1 2-6M0 5-4 0M1 2 5-1" fill="none" stroke="#4FA35A" stroke-width="1.2" stroke-linecap="round"/>',
    algues: '<g transform="scale(.86)"><path d="M-4 11C-8 6 0 3-4-2-6-5-3-8-4-11" stroke="#3fa66b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3 11C7 6-1 3 3-1 5-4 2-7 4-10" stroke="#5FB866" stroke-width="3" fill="none" stroke-linecap="round"/></g>'
  },
  autres: {
    pousse: '<path d="M0 8.5V-1" stroke="#B9861A" stroke-width="2.2" stroke-linecap="round"/><path d="M0-1C-1.5-5.5-5-7.5-8.6-7-8.8-3.2-5.4-.6 0-1Z" fill="#B9861A"/><path d="M0-1C1.5-5.5 5-7.5 8.6-7 8.8-3.2 5.4-.6 0-1Z" fill="#B9861A"/>',
    pelage: '<g fill="#C79A3A"><ellipse cx="-2.8" cy="-1.5" rx="4" ry="3.3"/><ellipse cx="4.2" cy="3.4" rx="2.8" ry="2.3"/><circle cx="3.8" cy="-4.6" r="1.7"/><circle cx="-5" cy="5" r="1.4"/></g>',
    coeur: '<path d="M0 7.2C-6.2 2.8-8.2-.4-8.2-3.3-8.2-6-6.2-7.8-4.1-7.8-2.5-7.8-1-6.8 0-5.3 1-6.8 2.5-7.8 4.1-7.8 6.2-7.8 8.2-6 8.2-3.3 8.2-.4 6.2 2.8 0 7.2Z" fill="#ff7a8a"/>',
    // Album (en tête d'Animaux, maquette T11-A1) : une vignette dorée.
    album: '<rect x="-6.5" y="-8" width="13" height="16" rx="2.5" fill="#F6BC34"/><rect x="-4" y="-5.5" width="8" height="7" rx="1.2" fill="#FFFDF9"/><path d="M0-4.2v4.4M-2.2-2h4.4" stroke="#C98F0A" stroke-width="1.4" stroke-linecap="round"/><rect x="-4" y="3.2" width="8" height="1.6" rx=".8" fill="#FFFDF9"/>',
    // Petit livre de la fiche (fiche 23, maquette validée) : dans un rond vert pâle, couverture dorée, pages claires.
    livre: '<circle r="12" fill="#E3F1E3"/><g stroke="#C79A3A" stroke-width="1.5" stroke-linejoin="round"><path d="M0-4.2C-2.2-6-5-6.2-7.4-5.2V5.4C-5 4.4-2.2 4.6 0 6.4 2.2 4.6 5 4.4 7.4 5.4V-5.2C5-6.2 2.2-6 0-4.2Z" fill="#DCDBB9"/><path d="M0-4.2V6.4" fill="none"/></g>',
    info: '<circle r="10" fill="#FFFDF9" stroke="#C9BFB0" stroke-width="1.4"/><circle cy="-4.4" r="1.6" fill="#6B6152"/><rect x="-1.3" y="-1.6" width="2.6" height="7.4" rx="1.3" fill="#6B6152"/>'
  }
};
// Symbole de la pastille d'un niveau (NIVEAU_NOM, data.js) : point, losange, étoile, étoiles.
const SYMBOLE_NIVEAU = {
  c: '<circle r="3.2"/>',
  p: '<path d="M0-5L4 0 0 5-4 0Z"/>',
  r: '<path d="M0-6Q1 -1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z"/>',
  l: '<path d="M-1.5-5Q-.7-.7 3.5 0Q-.7.7-1.5 5Q-2.3.7-6.5 0Q-2.3-.7-1.5-5Z"/><path d="M4.2-6.4Q4.6-4.6 6.4-4.2Q4.6-3.8 4.2-2Q3.8-3.8 2-4.2Q3.8-4.6 4.2-6.4Z"/>'
};
const picto = (groupe, k) => `<svg viewBox="-12 -12 24 24" aria-hidden="true">${PICTO[groupe][k] || ''}</svg>`;
const HEART_PATH = 'M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.5 12 21 12 21z';
// Humeur d'un animal (fiche épurée, retour du 25/11) : un petit cœur plein (étape atteinte) ou vide.
const coeurHumeur = plein =>
  `<svg viewBox="1.63 3.38 20.73 17.62" aria-hidden="true"><path d="${HEART_PATH}" fill="${plein ? '#ff7a8a' : 'none'}" stroke="#ff7a8a" stroke-width="2"/></svg>`;
const HEART_SVG = `<svg viewBox="0 0 24 24" width="16" height="16"><path d="${HEART_PATH}" fill="#ff7a8a"/></svg>`;
// Menu du bas (MENU, data.js) : visible sur le monde seulement ; chaque entrée ouvre sa page.
// Objets (fiche 22) : les marque-pages « Boutique » (un étal) et « Mon sac » (un sac).
const OBJETS_ICO = {
  boutique:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 9.5 5 4h14l2 5.5c0 1.4-1.1 2.5-2.5 2.5S16 10.9 16 9.5c0 1.4-1.1 2.5-2.5 2.5h-3C9.1 12 8 10.9 8 9.5 8 10.9 6.9 12 5.5 12S3 10.9 3 9.5z"/><path d="M5 13v7h14v-7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 20v-4.5h4V20"/></svg>',
  sac: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M5 9h14l-1 11H6zM8 9V7a4 4 0 0 1 8 0v2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5 9h14l-1 11H6z"/></svg>'
};
// Pictos du menu du bas (fiche 28 ; redessinés le 21/12 dans le style des objets de la Boutique) : formes pleines et
// rondes, sans contour, un reflet rond et une ombre plate dessous. Leurs tons sont des classes (.pnav, style.css) : gris
// au repos, tous du même gris ; l'onglet choisi prend ses couleurs. Monde : la colline (pousse, eau), la même sur terre
// et sous la mer ; Objets : le coffre ; Animaux : la patte ; Soutien : le cœur. Au centre, « Bilan du soir » : l'assiette
// garnie et ses couverts, toujours en couleurs.
const OMBRE_NAV = rx => `<ellipse cx="16" cy="28.6" rx="${rx}" ry="1.9" class="o"/>`;
const NAV_ICON = {
  monde:
    OMBRE_NAV(12) +
    '<path d="M3 26.6c0-7.4 5.8-13 13-13s13 5.6 13 13c0 .8-.6 1.4-1.4 1.4H4.4C3.6 28 3 27.4 3 26.6z" class="f"/><path d="M3.8 22.6c2-1 4.2-1 6.2 0s4 1 6 0 4-1 6 0 4.2 1 6.4 0c.4 1.2.6 2.6.6 4 0 .8-.6 1.4-1.4 1.4H4.4C3.6 28 3 27.4 3 26.6c0-1.4.3-2.8.8-4z" class="eau"/><circle cx="9.4" cy="18.4" r="1.8" class="l"/><rect x="15" y="9.6" width="2" height="4.6" rx="1" class="a"/><ellipse cx="13.2" cy="8.6" rx="2.4" ry="3.6" transform="rotate(-45 13.2 8.6)" class="f3"/><ellipse cx="18.8" cy="8.6" rx="2.4" ry="3.6" transform="rotate(45 18.8 8.6)" class="f"/>',
  shop:
    OMBRE_NAV(11.5) +
    '<rect x="4.5" y="14" width="23" height="14" rx="3" class="f"/><path d="M4.5 15.4C4.5 9 9.6 5.6 16 5.6S27.5 9 27.5 15.4z" class="f3"/><rect x="4" y="13.2" width="24" height="3" rx="1.5" class="a"/><rect x="13.2" y="12.4" width="5.6" height="7" rx="2" class="a"/><circle cx="16" cy="16.6" r="1.2" class="f2"/><circle cx="9.2" cy="9.8" r="1.8" class="l"/>',
  soir: '<path d="M.6 5.4v5.2c0 1 .5 1.6 1.2 1.8V26a1 1 0 0 0 2 0V12.4c.7-.2 1.2-.8 1.2-1.8V5.4z" fill="#B5763F"/><path d="M1.8 5v4M3.4 5v4" stroke="#8A5A30" stroke-width=".6"/><path d="M31.4 5c-1.6.4-2.6 2.6-2.6 6.4v1.8h1.2V26a1 1 0 0 0 2 0V5.4z" fill="#B5763F"/><g transform="translate(16.4 16.6) scale(.9) translate(-16 -16.6)"><circle cx="16" cy="17" r="13.4" fill="#FFFDF9"/><ellipse cx="16" cy="17.6" rx="12.6" ry="12" fill="none" stroke="#E2DACD"/><circle cx="16" cy="16.6" r="8.6" fill="#F3ECE0"/><path d="M10.4 15c1-3.6 5-5 7.6-3.2-1.6 3-4.8 4.4-7.6 3.2z" fill="#5FB866"/><path d="M11 14.4l5.6-1.8" stroke="#3F8A45" stroke-width=".7"/><circle cx="19.4" cy="18.2" r="3" fill="#E8655A"/><circle cx="19.4" cy="18.2" r="1.8" fill="#F38A7F"/><path d="M11.6 19.4l4.4 2.2" stroke="#F2A57C" stroke-width="2.4" stroke-linecap="round"/><circle cx="16.4" cy="13.4" r="1.4" fill="#F6BC34"/><circle cx="12.4" cy="10.4" r="1.6" fill="#fff" opacity=".9"/></g>',
  animaux:
    OMBRE_NAV(9) +
    '<path d="M16 15c4.8 0 8.6 4.6 8.6 8.4 0 2.8-2.2 4.4-4.6 4.4-1.7 0-2.5-.9-4-.9s-2.3.9-4 .9c-2.4 0-4.6-1.6-4.6-4.4 0-3.8 3.8-8.4 8.6-8.4z" class="f"/><ellipse cx="5.8" cy="14" rx="3.2" ry="3.9" transform="rotate(-24 5.8 14)" class="f"/><ellipse cx="11.4" cy="7.4" rx="3.3" ry="4.2" transform="rotate(-8 11.4 7.4)" class="f"/><ellipse cx="20.6" cy="7.4" rx="3.3" ry="4.2" transform="rotate(8 20.6 7.4)" class="f"/><ellipse cx="26.2" cy="14" rx="3.2" ry="3.9" transform="rotate(24 26.2 14)" class="f"/><ellipse cx="16" cy="22.8" rx="4.4" ry="3" class="p"/><circle cx="10.6" cy="6" r="1.3" class="l"/><circle cx="19.8" cy="6" r="1.3" class="l"/>',
  soutien:
    OMBRE_NAV(8) +
    '<path d="M16 27.4S3.6 20.6 3.6 12.4a6.4 6.4 0 0 1 12.4-2.4 6.4 6.4 0 0 1 12.4 2.4c0 8.2-12.4 15-12.4 15z" class="f"/><path d="M16 27.4S3.6 20.6 3.6 12.4c0-1 .2-1.9.5-2.7 1.4 7.4 7.6 12.6 11.9 14.8 4.3-2.2 10.5-7.4 11.9-14.8.3.8.5 1.7.5 2.7 0 8.2-12.4 15-12.4 15z" class="f2"/><circle cx="9.4" cy="10.8" r="2.2" class="l"/>'
};
// « Pas tout à fait » de la question du soir (fiche 29) : l'assiette du menu dessinée avant le 21/12, au trait, en pêche.
const ASSIETTE_PAS = '<circle cx="16" cy="16" r="10.2" class="f"/><circle cx="16" cy="16" r="6.6" class="l"/><path d="M12.4 13.4a4.6 4.6 0 0 1 2.4-2.2" class="wl0"/><path d="M2.2 5h5.2v5.2a1.9 1.9 0 0 1-1.4 1.8v13.4a1.2 1.2 0 0 1-2.4 0V12a1.9 1.9 0 0 1-1.4-1.8z" class="f"/><path d="M3.95 4.6v5M5.65 4.6v5" class="fente"/><path d="M28.6 5c-1.8.4-3 2.6-3 6.4v1.8h1.4v12.2a1.2 1.2 0 0 0 2.4 0V5.4z" class="f"/>';
const PICTO_PAS = `<svg viewBox="0 0 32 32" class="pmenu" aria-hidden="true">${ASSIETTE_PAS}</svg>`;
// Soirée plus vivante (fiche 29, maquettes validées le 20/12) : un picto par moment de la journée (MOMENTS, data.js) dans
// la grille ; sur les deux réponses de la question, une pousse (« Oui ! ») et l'assiette du menu en pêche (« Pas tout à
// fait »).
const PICTO_MOMENT = {
  matin:
    '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" fill="#E9B97E" stroke="#9A6B34" stroke-width="1.5"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="#9A6B34" stroke-width="1.5"/><path d="M8 3.5c-1 1.2 1 2 0 3.5M12 3.5c-1 1.2 1 2 0 3.5" stroke="#C7A98A" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  midi: '<circle cx="12" cy="12" r="5" fill="#F6BC34" stroke="#C48A12" stroke-width="1.4"/><g stroke="#E3A21E" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g>',
  encas:
    '<path d="M12 7c-3-2-8-1-8 5 0 5 3.5 9 6 9 1 0 1.4-.6 2-.6s1 .6 2 .6c2.5 0 6-4 6-9 0-6-5-7-8-5z" fill="#E8655A" stroke="#A8382F" stroke-width="1.4"/><path d="M12 7c0-2 1-3.5 2.5-4" stroke="#7A5434" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M13 5.5c2-1.5 4-1 5 0-1.5 1.4-3.4 1.4-5 0z" fill="#5FB866"/>',
  soir: '<path d="M19 15.5A8 8 0 0 1 9.5 4a8 8 0 1 0 9.5 11.5z" fill="#8E95D6" stroke="#5B629E" stroke-width="1.4"/>'
};
const PICTO_OUI =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" class="fond"/><path d="M24 38V24" class="tige"/><path d="M24 26c-8 0-12-5-12-12 8 0 12 4 12 12z" class="f1"/><path d="M24.6 23.4c0-7.4 4.2-12 13.4-12 0 7.4-4.4 12-13.4 12z" class="f2"/></svg>';
// Bouton Statistiques en haut du monde (fiche 18) : une petite feuille qui pousse.
const POUSSE =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M11 21v-7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M11 14C6 14 3.5 11 3.5 6.5 8.5 6.5 11 9 11 14z"/><path d="M11.4 12.6c0-4.6 2.6-7.6 8.6-7.6 0 4.6-2.8 7.6-8.6 7.6z"/><path d="M7 21h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
// Mission du soir pas encore faite (fiche 09) : petite bulle « … » au-dessus de la tête du compagnon, sur la carte.
const MISSION_BULLE =
  '<g class="mbulle" transform="translate(9 -40)"><g><path d="M-5 5l-3 6 8-6z"/><rect x="-11" y="-7" width="22" height="13" rx="6.5"/><circle cx="-5" cy="-.5" r="1.5"/><circle cx="0" cy="-.5" r="1.5"/><circle cx="5" cy="-.5" r="1.5"/></g></g>';
// Roue crantée des réglages (seule en haut du monde, fiche 17).
const GEAR =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z"/></svg>';
// Guide d'ajout à l'écran d'accueil (fiche 11) : le bouton « Partager » de Safari, le menu ⋮ de Chrome.
const PARTAGER =
  '<svg class="ic-inline" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16M12 15V3M8 7l4-4 4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MENU_POINTS =
  '<svg class="ic-inline" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
// Petites icônes des pages : crayon du nom, cœur de la célébration du compagnon, consignes de la règle du jeu.
const PENCIL =
  '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>';
// Vêtements du compagnon (fiche 26, partie B ; planches validées le 19/12 : docs/style/vetements.html). Un seul dessin
// par vêtement (VETEMENTS, data.js : sa forme k), posé sur les accroches de chaque silhouette et de chaque pose : tête
// et yeux d'après la tête (teteQ), cou sur la ligne du cou juste sous le menton, dos découpé dans le corps (assisC,
// corpsQ), queue sur le tracé de la queue (animalSVG). Ses couleurs : COULEURS_VET (data.js) ; ses détails fixes : PAL.
// Le compagnon porte ses vêtements par l'option hab d'animalSVG (artOf : a.hab) : { zone: [forme, couleur] }.
const VET_DESSIN = (() => {
  const PAL = {
    bonnet: { revers: '#e7b99b', rl: '#c9906c', pompon: '#f2c862', pl: '#c99a2e' },
    paille: { c: '#f1d48a', f: '#b8913f', vk: ['ruban', 'rf'] },
    barrette: { coeur: '#f6d14a', feuille: '#5fa05a' }, couronne: { c2: '#fffdf9', coeur: '#f6d14a', feuille: '#5fa05a' },
    noel: { fourrure: '#fffdf9', fl: '#d8cfc2' }, petitsBois: { bois: '#b9875a', bl: '#7a5434', feuille: '#3f8a4a', baie: '#e0564f' },
    grandsBois: { bois: '#b9875a', bl: '#7a5434', feuille: '#3f8a4a', baie: '#e0564f' }, noeudRaye: { raie: '#fffdf9' },
    rondes: { verre: '#cdeffd', vo: 0.22 }, soleil: { verre: '#3a3438', vo: 0.85 }, coeur: { verre: '#ffc6cf', vo: 0.45 },
    echA: { raie: '#f6dcc4' }, echB: { raie: '#f6dcc4' }, echC: { raie: '#f6dcc4' }, echD: { raie: '#fffdf9' },
    bandana: { motif: '#fffdf9' }, marin: { blanc: '#fffdf9' }, collier: { medaille: '#f3c64a', ml: '#a37f12' },
    couverture: { bord: '#f6efe4' }, cape: { motif: '#f6d14a', doublure: '#f6efe4' },
    sac: { boucle: '#f3c64a' }, ailes: { motif: '#fffdf9' }, fleur: { coeur: '#f6d14a', feuille: '#5fa05a' }
  };
  // Un vêtement porté dans une zone, prêt à dessiner : { f : sa forme, c : ses couleurs (c, f, puis les détails) } ; null
  // si rien n'y est porté, ou si la forme ou la couleur n'existent pas (partie d'une autre version : rien ne casse).
  const de = (hab, z) => {
    const e = hab && hab[z],
      col = e && COULEURS_VET[e[1]];
    if (!col || !VETEMENTS.some(v => v.k === e[0] && v.z === z)) return null;
    const P = PAL[e[0]] || {},
      [k1, k2] = P.vk || ['c', 'f'],
      { n, c, f, ...retouches } = col;
    return { f: e[0], c: Object.assign({ c: '#999', f: '#666', raie: '#f6dcc4' }, P, { [k1]: c, [k2]: f }, retouches) };
  };
  // Un tracé SVG (M, L, H, V, Q, T, C, S, Z, absolus et relatifs) en points, pour trouver un point et sa direction le long
  // d'une queue (le nœud s'y pose, le ruban la serre).
  function points(d) {
    const t = d.match(/[a-zA-Z]|-?[\d.]+(?:e-?\d+)?/g), P = [];
    let i = 0, x = 0, y = 0, x0 = 0, y0 = 0, cx = 0, cy = 0, c = '';
    const n = () => +t[i++], seg = f => { for (let k = 1; k <= 12; k++) P.push(f(k / 12)); };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) c = t[i++];
      const rel = c === c.toLowerCase(), ax = rel ? x : 0, ay = rel ? y : 0, C = c.toUpperCase();
      if (C === 'M') { x = x0 = n() + ax; y = y0 = n() + ay; P.push([x, y]); c = rel ? 'l' : 'L'; }
      else if (C === 'L') { x = n() + ax; y = n() + ay; P.push([x, y]); }
      else if (C === 'H') { x = n() + ax; P.push([x, y]); }
      else if (C === 'V') { y = n() + ay; P.push([x, y]); }
      else if (C === 'Z') { x = x0; y = y0; P.push([x, y]); }
      else if (C === 'Q' || C === 'T') {
        const [qx, qy] = C === 'Q' ? [n() + ax, n() + ay] : [2 * x - cx, 2 * y - cy], ex = n() + ax, ey = n() + ay, sx = x, sy = y;
        seg(u => [(1 - u) ** 2 * sx + 2 * u * (1 - u) * qx + u * u * ex, (1 - u) ** 2 * sy + 2 * u * (1 - u) * qy + u * u * ey]);
        cx = qx; cy = qy; x = ex; y = ey; continue;
      } else if (C === 'C' || C === 'S') {
        const [ax1, ay1] = C === 'C' ? [n() + ax, n() + ay] : [2 * x - cx, 2 * y - cy], bx = n() + ax, by = n() + ay, ex = n() + ax, ey = n() + ay, sx = x, sy = y;
        seg(u => [(1 - u) ** 3 * sx + 3 * u * (1 - u) ** 2 * ax1 + 3 * u * u * (1 - u) * bx + u ** 3 * ex, (1 - u) ** 3 * sy + 3 * u * (1 - u) ** 2 * ay1 + 3 * u * u * (1 - u) * by + u ** 3 * ey]);
        cx = bx; cy = by; x = ex; y = ey; continue;
      }
      cx = x; cy = y;
    }
    return P;
  }
  // Point à la fraction u de la longueur du tracé, et l'angle de la tangente (degrés).
  function surTrace(d, u) {
    const P = points(d), L = [0];
    for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    const s = u * L[L.length - 1];
    let k = 1;
    while (k < P.length - 1 && L[k] < s) k++;
    const a = P[k - 1], b = P[k], v = (s - L[k - 1]) / (L[k] - L[k - 1] || 1);
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI];
  }
  let QUEUE_D = null, QUEUE_U = 0.86; // la queue où se pose le vêtement (tracé, largeur) et où, en part de son tracé

  // ---- Tête : bonnet à revers, posé entre les oreilles, un peu penché, pompon duveteux ----
  function bonnet(hx, hy, hr, c) {
    // Bonnet posé au-dessus des yeux (le revers ne les touche jamais), aussi large que le crâne à cette hauteur : rien de la
    // tête ne dépasse autour (retours du 19/12).
    const w = hr * 0.76, b = hy - hr * 0.72, t = hy - hr * 1.34, ox = hx + hr * 0.02;
    const dome = `M${r2(ox - w)} ${r2(b)}C${r2(ox - w)} ${r2(t + 3)} ${r2(ox - w * 0.45)} ${r2(t)} ${r2(ox)} ${r2(t)}C${r2(ox + w * 0.45)} ${r2(t)} ${r2(ox + w)} ${r2(t + 3)} ${r2(ox + w)} ${r2(b)}Z`;
    const cotes = [-0.5, 0, 0.5].map(k => `<path d="M${r2(ox + k * w)} ${r2(b - 1)}Q${r2(ox + k * w * 0.8)} ${r2((b + t) / 2)} ${r2(ox + k * w * 0.35)} ${r2(t + 1.6)}" stroke="${c.f}" stroke-width=".7" fill="none" opacity=".45" stroke-linecap="round"/>`).join('');
    const rv = `M${r2(ox - w - 1.3)} ${r2(b - 0.2)}Q${r2(ox)} ${r2(b + 1.4)} ${r2(ox + w + 1.3)} ${r2(b - 0.2)}`;
    const revers = `<path d="${rv}" stroke="${c.rl}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="${rv}" stroke="${c.revers}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${rv}" stroke="${c.rl}" stroke-width="4" fill="none" stroke-dasharray=".5 1.7" opacity=".55"/>`;
    return `<g transform="rotate(-4 ${r2(ox)} ${r2(b)})"><path d="${dome}" fill="${c.c}" ${tr(c.f, 1.1)}/>${cotes}${revers}${fuzzy(ox + 0.6, t - 1.2, 2.6, 2.4, 8, 0.3)} fill="${c.pompon}" ${tr(c.pl, 0.8)}/></g>`;
  }
  // ---- Tête, autres formes : posées entre les oreilles (oreilles derrière, la coiffe devant) ; aucune ne dépasse le haut
  // du bonnet (cadre de la bulle) ----
  function beret(hx, hy, hr, c) {
    // Posé sur le haut de la tête, le bandeau épouse le crâne ; le dessus gonflé retombe sur le côté gauche (côté libre du
    // cadre de la bulle), une petite tige au sommet.
    const ox = hx + hr * 0.08, b = hy - hr * 0.6, w = hr * 0.66;
    const d = `M${r2(ox + w)} ${r2(b)}C${r2(ox + w * 1.1)} ${r2(b - hr * 0.62)} ${r2(ox - w * 0.5)} ${r2(b - hr * 0.78)} ${r2(ox - w * 1.32)} ${r2(b - hr * 0.2)}C${r2(ox - w * 1.5)} ${r2(b - hr * 0.04)} ${r2(ox - w * 1.24)} ${r2(b + hr * 0.12)} ${r2(ox - w)} ${r2(b + 0.4)}Q${r2(ox)} ${r2(b + 2.6)} ${r2(ox + w)} ${r2(b)}Z`;
    const bande = `M${r2(ox - w)} ${r2(b + 0.4)}Q${r2(ox)} ${r2(b + 2.6)} ${r2(ox + w)} ${r2(b)}`;
    return `<path d="${d}" fill="${c.c}" ${tr(c.f, 1.1)}/><path d="${bande}" stroke="${c.f}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${r2(ox - w * 0.6)} ${r2(b - hr * 0.42)}q${r2(w * 0.5)} ${r2(-hr * 0.18)} ${r2(w * 1.1)} ${r2(-hr * 0.05)}" stroke="#fff" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/><path d="M${r2(ox - w * 0.05)} ${r2(b - hr * 0.6)}l.3 -1.9" stroke="${c.f}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  function paille(hx, hy, hr, c) {
    const ox = hx + hr * 0.05, b = hy - hr * 0.74, w = hr * 0.46, t = hy - hr * 1.2;
    const calotte = `M${r2(ox - w)} ${r2(b)}L${r2(ox - w * 0.88)} ${r2(t + 1.6)}Q${r2(ox - w * 0.84)} ${r2(t)} ${r2(ox - w * 0.5)} ${r2(t)}H${r2(ox + w * 0.5)}Q${r2(ox + w * 0.84)} ${r2(t)} ${r2(ox + w * 0.88)} ${r2(t + 1.6)}L${r2(ox + w)} ${r2(b)}Z`;
    const brins = [-0.7, -0.35, 0.35, 0.7].map(k => `<path d="M${r2(ox + k * hr * 0.92)} ${r2(b + 0.2)}l${r2(k * 1.2)} .9" stroke="${c.f}" stroke-width=".6" stroke-linecap="round" opacity=".7"/>`).join('');
    return `<g transform="rotate(-8 ${r2(ox)} ${r2(b)})">${ell(ox, b, hr * 0.98, hr * 0.2)} fill="${c.c}" ${tr(c.f, 1)}/>${brins}<path d="${calotte}" fill="${c.c}" ${tr(c.f, 1)}/><rect x="${r2(ox - w * 0.97)}" y="${r2(b - 2.6)}" width="${r2(2 * w * 0.97)}" height="2.3" fill="${c.ruban}" ${tr(c.rf, 0.6)}/><path d="M${r2(ox + w * 0.5)} ${r2(b - 1.4)}l2 -1.4v2.8zM${r2(ox + w * 0.5)} ${r2(b - 1.4)}l1.2 3" fill="${c.ruban}" stroke="${c.rf}" stroke-width=".6"/></g>`;
  }
  const fleurette = (x, y, r, c, pet = c.c, n = 5) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return `<circle cx="${r2(x + Math.cos(a) * r)}" cy="${r2(y + Math.sin(a) * r)}" r="${r2(r * 0.9)}" fill="${pet}" ${tr(c.f, 0.6)}/>`; }).join('') + `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r * 0.6)}" fill="${c.coeur}"/>`;
  function barrette(hx, hy, hr, c) {
    const x = hx - hr * 0.5, y = hy - hr * 0.7;
    return `${ell(x + 2.6, y + 1.6, 1.9, 0.9)} fill="${c.feuille}" transform="rotate(30 ${r2(x + 2.6)} ${r2(y + 1.6)})"/>` + fleurette(x, y, 1.9, c);
  }
  function couronneFleurs(hx, hy, hr, c) {
    const ry = hr * 0.93, P = [200, 223, 247, 270, 293, 317, 340].map(g => { const a = (g * Math.PI) / 180; return [hx + Math.cos(a) * hr * 0.96, hy + Math.sin(a) * ry * 0.98]; });
    const tige = `<path d="M${P.map(p => p.map(r2).join(' ')).join('L')}" stroke="${c.feuille}" stroke-width="1.1" fill="none" stroke-linejoin="round"/>`;
    const feuilles = P.slice(0, -1).map((p, i) => { const q = P[i + 1], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2 - 0.8; return `${ell(x, y, 1.5, 0.8)} fill="${c.feuille}" transform="rotate(${i * 20 - 50} ${r2(x)} ${r2(y)})"/>`; }).join('');
    return tige + feuilles + P.map((p, i) => fleurette(p[0], p[1], 1.25, c, i % 2 ? c.c2 : c.c)).join('');
  }
  function bonnetNoel(hx, hy, hr, c) {
    // Bonnet de lutin : un grand cône rouge posé entre les oreilles, sa pointe molle se replie vers la gauche (côté libre du
    // cadre de la bulle) et retombe, le pompon au bout ; large revers de fourrure blanche.
    const ox = hx + hr * 0.02, w = hr * 0.76, b = hy - hr * 0.72, t = hy - hr * 1.62;
    const P1 = [ox - w * 0.5, t + 6.4], T = [ox - w * 1.32, t + 8.6], H = [ox + w * 0.05, t];
    const d = `M${r2(ox - w)} ${r2(b)}Q${r2(ox - w * 0.95)} ${r2(t + 9)} ${r2(P1[0])} ${r2(P1[1])}Q${r2(ox - w * 0.9)} ${r2(t + 5)} ${r2(T[0])} ${r2(T[1])}Q${r2(ox - w * 0.75)} ${r2(t - 0.8)} ${r2(H[0])} ${r2(H[1])}Q${r2(ox + w * 0.9)} ${r2(t + 1.6)} ${r2(ox + w)} ${r2(b)}Z`;
    const rv = `M${r2(ox - w - 1.3)} ${r2(b - 0.4)}Q${r2(ox)} ${r2(b + 2.6)} ${r2(ox + w + 1.3)} ${r2(b - 0.4)}`;
    return `<path d="${d}" fill="${c.c}" ${tr(c.f, 1.1)}/><path d="M${r2(ox + w * 0.55)} ${r2(b - 2.4)}Q${r2(ox + w * 0.5)} ${r2(t + 5)} ${r2(ox)} ${r2(t + 2)}" stroke="#fff" stroke-width=".9" fill="none" opacity=".35" stroke-linecap="round"/><path d="M${r2(P1[0] + 0.4)} ${r2(P1[1] + 0.2)}q${r2(-w * 0.3)} -1.6 ${r2(-w * 0.62)} .6" stroke="${c.f}" stroke-width=".8" fill="none" opacity=".6" stroke-linecap="round"/>` +
      `<path d="${rv}" stroke="${c.fl}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${rv}" stroke="${c.fourrure}" stroke-width="4.6" fill="none" stroke-linecap="round"/>${fuzzy(T[0] - 0.4, T[1] + 1.6, 2.6, 2.4, 8, 0.3)} fill="${c.fourrure}" ${tr(c.fl, 0.8)}/>`;
  }
  // Bois de renne sur un serre-tête, avec un brin de houx : petits (deux andouillers) ou grands (trois, plus hauts).
  function bois(grand, hx, hy, hr, c) {
    const ry = hr * 0.93, bande = `M${r2(hx - hr * 0.86)} ${r2(hy - ry * 0.42)}Q${r2(hx)} ${r2(hy - ry * 1.42)} ${r2(hx + hr * 0.86)} ${r2(hy - ry * 0.42)}`;
    const tige = sg => { const x = hx + sg * hr * 0.42, y = hy - ry * 0.9;
      return grand ? `M${r2(x)} ${r2(y)}q${r2(sg * 0.4)} -4.4 ${r2(sg * 3.6)} -8.2M${r2(x + sg * 0.6)} ${r2(y - 2.6)}l${r2(-sg * 2.4)} -2.2M${r2(x + sg * 1.5)} ${r2(y - 5.2)}l${r2(-sg * 1.6)} -2.6M${r2(x + sg * 2.4)} ${r2(y - 6.6)}l${r2(sg * 2.2)} -.4` : `M${r2(x)} ${r2(y)}q${r2(sg * 0.4)} -2.6 ${r2(sg * 2.2)} -4.6M${r2(x + sg * 0.8)} ${r2(y - 2.4)}l${r2(-sg * 1.6)} -1.4`; };
    const trace = sg => `<path d="${tige(sg)}" stroke="${c.bl}" stroke-width="${grand ? 3 : 2.8}" fill="none" stroke-linecap="round"/><path d="${tige(sg)}" stroke="${c.bois}" stroke-width="${grand ? 1.9 : 1.7}" fill="none" stroke-linecap="round"/>`;
    const hx2 = hx + hr * 0.2, hy2 = hy - ry * 1.02;
    return trace(-1) + trace(1) + `<path d="${bande}" stroke="${c.f}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="${bande}" stroke="${c.c}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` + `${ell(hx2 - 1.6, hy2, 1.8, 0.9)} fill="${c.feuille}" transform="rotate(-20 ${r2(hx2 - 1.6)} ${r2(hy2)})"/>${ell(hx2 + 1.6, hy2, 1.8, 0.9)} fill="${c.feuille}" transform="rotate(20 ${r2(hx2 + 1.6)} ${r2(hy2)})"/><circle cx="${r2(hx2 - 0.5)}" cy="${r2(hy2 + 0.6)}" r=".9" fill="${c.baie}"/><circle cx="${r2(hx2 + 0.6)}" cy="${r2(hy2 + 0.4)}" r=".9" fill="${c.baie}"/>`;
  }
  const TETE_V = { bonnet, beret, paille, barrette, couronne: couronneFleurs, noel: bonnetNoel, petitsBois: (...a) => bois(false, ...a), grandsBois: (...a) => bois(true, ...a) };
  // ---- Yeux : lunettes rondes fines, pont en arc, branches jusqu'aux côtés de la tête ----
  function lunettes(hx, ey, hr, f, c) {
    const R = 3.7 * f, e = 5 * f, w = 0.75;
    return [-1, 1].map(s => `<circle cx="${r2(hx + s * e)}" cy="${r2(ey)}" r="${r2(R)}" fill="${c.verre}" fill-opacity="${c.vo}" stroke="${c.c}" stroke-width="${w}"/><path d="M${r2(hx + s * (e + R))} ${r2(ey - 0.6)}L${r2(hx + s * hr * 0.97)} ${r2(ey - 1.6)}" stroke="${c.c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${r2(hx + s * e - R * 0.55)} ${r2(ey - R * 0.35)}a${r2(R * 0.7)} ${r2(R * 0.7)} 0 0 1 ${r2(R * 0.5)} ${r2(-R * 0.4)}" stroke="#fff" stroke-width=".6" fill="none" opacity=".9" stroke-linecap="round"/>`).join('') + `<path d="M${r2(hx - e + R)} ${r2(ey - 0.3)}q${r2(e - R)} -1.4 ${r2(2 * (e - R))} 0" stroke="${c.c}" stroke-width="${w}" fill="none"/>`;
  }
  function lunettesSoleil(hx, ey, hr, f, c) {
    const R = 3.7 * f, e = 5 * f, w = 0.8;
    return [-1, 1].map(s => `<rect x="${r2(hx + s * e - R)}" y="${r2(ey - R * 0.78)}" width="${r2(2 * R)}" height="${r2(R * 1.6)}" rx="${r2(R * 0.55)}" fill="${c.verre}" fill-opacity="${c.vo}" stroke="${c.c}" stroke-width="${r2(w + 0.4)}"/><path d="M${r2(hx + s * (e + R))} ${r2(ey - 0.8)}L${r2(hx + s * hr * 0.97)} ${r2(ey - 1.6)}" stroke="${c.c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${r2(hx + s * e - R * 0.5)} ${r2(ey + R * 0.2)}l${r2(R * 0.7)} ${r2(-R * 0.7)}" stroke="#fff" stroke-width=".7" opacity=".7" stroke-linecap="round"/>`).join('') + `<path d="M${r2(hx - e + R)} ${r2(ey - 0.8)}q${r2(e - R)} -1.2 ${r2(2 * (e - R))} 0" stroke="${c.c}" stroke-width="${r2(w + 0.2)}" fill="none"/>`;
  }
  function lunettesCoeur(hx, ey, hr, f, c) {
    const k = f * 1.05, w = 1.2, coeur = x => `<path d="M${r2(x)} ${r2(ey + 3.2 * k)}c${r2(-1.6 * k)} ${r2(-1.2 * k)} ${r2(-4 * k)} ${r2(-2.7 * k)} ${r2(-4 * k)} ${r2(-4.6 * k)}c0 ${r2(-2 * k)} ${r2(2.5 * k)} ${r2(-2.8 * k)} ${r2(4 * k)} ${r2(-1.1 * k)}c${r2(1.5 * k)} ${r2(-1.7 * k)} ${r2(4 * k)} ${r2(-0.9 * k)} ${r2(4 * k)} ${r2(1.1 * k)}c0 ${r2(1.9 * k)} ${r2(-2.4 * k)} ${r2(3.4 * k)} ${r2(-4 * k)} ${r2(4.6 * k)}z" fill="${c.c}" fill-opacity=".55" stroke="${c.f}" stroke-width="${w}"/>`;
    return [-1, 1].map(s => coeur(hx + s * 5 * f) + `<path d="M${r2(hx + s * (5 * f + 3.9 * k))} ${r2(ey - 1.2)}L${r2(hx + s * hr * 0.97)} ${r2(ey - 1.8)}" stroke="${c.f}" stroke-width="${w}" stroke-linecap="round"/>`).join('') + `<path d="M${r2(hx - 1.1 * f)} ${r2(ey - 1.4)}q${r2(1.1 * f)} -1 ${r2(2.2 * f)} 0" stroke="${c.f}" stroke-width="${w}" fill="none"/>`;
  }
  const YEUX_V = { rondes: lunettes, soleil: lunettesSoleil, coeur: lunettesCoeur };
  // ---- Cou (retours du 19/12, tour 3) : tout se pose sur une seule ligne du cou, juste sous le menton, plus étroite que la
  // tête (le cou est plus fin) et à peine courbée : N, hauteur de la ligne ; wn, demi-largeur ; sag, sa courbure. Dessiné
  // devant la tête : il cache le bas du menton, jamais la bouche. sol : les pans ne le traversent pas. ----
  const COU = { n: 0.84, w: 0.62, sag: 0.1 };
  const cou = (hx, hy, hr) => ({ N: hy + hr * COU.n, wn: hr * COU.w, sag: hr * COU.sag });
  const ligneCou = (hx, N, wn, sag, dy = 0, dw = 0) => `M${r2(hx - wn - dw)} ${r2(N - sag * 0.4 + dy)}Q${r2(hx)} ${r2(N + sag * 1.8 + dy)} ${r2(hx + wn + dw)} ${r2(N - sag * 0.4 + dy)}`;
  const tricot = (d, w, c) => `<path d="${d}" stroke="${c.f}" stroke-width="${r2(w + 1.4)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.c}" stroke-width="${r2(w)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.raie}" stroke-width="${r2(w)}" fill="none" stroke-dasharray="1.1 2.6" stroke-dashoffset="-.4"/>`;
  function panEch(x, y, dx, l, c, dy) {
    // Un pan : large, franges au bout. dy : pan qui part de côté (au vent).
    const d = dy == null ? `M${r2(x)} ${r2(y)}q${r2(dx * 0.2)} ${r2(l * 0.55)} ${r2(dx)} ${r2(l)}` : `M${r2(x)} ${r2(y)}c${r2(dx * 0.35)} ${r2(dy - 2)} ${r2(dx * 0.65)} ${r2(dy + 2.5)} ${r2(dx)} ${r2(dy)}`, ex = x + dx, ey = y + (dy == null ? l : dy);
    const fr = dy == null ? [-1.1, 0, 1.1].map(k => `<path d="M${r2(ex + k)} ${r2(ey + 0.4)}v1.4" stroke="${c.c}" stroke-width=".8" stroke-linecap="round"/>`).join('') : [-1.1, 0, 1.1].map(k => `<path d="M${r2(ex - 0.4)} ${r2(ey + k)}h-1.4" stroke="${c.c}" stroke-width=".8" stroke-linecap="round"/>`).join('');
    return tricot(d, 3.2, c).replace(/stroke-linecap="round"/g, 'stroke-linecap="butt"') + fr;
  }
  // Écharpes : A nouée sur le côté (deux pans courts) ; B deux tours gonflés, un pan ; C au vent (un pan qui flotte, un pan
  // court devant) ; D col roulé (une bande côtelée qui serre le cou, le haut replié).
  function echarpe(type, hx, hy, hr, c, sol = 0) {
    const { N, wn, sag } = cou(hx, hy, hr), pan = ky => Math.max(3, Math.min(7, sol - ky - 0.6));
    if (type === 'D') {
      // Col douillet (tour 4) : un gros anneau tricoté qui entoure le cou, comme le revers du bonnet : côtes en travers, sans pan.
      const d = ligneCou(hx, N, wn * 0.92, sag, 0.4);
      return `<path d="${d}" stroke="${c.f}" stroke-width="7.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.c}" stroke-width="6.2" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.f}" stroke-width="6.2" fill="none" stroke-dasharray=".55 1.6" opacity=".4"/><path d="${ligneCou(hx, N, wn * 0.75, sag, -1.6)}" stroke="#fff" stroke-width=".9" fill="none" opacity=".5" stroke-linecap="round"/>`;
    }
    if (type === 'B') {
      const kx = hx + wn * 0.5, ky = N + sag + 3.2;
      return panEch(kx, ky, 1.2, pan(ky), c) + tricot(ligneCou(hx, N, wn, sag, 2.6, -0.6), 4.2, c) + tricot(ligneCou(hx, N, wn, sag, -0.2), 4.6, c);
    }
    if (type === 'C') {
      const ky = N + sag * 0.6;
      return tricot(ligneCou(hx, N, wn, sag), 4.6, c) + panEch(hx - wn * 0.7, ky, -9, 0, c, -2.6) + panEch(hx + wn * 0.35, ky + 1.4, 1, pan(ky), c);
    }
    const kx = hx + wn * 0.55, ky = N + sag * 1.2 + 0.4;
    return panEch(kx, ky, 2.2, pan(ky), c) + panEch(kx, ky, -1.2, pan(ky) * 0.8, c) + tricot(ligneCou(hx, N, wn, sag), 4.6, c) + `${ell(kx, ky, 2.3, 2.1)} fill="${c.c}" ${tr(c.f, 0.9)}/><path d="M${r2(kx - 1)} ${r2(ky - 1.3)}q-.7 1.3 0 2.6" stroke="${c.raie}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  }
  // ---- Cou, autres formes : toutes sur la même ligne du cou ----
  function bandana(hx, hy, hr, c, sol = 0) {
    // Noué autour du cou : une bande qui fait le tour, le triangle qui pend devant, le nœud et ses deux bouts sur le côté.
    const { N, wn, sag } = cou(hx, hy, hr), w = wn * 1.0, tip = Math.min(N + hr * 0.55, sol - 0.4), id = 'bd' + ++nClip;
    const d = `M${r2(hx - w)} ${r2(N - sag * 0.4)}Q${r2(hx)} ${r2(N + sag * 1.8)} ${r2(hx + w)} ${r2(N - sag * 0.4)}L${r2(hx + 1.4)} ${r2(tip)}Q${r2(hx)} ${r2(tip + 1)} ${r2(hx - 1.4)} ${r2(tip)}Z`;
    const pois = [[-0.45, 0.25], [0, 0.4], [0.45, 0.25], [-0.2, 0.62], [0.22, 0.66], [0, 0.88]].map(([u, v]) => `<circle cx="${r2(hx + u * w)}" cy="${r2(N + v * (tip - N))}" r=".8" fill="${c.motif}"/>`).join('');
    const kx = hx + w * 0.92, ky = N - sag * 0.3;
    return `<path d="${ligneCou(hx, N, w, sag, -0.6)}" stroke="${c.f}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${ligneCou(hx, N, w, sag, -0.6)}" stroke="${c.c}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
      `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.c}" ${tr(c.f, 1.1)}/><g clip-path="url(#${id})">${pois}</g>` +
      `<path d="M${r2(kx)} ${r2(ky)}l2.6 -1.2l.2 2zM${r2(kx)} ${r2(ky)}l2 2.4l-1.6 .8z" fill="${c.c}" ${tr(c.f, 0.8)}/><circle cx="${r2(kx)}" cy="${r2(ky)}" r="1.3" fill="${c.c}" ${tr(c.f, 0.8)}/>`;
  }
  function papillon(hx, hy, hr, c) {
    const { N, sag } = cou(hx, hy, hr), y = N + sag * 1.4;
    return `<g transform="translate(${r2(hx)} ${r2(y)})"><path d="M0 0C-1.6 -3 -5.4 -3.4 -5.6 0S-1.6 3 0 0zM0 0C1.6 -3 5.4 -3.4 5.6 0S1.6 3 0 0z" fill="${c.c}" ${tr(c.f, 0.9)}/><path d="M-4.2 -1.4q1 1.4 0 2.8M4.2 -1.4q-1 1.4 0 2.8" stroke="${c.f}" stroke-width=".6" fill="none" opacity=".6"/>${ell(0, 0, 1.6, 1.8)} fill="${c.c}" ${tr(c.f, 0.9)}/></g>`;
  }
  function marin(hx, hy, hr, c) {
    // Col marin (tour 5) : son haut suit la ligne du cou, collé sous le menton ; dessous, il couvre le haut du poitrail et se
    // termine en pointe, un liseré près du bord et un petit nœud à la pointe.
    const { N, wn, sag } = cou(hx, hy, hr), w = wn * 1.3, haut = N - 1.2, yv = N + hr * 0.5;
    const d = `${ligneCou(hx, haut, w, sag)}L${r2(hx + w * 0.92)} ${r2(haut + 3.6)}Q${r2(hx + w * 0.5)} ${r2(yv - 1)} ${r2(hx)} ${r2(yv)}Q${r2(hx - w * 0.5)} ${r2(yv - 1)} ${r2(hx - w * 0.92)} ${r2(haut + 3.6)}Z`;
    const raie = `M${r2(hx - w * 0.8)} ${r2(haut + 3.4)}Q${r2(hx - w * 0.45)} ${r2(yv - 2.8)} ${r2(hx)} ${r2(yv - 1.8)}Q${r2(hx + w * 0.45)} ${r2(yv - 2.8)} ${r2(hx + w * 0.8)} ${r2(haut + 3.4)}`;
    return `<path d="${d}" fill="${c.blanc}" ${tr(c.f, 1)}/><path d="${raie}" stroke="${c.c}" stroke-width="1.1" fill="none"/><path d="M${r2(hx)} ${r2(yv)}l-1.8 3.2h1.4l.4-1.3.4 1.3h1.4z" fill="${c.c}" ${tr(c.f, 0.7)}/>${ell(hx, yv, 1.6, 1.3)} fill="${c.c}" ${tr(c.f, 0.8)}/>`;
  }
  function collier(hx, hy, hr, c) {
    // Collier : une sangle qui serre le cou, la médaille en cœur juste dessous.
    const { N, wn, sag } = cou(hx, hy, hr), d = ligneCou(hx, N, wn * 0.95, sag), y = N + sag * 0.7 + 3.6;
    return `<path d="${d}" stroke="${c.f}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.c}" stroke-width="1.9" fill="none" stroke-linecap="round"/><circle cx="${r2(hx)}" cy="${r2(y - 2.3)}" r=".9" fill="none" stroke="${c.ml}" stroke-width=".6"/><path d="M${r2(hx)} ${r2(y + 2.4)}c-1.2-.9-3-2-3-3.4 0-1.5 1.9-2.1 3-.8 1.1-1.3 3-.7 3 .8 0 1.4-1.8 2.5-3 3.4z" fill="${c.medaille}" ${tr(c.ml, 0.8)}/><path d="M${r2(hx - 1.6)} ${r2(y - 0.6)}q.5-.8 1.2-.6" stroke="#fff" stroke-width=".6" fill="none" opacity=".8"/>`;
  }
  const COU_V = { echA: (...a) => echarpe('A', ...a), echB: (...a) => echarpe('B', ...a), echC: (...a) => echarpe('C', ...a), echD: (...a) => echarpe('D', ...a), bandana, papillon, marin, collier };
  // ---- Dos : petite couverture posée sur le dos, découpée dans le corps : bordure cousue en bas et devant, petit cœur
  // brodé (sans sangle, retour du 4/12) ; son contour couvre entièrement le trait du corps dessous. corps : formes du corps (ellipses) ; repère tourné de a degrés autour de
  // (ox, oy) : le bord du bas à y = oy, le bord de devant à x = ox. ----
  function couverture(corps, o, c) {
    // o : { x, y, a } origine et angle du bord du bas ; fx : bord de devant (repère local) ; cx, cy : cœur ; k : taille
    const id = 'cv' + ++nClip, k = o.k, rot = `transform="translate(${r2(o.x)} ${r2(o.y)}) rotate(${r2(o.a)})"`, X0 = -40, fx = o.fx;
    const zone = `<rect ${rot} x="${X0}" y="-40" width="${r2(fx - X0)}" height="40"`;
    const bord = `M${X0} ${r2(-1.5 * k)}H${r2(fx - 1.5 * k)}V-40`;
    // Le contour, puis le fond : tracés sur chaque forme du corps (traits d'abord, fonds ensuite), seul le contour extérieur
    // reste ; aucun trait de l'animal (dos, cuisse, mèches) ne se voit sous la couverture.
    return `<clipPath id="${id}">${corps.map(f => f + '/>').join('')}</clipPath><clipPath id="${id}z">${zone}/></clipPath>` +
      `<g clip-path="url(#${id}z)">${corps.map(f => `${f} fill="${c.f}" stroke="${c.f}" stroke-width="2.8" stroke-linejoin="round"/>`).join('')}${corps.map(f => `${f} fill="${c.c}"/>`).join('')}</g>` +
      // la bordure cousue, le bord et le petit cœur brodé
      `<g clip-path="url(#${id})"><g clip-path="url(#${id}z)"><g ${rot}>` +
      `<path d="${bord}" stroke="${c.bord}" stroke-width="${r2(3 * k)}" fill="none"/><path d="${bord}" stroke="${c.f}" stroke-width=".6" fill="none" stroke-dasharray="1.1 1.1"/>` +
      `<path d="M${X0} 0H${r2(fx)}V-40" stroke="${c.f}" stroke-width="1.2" fill="none"/>` +
      `<path d="M${r2(o.cx)} ${r2(o.cy)}c-.9-1.6-3.2-.8-2.4 1 .4.9 2.4 2.2 2.4 2.2s2-1.3 2.4-2.2c.8-1.8-1.5-2.6-2.4-1z" fill="${c.bord}"/>` +
      `</g></g></g>`;
  }
  // ---- Dos, autres formes. ctx : { corps (formes du corps), o (repère du bord du bas, comme la couverture), centre (du
  // corps), haut (un point du dos), ang (sens du dos, degrés) } ----
  function cape(ctx, c) {
    // Plus longue que la couverture, elle déborde un peu du dos (corps agrandi de 10 %), ourlet doublé, petites étoiles.
    const { o, corps } = ctx, [qx, qy] = ctx.centre, k = o.k, id = 'cp' + ++nClip, hem = 3.4 * k;
    const rot = `transform="translate(${r2(o.x)} ${r2(o.y)}) rotate(${r2(o.a)})"`, sc = `transform="translate(${r2(qx)} ${r2(qy)}) scale(1.1) translate(${r2(-qx)} ${r2(-qy)})"`;
    const zone = `<rect ${rot} x="-40" y="-40" width="${r2(o.fx + 40)}" height="${r2(40 + hem)}"`;
    const etoile = (x, y, r) => `<path d="M${r2(x)} ${r2(y - r)}l${r2(r * 0.3)} ${r2(r * 0.7)} ${r2(r * 0.7)} ${r2(r * 0.3)} ${r2(-r * 0.7)} ${r2(r * 0.3)} ${r2(-r * 0.3)} ${r2(r * 0.7)} ${r2(-r * 0.3)} ${r2(-r * 0.7)} ${r2(-r * 0.7)} ${r2(-r * 0.3)} ${r2(r * 0.7)} ${r2(-r * 0.3)}z" fill="${c.motif}"/>`;
    return `<clipPath id="${id}" ${sc}>${corps.map(f => f + '/>').join('')}</clipPath><clipPath id="${id}z">${zone}/></clipPath>` +
      `<g clip-path="url(#${id}z)"><g ${sc}>${corps.map(f => `${f} fill="${c.f}" stroke="${c.f}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}${corps.map(f => `${f} fill="${c.c}"/>`).join('')}</g></g>` +
      `<g clip-path="url(#${id}z)"><g clip-path="url(#${id})"><g ${rot}><path d="M-40 ${r2(hem - 0.8 * k)}H${r2(o.fx - 0.8 * k)}V-40" stroke="${c.doublure}" stroke-width="${r2(1.6 * k)}" fill="none"/><path d="M-40 ${r2(hem)}H${r2(o.fx)}V-40" stroke="${c.f}" stroke-width="1.2" fill="none"/>${etoile(o.cx, o.cy, 1.6 * k)}${etoile(o.cx - 5 * k, o.cy + 2.6 * k, 1.1 * k)}${etoile(o.cx + 3.6 * k, o.cy - 3 * k, 1 * k)}</g></g></g>`;
  }
  function sac(ctx, c) {
    const [x, y] = ctx.haut, k = ctx.o.k * 1.25, g = `transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(ctx.ang * 0.5)}) scale(${r2(k)})"`;
    return `<g ${g}><path d="M-1.4 -6.4q1.4 -2 2.8 0" stroke="${c.f}" stroke-width="1" fill="none"/><rect x="-3.8" y="-6.4" width="7.6" height="7.2" rx="2.2" fill="${c.c}" ${tr(c.f, 1)}/><rect x="-2.6" y="-1.6" width="5.2" height="2" rx=".8" fill="${c.f}" opacity=".25"/><path d="M-3.8 -3.6V-4.2Q-3.8 -6.4 -1.6 -6.4H1.6Q3.8 -6.4 3.8 -4.2V-3.6Q0 -1.8 -3.8 -3.6Z" fill="${c.c}" ${tr(c.f, 0.9)}/><rect x="-.9" y="-3.4" width="1.8" height="1.6" rx=".4" fill="${c.boucle}" ${tr(c.f, 0.5)}/></g>`;
  }
  function ailes(ctx, c) {
    const [x, y] = ctx.haut, k = ctx.o.k * 1.55, aile = (dx, op) => `<g transform="translate(${dx} ${-dx * 0.3})" opacity="${op}"><path d="M0 0C-2 -4 -7.6 -9.4 -8 -6.4C-8.6 -3 -4 -1 0 0Z" fill="${c.c}" ${tr(c.f, 0.9)}/><path d="M0 0C-3 .4 -7.4 1 -6.6 3.2C-5.8 5 -2 2.6 0 0Z" fill="${c.c}" ${tr(c.f, 0.9)}/><circle cx="-5.6" cy="-5.4" r=".9" fill="${c.motif}"/><circle cx="-3.6" cy="-3.2" r=".6" fill="${c.motif}"/><circle cx="-4.4" cy="2" r=".6" fill="${c.motif}"/></g>`;
    return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(ctx.ang * 0.25)}) scale(${r2(k)})">${aile(1.6, 0.75)}${aile(0, 1)}</g>`;
  }
  function dosVet(ctx, v) {
    if (v.f === 'cape') return cape(ctx, v.c);
    if (v.f === 'sac') return sac(ctx, v.c);
    if (v.f === 'ailes') return ailes(ctx, v.c);
    return couverture(ctx.corps, ctx.o, v.c);
  }
  // Dos, poses de la base (debout, sourit, couché, en boule, s'étire…) : un seul corps ellipse (ou poil long), le dos en haut.
  const DOS_ANGLE = { boule: -15 };
  const dosCorps = (sh, cx, cy, rx, ry, pose, v) => dosVet({ corps: [sh], o: { x: cx, y: cy + ry * 0.2, a: DOS_ANGLE[pose] || 0, fx: rx * 0.52, cx: -rx * 0.5, cy: -ry * 0.62, k: Math.min(1, rx / 15) }, centre: [cx, cy], haut: [cx - rx * 0.42, cy - ry * 0.86], ang: DOS_ANGLE[pose] || 0 }, v);
  // Assis (la pose de la bulle) : la couverture tombe de part et d'autre du dos, par-dessus le dos et le haut de la cuisse,
  // le bord du bas presque à l'horizontale, le bord de devant derrière l'épaule ; H, P, T, B, kx : les repères d'assisC.
  function dosAssis(H, P, T, B, kx, v) {
    const lisse = [ell(H.cx, H.cy, H.rx, H.ry), ell(P.cx, P.cy, P.rx, P.ry) + ` transform="rotate(-8 ${r2(P.cx)} ${r2(P.cy)})"`, ell(T.cx, T.cy, T.rx, T.ry) + ` transform="rotate(-10 ${r2(T.cx)} ${r2(T.cy)})"`];
    const A1 = [H.cx - H.rx * 0.92, H.cy + H.ry * 0.15], B1 = [P.cx - P.rx * 0.55, P.cy - P.ry * 0.9], aa = Math.atan2(B1[1] - A1[1], B1[0] - A1[0]);
    return dosVet({ corps: lisse, o: { x: P.cx - P.rx * 0.1, y: H.cy + H.ry * 0.1, a: -12, fx: 0, cx: -H.rx * 0.95, cy: -H.ry * 0.55, k: Math.min(1, kx) }, centre: [B.cx, B.cy], haut: [A1[0] + (B1[0] - A1[0]) * 0.32 + Math.sin(aa) * 0.6, A1[1] + (B1[1] - A1[1]) * 0.32 - Math.cos(aa) * 0.6], ang: (aa * 180) / Math.PI }, v);
  }
  // ---- Queue : un ruban qui serre la queue (il suit son tracé) et un nœud à deux boucles et deux pans ----
  // Le ruban qui serre la queue, à la fraction QUEUE_U de son tracé ; renvoie aussi le point et l'angle.
  function bandeQueue(c) {
    const { d, w } = QUEUE_D, [x, y, a] = surTrace(d, QUEUE_U), u0 = Math.max(0, QUEUE_U - 0.05), u1 = Math.min(1, QUEUE_U + 0.05);
    return [`<path d="${d}" pathLength="100" fill="none" stroke="${c.f}" stroke-width="${r2(w + 1.2)}" stroke-dasharray="0 ${r2(u0 * 100)} ${r2((u1 - u0) * 100)} 200"/><path d="${d}" pathLength="100" fill="none" stroke="${c.c}" stroke-width="${r2(w + 0.2)}" stroke-dasharray="0 ${r2(u0 * 100 + 1)} ${r2((u1 - u0) * 100 - 2)} 200"/>`, x, y, a];
  }
  function noeudQueue(c, poil, raye) {
    const [bande, x, y, a] = bandeQueue(c), s = poil ? 1.15 : 1;
    // Nœud rayé (kit de Noël) : des rayures blanches en biais sur les boucles, comme un sucre d'orge.
    const rayures = sg => (raye ? [1.4, 2.8, 4.2].map(k => `<path d="M${sg * k} -3.2l${sg * 1.4} 4.4" stroke="${c.raie}" stroke-width=".7"/>`).join('') : '');
    const boucle = sg => `<clipPath id="nr${nClip + 1}${sg + 1}"><path d="M0 0C${sg * 2} -4.6 ${sg * 6.4} -3.6 ${sg * 5.4} -.4C${sg * 4.8} 1.6 ${sg * 2} 1.2 0 0z"/></clipPath><path d="M0 0C${sg * 2} -4.6 ${sg * 6.4} -3.6 ${sg * 5.4} -.4C${sg * 4.8} 1.6 ${sg * 2} 1.2 0 0z" fill="${c.c}" ${tr(c.f, 0.8)}/><g clip-path="url(#nr${nClip + 1}${sg + 1})">${rayures(sg)}</g><path d="M${sg * 1.4} -1.2q${sg * 1.6} -1.4 ${sg * 3} -.8" stroke="#fff" stroke-width=".6" fill="none" opacity=".6" stroke-linecap="round"/>`;
    const pan = sg => `<path d="M0 .4l${sg * 1.6} 4.4l${sg * 0.9} -.9l${sg * 0.9} 1.1L${sg * 0.9} .2z" fill="${c.c}" ${tr(c.f, 0.8)}/>`;
    // Les boucles s'ouvrent de part et d'autre de la queue (perpendiculaires à son tracé), les pans pendent.
    const n = (((a + 90) % 180) + 180) % 180 - 90;
    nClip++;
    return bande + `<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})">${pan(-1)}${pan(1)}<g transform="rotate(${r2(n)})">${boucle(-1)}${boucle(1)}</g><circle r="1.5" fill="${c.c}" ${tr(c.f, 0.8)}/></g>`;
  }
  function fleurQueue(c, poil) {
    const [bande, x, y] = bandeQueue(c), s = poil ? 1.2 : 1;
    return bande + `<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})">${ell(2.4, 1.6, 2, 0.9)} fill="${c.feuille}" transform="rotate(30 2.4 1.6)"/>${fleurette(0, 0, 2, c)}</g>`;
  }
  function pomponQueue(c, poil) {
    // Le pompon pend sous la queue ; près du sol (queue posée par terre), il prolonge la queue au lieu de traverser le sol.
    const [bande, x, y, a] = bandeQueue(c), s = poil ? 1.15 : 1, rot = y > -6 ? a - 90 : 0;
    return bande + `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)}) scale(${s})"><path d="M0 0v3.2" stroke="${c.f}" stroke-width=".8"/>${fuzzy(0, 5.2, 2.2, 2.1, 9, 0.35)} fill="${c.c}" ${tr(c.f, 0.8)}/></g>`;
  }

  const QUEUE_V = { noeud: noeudQueue, noeudRaye: (c, poil) => noeudQueue(c, poil, true), fleur: fleurQueue, pompon: pomponQueue };
  // Queue : son tracé est celui du dernier queueTrait du dessin (le trait du contour, suivi du trait intérieur, même tracé) ;
  // le vêtement s'y pose (en boule, un peu plus près du corps).
  function queue(h, pose, v, poil) {
    const L = [...h.matchAll(/<path d="([^"]+)" fill="none" stroke="[^"]+" stroke-width="([\d.]+)" stroke-linecap="round" stroke-linejoin="round"\/><path d="\1"/g)];
    if (!L.length) return '';
    QUEUE_D = { d: L[L.length - 1][1], w: +L[L.length - 1][2] };
    QUEUE_U = pose === 'boule' ? 0.8 : 0.86;
    return QUEUE_V[v.f](v.c, poil);
  }
  // Un vêtement seul (vignettes de la Boutique, de Mon sac et des couleurs ; retour du 19/12) : le même dessin, posé sur une
  // tête, un corps ou une queue invisibles (une tête ronde de 14, un corps de 15 × 10, une queue courbe).
  function seul(z, k, couleur) {
    const v = de({ [z]: [k, couleur] }, z);
    if (!v) return '';
    if (z === 'tete') return TETE_V[v.f](0, 0, 14, v.c);
    if (z === 'yeux') return YEUX_V[v.f](0, -1.5, 14, 14 / 13, v.c);
    if (z === 'cou') return COU_V[v.f](0, 0, 14, v.c, 40);
    if (z === 'dos') return dosCorps(ell(0, 0, 15, 10), 0, 0, 15, 10, 'debout', v);
    QUEUE_D = { d: 'M-9 3Q0 -3 9 3', w: 5 };
    QUEUE_U = 0.5;
    return QUEUE_V[v.f](v.c, false);
  }
  return { de, tete: TETE_V, yeux: YEUX_V, cou: COU_V, dosCorps, dosAssis, queue, seul };
})();
const HEART = '<path d="M0 4s-5-3.2-6.6-6.3A3.8 3.8 0 0 1 0-6a3.8 3.8 0 0 1 6.6 3.7C5 .8 0 4 0 4z"/>';
// Signe d'un caractère (TRAITS[].signe, fiche 13) : il flotte au-dessus de la tête de l'animal quand celui-ci suit son
// caractère, du côté opposé à la bulle « … » de la mission.
const SIGNE_ART = {
  '?': '<text class="sg-t" font-size="15">?</text>',
  zzz: '<text class="sg-t" font-size="9"><tspan>z</tspan><tspan dx="1" dy="-3" font-size="11">z</tspan><tspan dx="1" dy="-3" font-size="13">z</tspan></text>',
  miam: '<text class="sg-t" font-size="10">miam</text>',
  coeur: '<g transform="scale(1.4)" fill="#ff7a8a" stroke="#fffbf3" stroke-width=".8">' + HEART + '</g>',
  etoile: '<path transform="scale(1.4)" d="M0-6l1.6 3.9 4.1.3-3.2 2.7 1 4.1L0 2.7-3.5 5l1-4.1-3.2-2.7 4.1-.3z" fill="#F2C862" stroke="#c99a2e" stroke-width=".6"/>'
};
const signeSVG = k => (SIGNE_ART[k] ? `<g class="signe" visibility="hidden" transform="translate(-12 -36)"><g>${SIGNE_ART[k]}</g></g>` : '');
// Nuage du câlin (fiche 20) : petite bulle de pensée (petits ronds dessous) avec un cœur, au-dessus d'un animal qui n'a
// pas encore eu son câlin du jour ; posée sur la carte d'après la taille du dessin (monde.js, majNuage).
// Le cœur est centré sur le corps du nuage (le grand rond, sans les petits ronds dessous), d'après les boîtes mesurées
// des dessins : corps x −1,40 à 16,37 et y −16,39 à −3,88 (centre 7,48 ; −10,14) ; cœur (HEART) x −6,93 à 6,92 et
// y −7,64 à 4,00 (centre 0 ; −1,82). À l'échelle 0,55 : 7,6 × 6,4, soit 5 de marge de chaque côté et 3 en haut et en
// bas ; translation = centre du corps − 0,55 × centre du cœur (vérifié par tests/essai-soins.py).
const NUAGE_CALIN =
  '<g class="nuage" visibility="hidden"><g><circle cx="-1" cy="-1" r="1.3"/><circle cx="2" cy="-4.5" r="1.9"/><path d="M-1-9a4 4 0 0 1 4-4 5 5 0 0 1 9-1 4 4 0 0 1 3 7 3.5 3.5 0 0 1-4 3H3a3.5 3.5 0 0 1-4-5z"/><g class="nc" transform="translate(7.49 -9.13) scale(.55)">' +
  HEART +
  '</g></g></g>';
const ruleIcon = i =>
  `<svg viewBox="0 0 24 24" fill="currentColor">${
    {
      soir: '<path d="M15 3a8 8 0 1 0 6 13A9 9 0 0 1 15 3z"/><circle cx="7" cy="6" r="1.2"/><circle cx="4" cy="10" r=".9"/>',
      maison: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
      patte:
        '<ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="6.2" cy="10.5" r="2.1"/><circle cx="9.7" cy="6.7" r="2.2"/><circle cx="14.3" cy="6.7" r="2.2"/><circle cx="17.8" cy="10.5" r="2.1"/>'
    }[i]
  }</svg>`;
