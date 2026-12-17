import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

interface Props<T> {
  items: T[];
  render: (item: T, index: number) => React.ReactNode;
  getKey: (item: T) => string;
}

/**
 * Cards that stick to the top as you scroll and stack on each other, the
 * earlier ones shrinking slightly behind the newer ones.
 */
export function StackingCards<T>({ items, render, getKey }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <div ref={ref} className="stack">
      {items.map((item, i) => (
        <StackCard key={getKey(item)} i={i} total={items.length} progress={scrollYProgress}>
          {render(item, i)}
        </StackCard>
      ))}
    </div>
  );
}

function StackCard({
  i,
  total,
  progress,
  children,
}: {
  i: number;
  total: number;
  progress: MotionValue<number>;
  children: React.ReactNode;
}) {
  const start = i / total;
  const target = 1 - (total - i) * 0.025;
  const scale = useTransform(progress, [start, 1], [1, Math.max(0.85, target)]);
  return (
    <div className="stack-slot" style={{ top: `calc(var(--stack-top) + ${i * 14}px)` }}>
      <motion.div className="stack-card" style={{ scale }}>
        {children}
      </motion.div>
    </div>
  );
}
