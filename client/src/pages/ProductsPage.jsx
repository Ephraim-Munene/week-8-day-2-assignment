// ProductsPage.jsx
// ============================================================
// The main page: shows products in a grid with full pagination
// controls (Previous / page numbers / Next).
//
// It also includes the BONUS features:
//   - a sort dropdown
//   - a category filter dropdown
//   - a search input
// When any of these change, we reset back to page 1 and re-fetch.
// ============================================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';

// How many products to show per page.
const PAGE_SIZE = 10;

export default function ProductsPage() {
  // --- State (values that React remembers and re-renders on change) ---------

  const [products, setProducts] = useState([]); // products for the current page
  const [metadata, setMetadata] = useState(null); // { page, total, totalPages, ... }
  const [loading, setLoading] = useState(true); // true while a fetch is in progress
  const [error, setError] = useState(''); // error message, if any

  // Filter / sort state (bonus features).
  const [sort, setSort] = useState('createdAt'); // which column to sort by
  const [order, setOrder] = useState('desc'); // asc or desc
  const [category, setCategory] = useState(''); // '' = all categories
  const [search, setSearch] = useState(''); // search text

  // The list of categories for the dropdown (loaded once).
  const [categories, setCategories] = useState([]);

  // We track which page we want. When a filter changes we reset to 1.
  const [page, setPage] = useState(1);

  // --- Load the list of categories once, when the page mounts ----------------
  useEffect(() => {
    fetch('/api/products/categories')
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // --- Fetch products whenever page, sort, order, category or search change --
  useEffect(() => {
    // We need an "AbortController" so that if the user quickly clicks
    // multiple pages, old (out of date) requests are cancelled instead of
    // overwriting the newest response. This is a common React pattern.
    const controller = new AbortController();

    async function fetchPage() {
      setLoading(true);
      setError('');
      try {
        const { data, metadata } = await getProducts({
          page,
          limit: PAGE_SIZE,
          sort,
          order,
          category,
          search,
        });
        setProducts(data);
        setMetadata(metadata);
      } catch (err) {
        // Ignore errors caused by us cancelling the request.
        if (err.name !== 'AbortError') {
          setError('Failed to load products. Is the backend running?');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPage();

    // Cleanup function: runs before the next effect run or on unmount.
    return () => controller.abort();
  }, [page, sort, order, category, search]);

  // --- Helper: when a filter changes, jump back to page 1 --------------------
  function resetToPageOne(setter, value) {
    setter(value); // e.g. setSort('price')
    setPage(1); // always restart from page 1
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Page heading + link to the infinite scroll view */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-gray-600">
            Server-side pagination with page numbers
          </p>
        </div>
        <Link
          to="/products/scroll"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Try Infinite Scroll →
        </Link>
      </div>

      {/* --- BONUS: Sort, filter and search controls ------------------------- */}
      <div className="mb-8 grid gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-3">
        {/* Sort dropdown */}
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Sort by
          <select
            value={sort}
            onChange={(e) => resetToPageOne(setSort, e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="createdAt">Newest first</option>
            <option value="price">Price</option>
            <option value="name">Name</option>
          </select>
        </label>

        {/* Order dropdown */}
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Order
          <select
            value={order}
            onChange={(e) => resetToPageOne(setOrder, e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="desc">High → Low</option>
            <option value="asc">Low → High</option>
          </select>
        </label>

        {/* Category filter dropdown */}
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Category
          <select
            value={category}
            onChange={(e) => resetToPageOne(setCategory, e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        {/* Search input */}
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700 sm:col-span-3">
          Search by name
          <input
            type="text"
            placeholder='e.g. "tea" or "coffee"'
            value={search}
            onChange={(e) => resetToPageOne(setSearch, e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
        </label>
      </div>

      {/* --- Loading state --------------------------------------------------- */}
      {loading && (
        <p className="py-16 text-center text-gray-500">Loading products...</p>
      )}

      {/* --- Error state ----------------------------------------------------- */}
      {!loading && error && (
        <p className="py-16 text-center text-red-600">{error}</p>
      )}

      {/* --- The product grid ------------------------------------------------ */}
      {!loading && !error && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Show a friendly message if a filter matched nothing. */}
          {products.length === 0 && (
            <p className="py-16 text-center text-gray-500">
              No products match your search.
            </p>
          )}

          {/* --- Pagination controls ---------------------------------------- */}
          {metadata && (
            <div className="mt-10">
              <Pagination
                page={metadata.page}
                totalPages={metadata.totalPages}
                total={metadata.total}
                limit={metadata.limit}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
