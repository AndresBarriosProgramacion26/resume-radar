import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface Station {
  code: string;
  name: string;
  body: string;
}

/**
 * A metro line drawn with LED dots. As you scroll through the section a train
 * travels along the line and each station lights up when the train reaches it.
 */
export function MetroLine({ stations }: { stations: Station[] }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const stops = gsap.utils.toArray<HTMLElement>('.metro-stop');
      if (calm) {
        stops.forEach((s) => s.classList.add('is-lit'));
        gsap.set('.metro-train', { top: '100%' });
        gsap.set('.metro-fill', { scaleY: 1 });
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom 55%', scrub: 0.6 },
      });
      tl.fromTo('.metro-train', { top: '0%' }, { top: '100%', ease: 'none', duration: 1 }, 0);
      tl.fromTo('.metro-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 1 }, 0);
      stops.forEach((stop, i) => {
        ScrollTrigger.create({
          trigger: stop,
          start: 'top 60%',
          onEnter: () => stop.classList.add('is-lit'),
          onLeaveBack: () => stop.classList.remove('is-lit'),
        });
        void i;
      });
    }, el);
    return () => ctx.revert();
  }, [stations]);

  return (
    <div className="metro" ref={root}>
      <div className="metro-rail" aria-hidden>
        <div className="metro-fill" />
        <div className="metro-train">
          <span />
          <span />
          <span />
        </div>
      </div>
      <ol className="metro-stops">
        {stations.map((s) => (
          <li className="metro-stop" key={s.code}>
            <span className="metro-node" aria-hidden />
            <div className="metro-board">
              <span className="metro-code">{s.code}</span>
              <h3>{s.name}</h3>
              <p>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
