'use client';

import { useEffect, useRef } from 'react';
import Picture from './Picture';
import { useScrub } from '../lib/motion';
import type { Photo } from '../lib/content';

/**
 * La visite : on défile vers le bas, on avance dans l'appartement. Les photos sont posées
 * sur une même ligne de sol, à des hauteurs différentes. Sur téléphone, elles s'empilent.
 */
export default function Visit({ photos, children }: { photos: Photo[]; children?: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  // La longueur du parcours suit la largeur réelle de la rangée.
  useEffect(() => {
    const el = root.current;
    const row = track.current;
    if (!el || !row) return;
    const size = () => el.style.setProperty('--walk', `${Math.max(0, row.scrollWidth - document.documentElement.clientWidth)}px`);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(row);
    window.addEventListener('resize', size);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', size);
    };
  }, []);

  useScrub(root, (p, el) => el.style.setProperty('--p', p.toFixed(5)));

  return (
    <section ref={root} className="walk" aria-label="Photos de l’appartement">
      <div className="walk__stage">
        <div ref={track} className="walk__track">
          {children && <div className="walk__text">{children}</div>}
          {photos.map((ph) => {
            const tall = ph.height > ph.width;
            return (
              <figure key={ph.file} className={`walk__item walk__item--${tall ? 'tall' : 'wide'}`} style={{ ['--r' as string]: ph.width / ph.height }}>
                <Picture photo={ph} sizes={tall ? '(max-width: 860px) 100vw, 50vh' : '(max-width: 860px) 100vw, 100vh'} />
                <figcaption>{ph.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
