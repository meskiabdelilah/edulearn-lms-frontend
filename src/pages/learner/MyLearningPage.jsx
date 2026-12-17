import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import Pagination from "../../components/Pagination";
import QueryState from "../../components/QueryState";
import { enrollmentKeys, getEnrollments } from "../../services/enrollmentService";

export default function MyLearningPage() {
  const [page, setPage] = useState(1);
  const enrollments = useQuery({
    queryKey: enrollmentKeys.list(page),
    queryFn: ({ signal }) => getEnrollments(page, signal),
  });

  return (
    <main>
      <h2>My Learning</h2>
      <QueryState query={enrollments} loading="Loading enrollments..." />
      {enrollments.isSuccess && (
        <>
          {enrollments.data.data.length === 0 && <p>No active enrollments. <Link to="/courses">Browse courses</Link></p>}
          <div className="course-list">
            {enrollments.data.data.map(({ _id, courseId: course, progress }) => (
              <article key={_id} className="course-card">
                {(!course || course.unavailable) ? (
                  <h3>Course currently unavailable</h3>
                ) : (
                  <>
                    <h3>{course.title}</h3>
                    <p>Progress: {progress}%</p>
                    <Link to={`/learner/courses/${course._id}`}>Continue Learning</Link>
                  </>
                )}
              </article>
            ))}
          </div>
          <Pagination page={page} totalPages={enrollments.data.totalPages} onChange={setPage} />
        </>
      )}
    </main>
  );
}
