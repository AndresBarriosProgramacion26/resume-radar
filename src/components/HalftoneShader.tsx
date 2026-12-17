import { useEffect, useRef } from 'react';

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// A halftone field: a grid of dots whose radius follows a slowly moving
// "radar sweep" plus soft noise, and swells around the pointer.
const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uInk;
uniform float uCell;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 cell = floor(frag / uCell);
  vec2 center = (cell + 0.5) * uCell;
  vec2 uv = center / uRes;

  // Radar origin sits at the lower right of the hero.
  vec2 origin = vec2(0.78, 0.38) * uRes;
  vec2 d = center - origin;
  float ang = atan(d.y, d.x);
  float sweep = mod(ang - uTime * 0.6, 6.28318) / 6.28318;
  float trail = pow(1.0 - sweep, 6.0);
  float rings = 0.5 + 0.5 * cos(length(d) / (uCell * 3.2) - uTime * 1.2);

  float n = noise(uv * 3.0 + uTime * 0.05);
  float m = 1.0 - smoothstep(0.0, uRes.y * 0.35, length(center - uMouse));

  float v = 0.08 + 0.55 * trail + 0.12 * rings * (1.0 - length(d) / length(uRes)) + 0.25 * n + 0.55 * m;
  v *= smoothstep(0.0, 0.25, uv.y) * (0.35 + 0.65 * smoothstep(0.0, 0.6, uv.x));

  float r = clamp(v, 0.0, 1.0) * uCell * 0.48;
  float dist = length(frag - center);
  float a = 1.0 - smoothstep(r - 0.8, r + 0.8, dist);
  gl_FragColor = vec4(uInk * a, a);
}
`;

interface Props {
  className?: string;
  /** Dot colour as an [r, g, b] triple from 0 to 1. */
  ink?: [number, number, number];
  cell?: number;
}

/** WebGL halftone background. Falls back to nothing if WebGL is unavailable. */
export function HalftoneShader({ className, ink = [0.84, 1, 0.24], cell = 14 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uInk = gl.getUniformLocation(prog, 'uInk');
    const uCell = gl.getUniformLocation(prog, 'uCell');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, width * dpr);
      canvas.height = Math.max(1, height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) * dpr;
      mouse.ty = (r.height - (e.clientY - r.top)) * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove);

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const start = performance.now();
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, calm ? 2 : (t - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform3f(uInk, ink[0], ink[1], ink[2]);
      gl.uniform1f(uCell, cell * dpr);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (calm) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [ink, cell]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
