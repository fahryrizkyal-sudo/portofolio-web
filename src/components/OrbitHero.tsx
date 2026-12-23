"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";

const CSS = `
.oh {
  --oh-s: 1;
  position: relative;
  width: 100%;
  height: calc(981px * var(--oh-s));
  overflow: hidden;
  background-color: transparent;
  color: #1d1d1d;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.oh * { box-sizing: border-box; }
.oh-stage {
  position: relative;
  width: 1440px;
  height: 981px;
  transform: scale(var(--oh-s));
  transform-origin: top left;
}
.oh .abs { position: absolute; }

/* Navigation */
.oh .logo {
  left: 84px; top: 44px;
  font-size: 20px; font-weight: 600; letter-spacing: -.03em;
  color: #141414; text-decoration: none;
}
.oh .logo sup { font-size: 12px; margin-left: 1px; }
.oh .menu {
  left: 50%; top: 44px; transform: translateX(-50%);
  display: flex; gap: 36px; font-size: 14.5px;
}
.oh .menu a { color: #7a7976; text-decoration: none; transition: color .2s; }
.oh .menu a:hover, .oh .menu a.on { color: #141414; font-weight: 500; }
.oh .app {
  right: 84px; top: 42px;
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 14.5px; font-weight: 500; color: #141414; text-decoration: none;
}
.oh .app svg { width: 12px; height: 12px; }

/* Typography */
.oh .h1 {
  left: 0; width: 100%; top: 124px; margin: 0;
  text-align: center; font-size: 74px; line-height: 1.02;
  font-weight: 500; letter-spacing: -.04em; color: #141414;
}
.oh .h1 span { display: block; }
.oh .sub {
  left: 50%; transform: translateX(-50%); top: 294px;
  width: 620px; margin: 0; text-align: center;
  font-size: 16.5px; line-height: 1.55; color: #6e6d6a;
}

/* Buttons */
.oh .btn {
  top: 382px; height: 46px; padding: 0 22px; border-radius: 999px;
  display: inline-flex; align-items: center; gap: 9px;
  font-size: 14.5px; font-weight: 500; text-decoration: none;
  transition: transform .2s ease;
}
.oh .btn:hover { transform: translateY(-2px); }
.oh .btn.go {
  left: calc(50% - 166px);
  background: #141414; color: #fff;
}
.oh .btn.go svg { width: 12px; height: 12px; }
.oh .btn.watch {
  left: calc(50% + 14px);
  background: #fff; color: #141414;
  box-shadow: 0 6px 20px -8px rgba(0,0,0,.18), inset 0 0 0 1px rgba(0,0,0,.08);
}
.oh .btn.watch i {
  width: 20px; height: 20px; border-radius: 50%;
  background: #141414; display: grid; place-items: center;
}
.oh .btn.watch i svg { width: 7px; height: 7px; margin-left: 1px; }

/* Connector lines */
.oh .lines { inset: 0; width: 1440px; height: 981px; pointer-events: none; }
.oh .lines .base { fill: none; stroke: #dcdad4; stroke-width: 1.5; }
.oh .lines .pulse {
  fill: none; stroke: #141414; stroke-width: 1.8; stroke-linecap: round;
  stroke-dasharray: 26 360; animation: oh-pulse 4s linear infinite;
}
.oh .lines .pulse.r { animation-delay: 2s; }

/* 3D Scene & Orbit Ring */
.oh .scene {
  left: 0; top: 0; width: 1440px; height: 981px;
  perspective: 1400px; pointer-events: none;
}
.oh .world { position: absolute; inset: 0; transform-style: preserve-3d; }
.oh .man {
  position: absolute; left: 50%; top: 472px;
  width: 310px; height: 390px; object-fit: cover; object-position: top center;
  transform: translateX(-50%); border-radius: 180px 180px 24px 24px;
  box-shadow: 0 30px 70px -25px rgba(0,0,0,.22);
}
.oh .ringwrap {
  position: absolute; left: 50%; top: 615px;
  transform-style: preserve-3d;
}
.oh .orb {
  position: relative; transform: rotateX(-13deg);
  transform-style: preserve-3d;
}
.oh .spin { position: relative; transform-style: preserve-3d; }
.oh .path {
  position: absolute; border-radius: 50%;
  border: 1.5px solid rgba(20,20,20,.1);
}
.oh .pnl { position: absolute; transform-style: preserve-3d; transition: opacity .3s; }
.oh .pnl.bk { opacity: .28; }
.oh .st { position: absolute; overflow: hidden; backface-visibility: visible; }
.oh .pn {
  border-radius: 14px; overflow: hidden;
  border: 1px solid rgba(20,20,20,.08);
  box-shadow: 0 12px 30px -16px rgba(0,0,0,.18);
}
.oh .pn.glass { background: rgba(255,255,255,.88); backdrop-filter: blur(8px); }
.oh .pn.drk { background: #1c1c1c; }
.oh .pn.tile { background-size: cover; background-repeat: no-repeat; }
.oh .pn .ct { position: relative; width: 100%; height: 100%; padding: 0 16px; }
.oh .pn .ct i {
  position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
  width: 24px; height: 24px; border-radius: 8px;
  display: grid; place-items: center;
}
.oh .pn .ct i svg { width: 12px; height: 12px; }
.oh .ic-g { background: #22c55e; }
.oh .ic-p { background: #a855f7; }
.oh .ic-o { background: #f97316; }
.oh .ic-b { background: #3b82f6; }
.oh .ic-k { background: #ec4899; }
.oh .ic-t { background: #14b8a6; }
.oh .pn .ct b {
  position: absolute; left: 48px; font-size: 13px; font-weight: 600;
  color: #141414; white-space: nowrap;
}
.oh .pn .ct small {
  position: absolute; left: 48px; font-size: 11px;
  color: #6e6d6a; white-space: nowrap;
}

/* Floating Cards */
.oh .card {
  position: absolute; width: 206px; height: 168px; border-radius: 22px;
  background: rgba(255,255,255,.94); padding: 20px;
  box-shadow: 0 24px 50px -20px rgba(0,0,0,.16), inset 0 0 0 1px rgba(0,0,0,.06);
}
.oh .cardL { left: 96px; top: 430px; transform: rotate(-6deg); }
.oh .cardR { left: 1138px; top: 518px; transform: rotate(8deg); }
.oh .card h4 { margin: 14px 0 6px; font-size: 16.5px; line-height: 1.2; font-weight: 600; color: #141414; }
.oh .card p { margin: 0; font-size: 12.5px; line-height: 1.4; color: #787774; }
.oh .wave { display: inline-flex; align-items: center; gap: 3px; height: 18px; }
.oh .wave b {
  display: block; width: 3px; height: 14px; border-radius: 2px; background: #141414;
  animation: oh-eq 1.1s ease-in-out infinite;
}
.oh .wave b:nth-child(2) { height: 18px; animation-delay: .15s; }
.oh .wave b:nth-child(3) { height: 10px; animation-delay: .3s; }
.oh .wave b:nth-child(4) { height: 16px; animation-delay: .45s; }
.oh .wave b:nth-child(5) { height: 8px; animation-delay: .6s; }

/* Spinning Badge */
.oh .badge { left: 1265px; top: 165px; width: 90px; height: 90px; }
.oh .badge .orb { width: 90px; height: 90px; animation: oh-spin 22s linear infinite; }
.oh .badge text { font-size: 8.6px; font-weight: 600; letter-spacing: .2em; fill: #232323; }
.oh .badge .star { position: absolute; left: 30.5px; top: 30.5px; width: 29px; height: 29px; }

/* Corners */
.oh .tl-line { left: 84px; top: 731px; width: 29px; height: 2px; background: #d9d7d2; border-radius: 1px; }
.oh .trusted { left: 84px; top: 747px; margin: 0; font-size: 15.5px; line-height: 19.5px; color: #8b8a87; letter-spacing: -.01em; }
.oh .br-star { left: 1271px; top: 771px; width: 22px; height: 24px; }
.oh .br-line { left: 1224px; top: 814px; width: 28px; height: 2px; background: #d9d7d2; border-radius: 1px; }
.oh .calm { left: 1270px; top: 810px; margin: 0; font-size: 16.2px; line-height: 18.5px; color: #8b8a87; letter-spacing: -.01em; }

/* Animations */
@keyframes oh-rise { from { opacity: 0; translate: 0 18px; filter: blur(12px); } to { opacity: 1; translate: 0 0; filter: blur(0); } }
@keyframes oh-drop { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: none; } }
@keyframes oh-head { from { opacity: 0; transform: translateX(-50%) translateY(70px) scale(.96); filter: blur(14px); } to { opacity: 1; transform: translateX(-50%); filter: none; } }
@keyframes oh-popL { from { opacity: 0; transform: rotate(-16deg) translate(-30px,20px) scale(.86); filter: blur(8px); } to { opacity: 1; transform: rotate(-6deg); filter: none; } }
@keyframes oh-popR { from { opacity: 0; transform: rotate(18deg) translate(30px,20px) scale(.86); filter: blur(8px); } to { opacity: 1; transform: rotate(8deg); filter: none; } }
@keyframes oh-floatA { 0%,100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -9px; rotate: -1.2deg; } }
@keyframes oh-floatB { 0%,100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -8px; rotate: 1.4deg; } }
@keyframes oh-draw { from { stroke-dashoffset: var(--len); } to { stroke-dashoffset: 0; } }
@keyframes oh-pulse { 0% { stroke-dashoffset: 26; opacity: 0; } 8% { opacity: 1; } 55% { opacity: 1; } 70%,100% { stroke-dashoffset: -330; opacity: 0; } }
@keyframes oh-spin { to { transform: rotate(360deg); } }
@keyframes oh-twinkle { 0%,100% { transform: scale(1) rotate(0); } 50% { transform: scale(.78) rotate(45deg); } }
@keyframes oh-eq { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(.45); } }
@keyframes oh-pop { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }
@keyframes oh-ringin { from { transform: translateY(60px) scale(.72); } to { transform: none; } }
@keyframes oh-facein { from { opacity: 0; } to { opacity: 1; } }

.oh .in-nav { animation: oh-drop .8s cubic-bezier(.2,.8,.2,1) .1s both; }
.oh .h1 .l1 { animation: oh-rise 1s cubic-bezier(.2,.8,.2,1) .25s both; }
.oh .h1 .l2 { animation: oh-rise 1s cubic-bezier(.2,.8,.2,1) .42s both; }
.oh .sub { animation: oh-rise .9s cubic-bezier(.2,.8,.2,1) .62s both; }
.oh .go { animation: oh-rise .8s cubic-bezier(.2,.8,.2,1) .78s both; }
.oh .watch { animation: oh-rise .8s cubic-bezier(.2,.8,.2,1) .86s both; }
.oh .man { animation: oh-head 1.5s cubic-bezier(.2,.8,.2,1) .45s both; }
.oh .ringwrap { animation: oh-ringin 1.8s cubic-bezier(.2,.8,.2,1) .7s both; }
.oh .st, .oh .path { animation: oh-facein 1.2s ease .9s both; }
.oh .cardL { animation: oh-popL 1.1s cubic-bezier(.2,1.25,.35,1) 1.05s both; }
.oh .cardR { animation: oh-popR 1.1s cubic-bezier(.2,1.25,.35,1) 1.2s both; }
.oh .cardL .float { animation: oh-floatA 6s ease-in-out 2.2s infinite; }
.oh .cardR .float { animation: oh-floatB 6.8s ease-in-out 2.6s infinite; }
.oh .float { position: absolute; inset: 0; border-radius: inherit; }
.oh .lines .base { stroke-dasharray: var(--len); animation: oh-draw 1.3s cubic-bezier(.5,0,.2,1) 1.5s both; }
.oh .badge { animation: oh-pop .9s cubic-bezier(.2,1.3,.4,1) 1s both; }
.oh .badge .star, .oh .br-star { animation: oh-twinkle 4s ease-in-out 2s infinite; }
.oh .corner { animation: oh-rise 1s cubic-bezier(.2,.8,.2,1) 1.25s both; }
.oh.still *, .oh.still *::before { animation: none !important; }
.oh.still .lines .pulse { display: none; }
`;

