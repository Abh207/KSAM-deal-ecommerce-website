import { useEffect, useRef, useState } from "react";

/* ============================================================
   ICONS
============================================================ */
function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const common = {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round",
  };
  const icons = {
    mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
    arrow: (<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>),
    arrowUp: (<><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></>),
    truck: (<><path d="M3 7h11v10H3z" /><path d="M14 10h4l3 3v4h-7z" /><circle cx="7" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></>),
    return: (<><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v6h6" /></>),
    shield: (<><path d="M12 3l8 4v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7z" /><path d="m8 12 2.5 2.5L16 9" /></>),
    support: (<><path d="M4 13a8 8 0 0 1 16 0" /><path d="M4 13v4h3v-4z" /><path d="M17 13v4h3v-4z" /><path d="M17 18c0 2-2 3-5 3" /></>),
    instagram: (<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" /></>),
    facebook: (<path d="M14 8h3V4h-3c-3 0-5 2-5 5v3H6v4h3v5h4v-5h3l1-4h-4V9c0-.7.3-1 1-1z" />),
    youtube: (<><rect x="3" y="6" width="18" height="12" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" /></>),
    x: (<><path d="M5 4 19 20" /><path d="M19 4 5 20" /></>),
    check: (<path d="m5 12 4 4L19 6" />),
    sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="M4.9 4.9l1.4 1.4" /><path d="M17.7 17.7l1.4 1.4" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="M4.9 19.1l1.4-1.4" /><path d="M17.7 6.3l1.4-1.4" /></>),
    moon: (<path d="M21 14.8A8.5 8.5 0 0 1 9.2 3a8.5 8.5 0 1 0 11.8 11.8Z" />),
    chevron: (<path d="m6 9 6 6 6-6" />),
    copy: (<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></>),
    flame: (<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />),
    tag: (<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1" fill="currentColor" stroke="none" /></>),
  };
  return <svg {...common}>{icons[name]}</svg>;
}

/* ============================================================
   HOOKS
============================================================ */
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, shown];
}

/* ============================================================
   SMALL COMPONENTS
============================================================ */
const TICKER_A = [
  "Electronics up to 40% off", "Fresh price drops every hour", "Free shipping on qualifying orders",
  "Verified deals only", "New arrivals added daily", "Compare offers in one place",
];
const TICKER_B = [
  "Fashion deals refreshed daily", "Home & kitchen offers", "Price-drop alerts on your wishlist",
  "Trusted sellers only", "Weekend flash sales", "Cashback on selected brands",
];

