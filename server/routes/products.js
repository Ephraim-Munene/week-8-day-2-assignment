// routes/products.js
// ============================================================================
// This file contains the /api/products endpoint.
// It handles pagination, sorting, category filtering and searching.
// ============================================================================

import { Router } from "express";
import prisma from "../db.js";

// Create a new "router" object. A router is a mini-app that only deals
// with requests matching a certain path (in this case /api/products).
const router = Router();

// ----------------------------------------------------------------------------
// Helper: build a Prisma filter object from the query parameters.
// ----------------------------------------------------------------------------
function buildWhere({ search, category }) {
  const where = {};

  // If the user passed a category (e.g. ?category=Beverages),
  // only fetch products in that exact category.
  if (category) {
    where.category = category;
  }

  // If the user typed a search term (e.g. ?search=tea),
  // match products whose name contains that term.
  // Prisma translates `contains` to SQL LIKE "%tea%".
  // On SQLite, LIKE is already case-insensitive, so searching "tea"
  // will also match "Ketepa Tea" and "Tea Bags".
  if (search) {
    where.name = { contains: search };
  }

  return where;
}

// ----------------------------------------------------------------------------
// Helper: turn a sort key into a Prisma orderBy object.
// ----------------------------------------------------------------------------
function buildOrderBy(sort, order) {
  // Only allow these column names - never trust raw input from the user.
  const allowedSorts = { createdAt: true, price: true, name: true };

  // Default: newest products first (createdAt, newest at the top).
  if (!sort || !allowedSorts[sort]) {
    return [{ createdAt: "desc" }];
  }

  // `asc` = A to Z / cheapest first, `desc` = newest first / most expensive first.
  const direction = order === "asc" ? "asc" : "desc";
  return [{ [sort]: direction }];
}

// ----------------------------------------------------------------------------
// GET /api/products/categories
// Returns a list of all the distinct categories in the database.
// The frontend uses this to populate its category filter dropdown.
// ----------------------------------------------------------------------------
router.get("/categories", async (req, res) => {
  try {
    // `findMany` with `distinct` returns one product per unique category.
    // We only ask for the category field to keep the response small.
    const categories = await prisma.product.findMany({
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    });

    // categories looks like [{ category: "Beverages" }, ...]
    // so we map it to a simple array of strings: ["Beverages", ...]
    res.json(categories.map((item) => item.category));
  } catch (error) {
    console.error("Error in GET /api/products/categories:", error);
    res.status(500).json({ error: "Something went wrong on the server" });
  }
});

// ----------------------------------------------------------------------------
// GET /api/products
// Query parameters (all optional):
//   ?page=1         -> which page to fetch   (default 1, minimum 1)
//   ?limit=10       -> items per page        (default 10, between 1 and 100)
//   ?sort=price     -> sort column           (createdAt | price | name)
//   ?order=asc      -> sort direction        (asc | desc)
//   ?category=X     -> filter by category
//   ?search=tea     -> filter by product name (contains "tea")
// ----------------------------------------------------------------------------
router.get("/", async (req, res) => {
  try {
    // --- 1. Read and validate the query parameters --------------------------
    // Number(...) converts text like "2" into the number 2.
    // NaN means "Not a Number" - happens when someone passes ?page=abc.
    const rawPage = Number(req.query.page);
    const rawLimit = Number(req.query.limit);

    // If the parameter is missing (undefined), fall back to the default.
    // req.query.page is undefined when ?page= is not in the URL at all.
    const page = req.query.page === undefined ? 1 : rawPage;
    const limit = req.query.limit === undefined ? 10 : rawLimit;

    // Validation rules from the assignment:
    // page must be at least 1, limit must be between 1 and 100.
    // We also reject non-numeric input (NaN) with the same errors.
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ error: "Page must be a whole number of at least 1" });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ error: "Limit must be a whole number between 1 and 100" });
    }

    // --- 2. Calculate how many rows to skip --------------------------------
    // skip = (page - 1) * limit
    // e.g. page 2 with limit 10 -> skip the first 10 items, show items 11-20.
    const skip = (page - 1) * limit;

    // --- 3. Build the filter + sorting objects from the query ---------------
    const where = buildWhere(req.query);
    const orderBy = buildOrderBy(req.query.sort, req.query.order);

    // --- 4. Run findMany and count IN PARALLEL ------------------------------
    // Promise.all runs both database queries at the same time instead of
    // one after the other, which makes the API faster.
    const [products, total] = await Promise.all([
      // findMany fetches the products for THIS page only.
      // skip  = how many to jump over, take = how many to grab.
      prisma.product.findMany({
        skip,
        take: limit,
        where,
        orderBy,
        select: {
          id: true,
          name: true,
          price: true,
          category: true,
          description: true,
          createdAt: true,
        },
      }),
      // count tells us how many products match the filters in TOTAL,
      // regardless of pagination. This is needed for the metadata.
      prisma.product.count({ where }),
    ]);

    // --- 5. Build the metadata ----------------------------------------------
    // totalPages = total items divided by items per page, rounded UP.
    // e.g. 60 products with limit 10 -> 6 pages.
    const totalPages = Math.ceil(total / limit);

    // We are on a valid page if it is >= 1 and <= totalPages.
    // If the user asks for page 100 but there are only 6 pages, we return
    // an empty data array (as the assignment requires).
    const validPage = page <= totalPages;
    const data = validPage ? products : [];

    // hasNext / hasPrev tell the frontend whether there are more pages to load.
    const metadata = {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };

    // --- 6. Send the JSON response ------------------------------------------
    res.json({ data, metadata });
  } catch (error) {
    // If anything above throws (e.g. a database error),
    // send a clean 500 response instead of crashing the server.
    console.error("Error in GET /api/products:", error);
    res.status(500).json({ error: "Something went wrong on the server" });
  }
});

// Export the router so index.js can mount it at /api/products.
export default router;