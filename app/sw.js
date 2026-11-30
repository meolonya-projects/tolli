// Hors connexion et ouverture rapide (fiche 11, point 1) : l'app est gardée sur le téléphone et s'ouvre toujours depuis
// cette réserve. La nouvelle version se télécharge en arrière-plan, en entier (index.html, chaque fichier qu'il nomme,
// les icônes du fichier de description), dans une réserve neuve qui ne remplace l'ancienne qu'une fois complète : jamais
// un mélange de deux versions. Elle sert à l'ouverture suivante. Aucune liste de fichiers à tenir : celle d'index.html.
// La mesure d'audience (Umami, fiche 21) n'y entre jamais : la réserve ne garde que les fichiers de l'app (même adresse),
// et le script d'Umami, ajouté par mesure.js, n'est pas nommé par index.html.
// Enregistré par game.js, seulement sur une vraie adresse (pas en fichier local, pas dans un cadre).
const RESERVE = 'tolli-';
const racine = () => self.registration.scope;
let derniere = 0; // heure de la dernière mise à jour lancée (au plus une toutes les 10 minutes)

async function miseAJour() {
  derniere = Date.now();
  const nom = RESERVE + derniere,
    reserve = await caches.open(nom),
    lire = async u => {
      const r = await fetch(u, { cache: 'no-cache' });
      if (!r.ok) throw new Error(u);
      return r;
    };
  try {
    const index = await lire(racine()),
      html = await index.clone().text(),
      urls = new Set([...html.matchAll(/(?:src|href)="([^"#?:]+)"/g)].map(m => new URL(m[1], racine()).href));
    for (const u of [...urls])
      if (u.endsWith('.webmanifest'))
        ((await (await lire(u)).json()).icons || []).forEach(i => urls.add(new URL(i.src, u).href));
    await reserve.put(racine(), index);
    await Promise.all([...urls].map(async u => reserve.put(u, await lire(u))));
  } catch (e) {
    await caches.delete(nom);
    return;
  }
  for (const k of await caches.keys()) if (k.startsWith(RESERVE) && k !== nom) await caches.delete(k);
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(miseAJour());
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(racine())) return;
  const page = req.mode === 'navigate';
  if (page && Date.now() - derniere > 6e5) e.waitUntil(miseAJour());
  e.respondWith(caches.match(page ? racine() : req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
