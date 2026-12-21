// Petits outils communs, sans DOM ni SVG : texte, nombres, hasard, couleurs.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = (n, d = 0) => n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
// Hasard : un élément au hasard ; un élément selon des poids ([[valeur, poids], …]).
const pickOne = a => a[Math.floor(Math.random() * a.length)];
function weighted(items) {
  const tw = items.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tw;
  for (const [v, w] of items) {
    r -= w;
    if (r <= 0) return v;
  }
  return items[0][0];
}
// Un nombre et son mot, au singulier ou au pluriel : nb(3, MOTS.soir) → « 3 soirs ».
const nb = (n, [un, plusieurs]) => `${fmt(n)} ${n > 1 ? plusieurs : un}`;
const cap = t => t[0].toLocaleUpperCase('fr') + t.slice(1);
const mix = (a, b, t) =>
  '#' +
  [0, 2, 4]
    .map(i =>
      Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - t) + parseInt(b.substr(i + 1, 2), 16) * t)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
// Couleur plus ou moins saturée (k : 1 telle quelle, plus de 1 plus vive), même teinte et même clarté.
function sature(c, k) {
  if (k === 1) return c;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255),
    mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    l = (mx + mn) / 2,
    d = mx - mn;
  if (!d) return c;
  const s0 = d / (1 - Math.abs(2 * l - 1)),
    h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4,
    s = Math.min(1, s0 * k),
    C = (1 - Math.abs(2 * l - 1)) * s,
    X = C * (1 - Math.abs((h % 2) - 1)),
    m = l - C / 2,
    [r1, g1, b1] = [
      [C, X, 0],
      [X, C, 0],
      [0, C, X],
      [0, X, C],
      [X, 0, C],
      [C, 0, X]
    ][Math.floor(h) % 6];
  return (
    '#' +
    [r1, g1, b1]
      .map(v =>
        Math.round((v + m) * 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}
const norm = s => s.trim().toLocaleLowerCase('fr');
// Date d'un numéro de jour (calendrier réel, regles.js) : « 23 novembre 2026 », « 1er décembre 2026 » ; court : sans l'année.
const dateTxt = (j, court) =>
  new Date(j * 864e5)
    .toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      ...(court ? {} : { year: 'numeric' }),
      timeZone: 'UTC'
    })
    .replace(/^1 /, '1er ');
// La même date sur une page de calendrier (fiche 29, page d'hier) : [jour, mois court] : [19, 'déc'].
const dateCalendrier = j => {
  const d = new Date(j * 864e5);
  return [d.getUTCDate(), d.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' }).replace('.', '')];
};
// La même date en chiffres, sur une ligne : « 02/12/2026 » (fiche d'un animal, fiche 23).
const dateChiffres = j =>
  new Date(j * 864e5).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
  });