const CHAT =
  '<svg viewBox="0 0 12 12"><path d="M6 1.3C3.2 1.3 1.2 3.1 1.2 5.4c0 1.2.6 2.3 1.6 3l-.4 2 2.1-1.1c.5.1 1 .2 1.5.2 2.8 0 4.8-1.8 4.8-4.1S8.8 1.3 6 1.3z" fill="#fff"/></svg>';

type CardExtra = [string, string, string, string?];
type Panel =
  | [number, number, number, number, "card", CardExtra]
  | [number, number, number, number, "tile", "m" | "n" | "h"]
  | [number, number, number, number, "glass" | "drk"];

const P: Panel[] = [
  [-18.1, 33.5, -34.3, 84.2, "card", ["ic-g", "Visual Design", "Clean & creative UI.", "h"]],
  [-4.9, 29.2, 102, 74.5, "card", ["ic-p", "React.js", "Interactive web apps."]],
  [47.3, 38.9, 43.6, 74.1, "card", ["ic-o", "TypeScript", "Type-safe & scalable."]],
  [-41.5, 29.6, 86.4, 89.7, "tile", "m"],
  [44.3, 29, 157.6, 75.6, "tile", "n"],
  [-103.8, 24, -30, 92, "card", ["ic-b", "Tailwind", "Modern styling."]],
  [112.6, 20.8, -22, 90, "drk"],
  [-105.2, 21, 90.9, 73, "tile", "h"],
  [-127.3, 16, 72.5, 78, "glass"],
  [115.5, 25, 120, 70, "card", ["ic-k", "Content", "Engaging storytelling."]],
  [150, 22, -30, 92, "card", ["ic-t", "Events", "Event management."]],
  [178, 26, 70, 84, "tile", "m"],
  [-150, 22, -25, 100, "glass"],
  [-175, 18, 150, 50, "glass"],
];

