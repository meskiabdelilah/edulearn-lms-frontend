import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router";
import QueryState from "../../components/QueryState";
import Pagination from "../../components/Pagination";
import { getLearnerProgress, getLearners, learnerProgressKey, learnersKey } from "../../services/trainerService";

function LearnerProgress({ courseId, learnerId }) {
  const progress = useQuery({
    queryKey: learnerProgressKey(courseId, learnerId),
    queryFn: ({ signal }) => getLearnerProgress(courseId, learnerId, signal),
  });
  if (!progress.isSuccess) return <QueryState query={progress} />;
  return (
    <div>
      <p>Resources completed: {progress.data.completedCount} / {progress.data.totalResources}</p>
      {progress.data.completedResources.length > 0 && (
        <ul>
          {progress.data.completedResources.map((entry) =>
            <li key={entry._id}>{entry.resource?.title ?? "Unavailable resource"}</li>)}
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
    <main>
      <Link to={`/courses/${course._id}`}>Back to course</Link>
      <h2>Learner Progress · {course.title}</h2>
      <QueryState query={learners} loading="Loading learners..." />
      {learners.isSuccess && (
        <>
          {learners.data.data.length === 0 && <p>No active enrollments.</p>}
          <div className="course-list">
            {learners.data.data.map(({ _id, learner, progress }) => (
              <article className="course-card" key={_id}>
                <h3>{learner?.fullName ?? "Unavailable account"}</h3>
                {learner && <p>{learner.email}</p>}
                <p>Progress: {progress}%</p>
                {learner && (
                  <button type="button" onClick={() => setSelected(selected === learner._id ? null : learner._id)}>
                    {selected === learner._id ? "Hide Progress Details" : "Progress Details"}
                  </button>
                )}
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
