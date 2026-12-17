import { useEffect, useRef } from 'react';

interface Props {
  className?: string;
  gap?: number;
  color?: string;
  accent?: string;
  radius?: number;
}

/**
 * A grid of small shapes that swell and turn toward the pointer.
 * Canvas based, so thousands of cells stay cheap.
 */
export function ReactiveGrid({ className, gap = 28, color = '#4a4a43', accent = '#d7ff3e', radius = 160 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const pointer = { x: -999, y: -999, tx: -999, ty: -999 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
    };
    const leave = () => {
      pointer.tx = -999;
      pointer.ty = -999;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener('pointermove', move);
    canvas.parentElement?.addEventListener('pointerleave', leave);

    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      pointer.x += (pointer.tx - pointer.x) * 0.15;
      pointer.y += (pointer.ty - pointer.y) * 0.15;
      ctx.clearRect(0, 0, w, h);
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const dx = pointer.x - x;
          const dy = pointer.y - y;
          const d = Math.sqrt(dx * dx + dy * dy);
          const k = Math.max(0, 1 - d / radius);
          const size = 2 + k * k * (gap * 0.42);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(dy, dx) + Math.PI / 4);
          ctx.fillStyle = k > 0.05 ? accent : color;
          ctx.globalAlpha = 0.35 + k * 0.65;
          ctx.fillRect(-size / 2, -size / 2, size, size);
          ctx.restore();
        }
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', move);
    };
  }, [gap, color, accent, radius]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