function TickerRow({ items, reverse }) {
  const list = [...items, ...items, ...items];
  return (
    <div className="ks-marquee-wrap ks-trow flex w-max whitespace-nowrap">
      <div className={`${reverse ? "ks-marquee-rev" : "ks-marquee"} ks-tgap flex items-center`}>
        {list.map((t, i) => (
          <span key={i} className="ks-ticker-item flex items-center ks-tgap text-sm font-semibold text-[#e5e7eb]">
            {t}
            <span className="ks-ticker-dot" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Ticker() {
  return (
    <div className="ks-surface-soft relative overflow-hidden border-y border-white/10 bg-white/[0.02]" aria-hidden="true">
      <div className="ks-fade-l pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-[#030303] to-transparent" />
      <div className="ks-fade-r pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-[#030303] to-transparent" />
      <TickerRow items={TICKER_A} />
      <div className="h-px bg-white/5" />
      <TickerRow items={TICKER_B} reverse />
    </div>
  );
}

function Divider() {
  return <div className="ks-divider my-0 h-px w-full" aria-hidden="true" />;
}

function LinkGroup({ title, links, shown, order, className = "" }) {
  return (
    <div className={`ks-group group/col border border-white/10 bg-white/[0.02] transition-all duration-500 hover:border-[#8cff00]/30 hover:bg-[#8cff00]/[0.025] ${className}`}>
      <h4 className="ks-hgap flex items-center text-base font-bold text-white">
        <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#8cff00] to-[#38BDF8] transition-all duration-500 group-hover/col:h-5" />
        {title}
      </h4>
      <ul className="ks-list">
        {links.map((link, i) => {
          const isObj = typeof link === "object" && link !== null;
          const label = isObj ? link.name : link;
          const href = isObj ? link.href : "#";
          return (
            <li key={label}
              className={`transition-all duration-700 ${shown ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"}`}
              style={{ transitionDelay: shown ? `${order * 120 + i * 70}ms` : "0ms" }}>
              <a href={href} className="group flex w-fit items-center gap-2 text-[15px] text-white/45 transition-all duration-300 hover:translate-x-1.5 hover:text-[#8cff00]">
                {label}
                <span className="h-px w-0 bg-[#8cff00] transition-all duration-300 group-hover:w-5" />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const SOCIALS = [
  ["instagram", "Instagram", "hover:text-[#F472B6] hover:border-[#F472B6]/50 hover:bg-[#F472B6]/10 hover:shadow-[0_10px_30px_-10px_rgba(244,114,182,.5)]"],
  ["facebook", "Facebook", "hover:text-[#60A5FA] hover:border-[#60A5FA]/50 hover:bg-[#60A5FA]/10 hover:shadow-[0_10px_30px_-10px_rgba(96,165,250,.5)]"],
  ["x", "X", "hover:text-white hover:border-white/50 hover:bg-white/10 hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,.3)]"],
  ["youtube", "YouTube", "hover:text-[#F87171] hover:border-[#F87171]/50 hover:bg-[#F87171]/10 hover:shadow-[0_10px_30px_-10px_rgba(248,113,113,.5)]"],
];

/* ============================================================
   FOOTER
============================================================ */
function Footer({ hideNewsletter = false, hideWordmark = false } = {}) {
  const [darkMode, setDarkMode] = useState(true);

  const [linksRef, linksShown] = useReveal(0.1);

  /* Fonts */
  useEffect(() => {
    if (document.getElementById("ksam-footer-font")) return;
    const font = document.createElement("link");
    font.id = "ksam-footer-font";
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap";
    document.head.appendChild(font);
  }, []);

  /* Restore theme */
  useEffect(() => {
    try {
      if (localStorage.getItem("ksam-theme") === "light") setDarkMode(false);
    } catch (e) { /* storage unavailable */ }
  }, []);

  /* Ambient parallax for background glows */
  const parallax = (e) => {
    const s = e.currentTarget.style;
    s.setProperty("--px", `${(e.clientX / window.innerWidth - 0.5) * 70}px`);
    s.setProperty("--py", `${(e.clientY / window.innerHeight - 0.5) * 50}px`);
  };

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    try { localStorage.setItem("ksam-theme", next ? "dark" : "light"); } catch (e) { /* ignore */ }
  };

  return (
    <footer
      id="ksam-footer"
      onMouseMove={parallax}
      className={`ksam-footer ${darkMode ? "" : "ksam-light"} relative overflow-hidden border-t border-white/10 bg-[#030303] text-white`}
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Ambient glow with mouse parallax */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="ks-par absolute -left-32 top-40" style={{ "--k": 1 }}>
          <div className="ks-float h-[420px] w-[420px] rounded-full bg-[#8cff00]/[0.06] blur-[130px]" />
        </div>
        <div className="ks-par absolute -right-32 bottom-20" style={{ "--k": -1.4 }}>
          <div className="ks-float h-[480px] w-[480px] rounded-full bg-[#38BDF8]/[0.06] blur-[140px]" style={{ animationDelay: "-5s" }} />
        </div>
        <div className="ks-par absolute left-1/2 top-1/3" style={{ "--k": 0.6 }}>
          <div className="ks-float h-[320px] w-[320px] rounded-full bg-[#A855F7]/[0.05] blur-[120px]" style={{ animationDelay: "-9s" }} />
        </div>
      </div>

      <Ticker />

      <div className="relative z-10 ks-wrap">
        {/* MAIN LINKS */}
        <div ref={linksRef} className="ks-links">
          <div className={`ks-brand transition-all duration-1000 ${linksShown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
            <a
              href={`${(import.meta.env.BASE_URL || "/").replace(/\/*$/, "")}/index.html`}
              className="ks-footer-brand-link flex items-center transition-opacity hover:opacity-90 mb-4"
              aria-label="KSAM Deal Home"
            >
              <img
                src={`${(import.meta.env.BASE_URL || "/").replace(/\/*$/, "")}/ksamhead/assets/brand/ksamdeal-logo-original.png`}
                alt="KSAM Deal"
                className="ks-footer-brand-logo h-[64px] sm:h-[68px] w-auto max-w-[280px] object-contain block"
                loading="lazy"
                decoding="async"
              />
            </a>
            <p className="max-w-sm text-[15px] leading-8 text-white/45">
              Discover interesting deals, compare offers, and find products worth buying, all in one place.
            </p>
            <div className="ks-soc flex">
              {SOCIALS.map(([icon, label, hover]) => (
                <a key={label} href="#" aria-label={label}
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 text-white/45 transition-all duration-300 hover:-translate-y-2 hover:rotate-6 ${hover}`}>
                  <Icon name={icon} size={18} />
                </a>
              ))}
            </div>
          </div>

          <div className="ks-groups">
            <LinkGroup order={0} shown={linksShown} title="Shop"
              links={[
                "Categories",
                { name: "Features", href: `${import.meta.env.BASE_URL}features.html` },
                { name: "How It Works", href: `${import.meta.env.BASE_URL}terms.html#how-it-works` },
                "Deals"
              ]} />
            <LinkGroup order={1} shown={linksShown} title="Customer Care"
              links={[
                { name: "My Account", href: `${import.meta.env.BASE_URL}profile.html` },
                { name: "Contact Us", href: `${import.meta.env.BASE_URL}contact-us.html` },
                { name: "Features & FAQ", href: `${import.meta.env.BASE_URL}features.html#faq` },
                { name: "Membership Plans", href: `${import.meta.env.BASE_URL}profile.html#pricing` }
              ]} />
            <LinkGroup order={2} shown={linksShown} title="Legal & Policy" className="ks-span2"
              links={[
                { name: "Privacy Policy", href: `${import.meta.env.BASE_URL}privacy-policy.html` },
                { name: "Terms & Conditions", href: `${import.meta.env.BASE_URL}terms.html` },
                { name: "Affiliate Disclosure", href: `${import.meta.env.BASE_URL}affiliate-disclosure.html` },
                { name: "Refund Policy", href: `${import.meta.env.BASE_URL}refund-policy.html` }
              ]} />
          </div>
        </div>

        <Divider />

        {/* PAYMENTS + APPS */}
        <div className="ks-pay">
          <div>
            <p className="text-xs font-semibold text-white/30">Secure payments</p>
            <div className="ks-chips flex flex-wrap">
              {["VISA", "Mastercard", "PayPal", "UPI", "Apple Pay", "G Pay"].map((p) => (
                <div key={p} className="ks-chip flex items-center justify-center border border-white/10 bg-white/[0.025] text-[11px] font-black text-white/50 transition-all duration-300 hover:-translate-y-1 hover:border-[#8cff00]/40 hover:text-white">
                  {p}
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-white/30">Get the app</p>
            <div className="ks-chips flex">
              <a href="#" className="ks-chip ks-chip-btn border border-white/10 bg-white/[0.025] text-xs font-bold text-white/70 transition-all duration-300 hover:-translate-y-1 hover:border-[#8cff00]/40 hover:text-white">App Store</a>
              <a href="#" className="ks-chip ks-chip-btn border border-white/10 bg-white/[0.025] text-xs font-bold text-white/70 transition-all duration-300 hover:-translate-y-1 hover:border-[#38BDF8]/40 hover:text-white">▶ Google Play</a>
            </div>
          </div>
        </div>

        <Divider />

        {/* BOTTOM BAR */}
        <div className="ks-bottom text-xs text-white/35">
          <p className="max-w-3xl leading-relaxed text-white/40">
            <strong className="text-white/60">Affiliate Disclosure:</strong> KSAM Deal is a deal-discovery platform. When you click through to merchant stores and make a purchase, we may earn an affiliate commission at no additional cost to you. Product prices, discounts, and stock availability are subject to change on the store website.
          </p>
          <p>© {new Date().getFullYear()} KSAM Deal. All rights reserved.</p>
          <div className="ks-bottom-links">
            <a href={`${import.meta.env.BASE_URL}privacy-policy.html`} className="transition hover:text-[#8cff00]">Privacy Policy</a>
            <a href={`${import.meta.env.BASE_URL}terms.html`} className="transition hover:text-[#8cff00]">Terms</a>
            <a href={`${import.meta.env.BASE_URL}affiliate-disclosure.html`} className="transition hover:text-[#8cff00]">Affiliate Disclosure</a>
            <a href="#" className="transition hover:text-[#8cff00]">Cookie Settings</a>
            <select defaultValue="INR" aria-label="Currency" className="cursor-pointer bg-transparent text-white/45 outline-none">
              <option value="INR" className="bg-black text-white">₹ INR</option>
              <option value="USD" className="bg-black text-white">$ USD</option>
            </select>
            <button type="button" onClick={toggleTheme}
              className="ks-pill flex items-center rounded-full border border-white/10 transition hover:border-[#8cff00]/40 hover:text-[#8cff00]">
              <Icon name={darkMode ? "sun" : "moon"} size={14} />
              {darkMode ? "Light" : "Dark"}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ksMarquee { to { transform: translateX(-50%); } }
        @keyframes ksMarqueeRev { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @keyframes ksFloat { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(40px,-30px,0) scale(1.08); } }
        @keyframes ksSpin { to { transform: rotate(360deg); } }
        @keyframes ksPulseRing {
          0% { box-shadow: 0 0 0 0 rgba(140, 255, 0, .45); }
          100% { box-shadow: 0 0 0 18px rgba(140, 255, 0, 0); }
        }
        @keyframes ksShift { to { background-position: 200% 0; } }
        @keyframes ksTwinkle { 0%,100% { opacity: .1; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.6); } }
        @keyframes ksSlideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ksTick { from { opacity: 0; transform: translateY(-40%); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ksDivider { to { background-position: 200% 0; } }

        .ks-marquee, .ks-marquee-rev { width: max-content; }
        .ks-marquee { animation: ksMarquee 45s linear infinite; }
        .ks-marquee-rev { animation: ksMarqueeRev 52s linear infinite; }
        .ks-marquee-wrap:hover .ks-marquee, .ks-marquee-wrap:hover .ks-marquee-rev { animation-play-state: paused; }
        .ks-float { animation: ksFloat 16s ease-in-out infinite; }
        .ks-par { transform: translate3d(calc(var(--px, 0px) * var(--k, 1)), calc(var(--py, 0px) * var(--k, 1)), 0); transition: transform .6s ease-out; }
        .ks-pulse-ring { animation: ksPulseRing 2.2s ease-out infinite; }
        .ks-twinkle { animation: ksTwinkle 3.4s ease-in-out infinite; }
        .ks-slide-in { animation: ksSlideIn .5s ease-out both; }
        .ks-tick { animation: ksTick .35s ease-out both; }
        .ks-tilt { transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .25s ease-out; transform-style: preserve-3d; }
        .ks-footer-brand-logo { height: 68px; width: auto; max-width: 280px; object-fit: contain; display: block; }
        @media (max-width: 768px) {
          .ks-footer-brand-logo { height: 54px; max-width: 220px; }
        }
        .ks-spin-border {
          background: conic-gradient(from 0deg, #8cff00, #38BDF8, #A855F7, #FFD60A, #8cff00);
          animation: ksSpin 8s linear infinite; opacity: .55;
        }
        .ks-gradient-text {
          background: linear-gradient(90deg, #8cff00, #38BDF8, #A855F7, #8cff00);
          background-size: 200% 100%; -webkit-background-clip: text; background-clip: text;
          color: transparent; animation: ksShift 6s linear infinite;
        }
        .ks-divider {
          background: linear-gradient(90deg, transparent, rgba(140, 255, 0, .5), rgba(56,189,248,.5), rgba(168,85,247,.5), transparent);
          background-size: 200% 100%; animation: ksDivider 8s linear infinite; opacity: .5;
        }

        .ks-ticker-dot {
          display: inline-block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #8cff00;
          box-shadow: 0 0 8px #8cff00;
        }

        .ksam-footer a {
          color: rgba(255, 255, 255, 0.55);
          text-decoration: none !important;
        }
        .ksam-footer a:hover {
          color: #8cff00 !important;
        }
        .ksam-footer a:visited {
          color: rgba(255, 255, 255, 0.55);
        }

        /* ---- Layout & spacing ---- */
        .ksam-footer { overflow-x: hidden !important; width: 100% !important; max-width: 100vw !important; }
        .ksam-footer .ks-wrap { max-width: 80rem; margin: 0 auto; padding: 4rem 1.5rem 3.5rem; }
        .ksam-footer .ks-trow { padding: .875rem 0; gap: 3.5rem; }
        .ksam-footer .ks-tgap { gap: 3.5rem; }

        .ksam-footer .ks-links { display: grid; grid-template-columns: 1fr; gap: 4rem; padding: 0 0 4rem 0; }
        .ksam-footer .ks-brand { display: flex; flex-direction: column; gap: 1.75rem; }
        .ksam-footer .ks-soc { gap: .75rem; }
        .ksam-footer .ks-groups { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
        .ksam-footer .ks-span2 { grid-column: span 2; }
        .ksam-footer .ks-group { display: flex; flex-direction: column; gap: 1.5rem; padding: 1.5rem; border-radius: 1.5rem; }
        .ksam-footer .ks-hgap { gap: .75rem; }
        .ksam-footer .ks-list { display: flex; flex-direction: column; gap: .9rem; list-style: none; margin: 0; padding: 0; }
        .ksam-footer .ks-pay { display: flex; flex-direction: column; gap: 2.5rem; padding: 3rem 0; }
        .ksam-footer .ks-chips { margin-top: 1.25rem; gap: .75rem; }
        .ksam-footer .ks-chip { height: 2.75rem; padding: 0 1rem; border-radius: .75rem; }
        .ksam-footer .ks-chip-btn { height: auto; padding: .75rem 1.25rem; }
        .ksam-footer .ks-bottom { display: flex; flex-direction: column; gap: 1.5rem; padding-top: 2.5rem; }
        .ksam-footer .ks-bottom-links { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.75rem; }
        .ksam-footer .ks-pill { padding: .5rem 1rem; gap: .5rem; }

        @media (min-width: 640px) {
          .ksam-footer .ks-wrap { padding: 4.5rem 2.5rem 4rem; }
          .ksam-footer .ks-groups { grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
          .ksam-footer .ks-span2 { grid-column: span 1; }
          .ksam-footer .ks-group { padding: 1.75rem; }
        }
        @media (min-width: 768px) {
          .ksam-footer .ks-bottom { flex-direction: row; align-items: center; justify-content: space-between; }
        }
        @media (min-width: 1024px) {
          .ksam-footer .ks-wrap { padding: 5rem 3rem 4.5rem; }
          .ksam-footer .ks-links { grid-template-columns: repeat(5, 1fr); gap: 3rem; }
          .ksam-footer .ks-brand { grid-column: span 2; }
          .ksam-footer .ks-groups { grid-column: span 3; gap: 2.5rem; }
          .ksam-footer .ks-group, .ksam-footer .ks-group:hover { padding: 0; border-color: transparent !important; background: transparent !important; }
          .ksam-footer .ks-pay { flex-direction: row; align-items: center; justify-content: space-between; }
        }

        /* Light theme overrides */
        .ksam-light { background: #f5f7f6; color: #0b0b0b; border-color: rgba(0,0,0,.1); }
        .ksam-light .text-white { color: #0b0b0b; }
        .ksam-light [class*="text-white/"] { color: rgba(11,11,11,.6); }
        .ksam-light [class*="border-white/"] { border-color: rgba(0,0,0,.12); }
        .ksam-light [class*="bg-white/"] { background-color: rgba(0,0,0,.04); }
        .ksam-light .ks-surface { background-color: #ffffff; }
        .ksam-light .ks-surface-soft { background-color: rgba(255,255,255,.75); }
        .ksam-light .ks-input { background-color: #fff; }
        .ksam-light .ks-fade-l, .ksam-light .ks-fade-r { --tw-gradient-from: #f5f7f6; }
        .ksam-light input::placeholder { color: rgba(0,0,0,.35); }
        .ksam-light .text-\\[\\#8cff00\\] { color: #448000; }

        @media (prefers-reduced-motion: reduce) {
          .ksam-footer *, .ksam-footer *::before, .ksam-footer *::after {
            animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important; scroll-behavior: auto !important;
          }
          .ks-marquee, .ks-marquee-rev { animation: none !important; }
        }
      `}</style>
    </footer>
  );
}

export default Footer;
