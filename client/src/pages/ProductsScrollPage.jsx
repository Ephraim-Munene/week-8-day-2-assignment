// ProductsScrollPage.jsx
// ============================================================
// An alternative view of the same product list, but instead of
// page buttons it uses INFINITE SCROLL: as you scroll down,
// more products are loaded automatically.
//
// How it works:
//   1. On mount, fetch page 1.
//   2. There is an invisible "sentinel" <div> at the bottom.
//   3. An IntersectionObserver watches the sentinel.
//   4. When the sentinel becomes visible AND there are more pages,
//      we fetch the next page and APPEND the results.
//   5. When there are no more pages, we show "You have reached the end."
// ============================================================

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

// How many products to load per "scroll fetch".
const PAGE_SIZE = 10;

export default function ProductsScrollPage() {
  const [products, setProducts] = useState([]); // ALL loaded products so far
  const [page, setPage] = useState(1); // the NEXT page number to load
  const [hasMore, setHasMore] = useState(true); // are there more pages?
  const [loading, setLoading] = useState(true); // is a fetch in progress?
  const [initialLoading, setInitialLoading] = useState(true); // first fetch only
  const [error, setError] = useState('');

  // A "ref" is a box that React lets us read the LATEST value of something
  // from inside a callback, WITHOUT triggering a re-render.
  //
  // We use two refs to solve a classic React problem: the IntersectionObserver
  // callback is created ONCE, so it would otherwise capture stale values
  // (old page number, old loading flag). Reading through refs keeps it fresh.
  const loadingRef = useRef(false); // mirrors `loading`
  const loadNextRef = useRef(null); // will always point at the newest loadNextPage
  const sentinelRef = useRef(null); // points at the invisible bottom <div>

  // --------------------------------------------------------------------------
  // loadNextPage: fetch the current page number and APPEND the products.
  // --------------------------------------------------------------------------
  async function loadNextPage() {
    // Guard against duplicate fetches (assignment requirement):
    // if a fetch is already running, do nothing.
    if (loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    try {
      const { data, metadata } = await getProducts({ page, limit: PAGE_SIZE });

      // Append (not replace) - this is what makes the list "infinite".
      setProducts((prev) => [...prev, ...data]);

      // Remember whether more pages exist and bump the page counter.
      setHasMore(metadata.hasNext);
      setPage((prev) => prev + 1);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Failed to load more products.');
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setInitialLoading(false);
    }
  }

  // Keep a ref pointing at the CURRENT loadNextPage function.
  // Because we assign it on every render, the observer always calls the
  // newest version (which has the latest `page` value) even though the
  // observer itself is only created once.
  loadNextRef.current = loadNextPage;

  // --- Load the FIRST page when the component mounts -------------------------
  useEffect(() => {
    loadNextPage();
    // We only want this to run once on mount.
    // The loadingRef guard inside loadNextPage protects us from any
    // double-invocation caused by React StrictMode in development.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Set up the IntersectionObserver --------------------------------------
  useEffect(() => {
    // We only need the observer while there are more pages to load.
    // (While the first fetch is still running we don't watch yet either,
    //  so the observer cannot fire and start a duplicate request.)
    if (!hasMore || initialLoading) return;

    // IntersectionObserver calls our callback whenever the watched element
    // (the sentinel) enters or leaves the visible viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        // If the sentinel is visible on screen and we are not already
        // fetching, load the next page.
        if (entries[0].isIntersecting && !loadingRef.current) {
          loadNextRef.current(); // always the freshest loadNextPage
        }
      },
      // threshold: 0.1 means "at least 10% of the sentinel must be visible".
      { threshold: 0.1 },
    );

    // Start watching the sentinel element.
    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    // Cleanup: stop observing when the component unmounts, or when the
    // effect re-runs because hasMore/initialLoading changed.
    return () => observer.disconnect();
  }, [hasMore, initialLoading]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Heading + link back to the paginated view */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Products — Infinite Scroll
          </h1>
          <p className="mt-1 text-gray-600">
            Scroll down and more products load automatically
          </p>
        </div>
        <Link
          to="/"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          ← Back to Pagination
        </Link>
      </div>

      {/* Error message */}
      {error && (
        <p className="mb-6 rounded-lg bg-red-50 p-4 text-center text-red-600">
          {error}
        </p>
      )}

      {/* Loading state for the very first fetch */}
      {initialLoading && (
        <p className="py-16 text-center text-gray-500">Loading first page...</p>
      )}

      {/* The product grid - grows as we append more products */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* The SENTINEL - an invisible <div> at the bottom of the list.
          When this scrolls into view, the observer triggers loading the
          next page. It is our invisible "signal" to load more. */}
      <div ref={sentinelRef} />

      {/* Bottom status messages */}
      <div className="py-8 text-center">
        {loading && !initialLoading && (
          <p className="text-sm text-gray-500">
            Loading more products...
            <span className="ml-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          </p>
        )}
        {!hasMore && !loading && (
          <p className="text-sm text-gray-400">You have reached the end.</p>
        )}
      </div>
    </div>
  );
}
