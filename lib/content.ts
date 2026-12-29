import site from '../content/site.json';
import projectsData from '../content/projects.json';
import mediaData from '../content/media.json';

export type Photo = { file: string; alt: string; width: number; height: number; caption?: string };

export type Pair = {
  room: string;
  imagined: Photo; // rendu 3D
  delivered: Photo; // photo finale, recadrée pour se superposer au rendu
};

export type Project = {
  slug: string;
  title: string;
  place: string;
  door: 'arche' | 'droite'; // forme de la porte qui s'ouvre sur l'accueil
  category: string;
  featured: boolean;
  order: number;
  quote?: string;
  text: string[];
  cover: Photo; // plein écran, paysage
  tall: Photo; // la même place sur téléphone, en hauteur
  pairs: Pair[];
  visit: Photo[]; // les photos dans l'ordre où on traverse l'appartement
};

export const SITE = site;
export const MEDIA = mediaData as Record<string, Photo>;
export const PROJECTS = (projectsData as Project[]).slice().sort((a, b) => a.order - b.order);

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);

export function nextProject(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
}

/** La photo par laquelle on entre dans une page : le menu, la porte et l'ouverture de la page partagent la même. */
export type Entrance = { photo: Photo; tall?: Photo; shape: 'arche' | 'droite'; over: boolean };

const vh = PROJECTS.find((p) => p.slug === 'avenue-victor-hugo') as Project;

const PAGES: Record<string, Entrance> = {
  '/realisations/': { photo: vh.cover, tall: vh.tall, shape: 'arche', over: false },
  '/la-maison/': { photo: MEDIA.enfilade, tall: MEDIA.couloir, shape: 'droite', over: true },
  '/savoir-faire/': { photo: MEDIA.jonction, shape: 'droite', over: true },
  '/contact/': { photo: MEDIA.marbre, shape: 'arche', over: false },
};

/** `over` : l'en-tête passe en clair par-dessus la photo tant qu'on est en haut de la page. */
export function entranceOf(path: string): Entrance | undefined {
  const page = PAGES[path];
  if (page) return page;
  const p = PROJECTS.find((x) => path === `/realisations/${x.slug}/`);
  return p && { photo: p.cover, tall: p.tall, shape: p.door, over: true };
}
