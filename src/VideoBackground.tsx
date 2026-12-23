import { useEffect, useRef, type CSSProperties } from "react";

interface Strand {
  angle: number;
  side: "top" | "bottom";
  speed: number;
  offset: number;
  curve: number;
  width: number;
  alpha: number;
}

export default function VideoBackground({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let reduced = Boolean(mq?.matches);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Buat daftar helai cahaya emas (atas) dan biru (bawah)
    const count = 90;
    const strands: Strand[] = Array.from({ length: count }, (_, i) => {
      const isTop = i < count / 2;
      const spread = ((i % (count / 2)) / (count / 2)) * 2 - 1; // -1 sampai 1
      return {
        angle: spread * (0.45 + Math.random() * 0.4),
        side: isTop ? "top" : "bottom",
        speed: 0.14 + Math.random() * 0.18,
        offset: Math.random(),
        curve: 0.25 + Math.random() * 0.55,
        width: 0.8 + Math.random() * 1.8,
        alpha: 0.22 + Math.random() * 0.48,
      };
    });

    let raf = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!reduced) elapsed += dt;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.5;

      // 1. Latar gelap biru-hitam pekat
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#02050d");
      bg.addColorStop(0.5, "#050a18");
      bg.addColorStop(1, "#020611");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 2. Awan volumetrik biru tua di bagian bawah
      const cloudShift = Math.sin(elapsed * 0.18) * (w * 0.06);
      const cloudGrad = ctx.createRadialGradient(
        cx + cloudShift,
        h * 0.88,
        w * 0.05,
        cx + cloudShift,
        h * 0.88,
        w * 0.72
      );
      cloudGrad.addColorStop(0, "rgba(18, 42, 92, 0.42)");
      cloudGrad.addColorStop(0.55, "rgba(10, 24, 58, 0.18)");
      cloudGrad.addColorStop(1, "rgba(2, 6, 17, 0)");
      ctx.fillStyle = cloudGrad;
      ctx.fillRect(0, h * 0.4, w, h * 0.6);

      // 3. Helai fibre-optic (emas dari atas, biru dari bawah) yang maju terus tanpa henti
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < strands.length; i++) {
        const s = strands[i];
        // progress berulang mulus 0 -> 1 untuk efek kamera terus maju
        const p = (elapsed * s.speed + s.offset) % 1;
        // skala eksponensial bikin terasa seperti meluncur masuk ke terowongan cahaya
        const zoom = Math.pow(p, 2.15);
        const fade = Math.sin(p * Math.PI); // muncul halus, memudar halus

        const isTop = s.side === "top";
        const dirY = isTop ? -1 : 1;

        // Titik ujung luar yang melebar seiring zoom
        const spreadX = s.angle * w * (0.55 + zoom * 1.35);
        const spreadY = dirY * h * (0.38 + zoom * 1.15);

        const startX = cx;
        const startY = cy;
        const endX = cx + spreadX;
        const endY = cy + spreadY;

        // Titik kontrol kurva biar melengkung simetris
        const cpX = cx + spreadX * (0.28 + s.curve * 0.22);
        const cpY = cy + spreadY * (0.08 + (1 - s.curve) * 0.18);

        const lineGrad = ctx.createLinearGradient(startX, startY, endX, endY);
        const a = s.alpha * fade;

        if (isTop) {
          // Emas hangat di atas
          lineGrad.addColorStop(0, `rgba(255, 248, 224, ${Math.min(1, a * 1.15)})`);
          lineGrad.addColorStop(0.35, `rgba(255, 198, 92, ${a})`);
          lineGrad.addColorStop(1, "rgba(255, 160, 40, 0)");
        } else {
          // Biru elektrik di bawah
          lineGrad.addColorStop(0, `rgba(235, 248, 255, ${Math.min(1, a * 1.15)})`);
          lineGrad.addColorStop(0.35, `rgba(82, 168, 255, ${a})`);
          lineGrad.addColorStop(1, "rgba(30, 96, 220, 0)");
        }

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = s.width * (0.6 + zoom * 2.2);
        ctx.stroke();
      }

      // 4. White-hot center flare yang bernapas halus
      const pulse = 1 + Math.sin(elapsed * 0.9) * 0.08;
      const flareRadius = Math.min(w, h) * 0.34 * pulse;
      const flare = ctx.createRadialGradient(cx, cy, 0, cx, cy, flareRadius);
      flare.addColorStop(0, "rgba(255, 255, 255, 0.92)");
      flare.addColorStop(0.08, "rgba(255, 246, 225, 0.65)");
      flare.addColorStop(0.24, "rgba(255, 210, 140, 0.22)");
      flare.addColorStop(0.55, "rgba(90, 155, 255, 0.10)");
      flare.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    const syncMotion = () => {
      reduced = Boolean(mq?.matches);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    if (mq?.addEventListener) {
      mq.addEventListener("change", syncMotion);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      if (mq?.removeEventListener) {
        mq.removeEventListener("change", syncMotion);
      }
    };
  }, []);

  const canvasStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100%",
    height: "100%",
    zIndex: -10,
    pointerEvents: "none",
    display: "block",
    backgroundColor: "#02050d",
  };

  const veilStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: -9,
    pointerEvents: "none",
    background:
      "radial-gradient(140% 60% at 50% 40%, rgba(6, 10, 18, 0.26) 0%, rgba(6, 10, 18, 0.10) 50%, rgba(6, 10, 18, 0.04) 100%), linear-gradient(180deg, rgba(6, 10, 18, 0.05) 45%, rgba(6, 10, 18, 0.28) 100%)",
  };

  return (
    <>
      <canvas ref={canvasRef} className={className} style={canvasStyle} aria-hidden="true" />
      <div style={veilStyle} aria-hidden="true" />
    </>
  );
}