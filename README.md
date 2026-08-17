# Week 8 Day 2 Assignment — Pagination & Infinite Scroll

A full-stack product listing app that demonstrates **server-side pagination**,
a **React pagination component with page numbers**, and **infinite scroll**
using the `IntersectionObserver` API. It includes the bonus features too:
sorting, category filtering, and server-side search.

- **Frontend:** React (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express + Prisma (SQLite)
- **Database:** SQLite (a simple file-based database — no server to install!)

---

## 📁 Project Structure

```
week-8-day-2-assignment/
│
├── server/                        # Backend (Express + Prisma)
│   ├── index.js                   # Entry point — starts the Express server
│   ├── db.js                      # Creates the single shared Prisma client
│   ├── routes/
│   │   └── products.js            # GET /api/products (+ pagination logic)
│   ├── prisma/
│   │   ├── schema.prisma          # Defines the Product model / table
│   │   ├── seed.js                # Fills the DB with 60 Kenyan products
│   │   └── migrations/            # SQL created by prisma migrate
│   ├── .env                       # DATABASE_URL and PORT (not committed)
│   └── package.json
│
└── client/                        # Frontend (React + Tailwind)
    ├── vite.config.js             # Has a proxy: /api -> localhost:5000
    ├── index.html
    └── src/
        ├── main.jsx               # Mounts the app + sets up routing
        ├── App.jsx                # Navigation bar + routes
        ├── api.js                 # The only file that calls fetch() to the API
        ├── components/
        │   ├── ProductCard.jsx    # Reusable card showing one product
        │   └── Pagination.jsx     # Previous / numbered pages / Next buttons
        └── pages/
            ├── ProductsPage.jsx      # Page 1: grid + pagination controls
            └── ProductsScrollPage.jsx # Page 2: infinite scroll
```

---

## 🚀 How to Run It

### Prerequisites

- [Node.js](https://nodejs.org) version 18 or newer (this project was built on Node 22)

### 1. Start the backend

```bash
cd server
npm install

# Create the database table (SQLite file `dev.db` is created for you)
npm run prisma:migrate

# Fill the database with 60 sample products
npm run seed

# Start the API server on http://localhost:5000
npm run dev
```

The server uses `nodemon`, so it will **auto-restart** whenever you edit a
backend file. You should see `🚀 Server running on http://localhost:5000`.

### 2. Start the frontend

Open a **second terminal**:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser. You will see two views:

| URL                    | What it shows                              |
| ---------------------- | ------------------------------------------ |
| `/`                    | Product grid with **pagination buttons**   |
| `/products/scroll`     | Product grid with **infinite scroll**      |

---

## 🔌 API Reference

All endpoints live on the backend at `http://localhost:5000`.

### `GET /api/products`

Returns one page of products with pagination metadata.

**Query parameters (all optional):**

| Parameter  | Default | Description                                  | Validation            |
| ---------- | ------- | -------------------------------------------- | --------------------- |
| `page`     | `1`     | Which page to fetch                          | must be ≥ 1            |
| `limit`    | `10`    | Items per page                               | must be between 1–100 |
| `sort`     | `createdAt` | Sort column: `createdAt`, `price`, `name` |                       |
| `order`    | `desc`  | Sort direction: `asc` or `desc`              |                       |
| `category` | —       | Filter to one category, e.g. `Beverages`     |                       |
| `search`   | —       | Filter by name (case-insensitive), e.g. `tea`|                       |

**Example response:**

```json
{
  "data": [
    { "id": 60, "name": "Digital Thermometer", "price": 600, "category": "Electronics" }
  ],
  "metadata": {
    "page": 1,
    "limit": 10,
    "total": 60,
    "totalPages": 6,
    "hasNext": true,
    "hasPrev": false
  }
}
```

> **Tip:** If `page` is greater than `totalPages`, the API returns an **empty**
> `data` array with correct metadata (as the assignment requires).

**Try it with `curl`:**

```bash
curl "http://localhost:5000/api/products"
curl "http://localhost:5000/api/products?page=2&limit=5"
curl "http://localhost:5000/api/products?page=100&limit=10"
curl "http://localhost:5000/api/products?sort=price&order=asc"
curl "http://localhost:5000/api/products?category=Beverages"
curl "http://localhost:5000/api/products?search=tea"
```

### `GET /api/products/categories`

Returns a simple list of all categories, used to populate the filter dropdown:

```json
["Beverages", "Electronics", "Food Staples", "Household", "Personal Care", "Snacks"]
```

---

## ✅ How the Assignment Tasks Were Solved

### Task 1 — Server-Side Pagination API (`routes/products.js`)

1. **Read & validate** `page` (≥ 1) and `limit` (1–100). Invalid values return a `400` error.
2. **Calculate the offset:** `skip = (page - 1) * limit`.
3. **Run both queries in parallel** using `Promise.all`:
   - `prisma.product.findMany({ skip, take, where, orderBy })` — the page's products
   - `prisma.product.count({ where })` — total matching items
4. **Build metadata:** `totalPages = Math.ceil(total / limit)`, plus `hasNext` and `hasPrev`.
5. **Order by `createdAt` descending** (newest first) by default.
6. If the page is out of range, return `data: []` with correct metadata.

### Task 2 — React Pagination Component (`components/Pagination.jsx`)

- A **Previous** button, disabled on page 1.
- Up to **5 numbered page buttons**, centered around the current page
  (e.g. page 6 of 10 → `4 5 6 7 8`).
- A **Next** button, disabled on the last page.
- Text showing **"Page X of Y"** and **"Showing A–B of N total products"**.
- The **current page button is highlighted** in green.
- Clicking any control triggers a fetch of that page and updates the list.
- A **loading message** shows while a fetch is in progress.

### Task 3 — Infinite Scroll (`pages/ProductsScrollPage.jsx`)

- Fetches page 1 on mount.
- An **invisible sentinel `<div>`** sits at the bottom of the list.
- An `IntersectionObserver` watches the sentinel with `threshold: 0.1`.
- When the sentinel becomes visible **and** `hasMore` is true, it fetches the next page.
- New products are **appended** (never replace the existing list).
- Shows **"Loading more products..."** (with a spinner) while fetching.
- Shows **"You have reached the end."** when there are no more pages.
- **Prevents duplicate fetches** with a `loadingRef` guard.

### 🎁 Bonus — Sorting, Filtering & Search

- Sort dropdown: Newest first / Price / Name, plus an order dropdown (asc / desc).
- Category filter populated from the `/api/products/categories` endpoint.
- Search input that filters **server-side** by product name.
- When any filter/sort/search changes, the app **resets to page 1** and re-fetches.
- The backend applies the same filters to **both** `findMany` and `count`.

---

## 🧠 Key Concepts (Beginner Notes)

- **Pagination formula:** `skip = (page - 1) * limit`. Page 2 with `limit = 10`
  skips the first 10 items and takes items 11–20.
- **`Promise.all`:** lets the two database queries run at the same time instead
  of one after the other — faster responses.
- **The Vite proxy:** `vite.config.js` forwards `/api/*` to the backend, so the
  frontend can call `fetch("/api/products")` with no CORS headaches.
- **`useState`:** a value React remembers and re-renders when it changes.
- **`useEffect`:** code that runs after rendering (e.g. fetching data when the
  page loads, or when the `page` state changes).
- **Refs (`useRef`):** a box for values that never need to trigger a re-render
  but must always be up to date — perfect for the `IntersectionObserver` callback.
- **`IntersectionObserver`:** a browser API that tells you when an element
  scrolls into view, perfect for triggering "load more".
- **AbortController:** cancels out-of-date fetch requests so a fast clicker
  never sees a stale page of data.

---

## 🛠️ Troubleshooting

| Problem                              | Fix                                                          |
| ------------------------------------ | ------------------------------------------------------------ |
| Browser shows "Failed to load products" | Make sure the backend is running on port 5000 (`cd server && npm run dev`) |
| `Cannot find module ... generated/prisma` | Run `npm install` then `npm run prisma:migrate` in `server`  |
| No products in the database          | Run `cd server && npm run seed`                              |
| Port 5000 already in use             | Change `PORT` in `server/.env` and update the proxy in `client/vite.config.js` |

---

## 📝 Submission

Push this project to GitHub in a repository named `week-8-day-2-assignment`:

```bash
git init
git add .
git commit -m "Week 8 Day 2: Pagination & Infinite Scroll"
git branch -M main
git remote add origin https://github.com/<your-username>/week-8-day-2-assignment.git
git push -u origin main
```

> The `server/.gitignore` and `client/.gitignore` already exclude `node_modules`,
> `.env`, the generated Prisma client, and the SQLite database file — so your
> secrets and generated files won't be committed.
