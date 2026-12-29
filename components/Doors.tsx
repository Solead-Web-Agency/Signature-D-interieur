'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import Picture from './Picture';
import { plainClick, usePassage } from './Passage';
import { clamp, smooth, still } from '../lib/motion';
import type { Project } from '../lib/content';

/**
 * L'enfilade : chaque appartement s'ouvre comme une porte au fil du défilement.
 * --p va de 0 (porte entrouverte) à 1 (on est dans la pièce). Sans script ou en
 * mouvement réduit, --p vaut 1 : la photo est simplement en plein écran.
 */
export default function Doors({ projects, label }: { projects: Project[]; label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const go = usePassage();

  useEffect(() => {
    const el = root.current;
    if (!el || still()) return;
    el.classList.add('is-live');
    const rooms = Array.from(el.querySelectorAll<HTMLElement>('.door'));
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const room of rooms) {
        const top = room.getBoundingClientRect().top;
        if (top > vh || top < -vh * 2.4) continue;
        room.style.setProperty('--p', smooth(clamp((vh * 0.02 - top) / (vh * 0.78))).toFixed(4));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    rooms.forEach((r) => r.style.setProperty('--p', '0'));
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const enter = (e: React.MouseEvent<HTMLAnchorElement>, p: Project) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    const stage = e.currentTarget;
    const r = stage.getBoundingClientRect();
    const open = parseFloat(getComputedStyle(stage).getPropertyValue('--p')) || 0;
    const q = 1 - open;
    const css = getComputedStyle(stage.querySelector('.door__opening')!);
    const side = (parseFloat(css.getPropertyValue('--side')) / 100) * r.width * q;
    go(`/realisations/${p.slug}/`, {
      top: Math.max(0, r.top) + r.height * 0.15 * q,
      bottom: Math.max(0, window.innerHeight - r.bottom) + r.height * 0.11 * q,
      left: side,
      right: side,
      round: p.door === 'arche' ? (parseFloat(css.getPropertyValue('--round')) / 100) * window.innerWidth * q : 0,
      mode: 'mask',
      scale: 1 + 0.16 * q,
      veil: 0.42 * q,
    });
  };

  return (
    <div ref={root} className="doors">
      {projects.map((p) => (
        <article key={p.slug} className={`door door--${p.door}`} data-bar="porte">
          <Link
            href={`/realisations/${p.slug}/`}
            className="door__stage"
            aria-label={`${label ? `${label} : ` : ''}${p.title}, ${p.place}`}
            onClick={(e) => enter(e, p)}
          >
            <span className="door__name" aria-hidden="true">
              {p.title}
            </span>
            <span className="door__opening">
              <Picture photo={p.cover} tall={p.tall} className="door__img" />
              <span className="door__name door__name--light" aria-hidden="true">
                {p.title}
              </span>
              <span className="door__foot">
                <span className="door__title">{p.title}</span>
                <span>{p.place}</span>
              </span>
            </span>
          </Link>
        </article>
      ))}
    </div>
  );
}
