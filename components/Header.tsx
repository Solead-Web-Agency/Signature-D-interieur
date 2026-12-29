'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Picture from './Picture';
import { plainClick, usePassage } from './Passage';
import { readTone, type Tone } from '../lib/bar';
import { PROJECTS, SITE, entranceOf } from '../lib/content';
import { clamp, still } from '../lib/motion';

const PAGES = SITE.nav.map((n) => ({ ...n, entrance: entranceOf(n.href)! }));
const ROOMS = PROJECTS.map((p) => ({ href: `/realisations/${p.slug}/`, label: p.title, entrance: entranceOf(`/realisations/${p.slug}/`)! }));
const ALL = [...PAGES, ...ROOMS];

export default function Header() {
  const pathname = usePathname() ?? '/';
  const go = usePassage();
  const home = pathname === '/';
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false); // les photos du menu ne se chargent qu'à la première ouverture
  const [tone, setTone] = useState<Tone>(home ? 'clair' : entranceOf(pathname)?.over ? 'photo' : 'mur');
  const bar = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const opened = useRef(false);
  const here = Math.max(0, ALL.findIndex((i) => i.href === pathname));
  const [look, setLook] = useState({ now: here, before: here });
  const [hover, setHover] = useState(false);
  const door = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setHover(false);
    setLook({ now: here, before: here });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // L'en-tête suit la couleur de la section qui passe dessous.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setTone(readTone(bar.current?.offsetHeight ?? 96));
    };
    const ask = () => {
      // Une image plus tard : les portes ont alors mis à jour leur ouverture.
      if (!frame) frame = requestAnimationFrame(() => (frame = requestAnimationFrame(read)));
    };
    read();
    const late = setTimeout(read, 120);
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      clearTimeout(late);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  /*
    Accueil : le logo accroché dans le cadre en laiton part avec le mur, ralentit,
    et se fige à sa place dans l'en-tête. Tant qu'on n'a pas défilé, c'est celui de la
    photo qui est affiché ; dès le premier pixel, celui de l'en-tête prend le relais
    exactement au même endroit.
  */
  useEffect(() => {
    const el = logo.current;
    const rest = slot.current;
    const wall = document.querySelector<HTMLElement>('.hero__logo');
    const root = document.documentElement;
    if (!home || !el || !rest || !wall) return;
    const calm = still();
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;

    const place = () => {
      frame = 0;
      const y = window.scrollY;
      const from = wall.getBoundingClientRect();
      const to = rest.getBoundingClientRect();
      const x0 = from.left + from.width / 2;
      const y0 = from.top + y + from.height / 2;
      const x1 = to.left + to.width / 2;
      const y1 = to.top + to.height / 2;
      const fall = Math.max(1, y0 - y1);
      if (calm) {
        root.classList.toggle('logo-parti', open || y > fall);
        return;
      }
      root.classList.toggle('logo-parti', open || y > 0);
      const t = open ? 1 : clamp(y / (2 * fall));
      const left = (1 - t) * (1 - t); // 1 sur le mur, 0 dans l'en-tête
      const size = 1 + (from.width / to.width - 1) * left;
      el.style.transform = left ? `translate3d(${(x0 - x1) * left}px, ${(y0 - y1) * left}px, 0) scale(${size})` : '';
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };

    // À l'ouverture du menu, il fait le trajet d'un coup ; à la fermeture, il retourne sur le mur.
    if (open !== opened.current && !calm) {
      opened.current = open;
      if (open) {
        root.classList.add('logo-parti');
        const from = wall.getBoundingClientRect();
        const to = rest.getBoundingClientRect();
        if (window.scrollY === 0) {
          el.style.transition = 'none';
          el.style.transform = `translate3d(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px, 0) scale(${from.width / to.width})`;
          void el.offsetWidth;
        }
      }
      el.style.transition = 'transform 0.9s cubic-bezier(0.7, 0, 0.16, 1)';
      const back = !open && window.scrollY === 0;
      place();
      if (back) root.classList.add('logo-parti');
      timer = setTimeout(() => {
        el.style.transition = '';
        place();
      }, 920);
    } else place();

    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      clearTimeout(timer);
      el.style.transition = '';
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [home, open]);

  // En quittant l'accueil, le logo reprend sa place fixe.
  useEffect(() => {
    if (home) return;
    opened.current = false;
    document.documentElement.classList.remove('logo-parti');
    if (logo.current) logo.current.style.transform = '';
  }, [home]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    const rest = [document.getElementById('contenu'), document.querySelector<HTMLElement>('.footer')];
    rest.forEach((el) => el && (el.inert = open));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
      rest.forEach((el) => el && (el.inert = false));
    };
  }, [open]);

  const lookAt = (i: number) => {
    setHover(true);
    setLook((l) => (l.now === i ? l : { now: i, before: l.now }));
  };

  const enter = (e: React.MouseEvent, href: string, i: number) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    if (href === pathname) {
      setOpen(false);
      return;
    }
    lookAt(i);
    const el = door.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    const px = (name: string) => {
      const probe = document.createElement('i');
      probe.style.cssText = `position:absolute;visibility:hidden;width:${css.getPropertyValue(name)}`;
      el.appendChild(probe);
      const v = probe.getBoundingClientRect().width;
      probe.remove();
      return v;
    };
    go(href, {
      top: px('--t'),
      right: r.width * (parseFloat(css.getPropertyValue('--side')) / 100),
      bottom: px('--b'),
      left: r.width * (parseFloat(css.getPropertyValue('--side')) / 100),
      round: ALL[i].entrance.shape === 'arche' ? px('--round') : 0,
      mode: 'mask',
      veil: 0.42,
    });
  };

  const events = (i: number) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && lookAt(i),
    onFocus: () => lookAt(i),
  });

  const names = (light: boolean) => (
    <ul className={`menu__names${light ? ' menu__names--light' : ''}`} aria-hidden={light || undefined}>
      {PAGES.map((p, i) => (
        <li key={p.href} className={hover && look.now !== i ? 'is-dim' : undefined}>
          {light ? (
            <span>{p.label}</span>
          ) : (
            <Link
              href={p.href}
              aria-current={pathname.startsWith(p.href) ? 'page' : undefined}
              onClick={(e) => enter(e, p.href, i)}
              {...events(i)}
            >
              {p.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );

  const cls = ['header', `header--${open ? 'menu' : tone}`, home && 'header--home', open && 'is-open'];

  return (
    <header className={cls.filter(Boolean).join(' ')}>
      <div ref={bar} className="header__bar">
        <button
          type="button"
          className="header__toggle"
          aria-expanded={open}
          aria-controls="menu"
          onPointerEnter={() => setSeen(true)}
          onClick={() => {
            setSeen(true);
            setHover(false);
            setOpen(!open);
          }}
        >
          <span className="header__word" data-open={open || undefined}>
            <span aria-hidden={open}>Menu</span>
            <span aria-hidden={!open}>Fermer</span>
          </span>
        </button>
        <div ref={slot} className="header__slot">
        <Link ref={logo} href="/" className="header__logo" aria-label="Signature d’Intérieurs, accueil" onClick={(e) => {
            setOpen(false);
            if (home && plainClick(e)) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' });
            }
          }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-encre.png" alt="" width={1100} height={812} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="header__logo-light" src="/brand/logo-grege.png" alt="" width={1100} height={812} />
        </Link>
        </div>
        <Link href="/contact/" className="header__side header__side--wide">
          Prendre rendez-vous
        </Link>
        <a href={`tel:${SITE.contact.phoneHref}`} className="header__side header__side--phone">
          Appeler
        </a>
      </div>

      <div id="menu" className="menu" inert={!open}>
        <nav aria-label="Menu">{names(false)}</nav>
        <div ref={door} className={`menu__door menu__door--${ALL[look.now].entrance.shape}`} aria-hidden="true">
          {(seen || open) &&
            ALL.map((p, i) => (
              <div key={p.href} className={`menu__photo${look.now === i ? ' is-now' : look.before === i ? ' is-before' : ''}`}>
                <Picture photo={{ ...p.entrance.photo, alt: '' }} tall={p.entrance.tall} priority className="cover" />
              </div>
            ))}
          {names(true)}
        </div>
        <div className="menu__foot">
          <ul aria-label="Les réalisations">
            {ROOMS.map((p, i) => (
              <li key={p.href}>
                <Link href={p.href} onClick={(e) => enter(e, p.href, PAGES.length + i)} {...events(PAGES.length + i)}>
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            {SITE.contact.address}, {SITE.contact.city}
            <br />
            <a href={`tel:${SITE.contact.phoneHref}`}>{SITE.contact.phone}</a>
          </p>
        </div>
      </div>
    </header>
  );
}
