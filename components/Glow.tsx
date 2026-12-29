'use client';

import { useRef } from 'react';
import Picture from './Picture';
import { clamp, smooth, useScrub } from '../lib/motion';
import type { Photo } from '../lib/content';

/** La pierre rétroéclairée de Montaigne : éteinte quand on arrive, elle s'allume pendant qu'on lit. */
export default function Glow({ photo, children }: { photo: Photo; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScrub(ref, (p, el) => el.style.setProperty('--p', smooth(clamp((p - 0.08) / 0.6)).toFixed(4)));
  return (
    <section ref={ref} className="glow" data-bar="nuit">
      <div className="glow__stage">
        <div className="glow__text">{children}</div>
        <div className="glow__stone">
          <Picture photo={photo} sizes="(max-width: 860px) 100vw, 50vw" className="cover" />
        </div>
      </div>
    </section>
  );
}
