import type { Metadata } from 'next';
import ContactForm from '../../components/ContactForm';
import Picture from '../../components/Picture';
import { MEDIA, SITE } from '../../lib/content';

const s = SITE.seo.contact;
export const metadata: Metadata = { title: s.title, description: s.description, alternates: { canonical: '/contact/' } };

export default function Contact() {
  const c = SITE.contact;
  const cp = SITE.contactPage;
  return (
    <div className="desk">
      <aside className="desk__wall" data-land aria-label="Le showroom">
        <Picture photo={MEDIA.marbre} priority sizes="100vw" className="cover" />
        <address>
          <strong>{c.address}</strong>
          {c.city}
        </address>
      </aside>
      <div className="desk__side">
        <h1>{cp.headline}</h1>
        <a className="big-phone" href={`tel:${c.phoneHref}`}>
          {c.phone}
        </a>
        <p className="desk__intro">{cp.intro}</p>
        <section aria-labelledby="ecrire">
          <h2 id="ecrire">Ou laissez-moi un message</h2>
          <ContactForm />
        </section>
        <p className="desk__mail">
          <a className="link" href={`mailto:${c.email}`}>
            {c.email}
          </a>
        </p>
      </div>
    </div>
  );
}
