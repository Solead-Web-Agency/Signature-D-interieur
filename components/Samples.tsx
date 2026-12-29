'use client';

import Link from 'next/link';
import { useState } from 'react';
import Picture from './Picture';
import type { Photo } from '../lib/content';

type Sample = { name: string; photo: Photo; href: string; from: string };

/** L'échantillothèque : on passe sur un nom, la matière s'ouvre à côté. Sur téléphone, une rangée qu'on fait glisser. */
export default function Samples({ items }: { items: Sample[] }) {
  const [look, setLook] = useState({ now: 0, before: 0 });
  const see = (i: number) => setLook((l) => (l.now === i ? l : { now: i, before: l.now }));
  return (
    <ul className="samples">
      {items.map((m, i) => (
        <li key={m.name} className={look.now === i ? 'is-now' : look.before === i ? 'is-before' : undefined}>
          <Link href={m.href} onPointerEnter={(e) => e.pointerType === 'mouse' && see(i)} onFocus={() => see(i)}>
            <span className="samples__img">
              <Picture photo={m.photo} sizes="(max-width: 860px) 76vw, 50vw" className="cover" />
            </span>
            <span className="samples__name">{m.name}</span>
            <span className="samples__from">{m.from}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
