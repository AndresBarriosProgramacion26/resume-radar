import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

type Bind = (label: string) => {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

const CursorCtx = createContext<Bind>(() => ({ onMouseEnter: () => {}, onMouseLeave: () => {} }));

/** Spread the returned props on any element to show a label next to the cursor. */
export const useCursorLabel = () => useContext(CursorCtx);

/**
 * A custom cursor: a small dot that follows the pointer and grows into a pill
 * with a text label over interactive elements. Hidden on touch devices and when
 * the user prefers reduced motion.
 */
export function LabelCursorProvider({ children }: { children: React.ReactNode }) {
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || calm) return;
    setEnabled(true);
    document.documentElement.classList.add('has-label-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-label-cursor');
    };
  }, [x, y]);

  const bind = useCallback<Bind>(
    (text) => ({
      onMouseEnter: () => setLabel(text),
      onMouseLeave: () => setLabel(null),
    }),
    [],
  );

  return (
    <CursorCtx.Provider value={bind}>
      {children}
      {enabled && (
        <motion.div className="label-cursor" style={{ x: sx, y: sy }} aria-hidden>
          <motion.div
            className="label-cursor-dot"
            animate={{ scale: label ? 0.5 : 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
          <AnimatePresence>
            {label && (
              <motion.span
                key={label}
                className="label-cursor-tag"
                initial={{ opacity: 0, scale: 0.6, x: 6 }}
                animate={{ opacity: 1, scale: 1, x: 14 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </CursorCtx.Provider>
  );
}
