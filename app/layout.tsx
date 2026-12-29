import type { Metadata, Viewport } from 'next';
import '@fontsource/libre-caslon-display/400.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import './globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Passage from '../components/Passage';
import { SITE } from '../lib/content';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.baseUrl),
  title: SITE.seo.home.title,
  description: SITE.seo.home.description,
  openGraph: { siteName: SITE.name, locale: 'fr_FR', type: 'website' },
  icons: { icon: '/brand/icon.png' },
};

export const viewport: Viewport = { themeColor: '#e4e2d6', width: 'device-width', initialScale: 1 };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: SITE.name,
  url: SITE.baseUrl,
  telephone: SITE.contact.phoneHref,
  email: SITE.contact.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '36 rue de Penthièvre',
    postalCode: '75008',
    addressLocality: 'Paris',
    addressCountry: 'FR',
  },
  sameAs: [SITE.contact.instagram, SITE.contact.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Des extensions de navigateur (Scribe…) ajoutent des attributs à <html> avant React : on ignore cet écart, sur cette balise seulement.
    <html lang="fr" suppressHydrationWarning>
      <body>
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <Passage>
          <Header />
          <main id="contenu">{children}</main>
          <Footer />
        </Passage>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
