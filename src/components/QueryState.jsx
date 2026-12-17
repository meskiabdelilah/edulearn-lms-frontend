export default function QueryState({ query, loading = "Loading..." }) {
  if (query.isPending) return <p role="status">{loading}</p>;
  if (!query.isError) return null;
  return (
    <div>
      <p role="alert">{query.error.message}</p>
      <button type="button" disabled={query.isFetching} onClick={() => query.refetch()}>Retry</button>
    </div>
  );
}