function inner(panel: Panel, W: string, imgMap: Record<"m" | "n" | "h", string>) {
  const k = panel[4];
  const H = panel[3];
  if (k === "card") {
    const x = panel[5];
    const hz = x[3]
      ? `background:linear-gradient(90deg,rgba(251,251,250,.96) 38%,rgba(251,251,250,.3)),url(${imgMap.h}) center/cover;`
      : "";
    return `<div class="pn glass" style="width:${W}px;height:${H}px;${hz}"><div class="ct"><i class="${x[0]}">${CHAT}</i><b style="top:${H / 2 - 21}px">${x[1]}</b><small style="top:${H / 2 + 4}px">${x[2]}</small></div></div>`;
  }
  if (k === "tile") {
    const x = panel[5];
    return `<div class="pn tile" style="width:${W}px;height:${H}px;background-image:url(${imgMap[x]});background-position:${x === "n" ? "70% 100%" : "50% 40%"}"></div>`;
  }
  return `<div class="pn ${k}" style="width:${W}px;height:${H}px"></div>`;
}

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export interface OrbitHeroProps {
  brand?: string;
  titleLine1?: string;
  titleLine2?: string;
  subtitle?: string;
  primaryCta?: string;
  secondaryCta?: string;
  ringSeconds?: number;
  className?: string;
  photoSrc?: string;
  tileImages?: { m: string; n: string; h: string };
}

