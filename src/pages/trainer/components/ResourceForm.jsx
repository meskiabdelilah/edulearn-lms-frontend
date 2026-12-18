import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resourceKey, saveResource, uploadResource } from "../../../services/resourceService";

export default function ResourceForm({ moduleId, resource, onClose }) {
  const [fields, setFields] = useState({
    title: resource?.title ?? "",
    type: resource?.type ?? "text",
    order: resource?.order ?? 1,
    url: resource?.url ?? "",
    content: resource?.content ?? "",
  });
  const [source, setSource] = useState("url");
  const [file, setFile] = useState(null);
  const client = useQueryClient();
  const canUpload = !resource && ["pdf", "video"].includes(fields.type);
  const isUpload = canUpload && source === "file";
  const needsContent = !resource || resource.type !== fields.type;
  const save = useMutation({
    mutationFn: (values) => {
      if (isUpload) return uploadResource(moduleId, values, file);
      return saveResource(moduleId, resource?._id, values);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: resourceKey(moduleId) }),
  });

  function change(event) {
    const { name, value } = event.target;
    setFields((previous) => ({ ...previous, [name]: value }));
    if (name === "type") {
      setSource("url");
      setFile(null);
    }
  }

  function submit(event) {
    event.preventDefault();
    const values = { ...fields, order: Number(fields.order) };
    if (fields.type === "text") delete values.url;
    else delete values.content;
    save.mutate(values, { onSuccess: onClose });
  }

  return (
    <form onSubmit={submit} className="trainer-form">
      <h3>{resource ? "Edit Resource" : "Add Resource"}</h3>
      <fieldset disabled={save.isPending}>
        <label className="form-group">
          Resource title <input name="title" value={fields.title} onChange={change} required />
        </label>
        <label className="form-group">
          Type
          <select name="type" value={fields.type} onChange={change}>
            <option value="text">Text</option>
            <option value="link">Link</option>
            <option value="pdf">PDF</option>
            <option value="video">Video</option>
          </select>
        </label>
        <label className="form-group">
          Order <input name="order" type="number" min="1" step="1" value={fields.order} onChange={change} required />
        </label>
        {canUpload && (
          <label className="form-group">
            Source
            <select value={source} onChange={(event) => { setSource(event.target.value); setFile(null); }}>
              <option value="url">External URL</option>
              <option value="file">Upload file</option>
            </select>
          </label>
        )}
        {fields.type === "text" && (
          <label className="form-group">Content <textarea name="content" value={fields.content} onChange={change} required={needsContent} /></label>
        )}
        {fields.type !== "text" && !isUpload && (
          <label className="form-group">
            URL <input name="url" type="url" value={fields.url} onChange={change}
              required={needsContent} />
          </label>
        )}
        {isUpload && (
          <label className="form-group">
            File (max. 5 MiB)
            <input type="file" accept={fields.type === "pdf" ? "application/pdf" : "video/mp4"}
              onChange={(event) => {
                const input = event.target;
                const selected = input.files[0];
                input.setCustomValidity(selected?.size > 5 * 1024 * 1024 ? "Maximum file size is 5 MiB." : "");
                setFile(selected ?? null);
              }} required />
          </label>
        )}
        {save.isError && <p role="alert">{save.error.message}</p>}
        <div className="trainer-actions">
          <button>{save.isPending ? "Saving..." : "Save Resource"}</button>
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
