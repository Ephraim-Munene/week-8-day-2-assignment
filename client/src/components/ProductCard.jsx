// ProductCard.jsx
// ============================================================
// A reusable card that displays one product.
// Both the pagination page and the infinite scroll page use
// this component, so we only write the layout once.
// ============================================================

/**
 * Format a price in Kenyan Shillings nicely.
 * e.g. 1250 -> "KSh 1,250"
 * (The .toLocaleString() part adds the thousands separators.)
 */
function formatPrice(price) {
  return `KSh ${Number(price).toLocaleString()}`;
}

export default function ProductCard({ product }) {
  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      {/* Product name */}
      <h3 className="text-lg font-bold text-gray-900">{product.name}</h3>

      {/* Category badge */}
      <span className="mt-1 w-fit rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-700">
        {product.category}
      </span>

      {/* Description */}
      <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-600">
        {product.description}
      </p>

      {/* Price */}
      <p className="mt-4 text-xl font-extrabold text-emerald-600">
        {formatPrice(product.price)}
      </p>
    </div>
  );
}
