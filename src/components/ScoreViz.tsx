import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import type { AreaScore } from '../engine';

export function scoreColor(score: number) {
  if (score >= 80) return 'var(--lime)';
  if (score >= 65) return 'var(--mint)';
  if (score >= 45) return 'var(--amber)';
  return 'var(--coral)';
}

/** Big circular gauge with a count-up number. */
export function ScoreDial({ score, verdict }: { score: number; verdict: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const c = animate(mv, score, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    const unsub = rounded.on('change', setDisplay);
    return () => {
      c.stop();
      unsub();
    };
  }, [score, mv, rounded]);

  const R = 88;
  const C = 2 * Math.PI * R;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="dial" style={{ ['--dial' as string]: scoreColor(score) }}>
      <svg viewBox="0 0 220 220" role="img" aria-label={`Match score ${score} out of 100`}>
        {ticks.map((i) => {
          const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const lit = i / 60 < score / 100;
          return (
            <line
              key={i}
              x1={110 + Math.cos(a) * 102}
              y1={110 + Math.sin(a) * 102}
              x2={110 + Math.cos(a) * (i % 5 === 0 ? 94 : 98)}
              y2={110 + Math.sin(a) * (i % 5 === 0 ? 94 : 98)}
              className={lit ? 'tick lit' : 'tick'}
            />
          );
        })}
        <circle cx="110" cy="110" r={R} className="dial-track" />
        <motion.circle
          cx="110"
          cy="110"
          r={R}
          className="dial-fill"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - score / 100) }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          transform="rotate(-90 110 110)"
        />
      </svg>
      <div className="dial-center">
        <span className="dial-num">{display}</span>
        <span className="dial-verdict">{verdict}</span>
      </div>
    </div>
  );
}

/** Six-axis radar chart of the score areas, each normalised to its max. */
export function RadarChart({ areas }: { areas: AreaScore[] }) {
  const cx = 150;
  const cy = 150;
  const R = 105;
  const n = areas.length;
  const pt = (i: number, r: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  };
  const poly = areas.map((a, i) => pt(i, R * (a.score / a.max)).join(',')).join(' ');
  return (
    <svg className="radar" viewBox="0 0 300 300" role="img" aria-label="Score breakdown radar chart">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} className="radar-ring" points={areas.map((_, i) => pt(i, R * k).join(',')).join(' ')} />
      ))}
      {areas.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} className="radar-spoke" x1={cx} y1={cy} x2={x} y2={y} />;
      })}
      <motion.polygon
        className="radar-shape"
        points={poly}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={{ originX: '150px', originY: '150px' }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      />
      {areas.map((a, i) => {
        const [x, y] = pt(i, R * (a.score / a.max));
        return <circle key={a.area} className="radar-dot" cx={x} cy={y} r={3.5} />;
      })}
      {areas.map((a, i) => {
        const [x, y] = pt(i, R + 26);
        return (
          <text key={a.area} className="radar-label" x={x} y={y} textAnchor="middle" dominantBaseline="middle">
            {a.label.split(' ')[0]}
          </text>
        );
      })}
    </svg>
  );
}
