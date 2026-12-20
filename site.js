// Site vitrine de Tölli (fiche 19). Sans ce script, la page reste entière et tous ses liens marchent.
// Mesure d'audience (fiche 21) : la même que l'app, par son propre fichier (mesure.js de l'app, chargé juste après
// celui-ci) et sa balise #mesure-umami (reprise de src/index.html par publication/preparer.sh) : rien n'est compté hors
// de tolli.app, rien n'est attendu, et un refus fait ici vaut aussi dans l'app (même réglage umami.disabled, même
// adresse). Les visites du site se distinguent de celles de l'app par l'adresse des pages (« / », « /app/ »).
// Les moments comptés sur le site, seul endroit de leurs noms (data-mesure="clé" sur les liens) :
const MESURES = {
  essayer: 'essayer',
  prevenir: 'prevenez-moi'
};
// mesure.js lit le choix « Vie privée » de la partie (S.compter) ; le site n'a pas de partie : seul le réglage
// umami.disabled compte.
const S = {};

// Bouton « Menu » (téléphone) : ouvre et ferme la liste des quatre liens ; un lien touché la referme.
(() => {
  const bouton = document.getElementById('menu-btn'),
    liste = document.getElementById('menu-liste');
  if (!bouton || !liste) return;
  const ouvrir = oui => {
    liste.hidden = !oui;
    bouton.setAttribute('aria-expanded', String(oui));
  };
  bouton.addEventListener('click', () => ouvrir(liste.hidden));
  liste.addEventListener('click', e => e.target.closest('a') && ouvrir(false));
})();

// Touchers comptés (« Essayer », « Prévenez-moi ») : le lien part dès que le moment est envoyé, au plus tard après
// 0,4 s ; sans mesure active (autre adresse, refus, Umami absent ou bloqué), le lien marche tout de suite, comme avant.
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-mesure]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (typeof mesureActive !== 'function' || !mesureActive() || !window.umami) return;
  e.preventDefault();
  let parti = false;
  const partir = () => {
    if (!parti) (parti = true), (location.href = a.href);
  };
  setTimeout(partir, 400);
  try {
    Promise.resolve(window.umami.track(MESURES[a.dataset.mesure])).then(partir, partir);
  } catch (x) {
    partir();
  }
});

// « Vie privée » : ne plus compter mes visites, ou compter de nouveau (choixMesure, mesure.js) ; l'état affiché suit le
// réglage gardé sur le téléphone. Le choix n'apparaît qu'avec ce script (sans lui, il ne pourrait rien faire).
window.addEventListener('DOMContentLoaded', () => {
  const choix = document.getElementById('choix-mesure');
  if (!choix || typeof choixMesure !== 'function') return;
  const montrer = () => {
    const refuse = umamiRefuse();
    choix.querySelectorAll('[data-si]').forEach(el => (el.hidden = (el.dataset.si === 'refuse') !== refuse));
  };
  choix.addEventListener('click', e => {
    const b = e.target.closest('button[data-compter]');
    if (!b) return;
    choixMesure(b.dataset.compter === 'oui');
    montrer();
    choix.querySelector('[data-si]:not([hidden]) button').focus();
  });
  montrer();
  choix.hidden = false;
});

// Confettis autour de « Chaque soir, une récompense » : au survol, ou à l'arrivée à l'écran sans souris (téléphone).
(function(){var z=document.querySelector('#recompenses .feat-in');if(!z)return;var c=['#F2A57C','#F6BC34','#5FB866','#7FD3C4','#F4A3B8'],t=0;
function fete(){var n=Date.now();if(n-t<1800)return;t=n;var r=z.getBoundingClientRect();for(var i=0;i<26;i++){var e=document.createElement('span');e.className='confetti'+(i%3?'':' rond');
var a=Math.random()*Math.PI*2,x=r.width/2+Math.cos(a)*Math.min(r.width*0.42,380),y=r.height/2+Math.sin(a)*r.height*0.55;
e.style.left=x+'px';e.style.top=y+'px';e.style.background=c[i%c.length];e.style.setProperty('--dx',(Math.cos(a)*40)+'px');e.style.setProperty('--dy',(Math.sin(a)*30+30)+'px');e.style.setProperty('--r',(Math.random()*360)+'deg');e.style.animationDelay=(Math.random()*.3)+'s';
z.appendChild(e);setTimeout(function(e){e.remove()},2200,e)}}
z.addEventListener('mouseenter',fete);
if('IntersectionObserver' in window&&!matchMedia('(hover:hover)').matches){new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)fete()})},{threshold:.6}).observe(z)}})();
