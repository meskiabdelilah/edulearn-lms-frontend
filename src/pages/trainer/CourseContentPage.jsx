import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router";
import QueryState from "../../components/QueryState";
import { getModules, moduleKey } from "../../services/moduleService";
import { getResources, resourceKey } from "../../services/resourceService";
import ModuleForm from "./ModuleForm";
import ResourceForm from "./ResourceForm";

function ModuleResources({ moduleId }) {
  const [editing, setEditing] = useState(null);
  const resources = useQuery({
    queryKey: resourceKey(moduleId),
    queryFn: ({ signal }) => getResources(moduleId, signal),
  });

  return (
    <section>
      <QueryState query={resources} loading="Loading resources..." />
      {resources.isSuccess && (
        <>
          {resources.data.length === 0 && <p>No resources yet.</p>}
          <ul>
            {resources.data.map((resource) => (
              <li key={resource._id}>
                {resource.order}. {resource.title} ({resource.type}){" "}
                <button type="button" onClick={() => setEditing(resource)}>Edit Resource</button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setEditing("new")}>Add Resource</button>
          {editing && <ResourceForm key={editing._id ?? "new"} moduleId={moduleId}
            resource={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
        </>
      )}
    </section>
  );
}

function ResourcePanel({ moduleId }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Resources</summary>
      {open && <ModuleResources moduleId={moduleId} />}
    </details>
  );
}

export default function CourseContentPage() {
  const course = useOutletContext();
  const [editing, setEditing] = useState(null);
  const modules = useQuery({
    queryKey: moduleKey(course._id),
    queryFn: ({ signal }) => getModules(course._id, signal),
  });

  return (
    <main>
      <Link to={`/courses/${course._id}`}>Back to course</Link>
      <h2>Content for {course.title}</h2>
      <QueryState query={modules} loading="Loading modules..." />
      {modules.isSuccess && (
        <>
          <button type="button" onClick={() => setEditing("new")}>Add Module</button>
          {modules.data.length === 0 && <p>No modules yet.</p>}
          {editing && <ModuleForm key={editing._id ?? "new"} courseId={course._id}
            module={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
          <div className="course-list">
            {modules.data.map((module) => (
              <article className="course-card" key={module._id}>
                <h3>{module.order}. {module.title}</h3>
                <p>{module.description}</p>
                <button type="button" onClick={() => setEditing(module)}>Edit Module</button>
                <ResourcePanel moduleId={module._id} />
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
