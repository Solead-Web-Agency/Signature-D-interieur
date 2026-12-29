'use client';

import { useRef } from 'react';
import Picture from './Picture';
import { clamp, smooth, useScrub } from '../lib/motion';
import type { Photo } from '../lib/content';

/** Deux matières, un seul joint : au défilement elles coulissent et laissent voir ce qu'il y a derrière. */
export default function Sliding({ photo, left, right, children }: { photo: Photo; left: string; right: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScrub(ref, (p, el) => el.style.setProperty('--p', smooth(clamp((p - 0.04) / 0.72)).toFixed(4)));
  return (
    <header ref={ref} className="sliding" data-bar="coulisse">
      <div className="sliding__stage">
        <div className="sliding__behind">{children}</div>
        {[left, right].map((word, i) => (
          <div key={word} className={`sliding__leaf sliding__leaf--${i ? 'right' : 'left'}`} aria-hidden="true">
            <Picture photo={{ ...photo, alt: '' }} priority className="cover" />
            <span>{word}</span>
          </div>
        ))}
      </div>
    </header>
  );
}
