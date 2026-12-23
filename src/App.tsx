import VideoBackground from "./VideoBackground";
import { motion, AnimatePresence } from "framer-motion";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { db } from "./firebase";
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "firebase/firestore";
import EdgeBlurMarqueeHero, { type EdgeBlurMarqueeImage } from "./EdgeBlurMarqueeHero";
import OrbitHero from "./components/OrbitHero";

// ==========================================
// 1. INTRO — EDGE BLUR MARQUEE HERO
// ==========================================
const INTRO_IMAGES: EdgeBlurMarqueeImage[] = [
  { src: "/foto.jpg", alt: "Fahry Rizky Alfatan" },
  { src: "/about-photo.jpeg", alt: "About Fahry" },
  { src: "/project-1-new.png", alt: "NEUPMI Project" },
  { src: "/bijak-thumbnail.jpeg", alt: "Bijak Uangku" },
  { src: "/bisf-thumbnail.jpg", alt: "BISF" },
  { src: "/agustusans 2025.jpg", alt: "Agustusans 2025" },
];

// ==========================================
// 2. PORTFOLIO CONTENT
// ==========================================
const PHOTO_ABOUT = "/about-photo.jpeg";
const NAV = ["Home", "About", "Portfolio", "Contact"];
const CV_FILE = "/cv-fahry.pdf";

function Reveal({ from = "left", delay = 0, style, children }: { from?: "left" | "right" | "up"; delay?: number; style?: CSSProperties; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setShow(true);
      },
      { threshold: 0.1 }
    );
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

const ICONS: Record<string, ReactNode> = {
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </>
  ),
  arrow: (
    <>
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </>
  ),
};

function Icon({ n, size = 20 }: { n: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[n]}
    </svg>
  );
}

const wrap: CSSProperties = { maxWidth: 1152, margin: "0 auto", padding: "0 24px", position: "relative", zIndex: 1 };
const section: CSSProperties = { position: "relative", minHeight: "100vh", padding: "140px 0 80px" };
const thickGlassCard: CSSProperties = { borderRadius: 24, background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 100%)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.22)", boxShadow: "0 15px 30px rgba(0,0,0,0.3)", boxSizing: "border-box" };
const h2: CSSProperties = { fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: "clamp(36px, 6vw, 72px)", color: "#fff", margin: 0, textAlign: "center" };
const field: CSSProperties = { width: "100%", boxSizing: "border-box", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "18px 20px", color: "#fff", fontFamily: "Syne, sans-serif", fontSize: 16, outline: "none" };
const btnLight: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "#111", border: "none", borderRadius: 16, padding: "16px 28px", fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: 16, cursor: "pointer", textDecoration: "none" };
const btnLine: CSSProperties = { ...btnLight, background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.7)" };
const btnGhost: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "18px", fontFamily: "Syne, sans-serif", fontSize: 17, cursor: "pointer", boxSizing: "border-box" };

