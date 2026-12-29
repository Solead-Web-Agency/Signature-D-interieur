import Link from 'next/link';
import { SITE } from '../lib/content';

export default function Footer() {
  const c = SITE.contact;
  return (
    <footer className="footer" data-bar="nuit">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="footer__logo" src="/brand/logo-grege.png" alt="Signature d’Intérieurs, Paris" width={1100} height={812} loading="lazy" />
      <nav className="footer__nav" aria-label="Pages du site">
        {SITE.nav.map((n) => (
          <Link key={n.href} href={n.href}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="footer__cols">
        <address>
          {c.address}
          <br />
          {c.city}
        </address>
        <p>
          <a href={`tel:${c.phoneHref}`}>{c.phone}</a>
          <br />
          <a href={`mailto:${c.email}`}>{c.email}</a>
        </p>
        <p>
          <a href={c.instagram} rel="noopener">Instagram</a>
          <br />
          <a href={c.linkedin} rel="noopener">LinkedIn</a>
        </p>
      </div>
      <p className="footer__legal">
        <Link href="/mentions-legales/">Mentions légales</Link>
      </p>
    </footer>
  );
}
