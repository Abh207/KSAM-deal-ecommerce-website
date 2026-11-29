import React from "react";
import "./heroHead.css";
import { BASE, resolveAsset, useHeroHead } from "./useHeroHead.js";

const LINE_1 = "Big Deals.";
const LINE_2 = "Bigger Savings.";

export function HeroHead({ paused = false }) {
  const {
    heroRef,
    heroContentRef,
    hugeTextRef,
    videoRef,
    headlineRef,
    videoFailed,
    setVideoFailed,
    isSaveDataOrReducedMotion
  } = useHeroHead({ paused });

  const posterUrl = resolveAsset("videos/hero/hero_bg_new_poster.webp");
  const videoWebm = resolveAsset("videos/hero/hero_bg_new.webm");
  const videoMp4 = resolveAsset("videos/hero/hero_bg_new.mp4");
  const videoMobileWebm = resolveAsset("videos/hero/hero_bg_new_mobile.webm");
  const videoMobileMp4 = resolveAsset("videos/hero/hero_bg_new_mobile.mp4");

  const scrollToShowcase = (e) => {
    e.preventDefault();
    const target = document.getElementById("showcase");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="kh-root">
      <section className="hero" id="home" ref={heroRef}>
        <div className="bg-grid-overlay" aria-hidden="true" />
        <div className="bg-noise" aria-hidden="true" />

        <div className="bg-huge-text-container" aria-hidden="true">
          <div className="bg-huge-text" ref={hugeTextRef}>
            KSAM DEAL • MEGA SAVINGS • FLAGSHIP DROPS • KSAM DEAL
          </div>
        </div>

        {/* Layer 1: Background Video Layer */}
        <div className="hero-bg-layer" aria-hidden="true">
          <div className="hero-floor-glow" />

          {/* Video Container positioned on the right */}
          <div className="hero-video-wrapper">
            {/* Strictly ONE visual element: video OR poster fallback */}
            {!isSaveDataOrReducedMotion && !videoFailed ? (
              <video
                ref={videoRef}
                className="hero-video"
                autoPlay
                muted
                playsInline
                loop
                preload="metadata"
                poster={posterUrl}
                aria-hidden="true"
                onPlaying={() => setVideoFailed(false)}
              >
                <source src={videoMobileWebm} type="video/webm" media="(max-width: 767px)" />
                <source src={videoWebm} type="video/webm" media="(min-width: 768px)" />
                <source src={videoWebm} type="video/webm" />
                <source src={videoMobileMp4} type="video/mp4" media="(max-width: 767px)" />
                <source src={videoMp4} type="video/mp4" media="(min-width: 768px)" />
                <source
                  src={videoMp4}
                  type="video/mp4"
                  onError={(e) => {
                    // Only fail if video really cannot play
                    if (videoRef.current && videoRef.current.readyState === 0) {
                      setVideoFailed(true);
                    }
                  }}
                />
              </video>
            ) : (
              <img
                src={posterUrl}
                alt="KSAM Deal Phone Showcase"
                className="hero-poster-fallback"
                draggable="false"
              />
            )}

            {/* Readability Overlay between video and text */}
            <div className="hero-readability-overlay" />
          </div>

          <div className="hero-overlay hero-overlay-left" />
          <div className="hero-overlay hero-overlay-top" />
          <div className="hero-overlay hero-overlay-bottom" />
        </div>

        {/* Layer 2: Hero Content Block */}
        <div className="hero-content-wrap">
          <div className="hero-content" ref={heroContentRef}>
            {/* Two-line Headline */}
            <h1 className="hero-title" ref={headlineRef}>
              <span className="title-line title-line-1">
                {LINE_1}
              </span>
              <span className="title-line title-line-2">
                {LINE_2}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="hero-subtitle">
              Handpicked flagship electronics &amp; daily essentials at guaranteed{" "}
              <span className="hero-highlight-text">lowest prices</span> with fast{" "}
              <span className="hero-highlight-text">express delivery</span>.
            </p>

            {/* CTA Button Group (2 Rows) */}
            <div className="hero-btn-group">
              <div className="hero-btn-top-row">
                <a
                  href={`${(import.meta.env.BASE_URL || "/").replace(/\/+$/, "")}/shop.html`}
                  className="btn-view-products-outer"
                  id="btnViewProducts"
                  aria-label="View our full product showcase"
                >
                  <span className="btn-view-products-inner">
                    <svg
                      className="btn-view-products-arrow"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                    <span className="btn-view-products-text">View Products</span>
                    <span className="btn-view-products-badge">220+</span>
                  </span>
                </a>
              </div>

              <div className="hero-btn-bottom-row">
                <a
                  href="#showcase"
                  onClick={scrollToShowcase}
                  className="btn btn-primary-solid"
                  id="btnShopDeals"
                >
                  <span>Shop Deals</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </a>

                <a
                  href="#showcase"
                  onClick={scrollToShowcase}
                  className="btn btn-ghost-glass"
                  id="btnViewOffers"
                >
                  <span>View Offers</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#showcase"
          onClick={scrollToShowcase}
          className="hero-scroll-indicator"
          aria-label="Scroll to explore deals"
        >
          <div className="scroll-line-box">
            <div className="scroll-line-runner" />
          </div>
          <span>SCROLL TO EXPLORE</span>
        </a>
      </section>
    </div>
  );
}

export default HeroHead;
