export default function Pagination({ page, totalPages, onChange }) {
  if (page === 1 && totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1}>Previous</button>
      {" "}Page {page}{" "}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>Next</button>
    </nav>
  );
}
