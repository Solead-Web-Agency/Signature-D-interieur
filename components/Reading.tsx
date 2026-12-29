'use client';

import { useEffect, useRef } from 'react';
import { clamp, still } from '../lib/motion';

/** Un texte qu'on lit comme on allume une pièce : les mots s'éclairent au fil du défilement. */
export default function Reading({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || still()) return;
    const words = Array.from(el.querySelectorAll('i'));
    el.classList.add('is-live');
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
      const lit = Math.ceil(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    return () => {
      window.removeEventListener('scroll', ask);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <p ref={ref} className="reading">
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((w, i) => (
          <i key={i}>{w} </i>
        ))}
      </span>
    </p>
  );
}
