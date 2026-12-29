'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Picture from './Picture';
import { plainClick, usePassage } from './Passage';
import { PROJECTS, SITE, entranceOf } from '../lib/content';

const PAGES = SITE.nav.map((n) => ({ ...n, entrance: entranceOf(n.href)! }));
const ROOMS = PROJECTS.map((p) => ({ href: `/realisations/${p.slug}/`, label: p.title, entrance: entranceOf(`/realisations/${p.slug}/`)! }));
const ALL = [...PAGES, ...ROOMS];

export default function Header() {
  const pathname = usePathname() ?? '/';
  const go = usePassage();
  const home = pathname === '/';
  const over = !!entranceOf(pathname)?.over;
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false); // les photos du menu ne se chargent qu'à la première ouverture
  const [away, setAway] = useState(false); // l'en-tête s'efface quand on descend
  const [wall, setWall] = useState(true); // sur l'accueil, le grand logo est encore à l'écran
  const [top, setTop] = useState(true);
  const here = Math.max(0, ALL.findIndex((i) => i.href === pathname));
  const [look, setLook] = useState({ now: here, before: here });
  const [hover, setHover] = useState(false);
  const door = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setAway(false);
    setHover(false);
    setLook({ now: here, before: here });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 40) setAway(false);
      setWall(y < window.innerHeight * 0.7);
      setTop(y < 40);
      if (Math.abs(y - last) > 6) {
        setAway(y > last && y > 120);
        last = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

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

  const bare = !open && ((home && wall) || (over && top));
  const cls = [
    'header',
    bare && 'header--bare',
    bare && over && 'header--over',
    home && wall && !open && 'header--nologo',
    away && !open && 'header--away',
    open && 'is-open',
  ];

  return (
    <header className={cls.filter(Boolean).join(' ')}>
      <div className="header__bar">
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
        <Link href="/" className="header__logo" aria-label="Signature d’Intérieurs, accueil" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-encre.png" alt="" width={1100} height={812} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="header__logo-light" src="/brand/logo-grege.png" alt="" width={1100} height={812} />
        </Link>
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
