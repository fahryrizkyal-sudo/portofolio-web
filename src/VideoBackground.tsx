import { useEffect, useRef, useState, type CSSProperties } from "react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_104303_0c6d60b2-9353-408e-9449-585108a22fb5.mp4";
const POSTER_URL =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/130837c4-0244-4f37-9c61-8d801d93fd29.jpg";

export default function VideoBackground({ className = "" }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);

  const tryPlay = () => {
    const v = videoRef.current;
    if (!v || reduced) return;
    v.muted = true;
    const p = v.play();
    if (p) p.catch(() => {});
  };

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const isReduced = Boolean(mq?.matches);
      setReduced(isReduced);
      const v = videoRef.current;
      if (!v) return;
      if (isReduced) {
        v.pause();
      } else {
        v.muted = true;
        const p = v.play();
        if (p) p.catch(() => {});
      }
    };

    sync();
    if (mq?.addEventListener) {
      mq.addEventListener("change", sync);
      return () => mq.removeEventListener("change", sync);
    }
    mq?.addListener(sync);
    return () => mq?.removeListener(sync);
  }, []);

  const videoStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "50% 50%",
    zIndex: -2,
    userSelect: "none",
    pointerEvents: "none",
    backgroundColor: "#03060c",
  };

  const veilStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: -1,
    pointerEvents: "none",
    background:
      "radial-gradient(140% 60% at 50% 40%, rgba(6, 10, 18, 0.24) 0%, rgba(6, 10, 18, 0.09) 50%, rgba(6, 10, 18, 0) 100%), linear-gradient(180deg, rgba(6, 10, 18, 0.04) 45%, rgba(6, 10, 18, 0.22) 100%)",
  };

  return (
    <>
      <video
        ref={videoRef}
        className={className}
        style={videoStyle}
        autoPlay={!reduced}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        poster={POSTER_URL}
        src={VIDEO_URL}
        onCanPlay={tryPlay}
        onLoadedData={tryPlay}
      />
      <div style={veilStyle} aria-hidden="true" />
    </>
  );
}