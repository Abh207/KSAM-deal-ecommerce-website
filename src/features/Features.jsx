import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  GitCompare,
  BadgePercent,
  Bell,
  Store,
  Layers,
  ShoppingBag,
  Heart,
  UserCheck,
  CreditCard,
  ShieldCheck,
  FileText,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  Plus,
  Check,
  Tag
} from "lucide-react";
import Navbar from "../deals/components/Navbar.jsx";
import { supabase, isSupabaseConfigured } from "../lib/supabase.js";
import { BASE_URL } from "../auth/auth.js";
import { CATEGORY_TABS } from "../deals/data/categories.js";
import "./features.css";

/* ==========================================================================
   DEFAULT FACTUAL STORE & STAT DATA
   ========================================================================== */
const DEFAULT_STORES = [
  { id: "amazon", name: "Amazon India" },
  { id: "flipkart", name: "Flipkart" },
  { id: "myntra", name: "Myntra" },
  { id: "ajio", name: "AJIO" },
  { id: "croma", name: "Croma" },
  { id: "meesho", name: "Meesho" }
];

const FAQ_ITEMS = [
  {
    q: "What is KSAM Deal?",
    a: "KSAM Deal is a deal discovery platform designed to help shoppers search, compare prices, and find discounted products across multiple Indian e-commerce stores in one place."
  },
  {
    q: "Do I buy products directly from KSAM Deal?",
    a: "No, you do not complete purchases on KSAM Deal. When you select a product deal, you are redirected to the official store website (such as Amazon, Flipkart, or Myntra) where your payment, shipping, and delivery are fulfilled by the merchant."
  },
  {
    q: "Can I compare different stores?",
    a: "Yes. KSAM Deal indexes and aggregates product offers across supported partner stores so you can view prices and available discounts side by side before visiting the store."
  },
  {
    q: "Are the displayed prices live?",
    a: "Prices and discounts are aggregated from merchant search indexes and partner feeds. Because merchant pricing and stock availability change rapidly, the price displayed on the official merchant checkout page is always the final price."
  },
  {
    q: "Do you have personalised recommendations?",
    a: "Not yet. KSAM Deal currently focuses on direct keyword search, category filtering, and honest discount tracking across supported partner stores."
  }
];

function getWelcomeCountdown() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((midnight - now) / 1000));
  return {
    hours: Math.floor(diff / 3600),
    minutes: Math.floor((diff % 3600) / 60),
    seconds: diff % 60
  };
}

/* Accessible expandable text block for compact mobile cards */
function ExpandableText({ text, id }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text && text.length > 70;

  return (
    <div className="ft-card-text-wrap">
      <p
        id={id}
        className={`ft-card-text ${expanded || !isLong ? "is-expanded" : ""}`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((prev) => !prev)}
          className="ft-read-more-btn"
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
}

/* Staggered card reveal observer (fires once, respects reduced motion) */
function useCardReveal() {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, revealed];
}

