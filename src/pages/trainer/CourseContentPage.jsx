import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router";
import { ArrowLeft, BookOpen, ChevronDown, File, FileText, Folder, Link2, Pencil, Plus, Video } from "lucide-react";
import ResourceDownload from "../../components/shared/ResourceDownload";
import QuizPanel from "./components/QuizPanel";
import QueryState from "../../components/shared/QueryState";
import { getModules, moduleKey } from "../../services/moduleService";
import { getResources, resourceKey } from "../../services/resourceService";
import ModuleForm from "./components/ModuleForm";
import ResourceForm from "./components/ResourceForm";
import "./trainer.css";

const resourceIcons = { pdf: File, text: FileText, video: Video, link: Link2 };

function ResourceRow({ resource, moduleId, editing, setEditing }) {
  const Icon = resourceIcons[resource.type] ?? File;
  if (editing === resource._id) {
    return (
      <li>
        <ResourceForm moduleId={moduleId} resource={resource} onClose={() => setEditing(null)} />
      </li>
    );
  }
  return (
    <li>
      <span className="resource-label">
        <Icon size={17} aria-hidden="true" />
        {resource.order}. {resource.title} ({resource.type})
      </span>
      <div className="trainer-actions">
        <button type="button" className="secondary" disabled={Boolean(editing)} onClick={() => setEditing(resource._id)}>
          <Pencil size={15} aria-hidden="true" /> Edit Resource
        </button>
        {!resource.url && ["pdf", "video"].includes(resource.type) && (
          <ResourceDownload resource={resource} />
        )}
      </div>
    </li>
  );
}

function ModuleResources({ moduleId }) {
  const [editing, setEditing] = useState(null);
  const resources = useQuery({
    queryKey: resourceKey(moduleId),
    queryFn: ({ signal }) => getResources(moduleId, signal),
  });

  return (
    <section className="module-panel">
      <QueryState query={resources} loading="Loading resources..." />
      {resources.isSuccess && (
        <>
          {resources.data.length === 0 && <p>No resources yet.</p>}
          <ul className="resource-rows">
            {resources.data.map((resource) => (
              <ResourceRow key={resource._id} resource={resource} moduleId={moduleId}
                editing={editing} setEditing={setEditing} />
            ))}
          </ul>
          {!editing && (
            <button type="button" className="secondary" onClick={() => setEditing("new")}>
              <Plus size={17} aria-hidden="true" /> Add Resource
            </button>
          )}
          {editing === "new" && <ResourceForm moduleId={moduleId} onClose={() => setEditing(null)} />}
        </>
      )}
    </section>
  );
}

function ResourcePanel({ moduleId }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <Folder size={18} aria-hidden="true" /> Resources
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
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
    <main className="trainer-page">
      <Link className="trainer-back" to={`/courses/${course._id}`}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to course
      </Link>
      <div className="trainer-title">
        <h1>Content for {course.title}</h1>
        {modules.isSuccess && (
          <button type="button" disabled={Boolean(editing)} onClick={() => setEditing("new")}>
            <Plus size={18} aria-hidden="true" /> Add Module
          </button>
        )}
      </div>
      <QueryState query={modules} loading="Loading modules..." />
      {modules.isSuccess && (
        <>
          {editing === "new" && <ModuleForm courseId={course._id} onClose={() => setEditing(null)} />}
          {modules.data.length === 0 && !editing && (
            <p className="trainer-empty"><BookOpen size={28} aria-hidden="true" /> No modules yet.</p>
          )}
          <div className="trainer-modules">
            {modules.data.map((module) => (
              <article className="trainer-module" key={module._id}>
                <div className="module-title">
                  <span className="trainer-icon"><BookOpen size={21} aria-hidden="true" /></span>
                  <div>
                    <h2>{module.order}. {module.title}</h2>
                    {module.description && <p>{module.description}</p>}
                  </div>
                  <button type="button" className="secondary" disabled={Boolean(editing)} onClick={() => setEditing(module._id)}>
                    <Pencil size={15} aria-hidden="true" /> Edit Module
                  </button>
                </div>
                {editing === module._id && (
                  <ModuleForm courseId={course._id} module={module} onClose={() => setEditing(null)} />
                )}
                <ResourcePanel moduleId={module._id} />
                <QuizPanel courseId={course._id} moduleId={module._id} />
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
