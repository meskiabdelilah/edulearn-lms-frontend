import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink } from "lucide-react";
import ResourceDownload from "../../../components/shared/ResourceDownload";
import QueryState from "../../../components/shared/QueryState";
import { contentKey, getResourceContent } from "../../../services/resourceService";

export default function LearningResource({ courseId, resource, completion }) {
  const query = useQuery({
    queryKey: contentKey(courseId, resource._id),
    queryFn: ({ signal }) => getResourceContent(resource._id, signal),
  });
  if (!query.isSuccess) return <QueryState query={query} loading="Loading resource..." />;

  const { title, content, type, url } = query.data;
  const externalUrl = URL.canParse(url) && ["http:", "https:"].includes(new URL(url).protocol);
  let action = "Mark Complete";
  if (resource.completed) action = "Completed";
  else if (completion.isPending) action = "Saving...";
  return (
    <section className="reader-resource">
      <span className="lesson-type">{type}</span>
      <h2>{title}</h2>
      {content && <p className="resource-text">{content}</p>}
      {externalUrl && (
        <a className="button secondary" href={url} target="_blank" rel="noreferrer">
          Open Resource <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {!externalUrl && ["pdf", "video"].includes(type) && (
        <ResourceDownload resource={resource} />
      )}
      {completion.isError && <p role="alert">{completion.error.message}</p>}
      <div className="reader-finish">
        <button type="button" disabled={completion.isPending || resource.completed}
          className={resource.completed ? "resource-complete" : undefined}
          onClick={() => completion.mutate(resource._id)}>
          <CheckCircle2 size={17} aria-hidden="true" /> {action}
        </button>
      </div>
    </section>
  );
}
