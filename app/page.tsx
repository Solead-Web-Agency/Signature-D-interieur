import Link from 'next/link';
import Doors from '../components/Doors';
import Picture from '../components/Picture';
import Seam from '../components/Seam';
import { MEDIA, PROJECTS, SITE } from '../lib/content';

export default function Home() {
  const h = SITE.home;
  const pair = PROJECTS.flatMap((p) => p.pairs)[0];

  return (
    <>
      {/* Le mur est calé sur le cadre en laiton de la photo : le logo y reste accroché à toutes les tailles. */}
      <section className="hero" data-bar="clair" aria-label="Signature d’Intérieurs, Paris">
        <div className="hero__wall">
          <Picture photo={MEDIA.hero} priority className="hero__img" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero__logo" src="/brand/logo-encre.png" alt="Signature d’Intérieurs, Paris" width={1100} height={812} />
        </div>
      </section>

      <section className="statement">
        <h1>
          {h.headline.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </h1>
        <p>{h.intro}</p>
      </section>

      <Doors projects={PROJECTS.filter((p) => p.featured)} />

      <p className="after-doors">
        <Link className="link" href="/realisations/">
          Toutes les réalisations
        </Link>
      </p>

      <section className="matter" aria-labelledby="matter">
        <div className="matter__pair">
          <Picture photo={MEDIA.stone} sizes="50vw" className="cover" />
          <Picture photo={MEDIA.wood} sizes="50vw" className="cover" />
        </div>
        <div className="centered">
          <h2 id="matter">{h.materialsTitle}</h2>
          <p>{h.materialsText}</p>
        </div>
      </section>

      {pair && (
        <section className="night" data-bar="nuit" aria-labelledby="seam">
          <div className="centered">
            <h2 id="seam">{h.seamTitle}</h2>
            <p>{h.seamText}</p>
          </div>
          <Seam pair={pair} />
        </section>
      )}

      <section className="statement statement--living">
        <h2>{h.livingTitle}</h2>
        <p>{h.livingText}</p>
        <Link className="link" href="/savoir-faire/">
          Comment je travaille
        </Link>
      </section>

      <section className="visit" aria-labelledby="visit">
        <Picture photo={MEDIA.showroom} sizes="(max-width: 760px) 100vw, 45vw" className="visit__img" />
        <div className="visit__text">
          <h2 id="visit">{h.showroomTitle}</h2>
          <p>{h.showroomText}</p>
          <Link className="link" href="/contact/">
            Prendre rendez-vous
          </Link>
        </div>
      </section>
    </>
  );
}
