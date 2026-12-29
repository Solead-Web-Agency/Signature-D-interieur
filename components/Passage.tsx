'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Picture from './Picture';
import { entranceOf, type Entrance } from '../lib/content';
import { still } from '../lib/motion';

/**
 * Le passage : la porte sur laquelle on clique s'agrandit jusqu'à remplir l'écran,
 * et la page suivante commence exactement sur cette image.
 *  - `mask` : la photo est déjà à la taille de l'écran, on élargit l'ouverture.
 *  - `box`  : la photo est cadrée dans la porte, c'est la porte qui grandit.
 * Si la page d'arrivée a un élément `data-land`, la photo se referme dessus.
 */
type From = { top: number; right: number; bottom: number; left: number; round: number; mode: 'mask' | 'box'; scale?: number; veil?: number };
type Run = Entrance & { href: string; from: From };

const Ctx = createContext<(href: string, from: From) => void>(() => {});
export const usePassage = () => useContext(Ctx);

/** Laisse le navigateur gérer nouvel onglet, clic molette, etc. */
export const plainClick = (e: React.MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

const EASE = 'cubic-bezier(0.7, 0, 0.16, 1)';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ready = (img: HTMLImageElement | null | undefined, max: number) =>
  img ? Promise.race([img.decode().catch(() => {}), wait(max)]) : Promise.resolve();

export default function Passage({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const [run, setRun] = useState<Run | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);

  const go = useCallback(
    (href: string, from: From) => {
      const entrance = entranceOf(href);
      if (!entrance || still()) {
        router.push(href);
        return;
      }
      router.prefetch(href);
      leaving.current = true;
      setRun({ ...entrance, href, from });
    },
    [router]
  );

  // Aller : la porte s'ouvre.
  useLayoutEffect(() => {
    const el = box.current;
    if (!run || !el) return;
    let off = false;
    const { from } = run;
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;
    const img = el.querySelector('img');
    const veil = el.querySelector<HTMLElement>('.passage__veil');
    document.documentElement.classList.add('is-passing');
    // Porte déjà grande ouverte : rien à agrandir, on n'attend pas.
    const wide = from.left + from.right + from.top + from.bottom < 12;
    const opts: KeyframeAnimationOptions = { duration: wide ? 120 : 1050, easing: EASE, fill: 'both' };
    const frames: Keyframe[] =
      from.mode === 'mask'
        ? [
            { clipPath: `inset(${from.top}px ${from.right}px ${from.bottom}px ${from.left}px round ${from.round}px ${from.round}px 0px 0px)` },
            { clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)' },
          ]
        : [
            {
              left: `${from.left}px`,
              top: `${from.top}px`,
              width: `${W - from.left - from.right}px`,
              height: `${H - from.top - from.bottom}px`,
              borderRadius: `${from.round}px ${from.round}px 0px 0px`,
            },
            { left: '0px', top: '0px', width: `${W}px`, height: `${H}px`, borderRadius: '0px' },
          ];
    const anims = [el.animate(frames, opts)];
    anims[0].pause();
    if (img && from.scale) anims.push(img.animate([{ transform: `scale(${from.scale})` }, { transform: 'none' }], opts));
    if (veil) anims.push(veil.animate([{ opacity: from.veil ?? 0 }, { opacity: 0 }], opts));
    anims.forEach((a) => a.pause());
    (async () => {
      await ready(img, 500);
      if (off) return;
      anims.forEach((a) => a.play());
      await anims[0].finished.catch(() => {});
      if (!off) router.push(run.href);
    })();
    const safety = setTimeout(() => setRun(null), 7000);
    return () => {
      off = true;
      clearTimeout(safety);
      document.documentElement.classList.remove('is-passing');
    };
  }, [run, router]);

  // Arrivée : même photo dessous, on s'efface (ou on se referme sur `data-land`).
  useEffect(() => {
    const el = box.current;
    if (!run || !el || pathname !== run.href || !leaving.current) return;
    leaving.current = false;
    (async () => {
      window.scrollTo(0, 0);
      const land = document.querySelector<HTMLElement>('[data-land]');
      await ready((land ?? document.getElementById('contenu'))?.querySelector('img'), 1500);
      await wait(80); // l'en-tête a le temps de prendre sa couleur sous la photo
      const r = land?.getBoundingClientRect();
      if (land && r && r.width > 0 && r.top < window.innerHeight) {
        const round = getComputedStyle(land).borderTopLeftRadius;
        await el
          .animate(
            [{ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${round} ${round} 0px 0px` }],
            { duration: 1100, easing: EASE, fill: 'forwards' }
          )
          .finished.catch(() => {});
      }
      document.documentElement.classList.remove('is-passing');
      await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.catch(() => {});
      setRun(null);
    })();
  }, [pathname, run]);

  return (
    <Ctx.Provider value={go}>
      {children}
      {run && (
        <div ref={box} className="passage" aria-hidden="true">
          <Picture photo={run.photo} tall={run.tall} priority className="cover" />
          <span className="passage__veil" />
        </div>
      )}
    </Ctx.Provider>
  );
}
