import { useMutation, useQuery } from "@tanstack/react-query";
import QueryState from "../../components/QueryState";
import { contentKey, downloadResource, getResourceContent } from "../../services/resourceService";

export default function LearningResource({ courseId, resource, completion }) {
  const query = useQuery({
    queryKey: contentKey(courseId, resource._id),
    queryFn: ({ signal }) => getResourceContent(resource._id, signal),
  });
  const download = useMutation({ mutationFn: () => downloadResource(resource) });
  if (!query.isSuccess) return <QueryState query={query} loading="Loading resource..." />;

  const { title, content, type, url } = query.data;
  const externalUrl = URL.canParse(url) && ["http:", "https:"].includes(new URL(url).protocol);
  return (
    <section className="course-card">
      <h3>{title}</h3>
      {content && <p className="resource-text">{content}</p>}
      {externalUrl && <p><a href={url} target="_blank" rel="noreferrer">Open Resource</a></p>}
      {!externalUrl && ["pdf", "video"].includes(type) && (
        <button type="button" disabled={download.isPending} onClick={() => download.mutate()}>
          {download.isPending ? "Downloading..." : "Download Resource"}
        </button>
      )}
      {download.isError && <p role="alert">{download.error.message}</p>}
      {completion.isError && <p role="alert">{completion.error.message}</p>}
      <button type="button" disabled={completion.isPending || resource.completed}
        onClick={() => completion.mutate(resource._id)}>
        {resource.completed ? "Completed" : completion.isPending ? "Saving..." : "Mark Complete"}
      </button>
    </section>
  );
}
