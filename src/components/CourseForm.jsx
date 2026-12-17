import { useState } from "react";

export default function CourseForm({ course, mutation, submitLabel, onSubmit = mutation.mutate, disabled = false }) {
  const [fields, setFields] = useState({
    title: course?.title ?? "",
    description: course?.description ?? "",
    category: course?.category ?? "",
    level: course?.level ?? "beginner",
  });

  function change(event) {
    const { name, value } = event.target;
    setFields((previous) => ({ ...previous, [name]: value }));
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(fields); }}>
      <fieldset disabled={disabled || mutation.isPending}>
        <label className="form-group">Title <input name="title" value={fields.title} onChange={change} required /></label>
        <label className="form-group">
          Description <textarea name="description" rows={4} value={fields.description} onChange={change} required />
        </label>
        <label className="form-group">
          Category <input name="category" value={fields.category} onChange={change} required />
        </label>
        <label className="form-group">
          Level
          <select name="level" value={fields.level} onChange={change}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        {mutation.isError && <p role="alert">{mutation.error.message}</p>}
        <button>{mutation.isPending ? "Saving..." : submitLabel}</button>
      </fieldset>
    </form>
  );
}
