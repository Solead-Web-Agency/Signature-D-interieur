'use client';

import { useEffect, useRef, useState } from 'react';

type Step = { title: string; text: string };

const WALL = 'M40,40 H720 V520 H170 A130,130 0 0 1 40,390 Z';
const OLD = ['M400,40 V105', 'M400,150 V310', 'M400,355 V520', 'M40,270 H300', 'M345,270 H400', 'M400,220 H440', 'M485,220 H610', 'M655,220 H720', 'M570,220 V520'];
const NEW = ['M330,40 V90', 'M330,132 V250', 'M480,40 V250', 'M40,250 H240', 'M284,250 H525', 'M675,250 H720'];
const WINDOWS = ['M40,95 V165', 'M40,300 V365', 'M215,520 H275', 'M325,520 H385', 'M435,520 H495', 'M585,520 H645', 'M66,468 A130,130 0 0 0 112,506'];
const ROOMS = {
  old: [['Chambre', 220, 160], ['Entrée', 560, 135], ['Salon', 225, 400], ['Cuisine', 485, 375], ['Bains', 645, 375]],
  now: [['Chambre', 185, 215], ['Bains', 405, 155], ['Entrée', 600, 160], ['Salon', 330, 300], ['Cuisine', 632, 300]],
} as const;
const FLOORS = [
  ['sol-bois', 'M40,250 H720 V520 H170 A130,130 0 0 1 40,390 Z', 40, 250, 680, 270],
  ['sol-parquet', 'M40,40 H330 V250 H40 Z', 40, 40, 290, 210],
  ['sol-marbre', 'M330,40 H480 V250 H330 Z', 330, 40, 150, 210],
  ['sol-granit', 'M480,40 H720 V250 H480 Z', 480, 40, 240, 210],
] as const;

/**
 * « Comment je travaille », raconté par un plan qui se transforme : l'appartement tel qu'il est,
 * les pièces du devis, les cloisons qui tombent, le nouveau plan, puis les matières au sol.
 */
export default function Plan({ steps }: { steps: Step[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(steps.length);

  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * (window.innerWidth > 860 ? 0.62 : 0.74);
      setStep(Math.max(1, items.filter((el) => el.getBoundingClientRect().top < line).length));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const lines = (d: readonly string[], cls: string) => (
    <g className={cls}>
      {d.map((x, i) => (
        <path key={x} d={x} pathLength={1} style={{ transitionDelay: `${i * 70}ms` }} />
      ))}
    </g>
  );
  const names = (rooms: readonly (readonly [string, number, number])[], cls: string) => (
    <g className={`plan__names ${cls}`}>
      {rooms.map(([n, x, y]) => (
        <text key={n} x={x} y={y}>
          {n}
        </text>
      ))}
    </g>
  );

  return (
    <div className="plan" data-step={step}>
      <div className="plan__stage">
        <svg viewBox="20 6 720 536" role="img" aria-label="Plan d’un appartement qui se transforme au fil des étapes">
          <defs>
            {FLOORS.map(([id, d]) => (
              <clipPath key={id} id={id}>
                <path d={d} />
              </clipPath>
            ))}
          </defs>
          <g className="plan__floors">
            {FLOORS.map(([id, , x, y, w, h], i) => (
              <g key={id} clipPath={`url(#${id})`}>
                <image href={`/photos/${id}.webp`} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" style={{ transitionDelay: `${i * 220}ms` }} />
              </g>
            ))}
          </g>
          <g className="plan__ghost">
            {OLD.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          {lines(OLD, 'plan__old')}
          {lines(NEW, 'plan__new')}
          <g className="plan__things">
            {/* chambre */}
            <rect x="105" y="50" width="130" height="118" rx="3" />
            <rect x="114" y="57" width="52" height="26" rx="6" />
            <rect x="174" y="57" width="52" height="26" rx="6" />
            <path d="M105,100 H235" />
            {/* bains */}
            <rect x="345" y="52" width="122" height="52" rx="24" />
            <rect x="436" y="176" width="36" height="62" />
            <ellipse cx="454" cy="207" rx="11" ry="19" />
            {/* salon */}
            <circle cx="205" cy="392" r="76" />
            <path className="plan__solid" d="M82,404 C74,318 140,266 238,280 A15,15 0 0 1 234,310 C160,300 108,336 112,400 A15,15 0 0 1 82,404 Z" />
            <circle className="plan__solid" cx="208" cy="386" r="27" />
            {/* salle à manger */}
            <ellipse className="plan__solid" cx="424" cy="392" rx="66" ry="33" />
            {[380, 424, 468].flatMap((x) => [346, 438].map((y) => <circle key={`${x}${y}`} className="plan__solid" cx={x} cy={y} r="10" />))}
            {/* cuisine ouverte */}
            <rect className="plan__solid" x="566" y="330" width="36" height="136" />
            {[358, 398, 438].map((y) => <circle key={y} className="plan__solid" cx="546" cy={y} r="8" />)}
            <rect className="plan__solid" x="686" y="258" width="28" height="256" />
            {/* porte palière */}
            <path d="M578,46 V92 A46,46 0 0 0 624,46" />
          </g>
          <path className="plan__wall" d={WALL} pathLength={1} />
          <g className="plan__windows">
            {[...WINDOWS, 'M578,40 H624'].map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <g className="plan__glass">
            {WINDOWS.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          {names(ROOMS.old, 'plan__names--old')}
          {names(ROOMS.now, 'plan__names--now')}
        </svg>
      </div>
      <ol ref={list} className="plan__steps">
        {steps.map((s, i) => (
          <li key={s.title} className={step === i + 1 ? 'is-now' : undefined}>
            <span className="plan__n" aria-hidden="true">
              {i + 1}
            </span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
