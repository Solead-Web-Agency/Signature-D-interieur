import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Picture from '../../../components/Picture';
import Doors from '../../../components/Doors';
import Seam from '../../../components/Seam';
import Visit from '../../../components/Visit';
import { PROJECTS, getProject, nextProject } from '../../../lib/content';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title}, ${p.place} | Signature d’Intérieurs`,
    description: `${p.quote ?? p.text[0]} Appartement conçu et réalisé de A à Z par Signature d’Intérieurs.`,
    alternates: { canonical: `/realisations/${p.slug}/` },
    openGraph: { images: [`/photos/${p.cover.file}-s.webp`] },
  };
}

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const words = (
    <>
      {p.quote && <p className="walk__quote">{p.quote}</p>}
      {p.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </>
  );

  return (
    <article>
      <header className="entrance entrance--project" data-bar="photo">
        <Picture photo={p.cover} tall={p.tall} priority className="cover" />
        <div className="door__foot">
          <h1 className="door__title">{p.title}</h1>
          <span>{p.place}</span>
        </div>
      </header>

      {p.pairs.length > 0 && (
        <section className="night" data-bar="nuit" aria-label="Avant travaux et après">
          <div className="centered centered--voice">{words}</div>
          {p.pairs.map((pair) => (
            <Seam key={pair.room} pair={pair} />
          ))}
        </section>
      )}

      <Visit photos={p.visit}>{p.pairs.length === 0 && words}</Visit>

      <nav aria-label="Projet suivant">
        <Doors projects={[nextProject(p.slug)]} label="Projet suivant" />
      </nav>
    </article>
  );
}
