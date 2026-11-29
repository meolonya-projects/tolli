// Soutien (fiche 09) : une section du menu ; une page d'attente, son contenu fera l'objet d'une fiche à part.
const soutien = () =>
  page({ title: SOUTIEN.titre, sec: 'soutien', html: () => `<p class="intro">${SOUTIEN.attente}</p>` });
