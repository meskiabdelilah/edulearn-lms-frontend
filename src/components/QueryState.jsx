import { CircleAlert, RotateCw } from "lucide-react";

export default function QueryState({ query, loading = "Loading..." }) {
  if (query.isPending) return <p className="query-state" role="status">{loading}</p>;
  if (!query.isError) return null;
  return (
    <div className="query-state">
      <CircleAlert size={28} />
      <p role="alert">{query.error.message}</p>
      <button className="secondary" type="button" disabled={query.isFetching} onClick={() => query.refetch()}>
        <RotateCw size={16} /> Retry
      </button>
    </div>
  );
}