function GlassNav({ active, onGo, onOpenPortfolio }: { active: string; onGo: (n: string) => void; onOpenPortfolio: () => void }) {
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});
  const activeRef = useRef(active);
  activeRef.current = active;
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

  const liquidShell: CSSProperties = {
    position: "fixed",
    left: "50%",
    top: 24,
    transform: "translateX(-50%)",
    width: "calc(100% - 3rem)",
    maxWidth: 1152,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: "10px 12px 10px 32px",
    borderRadius: 9999,
    background: "linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.08) 50%, rgba(255, 255, 255, 0.16) 100%)",
    backdropFilter: "blur(24px) saturate(180%)",
    WebkitBackdropFilter: "blur(24px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.35)",
    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.16), inset 0 1px 1px rgba(255, 255, 255, 0.6), inset 0 -1px 1px rgba(255, 255, 255, 0.18)",
    zIndex: 30,
    boxSizing: "border-box",
  };

  const liquidThumb: CSSProperties = {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: pill.left,
    width: pill.width,
    borderRadius: 9999,
    background: "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.18) 100%)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.55)",
    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.75)",
    opacity: pill.ready ? 1 : 0,
    transition: "left .55s cubic-bezier(.34,1.4,.64,1), width .55s cubic-bezier(.34,1.4,.64,1), opacity .3s ease",
  };

  return (
    <nav style={liquidShell}>
      <span className="nav-logo" style={{ fontSize: 14, letterSpacing: "0.15em", color: "#111111", fontWeight: 700 }}>
        Fahry Rizky
      </span>
      <ul style={{ position: "relative", display: "flex", gap: 4, listStyle: "none", margin: 0, padding: 0 }}>
        <span aria-hidden style={liquidThumb} />
        {NAV.map((n) => (
          <li key={n}>
            <a
              ref={(el) => {
                links.current[n] = el;
              }}
              className="nav-link"
              href={n === "Portfolio" ? "/portfolio.html" : `#${n.toLowerCase()}`}
              onClick={(e) => {
                e.preventDefault();
                if (n === "Portfolio") {
                  onOpenPortfolio();
                } else {
                  onGo(n);
                }
              }}
              style={{
                position: "relative",
                zIndex: 1,
                display: "block",
                padding: "10px 20px",
                fontSize: 14,
                letterSpacing: "0.1em",
                textDecoration: "none",
                color: active === n ? "#000000" : "rgba(0, 0, 0, 0.6)",
                fontWeight: active === n ? 700 : 500,
                transition: "color .25s ease",
              }}
            >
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
  const [leaving, setLeaving] = useState(false);

  const openPortfolio = () => {
    setLeaving(true);
    setTimeout(() => {
      window.location.href = "/portfolio.html";
    }, 550);
  };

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
        createdAt: serverTimestamp(),
      });
      setCm({ name: "", text: "" });
    } catch (error) {
      console.error("Gagal mengirim komentar: ", error);
    }
  };

  useEffect(() => {
    const ids = ["home", "about", "contact"];
    const labels: Record<string, string> = { home: "Home", about: "About", contact: "Contact" };
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting && labels[e.target.id]) setActive(labels[e.target.id]);
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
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

        /* iPad / Tablet */
        @media (max-width: 1024px) {
          .oh .sub {
            width: 82%;
            font-size: 18px;
          }
        }

        /* HP / Layar kecil */
        @media (max-width: 640px) {
          .nav-logo {
            display: none;
          }
          .nav-link {
            padding: 8px 10px !important;
            font-size: 12px !important;
            letter-spacing: 0.04em !important;
          }
          .oh .h1 {
            font-size: 56px;
            top: 112px;
          }
          .oh .sub {
            width: 90%;
            top: 255px;
            font-size: 15px;
          }
          .oh .btn {
            top: 345px;
            font-size: 13px;
            padding: 0 16px;
          }
        }
      `}</style>

      <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: -10, pointerEvents: "none" }}>
        <VideoBackground />
      </div>

      <GlassNav active={active} onGo={go} onOpenPortfolio={openPortfolio} />

      <div id="home">
        <OrbitHero
          brand="Fahry Rizky"
          titleLine1="PORTOFOLIO"
          titleLine2="Creative & Builder."
          subtitle={"A student at MAN 4 Jakarta with strong leadership qualities, creativity,\nand excellent communication skills. Experienced in visual design, event management, and content creation."}
          primaryCta="View Portfolio"
          secondaryCta="Contact Me"
          photoSrc="/foto.jpg"
          tileImages={{
            m: "/project-1-new.png",
            n: "/bijak-thumbnail.jpeg",
            h: "/bisf-thumbnail.jpg",
          }}
        />
      </div>

      <section id="about" style={section}>
        <div style={wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 48, alignItems: "center" }}>
            <Reveal from="left">
              <p style={{ fontSize: 14, letterSpacing: "0.3em", color: "#525252", margin: 0 }}>ABOUT ME</p>
              <h2 style={{ fontFamily: "Unbounded, sans-serif", fontWeight: 800, fontSize: "clamp(36px, 6vw, 70px)", lineHeight: 1.1, color: "#fff", margin: "16px 0" }}>Fahry Rizky Alfatan</h2>
              <p style={{ fontFamily: "Syne, sans-serif", fontSize: 17, lineHeight: 1.8, color: "#8a8a8a" }}>
                I am a 12th-grade student at MAN 4 Jakarta. I am known for being highly adaptable, possessing strong leadership qualities, and demonstrating both creativity and excellent communication skills. I have experience working both independently and as part of a team, with the ability to convey ideas clearly and effectively.
                <br />
                <br />
                Furthermore, I have a keen interest in the creative and visual fields, and I am proficient in using tools such as Canva and CapCut to produce engaging content. I am eager to contribute to a dynamic work environment, driven by a strong desire for continuous learning and a solid work ethic.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 24 }}>
                <a href={CV_FILE} download style={btnLight}>
                  <Icon n="file" size={18} /> Download CV
                </a>
                <button onClick={openPortfolio} style={btnLine}>
                  <Icon n="arrow" size={16} /> View Projects
                </button>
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

      <section id="contact" style={section}>
        <div style={wrap}>
          <Reveal from="up">
            <h2 style={h2}>Get in Touch</h2>
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 32, marginTop: 48 }}>
            <Reveal from="left">
              <div style={{ ...thickGlassCard, padding: 32 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, color: "#fff", margin: "0 0 20px" }}>Contact Info</h3>
                <div style={{ display: "grid", gap: 14, fontFamily: "Syne, sans-serif", color: "#a3a3a3", fontSize: 15, marginBottom: 24 }}>
                  <p style={{ margin: 0 }}>
                    📧 <b>Email:</b> fahryrizkyal@gmail.com
                  </p>
                  <p style={{ margin: 0 }}>
                    📞 <b>Phone:</b> +62 813-8221-6079
                  </p>
                  <p style={{ margin: 0 }}>
                    📍 <b>Location:</b> BSD, Tangerang Selatan, Indonesia
                  </p>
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
                <button style={btnGhost} onClick={postComment}>
                  Post Comment
                </button>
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

      {/* Overlay Transisi Blur ke /portfolio.html */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          pointerEvents: leaving ? "auto" : "none",
          opacity: leaving ? 1 : 0,
          backdropFilter: leaving ? "blur(20px)" : "blur(0px)",
          WebkitBackdropFilter: leaving ? "blur(20px)" : "blur(0px)",
          background: leaving ? "rgba(35, 31, 41, 0.88)" : "rgba(35, 31, 41, 0)",
          transition: "opacity 0.55s ease, backdrop-filter 0.55s ease, background 0.55s ease",
        }}
      />
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <main className="min-h-screen w-full bg-neutral-950 overflow-hidden relative">
      <AnimatePresence mode="wait">
        {showIntro ? (
          <motion.div
            key="intro-view"
            exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
            transition={{ duration: 1.0, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] bg-neutral-950"
          >
            <EdgeBlurMarqueeHero
              images={INTRO_IMAGES}
              rows={3}
              directions={["rtl", "ltr", "rtl"]}
              speed={40}
              draggable={true}
              dragMode="row"
              hoverPause={false}
              background="#09090b"
              backdrop={true}
              backdropColor="#09090b"
              backdropOpacity={75}
              buttonText=""
              className="h-full w-full"
            >
              <div className="flex flex-col items-center gap-4 text-center">
                <h1
                  style={{ fontFamily: "'Unbounded', sans-serif", fontWeight: 800 }}
                  className="m-0 leading-[1.05] tracking-[-0.03em] text-3xl sm:text-5xl md:text-6xl text-white uppercase"
                >
                  FAHRY RIZKY ALFATAN
                </h1>
                <p
                  style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600 }}
                  className="m-0 max-w-md text-sm sm:text-base text-zinc-200 leading-relaxed"
                >
                  Visual design, event management, content creation &amp; web development.
                </p>
                <button
                  type="button"
                  onClick={() => setShowIntro(false)}
                  style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700 }}
                  className="mt-2 inline-flex items-center justify-center rounded-full bg-white text-zinc-950 px-6 py-3 text-sm cursor-pointer hover:opacity-90 transition"
                >
                  Enter Portfolio
                </button>
              </div>
            </EdgeBlurMarqueeHero>
          </motion.div>
        ) : (
          <motion.div
            key="portfolio-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, ease: "easeInOut", delay: 0.1 }}
            className="relative z-10 w-full"
          >
            <PortfolioContent />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}