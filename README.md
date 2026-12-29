# Signature d'Intérieurs — site

Next.js 15 (App Router) exporté en statique.

- `npm install` puis `npm run dev` pour travailler, `npm run build` pour générer le site dans `out/` (fichiers statiques, à poser sur n'importe quel hébergement).
- Tous les textes sont dans `content/site.json`, les projets dans `content/projects.json`, les photos de l'accueil et des pages dans `content/media.json`. Le futur backoffice n'aura qu'à écrire ces fichiers (ou servir le même format en API).
- Photos : `public/photos/<nom>.webp` (2600 px) et `<nom>-s.webp` (1300 px), toutes étalonnées avec les mêmes réglages.
- Portes : `components/Doors.tsx` (accueil et « projet suivant ») ouvre un projet au défilement ; le champ `door` d'un projet vaut `arche` ou `droite`.
- Passage d'une page à l'autre : `components/Passage.tsx`. La porte cliquée s'agrandit jusqu'à la page suivante. La photo d'entrée de chaque page est définie une seule fois dans `lib/content.ts` (`entranceOf`) : le menu, la transition et le haut de la page utilisent la même.
- En-tête : toujours visible, il prend la couleur de la section qu'il survole (attribut `data-bar` sur la section, règles dans `lib/bar.ts`). Sur l'accueil, le logo du mur part au défilement et se fige dans l'en-tête.
- Menu : `components/Header.tsx`. Réalisations : `components/Facade.tsx`. Fiche projet : `components/Visit.tsx`, photos et légendes dans `visit` (`content/projects.json`), dans l'ordre de la visite.
- Savoir-faire : `Sliding.tsx` (les deux matières), `Plan.tsx` (le plan dessiné en SVG, une étape de texte = une étape du plan), `Samples.tsx` (liste `materials` dans `content/site.json`). Les textures du plan sont les fichiers `sol-*.webp`.
- Si le visiteur a demandé moins de mouvement dans son système, tout est affiché sans animation.
- Ouverture : le logo est positionné en pourcentage de la photo (`.hero__wall`). Si la photo change, reprendre ces valeurs.
- Formulaire de contact : renseigner `NEXT_PUBLIC_FORM_ENDPOINT` (webhook n8n, Formspree…) au build. Sans ça, il ouvre un e-mail prérempli.
- TypeScript 5 obligatoire (Next 15 ne supporte pas TypeScript 7).

À compléter avant mise en ligne : mentions légales (forme juridique, SIRET, hébergeur), e-mail affiché, prénoms de l'équipe, surfaces et années des projets, noms exacts des matières (légendes et liste `materials`).
