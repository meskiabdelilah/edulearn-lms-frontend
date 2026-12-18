import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moduleKey, saveModule } from "../../../services/moduleService";

export default function ModuleForm({ courseId, module, onClose }) {
  const [fields, setFields] = useState({
    title: module?.title ?? "",
    description: module?.description ?? "",
    order: module?.order ?? 1,
  });
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (values) => saveModule(courseId, module?._id, values),
    onSuccess: () => client.invalidateQueries({ queryKey: moduleKey(courseId) }),
  });

  function change(event) {
    const { name, value } = event.target;
    setFields((previous) => ({ ...previous, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    save.mutate({ ...fields, order: Number(fields.order) }, { onSuccess: onClose });
  }

  return (
    <form onSubmit={submit} className="trainer-form">
      <h2>{module ? "Edit Module" : "Add Module"}</h2>
      <fieldset disabled={save.isPending}>
        <label className="form-group">Module title <input name="title" value={fields.title} onChange={change} required /></label>
        <label className="form-group">Description <textarea name="description" value={fields.description} onChange={change} /></label>
        <label className="form-group">
          Order <input name="order" type="number" min="1" step="1" value={fields.order} onChange={change} required />
        </label>
        {save.isError && <p role="alert">{save.error.message}</p>}
        <div className="trainer-actions">
          <button>{save.isPending ? "Saving..." : "Save Module"}</button>
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
