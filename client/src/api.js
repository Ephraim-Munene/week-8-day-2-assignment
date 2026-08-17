// api.js
// ============================================================
// This small file is the ONLY place where we talk to the backend.
// Keeping all the fetch() calls here means the rest of the app
// just calls simple functions like getProducts({ page: 2 }).
//
// NOTE: The Vite dev server proxies /api to http://localhost:5000
// (see vite.config.js), so we can use a short relative URL here.
// ============================================================

/**
 * Fetch a page of products from the backend.
 *
 * @param {Object} params - the query parameters to send to the API
 * @param {number} params.page      - which page to fetch (starts at 1)
 * @param {number} params.limit     - how many products per page
 * @param {string} params.sort      - "createdAt" | "price" | "name"
 * @param {string} params.order     - "asc" | "desc"
 * @param {string} params.category  - category to filter by (optional)
 * @param {string} params.search    - text to search for in names (optional)
 * @returns {Promise<{ data: Array, metadata: Object }>}
 */
export async function getProducts({
  page = 1,
  limit = 10,
  sort = '',
  order = '',
  category = '',
  search = '',
} = {}) {
  // Build a query string from the parameters we actually have.
  // e.g. page=1&limit=10&sort=price&order=asc&category=Beverages&search=tea
  const query = new URLSearchParams();

  query.set('page', page);
  query.set('limit', limit);
  if (sort) query.set('sort', sort);
  if (order) query.set('order', order);
  if (category) query.set('category', category);
  if (search) query.set('search', search);

  // Send the request to the backend and wait for the response.
  const response = await fetch(`/api/products?${query.toString()}`);

  // If the server returned an error status (4xx/5xx), throw so the
  // caller can show an error message.
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  // Parse the JSON body and return { data, metadata }.
  return response.json();
}
