import type { Metadata } from 'next';
import Link from 'next/link';
import Picture from '../../components/Picture';
import Plan from '../../components/Plan';
import Samples from '../../components/Samples';
import Sliding from '../../components/Sliding';
import { MEDIA, SITE, getProject } from '../../lib/content';

const s = SITE.seo.savoirFaire;
export const metadata: Metadata = { title: s.title, description: s.description, alternates: { canonical: '/savoir-faire/' } };

export default function SavoirFaire() {
  const sf = SITE.savoirFaire;
  const vh = getProject('avenue-victor-hugo')!;
  const sablons = getProject('sablons')!;
  const doors = [
    { photo: vh.tall, shape: 'arche' },
    { photo: sablons.tall, shape: 'droite' },
  ];
  const samples = SITE.materials.map((m) => ({
    name: m.name,
    photo: m.photo,
    href: `/realisations/${m.project}/`,
    from: getProject(m.project)!.title,
  }));

  return (
    <article>
      <Sliding photo={MEDIA.jonction} left={sf.doors[0]} right={sf.doors[1]}>
        <h1>
          <span className="sr">{sf.doors.join(' ')}, </span>
          {sf.doorsAfter}
        </h1>
        <div className="sliding__two">
          {sf.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Sliding>

      <section className="night night--plan" data-bar="nuit" aria-labelledby="steps">
        <h2 id="steps">Comment je travaille</h2>
        <Plan steps={sf.steps} />
      </section>

      <section className="stock" aria-labelledby="matter">
        <div className="centered">
          <h2 id="matter">{sf.materialsTitle}</h2>
          <p>{sf.materialsText}</p>
        </div>
        <Samples items={samples} />
      </section>

      <section className="offers" aria-label="Deux façons de travailler avec moi">
        {sf.offers.map((o, i) => (
          <div key={o.title}>
            <div className={`offers__door offers__door--${doors[i].shape}`}>
              <Picture photo={doors[i].photo} sizes="(max-width: 860px) 70vw, 26vw" className="cover" />
            </div>
            <h2>{o.title}</h2>
            <p>{o.text}</p>
          </div>
        ))}
      </section>
      <p className="after-doors">
        <Link className="link" href="/contact/">
          Prendre rendez-vous
        </Link>
      </p>
    </article>
  );
}
