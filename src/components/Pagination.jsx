// Previous / Next buttons for the {items, total, page, limit} page format.
// The parent owns the page number; this component only reports clicks.
export default function Pagination({ page, limit, total, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // One page or fewer: nothing to show
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="rounded-full border border-plum/30 bg-white px-4 py-1.5 hover:bg-lavender-alt disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-sm text-muted">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="rounded-full border border-plum/30 bg-white px-4 py-1.5 hover:bg-lavender-alt disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}