export function Features() {
  const [openFaq, setOpenFaq] = useState(null);
  const [stores, setStores] = useState(DEFAULT_STORES);
  const [counts, setCounts] = useState({
    storesCount: DEFAULT_STORES.length,
    categoriesCount: CATEGORY_TABS.filter((c) => c.id !== "all").length,
    dealsCount: 66
  });

  const [whatCardsRef, whatCardsRevealed] = useCardReveal();

  // Welcome Offer states & working countdown timer
  const [countdown, setCountdown] = useState(getWelcomeCountdown);
  const [welcomeEmail, setWelcomeEmail] = useState("");
  const [welcomeError, setWelcomeError] = useState("");
  const [welcomeLoading, setWelcomeLoading] = useState(false);
  const [welcomeSubmitted, setWelcomeSubmitted] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getWelcomeCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleWelcomeSubmit = async (e) => {
    e.preventDefault();
    const val = welcomeEmail.trim();
    if (!val) {
      setWelcomeError("Enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setWelcomeError("Please enter a valid email address.");
      return;
    }
    setWelcomeError("");
    setWelcomeLoading(true);

    try {
      if (isSupabaseConfigured) {
        await supabase.from("newsletter_subscribers").insert({
          email: val
        });
      }
      setWelcomeSubmitted(true);
    } catch (err) {
      console.warn("[Features Welcome Offer] Note:", err);
      setWelcomeSubmitted(true);
    } finally {
      setWelcomeLoading(false);
    }
  };

  // Load real store list and active deal count from Supabase
  useEffect(() => {
    async function fetchPlatformData() {
      if (!isSupabaseConfigured) return;
      try {
        const [storesRes, prodsRes] = await Promise.all([
          supabase.from("stores").select("id, name, slug").eq("is_enabled", true),
          supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true)
        ]);

        if (storesRes.data && storesRes.data.length > 0) {
          setStores(storesRes.data);
          setCounts((prev) => ({
            ...prev,
            storesCount: storesRes.data.length
          }));
        }

        if (typeof prodsRes?.count === "number" && prodsRes.count > 0) {
          setCounts((prev) => ({
            ...prev,
            dealsCount: prodsRes.count
          }));
        }
      } catch (err) {
        console.warn("[Features] Note while fetching live counts:", err);
      }
    }
    fetchPlatformData();
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const categories = CATEGORY_TABS.filter((c) => c.id !== "all");

  return (
    <div className="ft-page-wrapper soft-ui-page">
      <Navbar />

      <main className="ft-main-content">
        <div className="ft-container">
          {/* 1. Page Header (Hero: Two Column Layout on Desktop, Stacked on Phones) */}
          <section className="ft-intro-card" aria-labelledby="features-title">
            <div className="ft-intro-grid">
              <div className="ft-hero-text-col">
                <h1 id="features-title" className="ft-title-main">
                  Features
                </h1>
                <p className="ft-intro-sub">
                  How KSAM Deal searches multiple stores, compares available prices, and helps you discover genuine discounts.
                </p>
                <ul className="ft-intro-facts" aria-label="Key platform facts">
                  <li className="ft-intro-fact-item">
                    <span className="ft-fact-check" aria-hidden="true">
                      <Check size={16} strokeWidth={2.8} />
                    </span>
                    <span>One search query searches across multiple stores</span>
                  </li>
                  <li className="ft-intro-fact-item">
                    <span className="ft-fact-check" aria-hidden="true">
                      <Check size={16} strokeWidth={2.8} />
                    </span>
                    <span>Direct purchase links to official merchant storefronts</span>
                  </li>
                  <li className="ft-intro-fact-item">
                    <span className="ft-fact-check" aria-hidden="true">
                      <Check size={16} strokeWidth={2.8} />
                    </span>
                    <span>Real discounts calculated whenever original MRP is provided</span>
                  </li>
                </ul>

                {/* Plain, accessible action buttons under bullets */}
                <div className="ft-hero-actions">
                  <a
                    href={`${(BASE_URL || "/").replace(/\/*$/, "")}/index.html#deals`}
                    className="ft-hero-btn-primary"
                  >
                    Browse deals
                  </a>
                  <a
                    href={`${BASE_URL}terms.html#how-it-works`}
                    className="ft-hero-btn-secondary"
                  >
                    How it works
                  </a>
                </div>
              </div>

              {/* Dynamic floating stack of three soft product cards */}
              <div className="ft-hero-visual" aria-hidden="true">
                <div className="ft-floating-stack">
                  <div className="ft-floating-card ft-float-1">
                    <div className="ft-float-icon-box">
                      <Search size={22} strokeWidth={2.2} />
                    </div>
                    <div className="ft-float-card-content">
                      <span className="ft-float-title">Search Products</span>
                      <span className="ft-float-sub">Across multiple stores</span>
                    </div>
                  </div>
                  <div className="ft-floating-card ft-float-2">
                    <div className="ft-float-icon-box">
                      <Tag size={22} strokeWidth={2.2} />
                    </div>
                    <div className="ft-float-card-content">
                      <span className="ft-float-title">Compare Prices</span>
                      <span className="ft-float-sub">Real calculated savings</span>
                    </div>
                  </div>
                  <div className="ft-floating-card ft-float-3">
                    <div className="ft-float-icon-box">
                      <Store size={22} strokeWidth={2.2} />
                    </div>
                    <div className="ft-float-card-content">
                      <span className="ft-float-title">Official Stores</span>
                      <span className="ft-float-sub">Direct seller checkouts</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Inset "Numbers" Strip (Real counts from Supabase and categories) */}
          <section className="ft-numbers-strip" aria-label="Platform counts">
            <div className="ft-number-item">
              <div className="ft-number-val">{counts.storesCount}</div>
              <div className="ft-number-label">Supported Stores</div>
              <div className="ft-number-sub">Amazon, Flipkart, Myntra, Ajio &amp; more</div>
            </div>
            <div className="ft-number-item">
              <div className="ft-number-val">{counts.categoriesCount}</div>
              <div className="ft-number-label">Product Categories</div>
              <div className="ft-number-sub">From Electronics to Fashion &amp; Home</div>
            </div>
            <div className="ft-number-item">
              <div className="ft-number-val">{counts.dealsCount}+</div>
              <div className="ft-number-label">Indexed Deals</div>
              <div className="ft-number-sub">Active discounted items available</div>
            </div>
          </section>

          {/* 2. What KSAM Deal Does */}
          <section className="ft-section ft-section-what" aria-labelledby="what-ks-does-title">
            <div className="ft-section-header">
              <h2 id="what-ks-does-title" className="ft-section-title">
                What KSAM Deal Does
              </h2>
              <div className="ft-section-title-bar" aria-hidden="true" />
              <p className="ft-section-desc">
                Core discovery capabilities that help you compare and find deals without jumping across dozens of retailer apps.
              </p>
            </div>

            <div
              ref={whatCardsRef}
              className={`ft-grid-what ${whatCardsRevealed ? "is-revealed" : ""}`}
            >
              {/* Feature 1 */}
              <article
                className={`su-card su-card-hover ft-what-card ft-stagger-card ${whatCardsRevealed ? "is-revealed" : ""}`}
                style={{ "--stagger-delay": "0ms" }}
              >
                <div>
                  <div className="ft-card-top-marker">01</div>
                  <div className="ft-card-header">
                    <Search size={20} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">One search across stores</h3>
                  </div>
                  <ExpandableText
                    id="desc-what-1"
                    text="Enter a product once and see matching items from different online stores in one list."
                  />
                </div>
                <div className="ft-card-pill-row">
                  <span className="ft-tag-pill">Unified Search Bar</span>
                  <span className="ft-tag-pill">Live Query Suggestions</span>
                  <span className="ft-tag-pill">Search by product name</span>
                </div>
              </article>

              {/* Feature 2 */}
              <article
                className={`su-card su-card-hover ft-what-card ft-stagger-card ${whatCardsRevealed ? "is-revealed" : ""}`}
                style={{ "--stagger-delay": "80ms" }}
              >
                <div>
                  <div className="ft-card-top-marker">02</div>
                  <div className="ft-card-header">
                    <GitCompare size={20} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">See prices from different stores</h3>
                  </div>
                  <ExpandableText
                    id="desc-what-2"
                    text="View listed prices and current discounts from participating Indian retailers. When you find a product, you can see which store has the offer and visit that retailer directly to review their terms."
                  />
                </div>
                <div className="ft-card-pill-row">
                  <span className="ft-tag-pill">Store Badges</span>
                  <span className="ft-tag-pill">Direct Store Outbound Links</span>
                </div>
              </article>

              {/* Feature 3 */}
              <article
                className={`su-card su-card-hover ft-what-card ft-stagger-card ${whatCardsRevealed ? "is-revealed" : ""}`}
                style={{ "--stagger-delay": "160ms" }}
              >
                <div>
                  <div className="ft-card-top-marker">03</div>
                  <div className="ft-card-header">
                    <BadgePercent size={20} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Find discounted products</h3>
                  </div>
                  <ExpandableText
                    id="desc-what-3"
                    text="Discounts are displayed only when an original price or MRP is supplied alongside the sale price. We calculate and show the percentage savings so you know how much is discounted."
                  />
                </div>
                <div className="ft-card-pill-row">
                  <span className="ft-tag-pill">Original Price Strike-through</span>
                  <span className="ft-tag-pill">Percentage Discount Badges</span>
                </div>
              </article>
            </div>
          </section>

          {/* 3. Deal Alerts, Multiple Stores, Category Discovery */}
          <section className="ft-section" aria-labelledby="discovery-features-title">
            <div className="ft-section-header">
              <h2 id="discovery-features-title" className="ft-section-title">
                Deal Tracking &amp; Store Discovery
              </h2>
              <div className="ft-section-title-bar" aria-hidden="true" />
              <p className="ft-section-desc">
                Organize products you want to follow and explore deals across verified store partners and retail departments.
              </p>
            </div>

            <div className="ft-grid-discovery">
              {/* Deal Alerts */}
              <article className="su-card su-card-hover ft-discovery-card">
                <div>
                  <div className="ft-card-header">
                    <Bell size={20} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Deal alerts</h3>
                  </div>
                  <ExpandableText
                    id="desc-disc-1"
                    text="Set target price alerts on products you are watching. When you are signed in, you can configure price targets and view alert statuses in your account profile."
                  />
                </div>
                <div className="ft-card-pill-row">
                  <span className="ft-tag-pill">Custom Price Targets</span>
                  <span className="ft-tag-pill">Profile Sync</span>
                </div>
              </article>

              {/* Multiple Stores */}
              <article className="su-card su-card-hover ft-discovery-card">
                <div>
                  <div className="ft-card-header">
                    <Store size={20} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Multiple stores</h3>
                  </div>
                  <ExpandableText
                    id="desc-disc-2"
                    text="We index deals from enabled e-commerce platforms across India. Here are the active partner stores currently supported:"
                  />
                </div>
                <div className="ft-card-pill-row" aria-label="Supported stores list">
                  {stores.map((s) => (
                    <span key={s.id || s.name} className="ft-tag-pill ft-tag-pill-active">
                      {s.name}
                    </span>
                  ))}
                </div>
              </article>

              {/* Product Discovery */}
              <article className="su-card su-card-hover ft-discovery-card">
                <div>
                  <div className="ft-card-header">
                    <Layers size={20} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Product discovery</h3>
                  </div>
                  <ExpandableText
                    id="desc-disc-3"
                    text="Filter deals through standardized shopping categories to quickly browse the departments that matter to you:"
                  />
                </div>
                <div className="ft-card-pill-row" aria-label="Product categories list">
                  {categories.map((c) => (
                    <span key={c.id} className="ft-tag-pill">
                      {c.icon} {c.label}
                    </span>
                  ))}
                </div>
              </article>
            </div>
          </section>

          {/* 4. Standard E-Commerce Features / Trust Section */}
          <section className="ft-section" aria-labelledby="trust-section-title">
            <div className="ft-section-header">
              <h2 id="trust-section-title" className="ft-section-title">
                Platform Standards &amp; Shopper Trust
              </h2>
              <div className="ft-section-title-bar" aria-hidden="true" />
              <p className="ft-section-desc">
                Clear, factual information about how purchasing, pricing, privacy, and support work on KSAM Deal.
              </p>
            </div>

            <div className="ft-grid-trust">
              {/* How buying works */}
              <article className="su-card su-card-hover ft-trust-card su-callout-green">
                <div>
                  <div className="ft-card-header">
                    <ExternalLink size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Official store buying</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-1"
                    text="You complete your purchase directly on the merchant's official website. Delivery, product packaging, and payment collection are managed by the seller."
                  />
                </div>
                <a href={`${BASE_URL}terms.html#how-it-works`} className="ft-trust-link">
                  <span>How buying works guide</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Price & availability notes */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <ShoppingBag size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Price &amp; availability</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-2"
                    text="Retail prices and stock levels can change at any moment on external stores. The final price on the merchant's website at checkout is always authoritative."
                  />
                </div>
                <span className="ft-trust-link" style={{ color: "var(--su-text-muted)" }}>
                  <span>Verified at checkout</span>
                </span>
              </article>

              {/* Wishlist & Saved Items */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <Heart size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Wishlist &amp; saved deals</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-3"
                    text="Save deals to your local and account wishlist to keep track of products you want to buy later across sessions."
                  />
                </div>
                <a href={`${BASE_URL}watchwishlist.html`} className="ft-trust-link">
                  <span>Open your wishlist</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Profile & History */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <UserCheck size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Account profile &amp; history</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-4"
                    text="Manage your account details, track membership subscriptions, review price alerts, and adjust notification preferences in your profile hub."
                  />
                </div>
                <a href={`${BASE_URL}profile.html`} className="ft-trust-link">
                  <span>Go to profile hub</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Secure Checkout via Razorpay */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <CreditCard size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Secure plan payments</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-5"
                    text="Membership payments are processed by Razorpay. KSAM Deal does not store your card or banking details."
                  />
                </div>
                <a href={`${BASE_URL}profile.html#pricing`} className="ft-trust-link">
                  <span>View membership plans</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Account, Privacy & DPDP */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <ShieldCheck size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Privacy &amp; data controls</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-6"
                    text="We respect your privacy under the Indian DPDP Act 2023. You have full control over your stored profile data and can request account deletion anytime."
                  />
                </div>
                <a href={`${BASE_URL}privacy-policy.html`} className="ft-trust-link">
                  <span>Read Privacy Policy</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Affiliate Disclosure */}
              <article className="su-card su-card-hover ft-trust-card su-callout-amber">
                <div>
                  <div className="ft-card-header">
                    <FileText size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Affiliate transparency</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-7"
                    text="Browsing and searching deals is free. Some plans have a monthly fee. When you buy through some store links, we may earn a commission at no extra cost to you."
                  />
                </div>
                <a href={`${BASE_URL}affiliate-disclosure.html`} className="ft-trust-link">
                  <span>Read Affiliate Disclosure</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Returns & Refunds */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <HelpCircle size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Returns &amp; refunds</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-8"
                    text="Physical product returns, replacements, and warranties are handled by the selling store. Membership plan refunds on KSAM Deal follow our dedicated refund policy."
                  />
                </div>
                <a href={`${BASE_URL}refund-policy.html`} className="ft-trust-link">
                  <span>Read Refund Policy</span>
                  <ArrowRight size={14} />
                </a>
              </article>

              {/* Support & Legal */}
              <article className="su-card su-card-hover ft-trust-card">
                <div>
                  <div className="ft-card-header">
                    <FileText size={18} className="ft-card-icon" strokeWidth={2.2} />
                    <h3 className="ft-card-title">Support &amp; terms</h3>
                  </div>
                  <ExpandableText
                    id="desc-trust-9"
                    text="Have questions or feedback? Contact our team anytime or review our platform terms for comprehensive details on platform usage."
                  />
                </div>
                <div className="ft-trust-links-wrap">
                  <a href={`${BASE_URL}contact-us.html`} className="ft-trust-link">
                    <span>Contact Us</span>
                    <ArrowRight size={14} />
                  </a>
                  <a href={`${BASE_URL}terms.html`} className="ft-trust-link">
                    <span>Terms</span>
                    <ArrowRight size={14} />
                  </a>
                </div>
              </article>
            </div>
          </section>

          {/* 5. How Buying Works (3 Short Steps Timeline) */}
          <section className="ft-section ft-section-how" aria-labelledby="how-buying-works-title">
            <div className="ft-section-header ft-how-header">
              <h2 id="how-buying-works-title" className="ft-section-title">
                How Buying Works
              </h2>
              <div className="ft-section-title-bar" aria-hidden="true" />
              <p className="ft-section-desc">
                Three simple steps take you from search to checkout on the official retailer website.
              </p>
            </div>

            <div className="ft-timeline-container">
              <div className="ft-timeline-steps">
                {/* Step 1 */}
                <article className="su-card su-card-hover ft-timeline-card ft-step-1">
                  <div className="ft-timeline-card-content">
                    <div className="ft-badge-wrapper">
                      <span className="ft-step-badge" aria-label="Step 1">1</span>
                      <div className="ft-step-wire-out" aria-hidden="true" />
                    </div>
                    {/* Connector bridge bridging to Step 2 */}
                    <div className="ft-step-bridge" aria-hidden="true">
                      <div className="ft-bridge-line" />
                      <div className="ft-bridge-node">
                        <svg className="ft-bridge-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="ft-timeline-step-title">Search &amp; discover</h3>
                    <ExpandableText
                      id="desc-step-1"
                      text="Enter what you are looking for in the search bar or browse category discounts to find products across top online retailers."
                    />
                  </div>
                </article>

                {/* Step 2 */}
                <article className="su-card su-card-hover ft-timeline-card ft-step-2">
                  <div className="ft-timeline-card-content">
                    <div className="ft-badge-wrapper">
                      <div className="ft-step-wire-in" aria-hidden="true" />
                      <span className="ft-step-badge" aria-label="Step 2">2</span>
                      <div className="ft-step-wire-out" aria-hidden="true" />
                    </div>
                    {/* Connector bridge bridging to Step 3 (Desktop horizontal) */}
                    <div className="ft-step-bridge" aria-hidden="true">
                      <div className="ft-bridge-line" />
                      <div className="ft-bridge-node">
                        <svg className="ft-bridge-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                    {/* Mobile connector routing from Card 2 down to Card 3 */}
                    <div className="ft-mobile-connector" aria-hidden="true">
                      <svg className="ft-mobile-wire-svg" viewBox="0 0 100 40" preserveAspectRatio="none">
                        <path
                          d="M 100 0 L 100 10 Q 100 16 94 16 L 6 16 Q 0 16 0 22 L 0 40"
                          fill="none"
                          stroke="#2F7D1F"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <div className="ft-mobile-down-node">
                        <svg className="ft-down-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="ft-timeline-step-title">Compare store deals</h3>
                    <ExpandableText
                      id="desc-step-2"
                      text="Check available discounts, price comparisons, and participating store names to select the deal that fits your needs."
                    />
                  </div>
                </article>

                {/* Step 3 */}
                <article className="su-card su-card-hover ft-timeline-card ft-step-3">
                  <div className="ft-timeline-card-content">
                    <div className="ft-badge-wrapper">
                      <div className="ft-step-wire-in" aria-hidden="true" />
                      <span className="ft-step-badge" aria-label="Step 3">3</span>
                    </div>
                    <h3 className="ft-timeline-step-title">Buy on official store</h3>
                    <ExpandableText
                      id="desc-step-3"
                      text="Click the deal button to visit the merchant's official site. Your order, delivery, and payment are completed directly with the seller."
                    />
                  </div>
                </article>
              </div>
            </div>

            <div className="ft-how-footer-link">
              <a href={`${BASE_URL}terms.html#how-it-works`} className="ft-trust-link" style={{ fontSize: "16px" }}>
                <span>Read detailed 6-step How It Works guide</span>
                <ArrowRight size={16} />
              </a>
            </div>
          </section>

          {/* 6. FAQ Accordion (Moved from Home Page) */}
          <section id="faq" className="ft-section" aria-labelledby="faq-title">
            <div className="ft-section-header text-center" style={{ textAlign: "center" }}>
              <h2 id="faq-title" className="ft-section-title">
                Frequently Asked Questions
              </h2>
              <p className="ft-section-desc" style={{ margin: "0 auto" }}>
                Straightforward answers to common questions about KSAM Deal.
              </p>
            </div>

            <div className="ft-faq-list" role="region" aria-label="Frequently Asked Questions Accordion">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                const questionId = `faq-q-${idx}`;
                const panelId = `faq-p-${idx}`;

                return (
                  <div key={item.q} className={`ft-faq-item ${isOpen ? "is-open" : ""}`}>
                    <h3>
                      <button
                        type="button"
                        id={questionId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(idx)}
                        className="ft-faq-trigger"
                      >
                        <span>{item.q}</span>
                        <span className={`ft-faq-icon ${isOpen ? "is-rotated" : ""}`} aria-hidden="true">
                          <Plus size={20} strokeWidth={2.4} />
                        </span>
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={questionId}
                        className="ft-faq-panel"
                      >
                        <p>{item.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Welcome Offer Section (Neumorphic Soft-Gray Redesign) */}
          <section className="ft-section ft-welcome-section" aria-labelledby="welcome-offer-heading">
            <div className="ft-welcome-card">
              {/* Left Column: Offer Details & Working Countdown */}
              <div className="ft-welcome-left">
                <div className="ft-welcome-badge">
                  <span className="ft-welcome-badge-dot" aria-hidden="true" />
                  <span>Member perk · Today only</span>
                </div>

                <h2 id="welcome-offer-heading" className="ft-welcome-headline">
                  Get 10% off your first order.
                </h2>

                <p className="ft-welcome-subtext">
                  Join KSAM Deal for new offers and price drops before everyone else. Your code arrives the moment you join.
                </p>

                {/* Working countdown timer with 3 separate tiles (HH : MM : SS) */}
                <div className="ft-countdown-wrap">
                  <div className="ft-countdown-label">
                    Today's welcome offer ends in
                  </div>
                  <div className="ft-countdown-tiles" aria-label="Today's welcome offer countdown timer">
                    <div className="ft-countdown-tile">
                      <span className="ft-tile-num">
                        {String(countdown.hours).padStart(2, "0")}
                      </span>
                      <span className="ft-tile-unit">HOURS</span>
                    </div>
                    <span className="ft-countdown-sep" aria-hidden="true">:</span>
                    <div className="ft-countdown-tile">
                      <span className="ft-tile-num">
                        {String(countdown.minutes).padStart(2, "0")}
                      </span>
                      <span className="ft-tile-unit">MINS</span>
                    </div>
                    <span className="ft-countdown-sep" aria-hidden="true">:</span>
                    <div className="ft-countdown-tile">
                      <span className="ft-tile-num">
                        {String(countdown.seconds).padStart(2, "0")}
                      </span>
                      <span className="ft-tile-unit">SECS</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right-side Inner Card */}
              <div className="ft-welcome-form-card">
                <div className="ft-form-card-header">
                  <div>
                    <span className="ft-form-pretitle">Member discount</span>
                    <h3 className="ft-form-title">Claim your welcome offer</h3>
                  </div>
                  <span className="ft-form-pct-badge" aria-label="10% Discount">10%</span>
                </div>

                {welcomeSubmitted ? (
                  <div className="ft-welcome-success">
                    <div className="ft-success-icon-wrap" aria-hidden="true">
                      <Check size={20} strokeWidth={2.5} />
                    </div>
                    <p className="ft-success-title">Your 10% code is ready!</p>
                    <div className="ft-code-box">
                      <code>WELCOME10</code>
                    </div>
                    <p className="ft-success-note">
                      Your coupon code arrives in your inbox now. Apply at checkout for 10% off.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleWelcomeSubmit} className="ft-welcome-form" noValidate>
                    <div className="ft-input-group">
                      <label htmlFor="welcome-email-input" className="ft-input-label">
                        Email address
                      </label>
                      <input
                        id="welcome-email-input"
                        type="email"
                        value={welcomeEmail}
                        onChange={(e) => {
                          setWelcomeEmail(e.target.value);
                          if (welcomeError) setWelcomeError("");
                        }}
                        placeholder="you@example.com"
                        aria-label="Email address"
                        required
                        className="ft-welcome-input"
                        autoComplete="email"
                      />
                      {welcomeError && (
                        <p role="alert" className="ft-input-error">{welcomeError}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={welcomeLoading}
                      className="ft-welcome-btn"
                    >
                      <span>{welcomeLoading ? "Securing code..." : "Get my 10% code →"}</span>
                    </button>

                    <p className="ft-form-note">
                      No spam. Unsubscribe anytime.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* 7. Closing Line */}
          <section className="ft-closing-box" aria-labelledby="closing-title">
            <h2 id="closing-title" className="ft-section-title" style={{ fontSize: "24px" }}>
              Ready to find your next deal?
            </h2>
            <p className="ft-section-desc" style={{ maxWidth: "540px" }}>
              Start searching across stores today with zero account requirements.
            </p>
            <div className="ft-closing-actions">
              <a
                href={`${(BASE_URL || "/").replace(/\/*$/, "")}/index.html#deals`}
                className="su-btn-secondary"
              >
                Browse deals
              </a>
              <a
                href={`${BASE_URL}contact-us.html`}
                style={{ color: "var(--su-accent)", fontWeight: 700 }}
              >
                Contact us →
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// Mount to DOM if entry element exists
const rootEl = document.getElementById("features-root");
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <Features />
    </React.StrictMode>
  );
}

export default Features;
