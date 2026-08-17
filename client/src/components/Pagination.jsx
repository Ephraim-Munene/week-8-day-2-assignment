// Pagination.jsx
// ============================================================
// Reusable pagination controls: Previous / numbered pages / Next.
// The numbered buttons always show up to 5 page numbers "centered"
// around the current page (where possible).
//
// Examples (10 total pages):
//   page 1  -> [Prev] 1 2 3 4 5        [Next]
//   page 6  -> [Prev] 4 5 6 7 8        [Next]
//   page 10 -> [Prev] 6 7 8 9 10       [Next]
// ============================================================

/**
 * Work out which page numbers to show in the button row.
 *
 * @param {number} currentPage - the page the user is on now
 * @param {number} totalPages  - how many pages exist in total
 * @returns {number[]} an array of page numbers to render as buttons
 */
function getPageNumbers(currentPage, totalPages) {
  // We want to show at most 5 numbers, centered on the current page.
  const visible = 5;

  // Start 2 pages before the current one (e.g. page 6 -> start at 4).
  // Math.max keeps the start at 1 when we are near the beginning.
  let start = Math.max(1, currentPage - 2);

  // Make sure the last number never exceeds totalPages.
  // If it does, shift the whole window backwards.
  let end = Math.min(totalPages, start + visible - 1);
  start = Math.max(1, end - visible + 1);

  // Build the array [start, start+1, ..., end].
  const pages = [];
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  return pages;
}

export default function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
}) {
  // If there is only one page (or zero), there is nothing to paginate.
  if (totalPages <= 1) return null;

  // The page numbers we will render as buttons.
  const pageNumbers = getPageNumbers(page, totalPages);

  // "Showing Z of N total products" - the Z on the last page may be less
  // than page * limit if there aren't enough products to fill the page.
  const showingFrom = (page - 1) * limit + 1;
  const showingTo = Math.min(page * limit, total);

  // Shared button styling (Tailwind utility classes).
  const baseButton =
    'px-4 py-2 text-sm font-medium rounded-lg border transition disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="flex flex-col items-center gap-4">
      {/* "Page X of Y" and "Showing Z of N" text */}
      <p className="text-sm text-gray-600">
        Page <span className="font-semibold text-gray-900">{page}</span> of{' '}
        <span className="font-semibold text-gray-900">{totalPages}</span>
        {'  •  '}
        Showing <span className="font-semibold text-gray-900">{showingFrom}</span>–
        {showingTo} of{' '}
        <span className="font-semibold text-gray-900">{total}</span> products
      </p>

      {/* The buttons */}
      <div className="flex items-center gap-2">
        {/* Previous - disabled when we are on the very first page */}
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={`${baseButton} bg-white text-gray-700 border-gray-300 hover:bg-gray-50`}
        >
          ← Previous
        </button>

        {/* One button for each page number */}
        {pageNumbers.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            // Highlight the current page with a different background.
            className={`${baseButton} ${
              p === page
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {p}
          </button>
        ))}

        {/* Next - disabled when we are on the last page */}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={`${baseButton} bg-white text-gray-700 border-gray-300 hover:bg-gray-50`}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
