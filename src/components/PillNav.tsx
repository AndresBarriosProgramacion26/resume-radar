import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useCursorLabel } from './LabelCursor';

export interface PillItem {
  label: string;
  href: string;
  external?: boolean;
}

interface Props {
  items: PillItem[];
  activeHref?: string;
  logo: React.ReactNode;
}

/**
 * Pill navigation bar. On hover a circle rises from below each pill and the
 * label rolls up to reveal a second copy in the inverse colour.
 * Inspired by the PillNav pattern from React Bits; written from scratch here.
 */
export function PillNav({ items, activeHref, logo }: Props) {
  const circles = useRef<Array<HTMLSpanElement | null>>([]);
  const timelines = useRef<gsap.core.Timeline[]>([]);
  const tweens = useRef<Array<gsap.core.Tween | null>>([]);
  const [open, setOpen] = useState(false);
  const cursor = useCursorLabel();

  useLayoutEffect(() => {
    const build = () => {
      circles.current.forEach((circle, i) => {
        if (!circle?.parentElement) return;
        const pill = circle.parentElement;
        const { width: w, height: h } = pill.getBoundingClientRect();
        // Size a circle so its top arc just covers the pill when risen.
        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 2;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        const originY = D - delta;
        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;
        gsap.set(circle, { xPercent: -50, scale: 0, transformOrigin: `50% ${originY}px` });

        const label = pill.querySelector('.pill-label');
        const hover = pill.querySelector('.pill-label-hover');
        if (label) gsap.set(label, { y: 0 });
        if (hover) gsap.set(hover, { y: h + 12, opacity: 0 });

        timelines.current[i]?.kill();
        const tl = gsap.timeline({ paused: true });
        tl.to(circle, { scale: 1.2, xPercent: -50, duration: 0.6, ease: 'power3.out' }, 0);
        if (label) tl.to(label, { y: -(h + 8), duration: 0.6, ease: 'power3.out' }, 0);
        if (hover) tl.to(hover, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0);
        timelines.current[i] = tl;
      });
    };
    build();
    window.addEventListener('resize', build);
    document.fonts?.ready.then(build).catch(() => {});
    return () => window.removeEventListener('resize', build);
  }, [items]);

  const enter = (i: number) => {
    const tl = timelines.current[i];
    if (!tl) return;
    tweens.current[i]?.kill();
    tweens.current[i] = tl.tweenTo(tl.duration(), { duration: 0.35, ease: 'power3.out' });
  };
  const leave = (i: number) => {
    const tl = timelines.current[i];
    if (!tl) return;
    tweens.current[i]?.kill();
    tweens.current[i] = tl.tweenTo(0, { duration: 0.25, ease: 'power3.out' });
  };

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('scroll', close, { passive: true });
    return () => window.removeEventListener('scroll', close);
  }, []);

  return (
    <header className="pillnav-wrap">
      <nav className="pillnav" aria-label="Main">
        <a className="pillnav-logo" href="#top" aria-label="Resume Radar home" {...cursor('top')}>
          {logo}
        </a>
        <ul className="pillnav-items">
          {items.map((item, i) => (
            <li key={item.href}>
              <a
                className={`pill${activeHref === item.href ? ' is-active' : ''}`}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noreferrer' : undefined}
                onMouseEnter={() => {
                  enter(i);
                  cursor(item.external ? 'open ↗' : 'go').onMouseEnter();
                }}
                onMouseLeave={() => {
                  leave(i);
                  cursor('').onMouseLeave();
                }}
              >
                <span
                  className="pill-circle"
                  aria-hidden
                  ref={(el) => {
                    circles.current[i] = el;
                  }}
                />
                <span className="pill-stack">
                  <span className="pill-label">{item.label}</span>
                  <span className="pill-label-hover" aria-hidden>
                    {item.label}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button className="pillnav-burger" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
        </button>
      </nav>
      {open && (
        <ul className="pillnav-mobile">
          {items.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setOpen(false)} target={item.external ? '_blank' : undefined} rel="noreferrer">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
