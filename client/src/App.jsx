// App.jsx
// ============================================================
// The top-level component.
// It sets up the routes for our two views:
//   /                 -> paginated product list (page numbers)
//   /products/scroll  -> infinite scroll product list
// ============================================================

import { Routes, Route, Link } from 'react-router-dom';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductsScrollPage from './pages/ProductsScrollPage.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple navigation bar shown on every page */}
      <header className="border-b border-gray-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold text-emerald-600">
            DukaFresh
          </Link>
          <div className="flex gap-3 text-sm font-medium">
            <Link to="/" className="text-gray-700 hover:text-emerald-600">
              Pagination
            </Link>
            <Link
              to="/products/scroll"
              className="text-gray-700 hover:text-emerald-600"
            >
              Infinite Scroll
            </Link>
          </div>
        </nav>
      </header>

      {/* The route the user is currently on renders inside <Routes> */}
      <Routes>
        <Route path="/" element={<ProductsPage />} />
        <Route path="/products/scroll" element={<ProductsScrollPage />} />
      </Routes>
    </div>
  );
}
