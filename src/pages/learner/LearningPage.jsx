import { useRef, useState } from "react";
import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronRight, CircleHelp,
  CirclePlay, FileText, Link2, List, LockKeyhole, Trophy,
} from "lucide-react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router";
import QueryState from "../../components/shared/QueryState";
import { store } from "../../app/store";
import { selectSessionVersion } from "../../features/auth/authSelectors";
import { getProgress, completeResource, progressKey, refreshProgress } from "../../services/progressService";
import { markResourceComplete } from "../../utils/learningProgress";
import LearningResource from "./components/LearningResource";
import LearningQuiz from "./components/LearningQuiz";
import "./learner.css";

const resourceIcons = { video: CirclePlay, link: Link2, text: FileText, pdf: FileText };

function OutlineItem({ icon: Icon, title, status, selected, locked, pending, onClick }) {
  let StatusIcon = ChevronRight;
  if (locked) StatusIcon = LockKeyhole;
  else if (status) StatusIcon = CheckCircle2;
  return (
    <li>
      <button className="outline-item" type="button" disabled={locked || pending}
        aria-current={selected ? "step" : undefined}
        aria-label={status ? `${title} (${status})` : undefined} onClick={onClick}>
        <Icon size={17} aria-hidden="true" />
        <span>{title}</span>
        <StatusIcon className={status && !locked ? "learning-success" : undefined} size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

function CourseOutline({ modules, pending, activeResource, activeQuiz, onSelect }) {
  return (
    <nav className="course-outline" id="course-outline" aria-label="Course outline">
      <h2><List size={19} aria-hidden="true" /> Course outline</h2>
      {modules.map((module) => (
        <section className="outline-module" key={module._id}>
          <h3>{module.order}. {module.title}</h3>
          {module.locked && <p>Locked. Complete the earlier modules to continue.</p>}
          {module.completed && <p className="learning-success">Module completed</p>}
          <ul>
            {module.resources.map((resource) => (
              <OutlineItem key={resource._id} icon={resourceIcons[resource.type] ?? FileText}
                title={resource.title} status={resource.completed && "completed"}
                selected={activeResource?._id === resource._id}
                locked={module.locked} pending={pending} onClick={() => onSelect("resource", resource._id)} />
            ))}
            {module.quizzes.map((quiz) => (
              <OutlineItem key={quiz._id} icon={CircleHelp}
                title={quiz.title + (quiz.required ? " (required)" : "")}
                status={quiz.passed && "passed"} selected={activeQuiz?._id === module._id}
                locked={module.locked} pending={pending} onClick={() => onSelect("quiz", module._id)} />
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

function LearningContent({ courseId }) {
  const [selection, setSelection] = useState(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const reader = useRef(null);
  const version = useSelector(selectSessionVersion);
  const client = useQueryClient();
  const key = progressKey(courseId);
  const progress = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getProgress(courseId, signal),
  });
  const quizPending = useIsMutating({ mutationKey: ["quiz-attempt", courseId] }) > 0;
  const completion = useMutation({
    mutationFn: (id) => {
      if (version !== selectSessionVersion(store.getState())) throw new Error("The session changed.");
      return completeResource(id);
    },
    onMutate: async (id) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData(key);
      client.setQueryData(key, markResourceComplete(previous, id));
      return previous;
    },
    onError: (_error, _id, previous) => {
      if (previous) client.setQueryData(key, previous);
    },
    onSettled: () => refreshProgress(client, courseId),
  });

  if (!progress.isSuccess) return <QueryState query={progress} loading="Loading learning progress..." />;

  const snapshot = progress.data;
  const accessible = snapshot.modules.filter((module) => !module.locked);
  const resources = accessible.flatMap((module) => module.resources);
  const activeResource = selection?.type === "resource" && resources.find((resource) => resource._id === selection.id);
  const activeQuiz = selection?.type === "quiz" && accessible.find((module) => module._id === selection.id && module.quizzes.length > 0);
  const nextModule = accessible.find((module) => module.resources.some((item) => item._id === snapshot.nextResource?._id));
  const nextResource = nextModule && snapshot.nextResource;
  const nextQuiz = accessible.find((module) => module.quizzes.some((quiz) => quiz.required && !quiz.passed));
  const pending = completion.isPending || quizPending;
  const completed = snapshot.progress === 100;
  const showResume = nextResource && activeResource?._id !== nextResource._id;
  const showQuiz = !nextResource && nextQuiz && activeQuiz?._id !== nextQuiz._id;

  function selectLesson(type, id) {
    completion.reset();
    setOutlineOpen(false);
    setSelection({ type, id });
    reader.current.focus();
  }

  return (
    <>
      <div className="learning-heading">
        <h1>Learning</h1>
        <div className="learning-progress">
          <p aria-live="polite">Progress: {snapshot.progress}%</p>
          <progress aria-label="Course progress" max="100" value={snapshot.progress} />
        </div>
      </div>
      {snapshot.modules.length === 0 ? <p className="learning-empty">No modules available.</p> : (
        <div className="learning-workspace">
          <button type="button" className="outline-toggle secondary" aria-controls="course-outline"
            aria-expanded={outlineOpen} onClick={() => setOutlineOpen(!outlineOpen)}>
            <List size={18} aria-hidden="true" /> Course outline
            <ChevronDown size={18} aria-hidden="true" />
          </button>
          <CourseOutline modules={snapshot.modules} pending={pending}
            activeResource={activeResource} activeQuiz={activeQuiz} onSelect={selectLesson} />
          <section className="learning-reader" ref={reader} tabIndex={-1} aria-label="Lesson">
            {activeResource && <LearningResource key={activeResource._id} courseId={courseId}
              resource={activeResource} completion={completion} />}
            {activeQuiz && <LearningQuiz key={activeQuiz._id} courseId={courseId} moduleId={activeQuiz._id} />}
            {!activeResource && !activeQuiz && (
              <div className="reader-start">
                {completed ? <Trophy size={30} aria-hidden="true" /> : <BookOpen size={30} aria-hidden="true" />}
                {completed && <h2>Course complete</h2>}
                {(nextModule || nextQuiz) && <h2>{(nextModule ?? nextQuiz).title}</h2>}
                {!nextModule && !nextQuiz && <p>Select a lesson or quiz from the course outline.</p>}
              </div>
            )}
            {showResume && (
              <button type="button" className={activeQuiz ? "secondary" : undefined}
                disabled={pending} onClick={() => selectLesson("resource", nextResource._id)}>
                Resume: {nextResource.title} <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
            {showQuiz && (
              <button type="button" disabled={pending} onClick={() => selectLesson("quiz", nextQuiz._id)}>
                Resume with required quiz <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default function LearningPage() {
  const { id } = useParams();
  return (
    <main className="learning-page">
      <div className="learning-links">
        <Link to="/learner/courses"><ArrowLeft size={16} aria-hidden="true" /> Back to my learning</Link>
        <Link to={`/courses/${id}`}>Course details <ChevronRight size={16} aria-hidden="true" /></Link>
      </div>
      <LearningContent key={id} courseId={id} />
    </main>
  );
}