export function OrbitHero({
  brand = "Fahry Rizky",
  titleLine1 = "PORTOFOLIO",
  titleLine2 = "Creative & Builder.",
  subtitle = "A student at MAN 4 Jakarta with strong leadership qualities, creativity,\nand excellent communication skills. Experienced in visual design, event management, and content creation.",
  primaryCta = "View Portfolio",
  secondaryCta = "Contact Me",
  ringSeconds = 46,
  className,
  photoSrc = "/foto-fahry.png",
  tileImages = { m: "/foto-fahry.png", n: "/foto-fahry.png", h: "/foto-fahry.png" },
}: OrbitHeroProps) {
  const root = useRef<HTMLElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(([e]) =>
      el.style.setProperty("--oh-s", String(e.contentRect.width / 1440))
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const rootEl = root.current!;
    const spin = spinRef.current!;
    if (navigator.webdriver || /[?&]still/.test(location.search)) rootEl.classList.add("still");

    const R = 339;
    const MAXSTEP = 3.4;
    const SPEED = 360 / ringSeconds;

    spin.innerHTML = "";
    spin.parentNode!.querySelector(".path")?.remove();

    const path = document.createElement("div");
    path.className = "path";
    path.style.cssText = `width:${2 * (R + 3)}px;height:${2 * (R + 3)}px;left:${-(R + 3)}px;top:${-(R + 3)}px;transform:translateY(-52px) rotateX(90deg)`;
    spin.parentNode!.insertBefore(path, spin);

    const panels = P.map((p) => {
      const phi = p[0];
      const arc = p[1];
      const y = p[2];
      const H = p[3];
      const n = Math.ceil(arc / MAXSTEP);
      const d = arc / n;
      const rad = Math.PI / 180;
      const W = R * arc * rad;
      const slice = W / n;
      const chord = 2 * R * Math.sin((d * rad) / 2) + 1.2;
      const el = document.createElement("div");
      let html = "";
      el.className = "pnl";

      for (let i = 0; i < n; i++) {
        const a = phi - arc / 2 + d * (i + 0.5);
        html += `<div class="st" style="width:${chord.toFixed(2)}px;height:${H}px;left:${(-chord / 2).toFixed(2)}px;top:${y - H / 2}px;transform:rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)"><div style="position:absolute;top:0;left:${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px">${inner(p, W.toFixed(1), tileImages)}</div></div>`;
      }

      el.innerHTML = html;
      spin.appendChild(el);
      return { el, phi, back: null as boolean | null };
    });

    const place = (a: number) => {
      spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      panels.forEach((p) => {
        const b = Math.cos(((p.phi + a) * Math.PI) / 180) < 0.02;
        if (b !== p.back) {
          p.back = b;
          p.el.classList.toggle("bk", b);
        }
      });
    };

    place(0);
    if (rootEl.classList.contains("still")) return () => path.remove();

    let raf = 0;
    const t0 = performance.now();
    const f = (now: number) => {
      place((((now - t0) / 1000) * SPEED) % 360);
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);

    return () => {
      cancelAnimationFrame(raf);
      path.remove();
    };
  }, [ringSeconds, tileImages]);

  const sub = subtitle.split("\n");

  return (
    <section id="home" ref={root} className={`oh${className ? ` ${className}` : ""}`}>
      <style>{CSS}</style>
      <div className="oh-stage">
        <a className="abs logo in-nav" href="#home">
          {brand}<sup>°</sup>
        </a>

        <nav className="abs menu in-nav" aria-label="Main navigation">
          <a className="on" href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#contact">Contact</a>
        </nav>

        <a className="abs app in-nav" href="#contact">
          Let&apos;s talk <Arrow d="M3 9L9 3M4 3h5v5" />
        </a>

        <h1 className="abs h1">
          <span className="l1">{titleLine1}</span>
          <span className="l2">{titleLine2}</span>
        </h1>

        <p className="abs sub">
          {sub.map((l, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {l}
            </span>
          ))}
        </p>

        <a className="abs btn go" href="#portfolio">
          {primaryCta} <Arrow d="M1.5 6h9M7 2.5L10.5 6 7 9.5" />
        </a>
        <a className="abs btn watch" href="#contact">
          <i><svg viewBox="0 0 8 8"><path d="M1 .6v6.8L7 4z" fill="#fff" /></svg></i>
          {secondaryCta}
        </a>

        <svg className="abs lines" viewBox="0 0 1440 981" aria-hidden="true">
          <path className="base" style={{ "--len": "240" } as CSSProperties} d="M219 446C219 520 262 598 420 612" />
          <path className="base" style={{ "--len": "230" } as CSSProperties} d="M1216 548C1214 604 1176 646 1016 662" />
          <path className="pulse" d="M219 446C219 520 262 598 420 612" />
          <path className="pulse r" d="M1216 548C1214 604 1176 646 1016 662" />
        </svg>

        <div className="abs scene">
          <div className="world">
            <img className="man" src={photoSrc} alt="Fahry Rizky" />
            <div className="ringwrap">
              <div className="orb">
                <div className="spin" ref={spinRef} />
              </div>
            </div>
          </div>
        </div>

        <div className="card cardL">
          <div className="float card" style={{ position: "absolute", inset: 0, boxShadow: "none", background: "transparent" }}>
            <span className="wave" aria-hidden="true"><b /><b /><b /><b /><b /></span>
            <h4>Visual Design<br />&amp; Content.</h4>
            <p>Creative visuals &amp;<br />event management.</p>
          </div>
        </div>

        <div className="card cardR">
          <div className="float card" style={{ position: "absolute", inset: 0, boxShadow: "none", background: "transparent" }}>
            <h4>TypeScript,<br />React &amp; Tailwind.</h4>
            <p>Modern, fast &amp;<br />responsive web.</p>
          </div>
        </div>

        <div className="abs badge">
          <svg className="orb" viewBox="0 0 90 90">
            <defs><path id="oh-circ" d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" /></defs>
            <text><textPath href="#oh-circ" startOffset="0" textLength="222">VISUAL DESIGN • REACT.JS • TYPESCRIPT —</textPath></text>
          </svg>
          <svg className="star" viewBox="-15 -15 30 30">
            <path d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z" fill="#141414" />
          </svg>
        </div>

        <span className="abs tl-line corner" />
        <p className="abs trusted corner">MAN 4 Jakarta<br />Student &amp; Creator.</p>

        <svg className="abs br-star" viewBox="-11 -12 22 24">
          <path d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z" fill="#141414" />
        </svg>
        <span className="abs br-line corner" />
        <p className="abs calm corner">TypeScript. React.<br />Tailwind CSS.</p>
      </div>
    </section>
  );
}

export default OrbitHero;