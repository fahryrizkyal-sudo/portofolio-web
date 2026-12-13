import {
  motion,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useSpring,
  type MotionValue,
  AnimatePresence,
  animate
} from "framer-motion";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent
} from "react";
import { db } from "./firebase";
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "firebase/firestore";

// ==========================================
// 1. INTRO 3D LORONG
// ==========================================
const IMAGES = [
  { src: "https://cdn.21st.dev/assets/mirror/c3/c3fbd2afa140223999a441b32ed986f61d473930002708df805a81532a326aac.jpg", title: "Chroma I" },
  { src: "https://cdn.21st.dev/assets/mirror/9d/9d8b2f675a5814476ada3736ce439bcda23c5c389e0ebf9b25d8a0c09f3bbcfe.jpg", title: "Prism III" },
  { src: "https://cdn.21st.dev/assets/mirror/8b/8bb738bf2f00d7f7ed3c3ec034adb9938ad38f4be4ac191d632a6a11ad525574.jpg", title: "Ether IV" },
  { src: "https://cdn.21st.dev/assets/mirror/ac/ac5ac700b188d7ef16ee9dab868098b59f15c440db3f71d4e8c03262a3287577.jpg", title: "Quantum V" },
  { src: "https://cdn.21st.dev/assets/mirror/ef/ef25eff6ce655fba459b3b7e7711524dc92499aa18f6c7dbea9a0fcc56a8f908.jpg", title: "Nebula VI" },
  { src: "https://cdn.21st.dev/assets/mirror/f2/f28b370a5dcbf76240f1504579c4b05fc0ff0bb990a42aff8dc2f73a5dc46072.jpg", title: "Cyber VII" },
  { src: "https://cdn.21st.dev/assets/mirror/f2/f26a1eac85704dda924820392dedfb72d51d8261d35354f83b35d683617295f3.jpg", title: "Flux VIII" },
  { src: "https://cdn.21st.dev/assets/mirror/77/7755d23eaaa0aa5b403343f44afa7a29b2d06d3065fe54c602b14ba01d00f2aa.jpg", title: "Aether IX" },
  { src: "https://cdn.21st.dev/assets/mirror/65/657317761fe9058a1d43711b13c543a71eb5199b7a5d9abf4c28479674e39cf7.jpg", title: "Chroma X" },
];

interface TunnelCardData { item: { src: string; title: string }; angleCos: number; angleSin: number; radiusFactorX: number; radiusFactorY: number; rotationZ: number; index: number; }

const TUNNEL_CARDS: TunnelCardData[] = IMAGES.map((item, i) => {
  const goldenAngle = i * 137.5 * (Math.PI / 180);
  const radiusFactorX = 0.28 + (i % 3) * 0.08;
  const radiusFactorY = 0.26 + (i % 2) * 0.09;
  return { item, angleCos: Math.cos(goldenAngle), angleSin: Math.sin(goldenAngle), radiusFactorX, radiusFactorY, rotationZ: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2), index: i };
});

const SPRING_CONFIG = { stiffness: 60, damping: 25, mass: 0.5 };
interface StageDimensions { width: number; height: number; isMobile: boolean; }

function useCameraParallax(enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);
  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => { rawX.set((e.clientX / window.innerWidth - 0.5) * 2); rawY.set((e.clientY / window.innerHeight - 0.5) * 2); };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, rawX, rawY]);
  return { x, y };
}

interface TunnelCardProps { card: TunnelCardData; progress: MotionValue<number>; pointer: { x: MotionValue<number>; y: MotionValue<number> }; total: number; stage: StageDimensions; }

function TunnelCard({ card, progress, pointer, total, stage }: TunnelCardProps) {
  const staggerSpan = 0.55;
  const start = (card.index / total) * (1 - staggerSpan);
  const end = start + staggerSpan;
  const localProgress = useTransform(progress, [start, end], [0, 1]);
  const farZ = stage.isMobile ? -1200 : -1700;
  const nearZ = stage.isMobile ? 350 : 500;
  const z = useTransform(localProgress, [0, 1], [farZ, nearZ]);
  const opacity = useTransform(localProgress, [0, 0.18, 0.82, 0.98], [0, 1, 1, 0]);
  const cardWidth = stage.isMobile ? Math.max(130, Math.min(180, stage.width * 0.38)) : Math.max(180, Math.min(270, stage.width * 0.18));
  const baseX = card.angleCos * (stage.width * card.radiusFactorX);
  const baseY = card.angleSin * (stage.height * card.radiusFactorY);
  const panStrength = stage.isMobile ? 20 : 45;
  const transform = useTransform([z, pointer.x, pointer.y], ([currZ, px, py]: number[]) => {
    const offsetX = baseX - px * panStrength;
    const offsetY = baseY - py * panStrength;
    return `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), ${currZ}px) rotateZ(${card.rotationZ}deg)`;
  });

  return (
    <motion.div style={{ width: cardWidth, transform, opacity, zIndex: card.index + 1 }} className="pointer-events-auto absolute left-1/2 top-1/2 aspect-[4/5] will-change-transform select-none cursor-pointer">
      <div className="group relative h-full w-full overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-900 shadow-2xl shadow-neutral-950/20 dark:shadow-black/90 ring-1 ring-black/10 dark:ring-white/15 transition-all duration-500 hover:ring-indigo-500/70 dark:hover:ring-indigo-400/70 hover:shadow-indigo-500/25">
        <img src={card.item.src} alt={card.item.title} draggable={false} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
      </div>
    </motion.div>
  );
}

function PerspectiveTunnelHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<StageDimensions>({ width: 1440, height: 900, isMobile: false });

  useEffect(() => {
    const updateDimensions = () => { setStage({ width: window.innerWidth, height: window.innerHeight, isMobile: window.innerWidth < 768 }); };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, { stiffness: 80, damping: 30, restDelta: 0.0001 });

  useEffect(() => {
    const animation = animate(rawProgress, 1, { duration: 4.5, ease: "easeInOut" });
    return () => animation.stop();
  }, [rawProgress]);

  const pointer = useCameraParallax(!reduce);
  const titleScale = useTransform(smoothProgress, [0, 0.5, 1], [0.7, 1, 1.35]);
  const titleOpacity = useTransform(smoothProgress, [0, 0.12, 0.85, 1], [0.25, 1, 1, 0]);

  return (
    <div ref={containerRef} className="relative h-[100svh] w-screen overflow-hidden bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white select-none flex items-center justify-center" style={{ perspective: stage.isMobile ? "900px" : "1200px", transformStyle: "preserve-3d" }}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_60%,transparent_100%)] opacity-70 dark:opacity-65" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.2)_0%,transparent_75%)]" />
      <motion.div style={{ scale: titleScale, opacity: titleOpacity }} className="pointer-events-none z-0 flex flex-col items-center text-center px-6 max-w-xl">
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tighter leading-[0.9] bg-gradient-to-b from-neutral-950 via-neutral-800 to-neutral-400 dark:from-white dark:via-white dark:to-white/40 bg-clip-text text-transparent">FAHRY RIZKY<br />ALFATAN</h1>
      </motion.div>
      <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: "preserve-3d" }}>
        {TUNNEL_CARDS.map((card, i) => (<TunnelCard key={i} card={card} progress={smoothProgress} pointer={pointer} total={TUNNEL_CARDS.length} stage={stage} />))}
      </div>
    </div>
  );
}

// ==========================================
// 2. BACKGROUND WEBGL & PORTFOLIO CONTENT
// ==========================================
const PHOTO_LANYARD = "/foto.jpg"; 
const PHOTO_ABOUT = "/about-photo.jpeg"; 
const NAV = ["Home", "About", "Portfolio", "Contact"];
const TAGS = ["Typescript", "React.js", "Tailwind"];

const N = 8;
const CARD_W = 220;
const CARD_H = 290;
type Pt = { x: number; y: number; px: number; py: number };

