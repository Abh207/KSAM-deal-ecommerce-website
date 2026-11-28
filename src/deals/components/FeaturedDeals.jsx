import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Search, RefreshCw, ChevronDown, X, Info, WifiOff, Store as StoreIcon, ArrowUpDown } from "lucide-react";
import ProductCard from "./ProductCard.jsx";
import {
  getDeals,
  subscribeDealsRealtime,
  saveDealsNavigationState,
  getDealsNavigationState,
  clearDealsNavigationState,
  getCategoryCounts,
  clearDistinctProductsCache,
  getVersionedDealsCacheKey,
  getVersionedCachedDeals,
  getCachedLoadedDeals,
  setCachedLoadedDeals
} from "../services/productService.js";
import {
  CATEGORY_TABS,
  findCategoryBySlugOrName
} from "../data/categories.js";
import PentagonLoader from "./PentagonLoader.jsx";
import "./featuredDeals.css";

const SORTS = [
  { id: "biggest_discount", label: "Biggest discount" },
  { id: "price_low_high", label: "Price: Low to High" },
  { id: "price_high_low", label: "Price: High to Low" },
  { id: "newest", label: "Newest" }
];

export const BATCH_SIZE = 24;
export const LOADER_MIN_MS = 2000;

const STORES = [
  { id: "All", label: "All Stores" },
  { id: "amazon", label: "Amazon" },
  { id: "flipkart", label: "Flipkart" },
  { id: "croma", label: "Croma" },
  { id: "myntra", label: "Myntra" },
  { id: "ajio", label: "AJIO" },
  { id: "meesho", label: "Meesho" }
];

function getCategoryFromUrl() {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash || "";
  const hashQueryIdx = hash.indexOf("?");
  if (hashQueryIdx !== -1) {
    const params = new URLSearchParams(hash.slice(hashQueryIdx + 1));
    const cat = params.get("category");
    if (cat) return findCategoryBySlugOrName(cat);
  } else if (hash.startsWith("#category=")) {
    const cat = hash.slice("#category=".length);
    if (cat) return findCategoryBySlugOrName(cat);
  }
  const searchParams = new URLSearchParams(window.location.search);
  const cat = searchParams.get("category");
  if (cat) return findCategoryBySlugOrName(cat);
  return null;
}

function updateCategoryUrl(catLabel) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (catLabel && catLabel !== "All") {
    url.hash = `deals?category=${encodeURIComponent(catLabel.toLowerCase())}`;
  } else {
    url.hash = "deals";
  }
  window.history.replaceState(null, "", url.toString());
}

function performScrollRestoration(state) {
  if (!state) return () => {};
  const targetId = state.clickedProductId;
  const targetScrollY = state.scrollY;
  const startTime = performance.now();
  let cancelled = false;

  function attempt() {
    if (cancelled) return;
    let found = false;

    if (targetId) {
      const el = document.querySelector(`[data-product-id="${targetId}"]`);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "instant" });
        found = true;
      }
    }

    if (!found && typeof targetScrollY === "number" && targetScrollY > 0) {
      window.scrollTo({ top: targetScrollY, behavior: "instant" });
      if (Math.abs(window.scrollY - targetScrollY) < 40 || document.body.scrollHeight >= targetScrollY + window.innerHeight) {
        found = true;
      }
    }

    if (!found && performance.now() - startTime < 2000) {
      requestAnimationFrame(attempt);
    }
  }

  requestAnimationFrame(attempt);
  return () => {
    cancelled = true;
  };
}

