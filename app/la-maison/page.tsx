import type { Metadata } from 'next';
import Link from 'next/link';
import Glow from '../../components/Glow';
import Picture from '../../components/Picture';
import Reading from '../../components/Reading';
import { MEDIA, SITE } from '../../lib/content';

const s = SITE.seo.maison;
export const metadata: Metadata = { title: s.title, description: s.description, alternates: { canonical: '/la-maison/' } };

const Paragraphs = ({ of }: { of: string[] }) => (
  <>
    {of.map((p) => (
      <p key={p}>{p}</p>
    ))}
  </>
);

export default function Maison() {
  const m = SITE.maison;
  return (
    <article>
      <header className="entrance entrance--title" data-bar="photo">
        <Picture photo={MEDIA.enfilade} tall={MEDIA.couloir} priority className="cover" />
        <h1>{m.headline}</h1>
      </header>

      <section className="metier" aria-label={m.metier.title}>
        <Reading text={m.metier.paragraphs[0]} />
      </section>

      <section className="past">
        <div className="past__img">
          <Picture photo={MEDIA.boiserie} sizes="(max-width: 860px) 100vw, 50vw" className="cover" />
        </div>
        <div className="past__text">
          <h2>{m.parcours.title}</h2>
          <Paragraphs of={m.parcours.paragraphs} />
        </div>
      </section>

      <Glow photo={MEDIA.stone}>
        <h2>{m.montaigne.title}</h2>
        <Paragraphs of={m.montaigne.paragraphs} />
        <Link className="link" href="/realisations/montaigne/">
          Entrer dans Montaigne
        </Link>
      </Glow>

      <section className="statement statement--living">
        <h2>{m.bouche.quote}</h2>
        <Paragraphs of={m.bouche.paragraphs} />
      </section>

      <section className="team">
        <div className="team__img">
          <Picture photo={MEDIA.atelier} sizes="(max-width: 860px) 100vw, 40vw" className="cover" />
        </div>
        <div className="team__text">
          <h2>{m.equipe.title}</h2>
          <Paragraphs of={m.equipe.paragraphs} />
          <Link className="link" href="/contact/">
            Prendre rendez-vous
          </Link>
        </div>
      </section>
    </article>
  );
}
