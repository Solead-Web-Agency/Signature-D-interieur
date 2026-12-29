'use client';

import { useState } from 'react';
import { SITE } from '../lib/content';

/**
 * Le site est exporté en statique : le formulaire envoie vers NEXT_PUBLIC_FORM_ENDPOINT
 * (webhook n8n, Formspree ou le futur backoffice). Sans endpoint configuré, il ouvre
 * un e-mail prérempli vers l'adresse de contact.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

export default function ContactForm() {
  const f = SITE.contactPage.form;
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'mail' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!ENDPOINT) {
      const body = Object.entries(data)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k} : ${v}`)
        .join('\n');
      window.location.href = `mailto:${SITE.contact.email}?subject=${encodeURIComponent('Demande depuis le site')}&body=${encodeURIComponent(body)}`;
      setState('mail');
      return;
    }
    setState('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      setState(res.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'sent' || state === 'mail') {
    return (
      <p className="form__done" role="status">
        {state === 'sent' ? f.confirmation : f.mailto}
      </p>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      {/* Le formulaire se lit comme une phrase ; chaque trou garde son étiquette pour les lecteurs d'écran. */}
      <div className="letter">
        <p>
          Bonjour, je m’appelle{' '}
          <input name="Nom" aria-label="Votre nom" placeholder="votre nom" autoComplete="name" size={12} required />
        </p>
        <p>
          J’ai un projet pour{' '}
          <select name="Projet" aria-label="Votre projet" defaultValue={f.projectOptions[0]}>
            {f.projectOptions.map((o) => (
              <option key={o} value={o}>
                {o.charAt(0).toLowerCase() + o.slice(1)}
              </option>
            ))}
          </select>
          , à <input name="Lieu" aria-label="Où se trouve le bien" placeholder="ville ou quartier" size={13} />, d’environ{' '}
          <input className="letter__short" name="Surface" aria-label="Surface à peu près, en mètres carrés" placeholder="80" inputMode="numeric" size={3} /> m².
        </p>
        <p>
          Vous pouvez me rappeler au{' '}
          <input name="Téléphone" type="tel" aria-label="Votre téléphone" placeholder="06 00 00 00 00" autoComplete="tel" size={12} required />, ou m’écrire à{' '}
          <input name="E-mail" type="email" aria-label="Votre e-mail, facultatif" placeholder="votre e-mail" autoComplete="email" size={14} />
        </p>
      </div>
      <div className="field">
        <label htmlFor="message">{f.message}</label>
        <textarea id="message" name="Message" rows={3} />
      </div>
      <p className="form__privacy">{f.privacy}</p>
      {state === 'error' && (
        <p className="form__error" role="alert">
          Le message n&rsquo;est pas parti. Appelez directement le {SITE.contact.phone}, ou réessayez dans un instant.
        </p>
      )}
      <button className="button" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Envoi…' : f.submit}
      </button>
    </form>
  );
}