function FeaturedDeals() {
  const savedNavState = useMemo(() => getDealsNavigationState(), []);
  const urlCategory = useMemo(() => getCategoryFromUrl(), []);
  const initialCategory = urlCategory || savedNavState?.category || "All";
  const initialStore = savedNavState?.store || "All";
  const initialSort = savedNavState?.sort || "biggest_discount";
  const initialSearch = savedNavState?.search || "";

  // Check if either the previously loaded list or the initial 16-batch is already cached
  const initialCached = useMemo(() => {
    // 1. Back navigation cached list (valid for a few minutes)
    const cachedLoaded = getCachedLoadedDeals(initialCategory, initialStore, initialSort, initialSearch);
    if (cachedLoaded && Array.isArray(cachedLoaded.products) && cachedLoaded.products.length > 0) {
      return cachedLoaded;
    }
    // 2. Saved nav state products
    if (
      savedNavState &&
      Array.isArray(savedNavState.products) &&
      savedNavState.products.length > 0 &&
      savedNavState.category === initialCategory &&
      savedNavState.store === initialStore &&
      savedNavState.sort === initialSort &&
      (savedNavState.search || "") === initialSearch
    ) {
      return {
        products: savedNavState.products,
        total: savedNavState.totalCount || savedNavState.products.length
      };
    }
    // 3. Initial 16-product batch cache
    const initialBatchKey = getVersionedDealsCacheKey(initialCategory, initialStore, initialSort, initialSearch, 0, BATCH_SIZE - 1);
    const cachedBatch = getVersionedCachedDeals(initialBatchKey);
    if (cachedBatch && Array.isArray(cachedBatch.products) && cachedBatch.products.length >= BATCH_SIZE) {
      return cachedBatch;
    }
    return null;
  }, [initialCategory, initialStore, initialSort, initialSearch, savedNavState]);

  const [products, setProducts] = useState(() => (initialCached ? initialCached.products : []));
  const [totalCount, setTotalCount] = useState(() => {
    if (initialCached && initialCached.total) {
      const isFiltered = initialCategory !== "All" || initialStore !== "All" || initialSearch.trim() !== "";
      return isFiltered ? initialCached.total : Math.max(initialCached.total, 280);
    }
    return 280;
  });
  const [category, setCategory] = useState(initialCategory);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [store, setStore] = useState(initialStore);
  const [sort, setSort] = useState(initialSort);
  const [search, setSearch] = useState(initialSearch);
  const [loading, setLoading] = useState(() => !initialCached);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [isOffline, setIsOffline] = useState(false);

  const sentinelRef = useRef(null);
  const loadDealsIdRef = useRef(0);
  const loadDealsTimerRef = useRef(null);
  const batchIdRef = useRef(0);
  const batchTimerRef = useRef(null);
  const isLoadingMoreRef = useRef(false);
  const isRestoringRef = useRef(Boolean(savedNavState && savedNavState.loadedCount));
  const restorationDoneRef = useRef(false);
  const totalCountRef = useRef(initialCached ? initialCached.total : null);

  // Load category counts cached for 5 minutes (updates when store filter changes)
  useEffect(() => {
    let mounted = true;
    getCategoryCounts(store).then((counts) => {
      if (mounted && counts) {
        setCategoryCounts(counts);
      }
    });
    return () => {
      mounted = false;
    };
  }, [store]);

  // Listen to popstate and hashchange for browser Back/Forward tab sync
  useEffect(() => {
    const handlePopState = () => {
      const catFromUrl = getCategoryFromUrl() || "All";
      setCategory(catFromUrl);
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
  }, []);

  // Set manual scroll restoration so browser doesn't conflict
  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      try {
        window.history.scrollRestoration = "manual";
      } catch {}
    }
  }, []);

  // Handle bfcache (back-forward cache)
  useEffect(() => {
    const handlePageShow = (e) => {
      if (e.persisted) {
        const state = getDealsNavigationState();
        if (state) {
          performScrollRestoration(state);
        }
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  // Save state on pagehide and beforeunload as safety net
  useEffect(() => {
    const saveCurrent = () => {
      saveDealsNavigationState({
        category,
        store,
        sort,
        search,
        loadedCount: products.length,
        products,
        totalCount: totalCountRef.current || totalCount,
        scrollY: window.scrollY
      });
      if (products.length > 0) {
        setCachedLoadedDeals(category, store, sort, search, products, totalCountRef.current || totalCount);
      }
    };
    window.addEventListener("pagehide", saveCurrent);
    window.addEventListener("beforeunload", saveCurrent);
    return () => {
      window.removeEventListener("pagehide", saveCurrent);
      window.removeEventListener("beforeunload", saveCurrent);
    };
  }, [category, store, sort, search, products, totalCount]);

  const loadDeals = useCallback(
    async (isPageReset = true) => {
      const currentLoadId = ++loadDealsIdRef.current;
      if (loadDealsTimerRef.current) {
        clearTimeout(loadDealsTimerRef.current);
        loadDealsTimerRef.current = null;
      }
      if (batchTimerRef.current) {
        clearTimeout(batchTimerRef.current);
        batchTimerRef.current = null;
      }
      isLoadingMoreRef.current = false;
      setLoadingMore(false);

      const isRestoring = isRestoringRef.current && savedNavState && savedNavState.loadedCount;

      try {
        setError("");
        setLoadMoreError("");

        // 1. Back navigation restoration: instant without loader
        if (isRestoring) {
          const cachedLoaded = getCachedLoadedDeals(category, store, sort, search);
          if (cachedLoaded && Array.isArray(cachedLoaded.products) && cachedLoaded.products.length >= savedNavState.loadedCount) {
            const restored = cachedLoaded.products.slice(0, savedNavState.loadedCount);
            setProducts(restored);
            const restoredTotal = cachedLoaded.total || restored.length;
            setTotalCount(restoredTotal);
            totalCountRef.current = restoredTotal;
            setLoading(false);
            isRestoringRef.current = false;
            return;
          }

          if (Array.isArray(savedNavState.products) && savedNavState.products.length >= savedNavState.loadedCount) {
            const restored = savedNavState.products.slice(0, savedNavState.loadedCount);
            setProducts(restored);
            const restoredTotal = savedNavState.totalCount || restored.length;
            setTotalCount(restoredTotal);
            totalCountRef.current = restoredTotal;
            setLoading(false);
            isRestoringRef.current = false;
            return;
          }

          // If cache was lost, fetch in a single range request (0 to loadedCount - 1) WITHOUT loader
          const neededCount = Math.max(BATCH_SIZE, savedNavState.loadedCount);
          const res = await getDeals({
            category,
            store,
            sort,
            search,
            from: 0,
            to: neededCount - 1,
            pageSize: neededCount
          });

          if (currentLoadId !== loadDealsIdRef.current) return;

          const restored = res.products || [];
          setProducts(restored);
          const restoredTotal = res.total !== undefined ? res.total : restored.length;
          setTotalCount(restoredTotal);
          totalCountRef.current = restoredTotal;
          setIsOffline(Boolean(res.isOffline));
          setCachedLoadedDeals(category, store, sort, search, restored, restoredTotal);
          setLoading(false);
          isRestoringRef.current = false;
          return;
        }

        // 2. Check if the initial 16-product batch is already cached
        const initialBatchKey = getVersionedDealsCacheKey(category, store, sort, search, 0, BATCH_SIZE - 1);
        const cachedBatch = getVersionedCachedDeals(initialBatchKey);

        if (cachedBatch && Array.isArray(cachedBatch.products) && cachedBatch.products.length >= BATCH_SIZE) {
          // Cached: show the first 24 products straight away (no loader before them)
          setProducts(cachedBatch.products);
          const isFiltered = category !== "All" || store !== "All" || search.trim() !== "";
          const batchTotal = isFiltered ? cachedBatch.total : Math.max(cachedBatch.total || 0, 280);
          setTotalCount(batchTotal);
          totalCountRef.current = batchTotal;
          setCachedLoadedDeals(category, store, sort, search, cachedBatch.products, batchTotal);
          setLoading(false);
          return;
        }

        // 3. Not cached: show loader first for LOADER_MIN_MS, parallel with fetch
        if (isPageReset) {
          setLoading(true);
          setProducts([]);
        }

        const fetchPromise = getDeals({
          category,
          store,
          sort,
          search,
          from: 0,
          to: BATCH_SIZE - 1,
          pageSize: BATCH_SIZE
        });

        const timerPromise = new Promise((resolve) => {
          loadDealsTimerRef.current = setTimeout(resolve, LOADER_MIN_MS);
        });

        const [res] = await Promise.all([fetchPromise, timerPromise]);

        if (currentLoadId !== loadDealsIdRef.current) return;

        const loadedProds = res.products || [];
        setProducts(loadedProds);
        const resTotal = res.total !== undefined ? res.total : (loadedProds.length || 0);
        setTotalCount(resTotal);
        totalCountRef.current = resTotal;
        setIsOffline(Boolean(res.isOffline));
        setCachedLoadedDeals(category, store, sort, search, loadedProds, resTotal);
      } catch (err) {
        if (currentLoadId !== loadDealsIdRef.current) return;
        console.error("Failed to fetch deals:", err);
        setError(err.message || "Unable to load deals right now. Please try again.");
      } finally {
        if (currentLoadId === loadDealsIdRef.current) {
          setLoading(false);
        }
      }
    },
    [category, store, sort, search, savedNavState]
  );

  // Trigger loadDeals when category, store, or sort changes
  useEffect(() => {
    loadDeals(true);
    return () => {
      loadDealsIdRef.current++;
      if (loadDealsTimerRef.current) {
        clearTimeout(loadDealsTimerRef.current);
        loadDealsTimerRef.current = null;
      }
      batchIdRef.current++;
      if (batchTimerRef.current) {
        clearTimeout(batchTimerRef.current);
        batchTimerRef.current = null;
      }
    };
  }, [category, store, sort]);

  // Load next batch on scroll (all 280 products)
  const effectiveTotal = totalCountRef.current !== null && totalCountRef.current !== undefined ? totalCountRef.current : (totalCount || 0);

  const loadNextBatch = useCallback(async () => {
    if (loading || loadingMore || isLoadingMoreRef.current) return;

    const currentCount = products.length;
    const targetTotal = totalCountRef.current !== null && totalCountRef.current !== undefined ? totalCountRef.current : totalCount;
    if (targetTotal !== null && currentCount >= targetTotal) return;

    isLoadingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError("");

    const currentBatchId = ++batchIdRef.current;
    if (batchTimerRef.current) {
      clearTimeout(batchTimerRef.current);
      batchTimerRef.current = null;
    }

    const from = currentCount;
    const to = from + BATCH_SIZE - 1;

    try {
      // Start fetch immediately and 2-second timer at the exact same moment: max(LOADER_MIN_MS, fetch time)
      const fetchPromise = getDeals({
        category,
        store,
        sort,
        search,
        from,
        to,
        pageSize: BATCH_SIZE,
        total: targetTotal
      });

      const timerPromise = new Promise((resolve) => {
        batchTimerRef.current = setTimeout(resolve, LOADER_MIN_MS);
      });

      const [res] = await Promise.all([fetchPromise, timerPromise]);

      if (currentBatchId !== batchIdRef.current) return;

      if (Array.isArray(res.products) && res.products.length > 0) {
        setProducts((prev) => {
          const existingIds = new Set(prev.map((p) => String(p.id)));
          const fresh = res.products.filter((p) => !existingIds.has(String(p.id)));
          const updated = [...prev, ...fresh];
          const newTotal = res.total || targetTotal;
          setCachedLoadedDeals(category, store, sort, search, updated, newTotal);
          return updated;
        });
        if (res.total !== undefined) {
          const updatedTotal = res.total;
          setTotalCount(updatedTotal);
          totalCountRef.current = updatedTotal;
        }
      }
      setIsOffline(Boolean(res.isOffline));
    } catch (err) {
      if (currentBatchId !== batchIdRef.current) return;
      console.error("Failed to load more deals:", err);
      setLoadMoreError("Unable to load more deals. Please try again.");
    } finally {
      if (currentBatchId === batchIdRef.current) {
        isLoadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [products.length, totalCount, loading, loadingMore, category, store, sort, search]);

  const hasMore = effectiveTotal !== null ? products.length < effectiveTotal : true;

  // Infinite Scroll Sentinel IntersectionObserver (rootMargin: 400px)
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading || loadingMore) return;

    let observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          loadNextBatch();
        }
      },
      {
        root: null,
        rootMargin: "400px",
        threshold: 0
      }
    );

    observer.observe(sentinel);

    return () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };
  }, [hasMore, loading, loadingMore, loadNextBatch]);

  // Attempt scroll restoration once products are in the DOM (with retries up to 2 seconds)
  useEffect(() => {
    if (savedNavState && !restorationDoneRef.current && products.length > 0) {
      const cancel = performScrollRestoration(savedNavState);
      restorationDoneRef.current = true;
      return cancel;
    }
  }, [products, savedNavState]);

  // Smooth scroll to #deals on mount if hash starts with #deals
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.startsWith("#deals")) {
      setTimeout(() => {
        const el = document.getElementById("deals");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  }, []);

  // Stable ref for loadDeals to prevent subscription churn
  const loadDealsRef = useRef(loadDeals);
  useEffect(() => {
    loadDealsRef.current = loadDeals;
  }, [loadDeals]);

  // Realtime subscription to price drops
  useEffect(() => {
    const unsub = subscribeDealsRealtime(() => {
      loadDealsRef.current?.(true);
    });
    return unsub;
  }, []);

  // Client-side search filtering on loaded products
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const matchName = p.name?.toLowerCase().includes(q);
      const matchStore = (p.platform || p.store)?.toLowerCase().includes(q);
      const matchCat = p.category?.toLowerCase().includes(q);
      const matchBrand = p.brand?.toLowerCase().includes(q);
      return matchName || matchStore || matchCat || matchBrand;
    });
  }, [products, search]);

  const searchInputRef = useRef(null);
  const chipsScrollRef = useRef(null);

  // Keyboard shortcut: Pressing "/" focuses the search bar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectCategory = (cat) => {
    setCategory(cat);
    updateCategoryUrl(cat);
    saveDealsNavigationState({
      category: cat,
      store,
      sort,
      search,
      loadedCount: BATCH_SIZE,
      products: [],
      totalCount: null,
      scrollY: window.scrollY
    });
    const chipEl = chipsScrollRef.current?.querySelector(`[data-category="${cat}"]`);
    if (chipEl) {
      chipEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
    }
  };

  const activeStoreObj = STORES.find((s) => s.id === store);
  const activeSortObj = SORTS.find((s) => s.id === sort);
  const hasActiveFilters = category !== "All" || store !== "All" || search.trim() !== "" || sort !== "biggest_discount";

  const resetFilters = () => {
    clearDealsNavigationState();
    updateCategoryUrl("All");
    setCategory("All");
    setStore("All");
    setSort("biggest_discount");
    setSearch("");
    loadDeals(true);
  };

  return (
    <section id="deals" className="bg-[#050505] py-14 sm:py-20 lg:py-24">
      <div className="fd-container mx-auto max-w-7xl px-3 sm:px-6">
        {/* ROW 1: Heading, Subtitle & Search Box */}
        <div className="fd-title-row">
          <div className="fd-title-group">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="fd-live-badge">
                <span className="fd-live-dot" aria-hidden="true" />
                <span>LIVE DEALS DISCOVERY</span>
              </div>
              {isOffline && (
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30"
                  title="Showing cached deals (offline)"
                >
                  <WifiOff size={12} />
                  <span>Cached Data</span>
                </div>
              )}
            </div>
            <h2 className="fd-heading">
              Deals worth <span className="fd-heading-highlight">checking.</span>
            </h2>
            <p className="fd-subtitle">
              Discounts aggregated from verified Indian retail stores. Buy directly on the official store.
            </p>
          </div>

          {/* Search Box */}
          <div className="fd-search-box">
            <Search size={18} className="fd-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearch("");
                  e.currentTarget.blur();
                }
              }}
              placeholder='Search deals by name, brand, platform (press "/" to focus)...'
              aria-label="Search deals"
              className="fd-search-input"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="fd-search-clear"
              >
                <X size={16} />
              </button>
            )}
            <kbd className="fd-search-kbd" aria-hidden="true">
              /
            </kbd>
          </div>
        </div>

        {/* ROW 2: Category Chips Row */}
        <div className="fd-category-scroll-wrap" ref={chipsScrollRef}>
          <div className="fd-category-chips">
            {CATEGORY_TABS.map((tab) => {
              const isActive = category === tab.label || (category === "All" && tab.id === "all");
              const count = categoryCounts[tab.canonical] ?? categoryCounts[tab.label];
              const isEmpty = count === 0;
              return (
                <button
                  key={tab.id}
                  data-category={tab.label}
                  type="button"
                  onClick={() => handleSelectCategory(tab.label)}
                  className={`fd-chip ${isActive ? "is-active fd-chip-active" : ""} ${isEmpty ? "is-empty" : ""}`}
                  title={isEmpty ? `No deals currently in ${tab.label}` : `${tab.label} (${count ?? 0} deals)`}
                >
                  <span className="fd-chip-icon" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span className="fd-chip-label">{tab.label}</span>
                  {typeof count === "number" && (
                    <span className="fd-chip-count">{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ROW 3: Redesigned Glass Toolbar Card (Store | Sort | Refresh) */}
        <div className="fd-toolbar-glass-card">
          <div className="fd-toolbar-grid">
            {/* 1. Store Select Column */}
            <div className="fd-control-col">
              <div className="fd-control-label-row">
                <label htmlFor="store-select" className="fd-control-label">
                  FILTER BY STORE
                </label>
                {store !== "All" && (
                  <span className="fd-store-count-chip">
                    {STORES.find((s) => s.id === store)?.label || store}
                  </span>
                )}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="fd-reset-link"
                    aria-label="Reset all filters"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="fd-custom-select-wrap">
                <StoreIcon size={16} className="fd-select-icon-left" aria-hidden="true" />
                <select
                  id="store-select"
                  value={store}
                  onChange={(e) => setStore(e.target.value)}
                  className="fd-styled-select"
                  aria-label="Filter by store"
                >
                  {STORES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className="fd-select-custom-chevron" aria-hidden="true" />
              </div>
            </div>

            {/* 2. Sort Select Column */}
            <div className="fd-control-col">
              <div className="fd-control-label-row">
                <label htmlFor="sort-select" className="fd-control-label">
                  SORT DEALS
                </label>
              </div>
              <div className="fd-custom-select-wrap">
                <ArrowUpDown size={16} className="fd-select-icon-left" aria-hidden="true" />
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="fd-styled-select"
                  aria-label="Sort deals"
                >
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className="fd-select-custom-chevron" aria-hidden="true" />
              </div>
            </div>

            {/* 3. Refresh Action Column */}
            <div className="fd-refresh-col">
              <button
                type="button"
                onClick={() => {
                  clearDistinctProductsCache();
                  loadDeals(true);
                }}
                disabled={loading}
                aria-label="Refresh live deals"
                className="fd-action-refresh-btn"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2.4}
                  className={`fd-refresh-icon ${loading ? "animate-spin text-[#8cff00]" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Info / Disclaimer Note Inside Glass Card */}
          <div className="fd-toolbar-note">
            <Info size={13} strokeWidth={2.2} className="fd-toolbar-note-icon shrink-0" aria-hidden="true" />
            <span>Prices and availability can change on official stores. Click any product to view details.</span>
          </div>
        </div>

        {/* Error State with Retry Button */}
        {error && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#0a0a0a] p-8 text-center max-w-xl mx-auto">
            <p className="text-lg font-bold text-white">Unable to load deals</p>
            <p className="mt-2 text-xs text-gray-400">{error}</p>
            {error.includes("Supabase credentials") && (
              <div className="mt-4 p-3 bg-white/5 rounded-xl text-left text-xs text-neutral-300 font-mono border border-white/10">
                <p className="text-[#84FF00] font-sans font-semibold mb-1">To connect your database:</p>
                <p>1. Open <code className="text-white bg-black/40 px-1 py-0.5 rounded">.env</code> in the project root</p>
                <p>2. Paste your real <code className="text-[#84FF00]">VITE_SUPABASE_ANON_KEY</code></p>
                <p>3. Click Retry below</p>
              </div>
            )}
            <button
              onClick={() => {
                clearDistinctProductsCache();
                loadDeals(true);
              }}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#8cff00] px-5 py-2.5 text-xs font-bold text-black transition hover:scale-105"
            >
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}

        {/* Initial Loading State: Dynamic Pentagon Loader (shown only when not cached) */}
        {loading && (
          <PentagonLoader
            loadedCount={0}
            totalCount={totalCount}
            message="Loading deals..."
            minHeight={360}
          />
        )}

        {/* Products Grid: 4 cols desktop, 3 tablet, 2 mobile */}
        {!loading && !error && filteredProducts.length > 0 && (
          <>
            {/* Live Category Deal Count Banner (Showing X of N deals) */}
            <div className="flex items-center justify-between text-xs text-neutral-400 mt-6 mb-2 px-1">
              <span>
                Showing <span className="font-semibold text-white">{filteredProducts.length}</span> of{" "}
                <span className="font-semibold text-white">{totalCount ?? filteredProducts.length}</span>{" "}
                {category !== "All" ? `${category} ` : ""}deals
              </span>
            </div>

            <div
              className="deals-grid mt-2 grid"
              onClickCapture={(e) => {
                const card = e.target.closest("[data-product-id]");
                const pId = card?.getAttribute("data-product-id");
                saveDealsNavigationState({
                  category,
                  store,
                  sort,
                  search,
                  loadedCount: products.length,
                  products,
                  totalCount: totalCountRef.current || totalCount,
                  clickedProductId: pId,
                  scrollY: window.scrollY
                });
                setCachedLoadedDeals(category, store, sort, search, products, totalCountRef.current || totalCount);
              }}
            >
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>

            {/* Infinite Scroll Sentinel: only rendered when hasMore is true and not currently loading a batch */}
            {hasMore && !loading && !loadingMore && (
              <div
                ref={sentinelRef}
                className="deals-scroll-sentinel"
                aria-hidden="true"
                style={{ height: "40px", width: "100%", margin: "20px 0", opacity: 0, pointerEvents: "none" }}
              />
            )}

            {/* Dynamic Pentagon Loader for next batch (centered under grid: min-height 200px) */}
            {loadingMore && (
              <PentagonLoader
                loadedCount={products.length}
                totalCount={effectiveTotal || 280}
                message="Loading more deals..."
                batch
                minHeight={200}
              />
            )}

            {/* Subtle "Showing all 280 products" indicator: displayed ONLY when all 280 products are loaded */}
            {!hasMore && !loading && !loadingMore && filteredProducts.length >= (effectiveTotal || 280) && (
              <div className="deals-end-indicator text-center py-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-xs text-neutral-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84FF00]" aria-hidden="true" />
                  <span>Showing all {effectiveTotal ?? filteredProducts.length} products</span>
                </div>
              </div>
            )}

            {/* Error State with Retry Button for batch loading */}
            {loadMoreError && (
              <div className="deals-load-error-wrap">
                <p className="deals-load-error-text">{loadMoreError}</p>
                <button
                  type="button"
                  onClick={() => loadNextBatch()}
                  className="deals-load-retry-btn"
                >
                  <RefreshCw size={14} /> Retry
                </button>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#0a0a0a] text-xl">
              🔎
            </div>
            <h3 className="mt-5 text-xl font-black text-white">
              {category !== "All" ? `No ${category} deals right now` : "No deals right now"}
            </h3>
            <p className="mt-2 text-xs text-gray-500">
              {category !== "All"
                ? `There are no active deals under ${category} matching your selected filters. Explore all categories or adjust your filters.`
                : "Try adjusting your filters, store selection, or search query."}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              {category !== "All" && (
                <button
                  onClick={() => handleSelectCategory("All")}
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8cff00] px-5 py-2.5 text-xs font-bold text-black transition hover:scale-105"
                >
                  Show all deals
                </button>
              )}
              <button
                onClick={resetFilters}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedDeals;
