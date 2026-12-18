import { useState } from "react";
import { Save } from "lucide-react";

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
        <label className="form-group">
          Title <input name="title" placeholder="Course title" value={fields.title} onChange={change} required />
        </label>
        <label className="form-group">
          Description
          <textarea name="description" rows={5} placeholder="What will learners be able to do after this course?"
            value={fields.description} onChange={change} required />
        </label>
        <div className="course-fields">
          <label className="form-group">
            Category <input name="category" placeholder="e.g. Design" value={fields.category} onChange={change} required />
          </label>
          <label className="form-group">
            Level
            <select name="level" value={fields.level} onChange={change}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
        </div>
        {mutation.isError && <p role="alert">{mutation.error.message}</p>}
        <button><Save size={17} /> {mutation.isPending ? "Saving..." : submitLabel}</button>
      </fieldset>
    </form>
  );
}