const VERT = `attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 u_colors[8];
uniform vec4 u_scene;     
uniform vec4 u_shape;     
uniform vec4 u_surface;   
uniform vec4 u_finish;    
uniform vec4 u_transform; 
uniform vec4 u_space;     
uniform vec4 u_cursor;

#define u_resolution u_scene.xy
#define u_time u_scene.z
#define u_colorCount u_scene.w
#define u_scale u_shape.x
#define u_intensity u_shape.y
#define u_paramA u_shape.z
#define u_warp u_shape.w
#define u_detail u_surface.x
#define u_contrast u_surface.y
#define u_brightness u_surface.z
#define u_saturation u_surface.w
#define u_hue u_finish.x
#define u_vignette u_finish.y
#define u_blur u_finish.z
#define u_grain u_finish.w
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define u_seed u_transform.x
#else
#define u_seed mod(u_transform.x, 31.0)
#endif
#define u_rotate u_transform.y
#define u_drift u_transform.z
#define u_oklab u_transform.w
#define u_offset u_space.xy
#define u_mouse u_space.zw
#define u_cursorPresence u_cursor.x
#define u_cursorEffect u_cursor.y
#define u_cursorStrength u_cursor.z
#define u_cursorRadius u_cursor.w

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

vec3 shade(vec2 uv, vec2 p, float t) {
  vec2 q = p * 1.6;
  float amp = 0.25 + u_intensity * 0.85;
  for (float i = 1.0; i < 5.0; i += 1.0) {
    q.x += amp / i * cos(i * 2.4 * q.y + t * 0.8 + u_seed);
    q.y += amp / i * cos(i * 1.7 * q.x + t * 0.6);
  }
  
  float n = max(u_colorCount - 1.0, 1.0);
  float x = 0.5 + 0.5 * sin(q.x + q.y);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < 7; i++) {
    if (float(i) < n) col = mix(col, u_colors[i + 1], smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
  vec3 col = shade(uv, p, u_time);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

const UNIFORMS = {
  colors: [[0.007,0.003,0.039],[0.015,0.019,0.180],[0.239,0.172,0.552],[0.568,0.419,0.749],[0.568,0.419,0.749],[0.568,0.419,0.749],[0.568,0.419,0.749],[0.568,0.419,0.749]] as [number, number, number][],
  colorCount: 4, scale: 1.260, intensity: 0.280, paramA: 0.5, warp: 0.0, detail: 2.4, contrast: 1.113, brightness: 0.0, saturation: 1.0, hue: 0.0, vignette: 0.0, blur: 0.0, grain: 0.049, seed: 1581.0, rotate: 0.0, offsetX: 0.0, offsetY: 0.0, drift: 0.0, cursorEnabled: false, cursorEffect: 2.0, cursorStrength: 0.65, cursorRadius: 0.46, oklab: 0.0, timeScale: 0.765,
}

const pendingContextReleases = new WeakMap<HTMLCanvasElement, number>()

function ShaderBackground({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const pendingRelease = pendingContextReleases.get(canvas)
    if (pendingRelease !== undefined) window.clearTimeout(pendingRelease)
    pendingContextReleases.delete(canvas)
    const gl = canvas.getContext("webgl", { antialias: false })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      return s
    }
    const program = gl.createProgram()!
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program)
    gl.useProgram(program)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, "a_position")
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uni = {
      colors: gl.getUniformLocation(program, "u_colors"),
      scene: gl.getUniformLocation(program, "u_scene"),
      shape: gl.getUniformLocation(program, "u_shape"),
      surface: gl.getUniformLocation(program, "u_surface"),
      finish: gl.getUniformLocation(program, "u_finish"),
      transform: gl.getUniformLocation(program, "u_transform"),
      space: gl.getUniformLocation(program, "u_space"),
      cursor: gl.getUniformLocation(program, "u_cursor"),
    }
    gl.uniform3fv(uni.colors, new Float32Array(UNIFORMS.colors.flat()))
    gl.uniform4f(uni.shape, UNIFORMS.scale, UNIFORMS.intensity, UNIFORMS.paramA, UNIFORMS.warp)
    gl.uniform4f(uni.surface, UNIFORMS.detail, UNIFORMS.contrast, UNIFORMS.brightness, UNIFORMS.saturation)
    gl.uniform4f(uni.finish, UNIFORMS.hue, UNIFORMS.vignette, UNIFORMS.blur, UNIFORMS.grain)
    gl.uniform4f(uni.transform, UNIFORMS.seed, UNIFORMS.rotate, UNIFORMS.drift, UNIFORMS.oklab)
    gl.uniform4f(uni.cursor, 0, UNIFORMS.cursorEffect, UNIFORMS.cursorStrength, UNIFORMS.cursorRadius)

    let bounds = { width: window.innerWidth, height: window.innerHeight };
    let raf = 0
    let visible = document.visibilityState === "visible"
    const start = performance.now()

    const resize = () => {
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(bounds.width * dpr))
      const h = Math.max(1, Math.round(bounds.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }

    const render = (now: number) => {
      if (!visible || !gl) return
      resize()
      gl.uniform4f(uni.scene, canvas.width, canvas.height, ((now - start) / 1000) * UNIFORMS.timeScale, UNIFORMS.colorCount)
      gl.uniform4f(uni.space, 0, 0, 0, 0)
      gl.uniform4f(uni.cursor, 0, UNIFORMS.cursorEffect, UNIFORMS.cursorStrength, UNIFORMS.cursorRadius)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(render)
    }
    raf = requestAnimationFrame(render)

    const updateLayout = () => { 
      if (Math.abs(window.innerWidth - bounds.width) > 10) {
        bounds = { width: window.innerWidth, height: window.innerHeight };
      }
    }
    window.addEventListener("resize", updateLayout)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", updateLayout)
      gl.deleteBuffer(buf); gl.deleteProgram(program)
    }
  }, [])

  return <canvas ref={canvasRef} className={className} style={{ display: "block", width: "100%", height: "100%" }} />
}

function Lanyard() {
  const box = useRef<HTMLDivElement>(null);
  const strap = useRef<SVGPathElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pts = useRef<Pt[]>([]);
  const anchor = useRef({ x: 0, y: -20 });
  const segLen = useRef(48);
  const drag = useRef(false);
  const off = useRef({ x: 0, y: 0 });
  const mouse = useRef({ x: 0, y: 0 });
  const [hasPhoto, setHasPhoto] = useState(true);

  useEffect(() => {
    const init = () => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      const w = r.width || window.innerWidth;
      const h = r.height || window.innerHeight;
      anchor.current = { x: w > 768 ? w * 0.75 : w * 0.5, y: -20 };
      segLen.current = Math.min(62, Math.max(34, (h * 0.42) / (N - 1)));
      pts.current = Array.from({ length: N }, (_, i) => ({
        x: anchor.current.x, y: anchor.current.y + i * segLen.current, px: anchor.current.x, py: anchor.current.y + i * segLen.current
      }));
    };
    init();
    window.addEventListener("resize", init);

    const move = (e: PointerEvent) => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const up = () => (drag.current = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    let raf = 0;
    const tick = () => {
      if (pts.current.length === 0) { raf = requestAnimationFrame(tick); return; }
      const P = pts.current; const L = segLen.current; const last = N - 1;
      for (let i = 1; i < N; i++) {
        const p = P[i];
        if (drag.current && i === last) continue;
        const vx = (p.x - p.px) * 0.985; const vy = (p.y - p.py) * 0.985;
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + (i === last ? 1.6 : 0.5);
      }
      P[0].x = anchor.current.x; P[0].y = anchor.current.y;
      if (drag.current) {
        const t = P[last];
        t.x = t.px = mouse.current.x - off.current.x;
        t.y = t.py = mouse.current.y - off.current.y;
      }
      for (let k = 0; k < 16; k++) {
        for (let i = 0; i < last; i++) {
          const a = P[i], b = P[i + 1];
          const wa = i === 0 ? 0 : 1, wb = drag.current && i + 1 === last ? 0 : 1;
          const sum = wa + wb; if (!sum) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
          const diff = (d - L) / d;
          a.x += (dx * diff * wa) / sum; a.y += (dy * diff * wa) / sum;
          b.x -= (dx * diff * wb) / sum; b.y -= (dy * diff * wb) / sum;
        }
      }
      let d = `M ${P[0].x} ${P[0].y}`;
      for (let i = 1; i < last; i++) {
        const mx = (P[i].x + P[i + 1].x) / 2, my = (P[i].y + P[i + 1].y) / 2;
        d += ` Q ${P[i].x} ${P[i].y} ${mx} ${my}`;
      }
      d += ` L ${P[last].x} ${P[last].y}`;
      if (strap.current) strap.current.setAttribute("d", d);
      const a = P[last - 1], b = P[last], ang = Math.atan2(-(b.x - a.x), b.y - a.y);
      if (card.current && !isNaN(b.x) && !isNaN(b.y)) {
        card.current.style.transform = `translate(${b.x - CARD_W / 2}px, ${b.y}px) rotate(${ang}rad)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", init); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, []);

  const onDown = (e: ReactPointerEvent) => {
    if (!box.current) return;
    const r = box.current.getBoundingClientRect();
    const t = pts.current[N - 1];
    mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    off.current = { x: mouse.current.x - t.x, y: mouse.current.y - t.y };
    drag.current = true;
  };

  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, zIndex: 10, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
      <svg className="absolute inset-0 h-full w-full overflow-visible pointer-events-none">
        <path ref={strap} id="strap" fill="none" stroke="#111" strokeWidth={26} strokeLinecap="butt" />
        <text fill="#fff" fontSize="10" fontWeight="800" letterSpacing="2" fontFamily="Unbounded, sans-serif">
          <textPath href="#strap" startOffset="8">3D CARD &nbsp;&nbsp; 3D CARD &nbsp;&nbsp; 3D CARD</textPath>
        </text>
      </svg>
      <div ref={card} onPointerDown={onDown} className="pointer-events-auto absolute left-0 top-0 cursor-grab select-none active:cursor-grabbing" style={{ width: CARD_W, height: CARD_H, transformOrigin: "50% 0", touchAction: "none" }}>
        <div className="absolute -top-5 left-1/2 h-8 w-5 -translate-x-1/2 rounded-md bg-neutral-900" />
        <div style={{ height: "100%", width: "100%", borderRadius: 16, background: "#e6e6e6", padding: 12, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", boxSizing: "border-box" }}>
          <div style={{ height: "100%", width: "100%", overflow: "hidden", borderRadius: 12, background: "linear-gradient(135deg,#404040,#000)" }}>
            {hasPhoto && <img src={PHOTO_LANYARD} alt="" draggable={false} onError={() => setHasPhoto(false)} className="h-full w-full object-cover" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Reveal({ from = "left", delay = 0, style, children }: { from?: "left" | "right" | "up"; delay?: number; style?: CSSProperties; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShow(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  const hidden = from === "left" ? "translateX(-100px)" : from === "right" ? "translateX(100px)" : "translateY(50px)";
  return (
    <div ref={ref} style={{ opacity: show ? 1 : 0, transform: show ? "none" : hidden, transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

const CV_FILE = "/cv-fahry.pdf";

// ==========================================
// DATA PROJECTS, CERTS & TECH
// ==========================================
type ProjectLink = {
  url: string;
  label: string;
  icon: "file" | "arrow";
};

type ProjectDetails = {
  photo?: string;
  links?: ProjectLink[];
};

type ProjectData = {
  title: string;
  desc: string;
  image: string;
  details?: ProjectDetails;
};

const PROJECTS: ProjectData[] = [
  { 
    title: "NEUPMI - Gummy for Insomnia", 
    desc: "Gold Medalist (Functional Food Category) di I2ASPO 2025 UGM. Inovasi produk gummy ekstrak daun putri malu (Mimosa pudica L.) sebagai solusi intervensi insomnia.", 
    image: "/project-1-new.png",
    details: {
      photo: "/neupmi-team.jpg",
      links: [
        { url: "/image_4230f7.jpeg", label: "Lihat Poster (JPEG)", icon: "file" },
        { url: "/Paper I2ASPO NEUPMI-2.docx.pdf", label: "Baca Paper (PDF)", icon: "file" },
        { url: "https://drive.google.com/drive/folders/1SGcuhhhNZOEW9gwcaW7VtPQ4baNgumrF?usp=drive_link", label: "Dokumentasi Drive", icon: "arrow" }
      ]
    }
  },
  {
    title: "Bijak Uangku application",
    desc: "Bijak Uangku is a financial education application designed to help users understand and practice wise money management in their daily lives, encouraging more organized, mindful, and responsible financial habits.",
    image: "/bijak-thumbnail.jpeg",
    details: {
      photo: "/foto-bijak.jpg",
      links: [
        { url: "/Dokumentasi Aplikasi Bijak Uangku (1).pdf", label: "Dokumentasi Tampilan (PDF)", icon: "file" },
        { url: "https://drive.google.com/drive/folders/1YeE79aud22nTaJ6P2JRQnCLdJy8tIPcS?usp=sharing", label: "File Aplikasi (Drive)", icon: "arrow" }
      ]
    }
  },
  {
    title: "Mindrill application",
    desc: "Mindrill is an interactive task management application designed to help users organize their schedules, manage daily activities, and develop better time management skills, encouraging productive habits, discipline, and responsible digital behavior.",
    image: "/image_f23f02.jpeg",
    details: {
      photo: "/image_f23f02.jpeg",
      links: [
        { url: "/Dokuemntasi Aplikasi Mindrill.pdf", label: "Dokumentasi Tampilan (PDF)", icon: "file" },
        { url: "https://drive.google.com/drive/folders/1SagDTImuZ1Qrk-LcRXsbUISyM0PG7GqT?usp=sharing", label: "Download Aplikasi (Drive)", icon: "arrow" }
      ]
    }
  },
  {
    title: "Bali International Science Fair",
    desc: "The Bali International Science Fair (BISF), organized by Yayasan Prestasi Belia Indonesia (YPBI), is an international competition that provides a platform for students to showcase their scientific knowledge, creativity, and innovations while developing their potential and competitive spirit.",
    image: "/bisf-thumbnail.jpg",
    details: {
      photo: "/foto-bisf.jpeg",
      links: [
        { url: "/POSTER BISF.jpg", label: "Lihat Poster (JPG)", icon: "file" },
        { url: "/Paper BISF (FINAL).pdf", label: "Baca Paper (PDF)", icon: "file" }
      ]
    }
  },
  {
    title: "AGUSTUSANS 2025",
    desc: "An inspiring independence day event poster celebrating national unity and diverse Indonesian cultural heritage at MAN 4 Jakarta, themed 'United in Independence, Colorful in Culture'.",
    image: "/agustusans 2025.jpg",
  },
  {
    title: "Farewell Video Of Organisasi Santri Asrama MAN 4 Jakarta",
    desc: "A special farewell video project capturing memories, milestones, and heartfelt moments of the santri organization at MAN 4 Jakarta.",
    image: "/WhatsApp Image 2026-11-04 at 22.09.59.jpeg",
    details: {
      photo: "/WhatsApp Image 2026-11-04 at 22.09.59.jpeg",
      links: [
        { url: "https://drive.google.com/file/d/1rDrfNIs6a3PiuQFnV0HTSGqzj1YtJA0L/view?usp=drive_link", label: "Tonton Farewell Video (Drive)", icon: "arrow" }
      ]
    }
  },
  { title: "Smart Farm For Smart City (IoT)", desc: "Silver Medalist (Technology Category) di WSEEC 2025 Universitas Pancasila. Sistem pertanian cerdas berbasis IoT untuk mendukung lingkungan perkotaan.", image: "/project-2.jpg" },
  { title: "Inorganic Waste to Electrical Energy", desc: "Silver Medalist (Energy Category) di I2ASPO 2024 ITS. Sistem terintegrasi pengubah sampah anorganik menjadi energi listrik.", image: "/project-3.jpg" },
  { title: "Financial Literacy & Teen Extravagance", desc: "Silver Medalist (Social Science Category) di BISF 2025 Universitas Warmadewa. Riset pengaruh defisit literasi keuangan terhadap perilaku konsumtif remaja.", image: "/project-4.jpg" },
];

const CERTS = [
  { title: "Gold Medal I2ASPO 2025", image: "/cert-1.jpg" },
  { title: "Juara 2 Creative Innovation SRC 2024", image: "/cert-2.jpg" },
  { title: "Gold Award KRON ASEAN Robotic 2025", image: "/cert-3.jpg" },
  { title: "Silver Award KRON ASEAN Robotic 2024", image: "/cert-4.jpg" },
  { title: "Juara 2 Innovation Robot SRC Nasional 2024", image: "/cert-5.jpg" },
  { title: "Silver Medal IYRC 2023", image: "/cert-6.jpg" },
  { title: "Bronze Award IYRC 2025", image: "/cert-7.jpg" },
  { title: "Silver Medal WSEEC 2025", image: "/cert-8.jpg" },
  { title: "Silver Medal BISF 2025", image: "/cert-9.jpg" },
  { title: "Silver Medal I2ASPO 2024", image: "/cert-10.jpg" },
];

const TECH_STACK = [
  { name: "React.js", desc: "Frontend Library", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" },
  { name: "TypeScript", desc: "Typed JavaScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" },
  { name: "Tailwind CSS", desc: "Utility-first CSS", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" },
  { name: "JavaScript", desc: "Programming Language", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" },
  { name: "HTML5", desc: "Markup Language", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg" },
  { name: "CSS3", desc: "Style Sheet Language", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" },
  { name: "PHP", desc: "Back-end Language", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg" },
  { name: "Laravel", desc: "PHP Framework", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/laravel/laravel-original.svg" },
  { name: "Next.js", desc: "React Framework", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg" },
  { name: "MySQL", desc: "Database", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg" },
  { name: "Canva", desc: "Graphic Design", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg" },
  { name: "CapCut", desc: "Video Editing", icon: "/capcut.png" },
  { name: "Alight Motion", desc: "Motion Graphics", icon: "/alightmotion.png" },
  { name: "Photoshop", desc: "Photo Editing", icon: "/photoshop.png" },
];

const ICONS: Record<string, ReactNode> = {
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>,
  arrow: <><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></>,
};

function Icon({ n, size = 20 }: { n: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>;
}

function Img({ src, onClick }: { src: string; onClick?: () => void }) {
  const [bad, setBad] = useState(false);
  const base: CSSProperties = { width: "100%", aspectRatio: "16 / 9", borderRadius: 20, background: "rgba(255,255,255,0.03)" };
  return bad ? <div style={base} /> : <img src={src} alt="" onClick={onClick} onError={() => setBad(true)} style={{ ...base, objectFit: "cover", display: "block", cursor: onClick ? "pointer" : "default" }} />;
}

function TechIcon({ src, name }: { src: string; name: string }) {
  const [error, setError] = useState(false);
  if (error || !src) {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: "bold", color: "rgba(255,255,255,0.4)", fontFamily: "Unbounded, sans-serif" }}>
        {name.charAt(0)}
      </div>
    );
  }
  return <img src={src} alt={name} onError={() => setError(true)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />;
}

const wrap: CSSProperties = { maxWidth: 1152, margin: "0 auto", padding: "0 24px", position: "relative", zIndex: 1 };
const section: CSSProperties = { position: "relative", minHeight: "100vh", padding: "140px 0 80px" };
const thickGlassCard: CSSProperties = { borderRadius: 24, background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 100%)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.22)", boxShadow: "0 15px 30px rgba(0,0,0,0.3)", boxSizing: "border-box" };
const h2: CSSProperties = { fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: "clamp(36px, 6vw, 72px)", color: "#fff", margin: 0, textAlign: "center" };
const sub: CSSProperties = { fontFamily: "Syne, sans-serif", color: "#8a8a8a", fontSize: "clamp(15px, 2vw, 20px)", textAlign: "center", marginTop: 16 };
const field: CSSProperties = { width: "100%", boxSizing: "border-box", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "18px 20px", color: "#fff", fontFamily: "Syne, sans-serif", fontSize: 16, outline: "none" };
const btnLight: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "#111", border: "none", borderRadius: 16, padding: "16px 28px", fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: 16, cursor: "pointer", textDecoration: "none" };
const btnLine: CSSProperties = { ...btnLight, background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.7)" };
const btnGhost: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "18px", fontFamily: "Syne, sans-serif", fontSize: 17, cursor: "pointer", boxSizing: "border-box" };
const glass: CSSProperties = { background: "linear-gradient(180deg, rgba(255,255,255,0.24), rgba(255,255,255,0.08))", backdropFilter: "blur(14px)", border: "1px solid rgba(255,255,255,0.28)" };

function GlassNav({ active, onGo }: { active: string; onGo: (n: string) => void }) {
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});
  const activeRef = useRef(active); activeRef.current = active;
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

  const measure = () => {
    const el = links.current[activeRef.current];
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  };
  useLayoutEffect(measure, [active]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <nav style={{ position: "fixed", left: "50%", top: 24, transform: "translateX(-50%)", width: "calc(100% - 3rem)", maxWidth: 1152, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "10px 12px 10px 32px", borderRadius: 9999, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(10,10,15,0.6)", backdropFilter: "blur(12px)", zIndex: 30, boxSizing: "border-box" }}>
      <span className="nav-logo" style={{ fontSize: 14, letterSpacing: "0.15em", color: "#d4d4d4" }}>Fahry Rizky</span>
      <ul style={{ position: "relative", display: "flex", gap: 4, listStyle: "none", margin: 0, padding: 0 }}>
        <span aria-hidden style={{ ...glass, position: "absolute", top: 0, bottom: 0, left: pill.left, width: pill.width, borderRadius: 9999, opacity: pill.ready ? 1 : 0, transition: "left .55s cubic-bezier(.34,1.4,.64,1), width .55s cubic-bezier(.34,1.4,.64,1)" }} />
        {NAV.map((n) => (
          <li key={n}>
            <a ref={(el) => { links.current[n] = el; }} className="nav-link" href={`#${n.toLowerCase()}`} onClick={(e) => { e.preventDefault(); onGo(n); }} style={{ position: "relative", zIndex: 1, display: "block", padding: "10px 20px", fontSize: 14, letterSpacing: "0.1em", textDecoration: "none", color: active === n ? "#fff" : "#8a8a8a", transition: "color .3s" }}>
              {n}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PortfolioContent() {
  const [active, setActive] = useState("Home");
  const [tab, setTab] = useState<"Projects" | "Certificates" | "Tech Stack">("Projects");
  const tabList = ["Projects", "Certificates", "Tech Stack"] as const;
  
  const [modalImg, setModalImg] = useState<{ src: string; title: string } | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);

  const tabLinks = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeTabRef = useRef(tab); activeTabRef.current = tab;
  const [tabPill, setTabPill] = useState({ left: 0, width: 0, ready: false });

  const measureTab = () => {
    const el = tabLinks.current[activeTabRef.current];
    if (el) setTabPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  };
  useLayoutEffect(measureTab, [tab]);
  useEffect(() => {
    window.addEventListener("resize", measureTab);
    return () => window.removeEventListener("resize", measureTab);
  }, []);

  const [cm, setCm] = useState({ name: "", text: "" });
  const [comments, setComments] = useState<{ id: string; name: string; text: string }[]>([]);

  useEffect(() => {
    const q = query(collection(db, "comments"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const comms = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
        text: doc.data().text,
      }));
      setComments(comms);
    });
    return () => unsubscribe();
  }, []);

  const postComment = async () => {
    if (!cm.name.trim() || !cm.text.trim()) return;
    try {
      await addDoc(collection(db, "comments"), {
        name: cm.name,
        text: cm.text,
        createdAt: serverTimestamp()
      });
      setCm({ name: "", text: "" });
    } catch (error) {
      console.error("Gagal mengirim komentar: ", error);
    }
  };

  useEffect(() => {
    const ids = NAV.map((n) => n.toLowerCase());
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(NAV[ids.indexOf(e.target.id)]); }), { rootMargin: "-45% 0px -50% 0px" });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const go = (n: string) => {
    setActive(n);
    const element = document.getElementById(n.toLowerCase());
    if (element) {
      const offset = 80; 
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div style={{ fontFamily: "'Space Mono', monospace", color: "#e5e5e5", minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;500;600;700&family=Unbounded:wght@800&display=swap');
        html { scroll-behavior: smooth; background: #02010A; overscroll-behavior-y: none; }
        body { margin: 0; background: #02010A; }
        input:focus, textarea:focus { border-color: rgba(255,255,255,0.35) !important; }
        @media (max-width: 640px) { .nav-logo { display: none; } .nav-link { padding: 10px 12px !important; font-size: 12px !important; } }
      `}</style>

      <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: -10, pointerEvents: "none" }}>
        <ShaderBackground className="absolute inset-0" />
      </div>

      <GlassNav active={active} onGo={go} />

      <section id="home" style={{ position: "relative", minHeight: "100vh", width: "100%", overflow: "hidden", display: "flex", alignItems: "center" }}>
        <Lanyard />
        <div style={{ position: "relative", zIndex: 5, padding: "0 clamp(24px, 5vw, 64px)", maxWidth: "800px", marginTop: "80px", pointerEvents: "none" }}>
          <div style={{ pointerEvents: "auto" }}>
            <h1 style={{ fontFamily: "Unbounded, sans-serif", fontWeight: 800, fontSize: 85, lineHeight: 1, color: "#fff", margin: 0 }}>
              <br /><span style={{ background: "linear-gradient(90deg, #ffffff, #888)", WebkitBackgroundClip: "text", color: "transparent" }}>PORTOFOLIO</span>
            </h1>
            <p style={{ marginTop: 16, maxWidth: 500, lineHeight: 1.8, color: "#737373" }}>
              A student at MAN 4 Jakarta with strong leadership qualities, creativity, and excellent communication skills. Experienced in visual design, event management, and content creation.
            </p>
            <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12, fontSize: 14 }}>
              {TAGS.map((t) => (
                <span key={t} style={{ borderRadius: 9999, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.05)", padding: "8px 20px", color: "#a3a3a3" }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" style={section}>
        <div style={wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 48, alignItems: "center" }}>
            <Reveal from="left">
              <p style={{ fontSize: 14, letterSpacing: "0.3em", color: "#525252", margin: 0 }}>ABOUT ME</p>
              <h2 style={{ fontFamily: "Unbounded, sans-serif", fontWeight: 800, fontSize: "clamp(36px, 6vw, 70px)", lineHeight: 1.1, color: "#fff", margin: "16px 0" }}>Fahry Rizky Alfatan</h2>
              <p style={{ fontFamily: "Syne, sans-serif", fontSize: 17, lineHeight: 1.8, color: "#8a8a8a" }}>
                I am a 12th-grade student at MAN 4 Jakarta. I am known for being highly adaptable, possessing strong leadership qualities, and demonstrating both creativity and excellent communication skills. I have experience working both independently and as part of a team, with the ability to convey ideas clearly and effectively.
                <br /><br />
                Furthermore, I have a keen interest in the creative and visual fields, and I am proficient in using tools such as Canva and CapCut to produce engaging content. I am eager to contribute to a dynamic work environment, driven by a strong desire for continuous learning and a solid work ethic.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 24 }}>
                <a href={CV_FILE} download style={btnLight}><Icon n="file" size={18} /> Download CV</a>
                <button onClick={() => go("Portfolio")} style={btnLine}><Icon n="arrow" size={16} /> View Projects</button>
              </div>
            </Reveal>
            <Reveal from="right" delay={150} style={{ justifySelf: "center", width: "min(100%, 340px)" }}>
              <div style={{ width: "100%", aspectRatio: "1", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.12)", padding: 24, boxSizing: "border-box" }}>
                <img src={PHOTO_ABOUT} alt="Fahry Rizky Alfatan" draggable={false} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="portfolio" style={section}>
        <div style={wrap}>
          <Reveal from="up">
            <h2 style={h2}>Portfolio Showcase</h2>
            <p style={sub}>Explore my journey through projects, certificates, and technical expertise.</p>
          </Reveal>

          <div style={{ position: "relative", display: "flex", gap: 4, padding: 8, margin: "48px auto", maxWidth: 640, borderRadius: 9999, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(10,10,15,0.6)", backdropFilter: "blur(12px)", boxSizing: "border-box" }}>
            <span aria-hidden style={{ ...glass, position: "absolute", top: 8, bottom: 8, left: tabPill.left, width: tabPill.width, borderRadius: 9999, opacity: tabPill.ready ? 1 : 0, transition: "left .55s cubic-bezier(.34,1.4,.64,1), width .55s cubic-bezier(.34,1.4,.64,1)" }} />
            {tabList.map((t) => (
              <button key={t} ref={(el) => { tabLinks.current[t] = el; }} onClick={() => setTab(t)} style={{ flex: 1, position: "relative", zIndex: 1, padding: "14px 0", borderRadius: 9999, border: "none", background: "transparent", cursor: "pointer", fontFamily: "Syne, sans-serif", fontSize: 16, fontWeight: 500, color: tab === t ? "#fff" : "#8a8a8a", transition: "color .3s", textAlign: "center" }}>
                {t}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
            {tab === "Projects" && PROJECTS.map((p, i) => (
              <Reveal key={p.title} from={i % 2 === 0 ? "left" : "right"}>
                <article 
                  style={{ ...thickGlassCard, padding: 20, cursor: p.details ? "pointer" : "default", position: "relative", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}
                  onClick={() => {
                    if (p.details) {
                      setSelectedProject(p);
                    } else {
                      setModalImg({ src: p.image, title: p.title });
                    }
                  }}
                  className="group hover:shadow-indigo-500/20 transition-all duration-300"
                >
                  <div>
                    <div className="relative group/img overflow-hidden rounded-xl">
                      <Img src={p.image} />
                      {!p.details && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="bg-white/25 backdrop-blur-md px-4 py-2 rounded-xl text-white text-sm font-semibold border border-white/30">Klik untuk memperbesar</span>
                        </div>
                      )}
                    </div>
                    <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 20, color: "#fff", margin: "16px 0 8px" }}>{p.title}</h3>
                    <p style={{ fontFamily: "Syne, sans-serif", fontSize: 15, color: "#8a8a8a", margin: 0, lineHeight: 1.5 }}>{p.desc}</p>
                  </div>
                  {p.details && (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md border border-white/20 group-hover:bg-white/20 transition-all self-start">
                      Lihat Detail <Icon n="arrow" size={14} />
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
            
            {tab === "Certificates" && CERTS.map((c, i) => (
              <Reveal key={c.title} from={i % 2 === 0 ? "left" : "right"}>
                <article style={{ ...thickGlassCard, padding: 20, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div className="relative group cursor-pointer rounded-xl overflow-hidden" onClick={() => setModalImg({ src: c.image, title: c.title })}>
                      <Img src={c.image} />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="bg-white/25 backdrop-blur-md px-4 py-2 rounded-xl text-white text-sm font-semibold border border-white/30">Klik untuk memperbesar</span>
                      </div>
                    </div>
                    <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 16, color: "#fff", textAlign: "center", margin: "16px 0 0" }}>{c.title}</h3>
                  </div>
                </article>
              </Reveal>
            ))}
            
            {tab === "Tech Stack" && TECH_STACK.map((ts, i) => (
              <Reveal key={ts.name} from={i % 2 === 0 ? "left" : "right"}>
                <article style={{ ...thickGlassCard, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", height: "100%", justifyContent: "center" }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", display: "grid", placeItems: "center", marginBottom: 16, padding: 12, boxSizing: "border-box" }}>
                    <TechIcon src={ts.icon} name={ts.name} />
                  </div>
                  <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 20, color: "#fff", margin: "0 0 4px" }}>{ts.name}</h3>
                  <p style={{ fontFamily: "Syne, sans-serif", fontSize: 14, color: "#8a8a8a", margin: 0 }}>{ts.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Modal Gambar Full (Sertifikat / Poster) */}
      <AnimatePresence>
        {modalImg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalImg(null)} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "grid", placeItems: "center", padding: 24 }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={(e) => e.stopPropagation()} style={{ position: "relative", maxWidth: "900px", width: "100%", background: "#111", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 24, padding: 20, boxSizing: "border-box" }}>
              <button onClick={() => setModalImg(null)} style={{ position: "absolute", top: -15, right: -15, background: "#fff", color: "#000", border: "none", width: 36, height: 36, borderRadius: "50%", fontWeight: "bold", fontSize: 18, cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}>✕</button>
              <img src={modalImg.src} alt={modalImg.title} style={{ width: "100%", maxHeight: "75vh", objectFit: "contain", borderRadius: 12 }} />
              <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 20, color: "#fff", textAlign: "center", margin: "20px 0 0" }}>{modalImg.title}</h3>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Detail Project Khusus (Liquid Glass) */}
      <AnimatePresence>
        {selectedProject && selectedProject.details && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProject(null)} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(16px)", display: "grid", placeItems: "center", padding: 24 }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 0 }} onClick={(e) => e.stopPropagation()} style={{ position: "relative", maxWidth: "480px", width: "100%", background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)", backdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 32, padding: "32px 28px", boxSizing: "border-box", boxShadow: "0 24px 40px rgba(0,0,0,0.5)" }}>
              <button onClick={() => setSelectedProject(null)} style={{ position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.4)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)", width: 36, height: 36, borderRadius: "50%", fontWeight: "bold", fontSize: 16, cursor: "pointer", display: "grid", placeItems: "center", zIndex: 10 }}>✕</button>
              
              {/* Foto Cover Pop-up */}
              {selectedProject.details.photo && (
                <div style={{ width: "100%", height: 210, borderRadius: 20, overflow: "hidden", marginBottom: 20, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(0,0,0,0.2)" }}>
                  <img src={selectedProject.details.photo} alt={selectedProject.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              )}

              <h3 style={{ fontFamily: "Unbounded, sans-serif", fontSize: 22, color: "#fff", margin: "0 0 10px", lineHeight: 1.2 }}>{selectedProject.title}</h3>
              <p style={{ fontFamily: "Syne, sans-serif", color: "#a3a3a3", margin: "0 0 24px", fontSize: 14, lineHeight: 1.6 }}>Pilih dokumen arsip untuk melihat detail dari inovasi proyek ini.</p>

              {/* Dinamis Render List Tombol Berdasarkan Data LINKS */}
              <div style={{ display: "grid", gap: 14 }}>
                {selectedProject.details.links?.map((link, idx) => (
                  <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 18, padding: "14px 20px", color: "#fff", textDecoration: "none", fontFamily: "Syne, sans-serif", fontSize: 15, fontWeight: 500 }} onMouseOver={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.15)"} onMouseOut={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}>
                    <div style={{ background: "rgba(255,255,255,0.1)", padding: 8, borderRadius: 10 }}>
                      <Icon n={link.icon} size={18} />
                    </div>
                    {link.label}
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section id="contact" style={section}>
        <div style={wrap}>
          <Reveal from="up"><h2 style={h2}>Get in Touch</h2></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 32, marginTop: 48 }}>
            <Reveal from="left">
              <div style={{ ...thickGlassCard, padding: 32 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, color: "#fff", margin: "0 0 20px" }}>Contact Info</h3>
                <div style={{ display: "grid", gap: 14, fontFamily: "Syne, sans-serif", color: "#a3a3a3", fontSize: 15, marginBottom: 24 }}>
                  <p style={{ margin: 0 }}>📧 <b>Email:</b> fahryrizkyal@gmail.com</p>
                  <p style={{ margin: 0 }}>📞 <b>Phone:</b> +62 813-8221-6079</p>
                  <p style={{ margin: 0 }}>📍 <b>Location:</b> BSD, Tangerang Selatan, Indonesia</p>
                </div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <a href="https://wa.me/6281382216079" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.4)", color: "#86efac", padding: "10px 18px", borderRadius: 12, textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" style={{ width: 18, height: 18 }} /> WhatsApp
                  </a>
                  <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.4)", color: "#93c5fd", padding: "10px 18px", borderRadius: 12, textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png" alt="LinkedIn" style={{ width: 18, height: 18 }} /> LinkedIn
                  </a>
                  <a href="https://www.instagram.com/fhry.rizky" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(236,72,153,0.15)", border: "1px solid rgba(236,72,153,0.4)", color: "#f472b6", padding: "10px 18px", borderRadius: 12, textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg" alt="Instagram" style={{ width: 18, height: 18 }} /> Instagram
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal from="right" delay={150}>
              <div style={{ ...thickGlassCard, padding: 32 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, color: "#fff", margin: "0 0 20px" }}>Komentar</h3>
                <input style={{ ...field, marginBottom: 16 }} placeholder="Nama" value={cm.name} onChange={(e) => setCm({ ...cm, name: e.target.value })} />
                <textarea style={{ ...field, minHeight: 80, marginBottom: 16 }} placeholder="Komentar" value={cm.text} onChange={(e) => setCm({ ...cm, text: e.target.value })} />
                <button style={btnGhost} onClick={postComment}>Post Comment</button>
                <div style={{ marginTop: 24, display: "grid", gap: 16, maxHeight: "200px", overflowY: "auto" }}>
                  {comments.map((c) => (
                    <div key={c.id} style={{ padding: 16, background: "rgba(255,255,255,0.05)", borderRadius: 16 }}>
                      <b style={{ color: "#fff" }}>{c.name}</b>
                      <p style={{ color: "#a3a3a3", margin: "8px 0 0" }}>{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.1)", padding: "24px", textAlign: "center", color: "#525252", fontSize: 14 }}>
        © 2026 Fahry Rizky Alfatan — All rights reserved.
      </footer>
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => { setShowIntro(false); }, 6000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="min-h-screen w-full bg-neutral-950 overflow-hidden relative">
      <AnimatePresence mode="wait">
        {showIntro ? (
          <motion.div key="intro-view" exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }} transition={{ duration: 1.2, ease: "easeInOut" }} className="fixed inset-0 z-[9999] bg-stone-950">
            <PerspectiveTunnelHero />
          </motion.div>
        ) : (
          <motion.div key="portfolio-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, ease: "easeInOut", delay: 0.1 }} className="relative z-10 w-full">
            <PortfolioContent />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}