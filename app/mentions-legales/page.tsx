import type { Metadata } from 'next';
import { SITE } from '../../lib/content';

export const metadata: Metadata = { title: "Mentions légales | Signature d'Intérieurs", robots: { index: false } };

export default function Mentions() {
  const c = SITE.contact;
  return (
    <article className="legal">
      <h1 >Mentions légales</h1>
      <h2>Éditeur</h2>
      <p>
        Signature d&rsquo;Intérieurs, [forme juridique, capital, RCS, SIRET à compléter]
        <br />
        {c.address}, {c.city}
        <br />
        {c.phone}, {c.email}
      </p>
      <h2>Directeur de la publication</h2>
      <p>Philippe Attia</p>
      <h2>Conception et hébergement</h2>
      <p>Site conçu par Solead Agency, Paris. Hébergeur : [à compléter].</p>
      <h2>Photos</h2>
      <p>Toutes les photos sont la propriété de Signature d&rsquo;Intérieurs. Merci de ne pas les reproduire sans accord.</p>
      <h2>Données personnelles</h2>
      <p>
        Les informations envoyées par le formulaire servent uniquement à vous recontacter. Elles ne sont ni revendues ni
        transmises. Pour les consulter ou les faire supprimer : {c.email}.
      </p>
    </article>
  );
}
