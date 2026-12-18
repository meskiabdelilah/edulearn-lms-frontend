import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router";
import { ArrowLeft, ChevronDown, CircleCheck, UserRound, UsersRound } from "lucide-react";
import QueryState from "../../components/shared/QueryState";
import Pagination from "../../components/shared/Pagination";
import { getLearnerProgress, getLearners, learnerProgressKey, learnersKey } from "../../services/trainerService";
import "./trainer.css";

function LearnerProgress({ courseId, learnerId }) {
  const progress = useQuery({
    queryKey: learnerProgressKey(courseId, learnerId),
    queryFn: ({ signal }) => getLearnerProgress(courseId, learnerId, signal),
  });
  if (!progress.isSuccess) return <QueryState query={progress} />;
  return (
    <div className="learner-completion">
      <p>Resources completed: {progress.data.completedCount} / {progress.data.totalResources}</p>
      {progress.data.completedResources.length > 0 && (
        <ul>
          {progress.data.completedResources.map((entry) =>
            <li key={entry._id}>
              <CircleCheck size={16} aria-hidden="true" />
              {entry.resource?.title ?? "Unavailable resource"}
            </li>)}
        </ul>
      )}
    </div>
  );
}

export default function CourseLearnersPage() {
  const course = useOutletContext();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const learners = useQuery({
    queryKey: learnersKey(course._id, page),
    queryFn: ({ signal }) => getLearners(course._id, page, signal),
  });

  return (
    <main className="trainer-page">
      <Link className="trainer-back" to={`/courses/${course._id}`}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to course
      </Link>
      <h1>Learner Progress · {course.title}</h1>
      <QueryState query={learners} loading="Loading learners..." />
      {learners.isSuccess && (
        <>
          {learners.data.data.length === 0 && (
            <p className="trainer-empty"><UsersRound size={28} aria-hidden="true" /> No active enrollments.</p>
          )}
          <div className="trainer-modules">
            {learners.data.data.map(({ _id, learner, progress }) => (
              <article className="trainer-module" key={_id}>
                <div className="learner-record">
                  <span className="trainer-icon"><UserRound size={21} aria-hidden="true" /></span>
                  <div>
                    <h2>{learner?.fullName ?? "Unavailable account"}</h2>
                    {learner && <p>{learner.email}</p>}
                  </div>
                  <div className="learner-meter">
                    <p>Progress: {progress}%</p>
                    <progress aria-label="Course progress" value={progress} max="100" />
                  </div>
                  {learner && (
                    <button type="button" className="secondary" aria-expanded={selected === learner._id}
                      onClick={() => setSelected(selected === learner._id ? null : learner._id)}>
                      {selected === learner._id ? "Hide Progress Details" : "Progress Details"}
                      <ChevronDown size={17} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {learner && selected === learner._id && <LearnerProgress courseId={course._id} learnerId={learner._id} />}
              </article>
            ))}
          </div>
          <Pagination page={page} totalPages={learners.data.totalPages ?? 1}
            onChange={(next) => { setPage(next); setSelected(null); }} />
        </>
      )}
    </main>
  );
}
