import type { Metadata } from 'next';
import Link from 'next/link';
import Facade from '../../components/Facade';
import { PROJECTS, SITE } from '../../lib/content';

const s = SITE.seo.realisations;
export const metadata: Metadata = { title: s.title, description: s.description, alternates: { canonical: '/realisations/' } };

export default function Realisations() {
  return (
    <>
      <Facade projects={PROJECTS} first="avenue-victor-hugo" />
      <section className="statement statement--after">
        <h1>{SITE.realisations.headline}</h1>
        <Link className="link" href="/savoir-faire/">
          Comment je travaille
        </Link>
      </section>
    </>
  );
}
