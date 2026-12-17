import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { SampleJob } from '../data/samples';
import { useCursorLabel } from './LabelCursor';

interface Props {
  jobs: SampleJob[];
  selectedId?: string;
  onPick: (job: SampleJob) => void;
}

/**
 * 3D coverflow of sample job posts. Drag, use the arrow keys, or click a side
 * card to bring it forward; click the centre card to load it.
 */
export function CoverflowJobs({ jobs, selectedId, onPick }: Props) {
  const [index, setIndex] = useState(() => Math.max(0, jobs.findIndex((j) => j.id === selectedId)));
  const cursor = useCursorLabel();
  const drag = useRef(0);

  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(jobs.length - 1, i))), [jobs.length]);

  useEffect(() => {
    const i = jobs.findIndex((j) => j.id === selectedId);
    if (i >= 0) setIndex(i);
  }, [selectedId, jobs]);

  return (
    <div
      className="coverflow"
      tabIndex={0}
      role="listbox"
      aria-label="Sample job descriptions"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
        if (e.key === 'Enter') onPick(jobs[index]);
      }}
    >
      <motion.div
        className="coverflow-track"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragStart={() => (drag.current = 0)}
        onDrag={(_, info) => (drag.current = info.offset.x)}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) go(index + 1);
          else if (info.offset.x > 60) go(index - 1);
        }}
      >
        {jobs.map((job, i) => {
          const off = i - index;
          const abs = Math.abs(off);
          const active = off === 0;
          return (
            <motion.button
              key={job.id}
              type="button"
              role="option"
              aria-selected={job.id === selectedId}
              className={`cover-card${active ? ' is-front' : ''}${job.id === selectedId ? ' is-picked' : ''}`}
              style={{ zIndex: 10 - abs, ['--hue' as string]: job.hue }}
              animate={{
                x: off * 150,
                rotateY: off === 0 ? 0 : off > 0 ? -48 : 48,
                z: -abs * 120,
                scale: active ? 1 : 0.86,
                opacity: abs > 2 ? 0 : 1 - abs * 0.18,
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              onClick={() => {
                if (Math.abs(drag.current) > 8) return;
                if (active) onPick(job);
                else go(i);
              }}
              {...cursor(active ? (job.id === selectedId ? 'loaded ✓' : 'load') : 'look')}
              tabIndex={-1}
            >
              <span className="cover-tag">{job.tag}</span>
              <span className="cover-title">{job.title}</span>
              <span className="cover-company">{job.company}</span>
              <span className="cover-lines" aria-hidden>
                {job.text
                  .split('\n')
                  .filter((l) => l.startsWith('-'))
                  .slice(0, 4)
                  .map((l) => (
                    <span key={l}>{l.slice(2)}</span>
                  ))}
              </span>
              <span className="cover-cta">{job.id === selectedId ? 'Loaded ✓' : active ? 'Use this job →' : ''}</span>
            </motion.button>
          );
        })}
      </motion.div>
      <div className="coverflow-dots">
        {jobs.map((j, i) => (
          <button key={j.id} type="button" aria-label={`Show ${j.title}`} className={i === index ? 'on' : ''} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}
