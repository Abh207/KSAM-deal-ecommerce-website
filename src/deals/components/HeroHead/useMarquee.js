import { useEffect, useRef, useState } from "react";
import { BASE } from "./useHeroHead.js";

export const INLINE_PRODUCTS = [];

export function useMarquee() {
  const [products, setProducts] = useState([]);
  const [sectionVisible, setSectionVisible] = useState(false);
  const isSectionVisibleRef = useRef(true);

  const track1Ref = useRef(null);
  const track2Ref = useRef(null);

  const isHoveringRow1Ref = useRef(false);
  const isHoveringRow2Ref = useRef(false);

  useEffect(() => {
    let active = true;
    const viteBase = typeof import.meta !== "undefined" && import.meta.env?.BASE_URL && import.meta.env.BASE_URL !== "/"
      ? import.meta.env.BASE_URL.replace(/\/+$/, "")
      : "";
    const fetchUrl = `${viteBase}${BASE}data/products.json`.replace(/\/+/g, "/");

    fetch(fetchUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (active && data && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Fallback already in initial state
      });

    return () => {
      active = false;
    };
  }, []);

  // IntersectionObserver to observe #showcase for gentle fade-in and off-screen pause
  useEffect(() => {
    const showcaseEl = document.getElementById("showcase");
    if (!showcaseEl || !("IntersectionObserver" in window)) {
      setSectionVisible(true);
      isSectionVisibleRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            setSectionVisible(true);
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(showcaseEl);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Split into Row 1 and Row 2
  const row1Items = products.filter((p, i) => (p.row ? p.row === 1 : i % 2 === 0));
  const row2Items = products.filter((p, i) => (p.row ? p.row === 2 : i % 2 !== 0));

  // Quadruple items to make infinite marquee loop seamless
  const repeatedRow1 = [...row1Items, ...row1Items, ...row1Items, ...row1Items];
  const repeatedRow2 = [...row2Items, ...row2Items, ...row2Items, ...row2Items];

  useEffect(() => {
    let marqueePos1 = 0;
    let marqueePos2 = 0;
    let halfWidth1 = 0;
    let halfWidth2 = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let scrollTimeout = null;
    let animId = null;

    function recalculateWidths() {
      if (track1Ref.current) {
        halfWidth1 = track1Ref.current.scrollWidth / 2;
        if (marqueePos1 === 0 && halfWidth1 > 0) marqueePos1 = -halfWidth1;
        else if (halfWidth1 > 0 && Math.abs(marqueePos1) > halfWidth1) {
          marqueePos1 = -(Math.abs(marqueePos1) % halfWidth1);
        }
      }
      if (track2Ref.current) {
        halfWidth2 = track2Ref.current.scrollWidth / 2;
        if (halfWidth2 > 0 && Math.abs(marqueePos2) > halfWidth2) {
          marqueePos2 = -(Math.abs(marqueePos2) % halfWidth2);
        }
      }
    }

    recalculateWidths();
    window.addEventListener("resize", recalculateWidths);
    window.addEventListener("load", recalculateWidths);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(recalculateWidths);
    }

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      scrollVelocity = Math.abs(currentScrollY - lastScrollY);
      lastScrollY = currentScrollY;
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        scrollVelocity = 0;
      }, 100);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    function marqueeLoop() {
      // Pause animation if prefers-reduced-motion is active
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        animId = requestAnimationFrame(marqueeLoop);
        return;
      }

      // Pause animation when the section is off screen to save performance
      if (!isSectionVisibleRef.current) {
        animId = requestAnimationFrame(marqueeLoop);
        return;
      }

      // Hovering/touching a row pauses that row completely (speed = 0)
      let speed1 = isHoveringRow1Ref.current ? 0 : 1.1;
      let speed2 = isHoveringRow2Ref.current ? 0 : 1.1;

      if (scrollVelocity > 0) {
        const boost = Math.min(scrollVelocity * 0.12, 5.0);
        if (speed1 > 0) speed1 += boost;
        if (speed2 > 0) speed2 += boost;
      }

      if (track1Ref.current && halfWidth1 > 0) {
        marqueePos1 += speed1;
        if (marqueePos1 >= 0) marqueePos1 = -halfWidth1;
        track1Ref.current.style.transform = `translate3d(${marqueePos1}px, 0, 0)`;
      }

      if (track2Ref.current && halfWidth2 > 0) {
        marqueePos2 -= speed2;
        if (Math.abs(marqueePos2) >= halfWidth2) marqueePos2 = 0;
        track2Ref.current.style.transform = `translate3d(${marqueePos2}px, 0, 0)`;
      }

      animId = requestAnimationFrame(marqueeLoop);
    }

    animId = requestAnimationFrame(marqueeLoop);

    return () => {
      window.removeEventListener("resize", recalculateWidths);
      window.removeEventListener("load", recalculateWidths);
      window.removeEventListener("scroll", onScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [products]);

  return {
    track1Ref,
    track2Ref,
    repeatedRow1,
    repeatedRow2,
    isHoveringRow1Ref,
    isHoveringRow2Ref,
    sectionVisible
  };
}
