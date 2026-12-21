// Sons du jeu (fiche 30) : des clochettes fabriquées par le téléphone (Web Audio), notes et rythmes dans SONS (data.js).
// Seulement aux beaux moments ; jamais quand « Sons » est coupé dans les Réglages (S.sons === false) ; sur iPhone, le
// mode silencieux les coupe (session audio « ambient »). Un son refusé par le navigateur ne gêne jamais le jeu.
let audioCtx = null;
const sonsActifs = () => S.sons !== false;
// Le contexte audio naît au premier son (toujours après un toucher : un navigateur refuse le son avant).
function contexteAudio() {
  if (!audioCtx) {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
const frequence = n => 440 * Math.pow(2, (n - 69) / 12);
// Une clochette : la note et ses partiels (SONS.timbre), chacun qui s'éteint en douceur.
function clochette(ctx, t, n, duree, volume) {
  const sortie = ctx.createGain();
  sortie.gain.value = volume;
  sortie.connect(ctx.destination);
  for (const [mult, force, attaque, part] of SONS.timbre) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      fin = t + duree * part;
    o.type = 'sine';
    o.frequency.setValueAtTime(frequence(n) * mult, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(force, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, fin);
    o.connect(g);
    g.connect(sortie);
    o.start(t);
    o.stop(fin + 0.05);
  }
}
// Les notes d'un son : les siennes, puis ses étincelles (hasard fixé : le même son à chaque fois).
function notesDuSon(son) {
  const notes = [...son.notes],
    e = son.etincelles;
  if (e) {
    let graine = 7;
    const hasard = () => (graine = (graine * 9301 + 49297) % 233280) / 233280,
      gamme = [0, 2, 4, 7, 9];
    for (let i = 0; i < e.nb; i++) {
      const n = e.bas + Math.floor((hasard() * (e.haut - e.bas)) / 12) * 12 + gamme[Math.floor(hasard() * 5)];
      notes.push([e.t + hasard() * e.duree, n, 0.35, e.vol * (1 - (i / e.nb) * 0.5)]);
    }
  }
  return notes;
}
// Joue un des sons de SONS (« liberer », « jauge », « pieces », « soiree », « caresse »).
function jouerSon(nom) {
  if (!sonsActifs() || !SONS[nom]) return;
  try {
    const ctx = contexteAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.03;
    for (const [t, n, duree, volume] of notesDuSon(SONS[nom])) clochette(ctx, t0 + t, n, duree, volume);
    (window.sonsJoues || (window.sonsJoues = [])).push(nom);
  } catch (e) {
    /* le son n'est qu'un plus : rien ne s'arrête s'il est refusé */
  }
}
