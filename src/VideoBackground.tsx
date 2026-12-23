import { useEffect, useRef, useState, type CSSProperties } from "react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_104303_0c6d60b2-9353-408e-9449-585108a22fb5.mp4";
const POSTER_URL =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/130837c4-0244-4f37-9c61-8d801d93fd29.jpg";

const FADE_SECONDS = 1.2;

export default function VideoBackground({ className = "" }: { className?: string }) {
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);
  const activeRef = useRef<"A" | "B">("A");
  const isFadingRef = useRef(false);

  const [active, setActive] = useState<"A" | "B">("A");
  const [reduced, setReduced] = useState(false);

  const playSafe = (vid: HTMLVideoElement | null) => {
    if (!vid || reduced) return;
    vid.muted = true;
    const promise = vid.play();
    if (promise) {
      promise.catch(() => {});
    }
  };

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      const isReduced = Boolean(mq?.matches);
      setReduced(isReduced);
      const a = videoARef.current;
      const b = videoBRef.current;

      if (isReduced) {
        isFadingRef.current = false;
        activeRef.current = "A";
        setActive("A");
        if (a) {
          a.pause();
          a.currentTime = 0;
        }
        if (b) {
          b.pause();
          b.currentTime = 0;
        }
      } else {
        playSafe(activeRef.current === "A" ? a : b);
      }
    };

    syncMotion();
    if (mq?.addEventListener) {
      mq.addEventListener("change", syncMotion);
      return () => mq.removeEventListener("change", syncMotion);
    }
    mq?.addListener(syncMotion);
    return () => mq?.removeListener(syncMotion);
  }, []);

  useEffect(() => {
    if (reduced) return;

    let rafId = 0;

    const updateLoop = () => {
      const currentKey = activeRef.current;
      const nextKey = currentKey === "A" ? "B" : "A";
      const currentVid = currentKey === "A" ? videoARef.current : videoBRef.current;
      const nextVid = nextKey === "A" ? videoARef.current : videoBRef.current;

      if (currentVid && nextVid && Number.isFinite(currentVid.duration) && currentVid.duration > FADE_SECONDS + 0.3) {
        const remaining = currentVid.duration - currentVid.currentTime;

        if (!isFadingRef.current && remaining <= FADE_SECONDS) {
          isFadingRef.current = true;
          nextVid.currentTime = 0;
          playSafe(nextVid);
          activeRef.current = nextKey;
          setActive(nextKey);
        }

        if (isFadingRef.current && remaining > FADE_SECONDS && currentVid.currentTime > FADE_SECONDS * 0.5) {
          isFadingRef.current = false;
        }
      }

      rafId = requestAnimationFrame(updateLoop);
    };

    rafId = requestAnimationFrame(updateLoop);
    return () => cancelAnimationFrame(rafId);
  }, [reduced]);

  const videoStyleBase: CSSProperties = {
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
    transition: reduced ? "none" : `opacity ${FADE_SECONDS}s ease-in-out`,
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
        ref={videoARef}
        className={className}
        style={{
          ...videoStyleBase,
          opacity: reduced || active === "A" ? 1 : 0,
          zIndex: active === "A" ? -2 : -3,
        }}
        autoPlay={!reduced}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        poster={POSTER_URL}
        src={VIDEO_URL}
        onCanPlay={() => {
          if (activeRef.current === "A") playSafe(videoARef.current);
        }}
      />
      <video
        ref={videoBRef}
        className={className}
        style={{
          ...videoStyleBase,
          opacity: !reduced && active === "B" ? 1 : 0,
          zIndex: active === "B" ? -2 : -3,
        }}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        poster={POSTER_URL}
        src={VIDEO_URL}
      />
      <div style={veilStyle} aria-hidden="true" />
    </>
  );
}