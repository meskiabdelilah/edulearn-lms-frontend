import { useMutation } from "@tanstack/react-query";
import { downloadResource } from "../../services/resourceService";

export default function ResourceDownload({ resource }) {
  const download = useMutation({ mutationFn: () => downloadResource(resource) });

  return (
    <>
      <button type="button" disabled={download.isPending} onClick={() => download.mutate()}>
        {download.isPending ? "Downloading..." : "Download Resource"}
      </button>
      {download.isError && <p role="alert">{download.error.message}</p>}
    </>
  );
}
