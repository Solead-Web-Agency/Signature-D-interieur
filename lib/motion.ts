import { useEffect, type RefObject } from 'react';

export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => v * v * (3 - 2 * v);

/**
 * Relie une section épinglée au défilement : `draw` reçoit 0 quand elle touche le haut
 * de l'écran, 1 quand elle s'apprête à partir. La classe `is-live` n'est posée que si
 * le mouvement est permis ; sans elle, la feuille de style donne une version immobile.
 */
export function useScrub(ref: RefObject<HTMLElement | null>, draw: (p: number, el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || still()) return;
    el.classList.add('is-live');
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      draw(clamp(-r.top / Math.max(1, r.height - window.innerHeight)), el);
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    draw(0, el);
    update();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      if (frame) cancelAnimationFrame(frame);
      el.classList.remove('is-live');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
