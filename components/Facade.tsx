'use client';

import Link from 'next/link';
import { useState } from 'react';
import Picture from './Picture';
import { plainClick, usePassage } from './Passage';
import type { Project } from '../lib/content';

/** Les appartements côte à côte, comme des portes sur un même palier. Celle qu'on approche s'ouvre. */
export default function Facade({ projects, first }: { projects: Project[]; first: string }) {
  const go = usePassage();
  const [near, setNear] = useState<string | null>(null);

  const enter = (e: React.MouseEvent<HTMLAnchorElement>, p: Project) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    const el = e.currentTarget.querySelector<HTMLElement>('.leaf__door')!;
    const r = el.getBoundingClientRect();
    go(`/realisations/${p.slug}/`, {
      top: r.top,
      left: r.left,
      right: document.documentElement.clientWidth - r.right,
      bottom: window.innerHeight - r.bottom,
      round: Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2),
      mode: 'box',
    });
  };

  return (
    <ul className={`facade${near ? ' has-near' : ''}`} onPointerLeave={() => setNear(null)}>
      {projects.map((p) => (
        <li key={p.slug} className={`leaf leaf--${p.door}${near === p.slug ? ' is-near' : ''}`}>
          <Link
            href={`/realisations/${p.slug}/`}
            onClick={(e) => enter(e, p)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(p.slug)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setNear(p.slug)}
            onBlur={() => setNear(null)}
          >
            <span className="leaf__door" data-land={p.slug === first || undefined}>
              <Picture photo={p.cover} tall={p.tall} priority sizes="(max-width: 860px) 80vw, 60vw" className="cover" />
            </span>
            <span className="leaf__name">{p.title}</span>
            <span className="leaf__place">{p.place}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
