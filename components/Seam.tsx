'use client';

import { useEffect, useRef, useState } from 'react';
import Picture from './Picture';
import type { Pair } from '../lib/content';

/** Le rendu 3D et la pièce livrée, même cadrage, séparés par une ligne qu'on fait glisser. */
export default function Seam({ pair }: { pair: Pair }) {
  const [pos, setPos] = useState(50);
  const [moving, setMoving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Une seule fois, à l'arrivée à l'écran : la photo livrée recouvre le dessin jusqu'au milieu.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.6) return;
    setPos(100);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPos(50);
        io.disconnect();
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure className="seam">
      <div ref={ref} className={`seam__frame${moving ? ' is-moving' : ''}`} style={{ ['--pos' as string]: `${pos}%` }}>
        <Picture photo={pair.delivered} className="seam__img" />
        <div className="seam__top">
          <Picture photo={pair.imagined} className="seam__img" />
        </div>
        <span className="seam__line" aria-hidden="true" />
        <input
          className="seam__range"
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onPointerDown={() => setMoving(true)}
          onPointerUp={() => setMoving(false)}
          onPointerCancel={() => setMoving(false)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${pair.room} : comparer le rendu 3D et la pièce livrée`}
        />
      </div>
      <figcaption className="seam__caption">
        <span>Imaginé</span>
        <span>Livré</span>
      </figcaption>
    </figure>
  );
}
