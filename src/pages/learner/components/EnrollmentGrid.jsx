import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, LockKeyhole } from "lucide-react";
import { Link } from "react-router";
import CourseCover from "../../../components/courses/CourseCover";
import Pagination from "../../../components/shared/Pagination";
import QueryState from "../../../components/shared/QueryState";
import { enrollmentKeys, getEnrollments } from "../../../services/enrollmentService";
import "../learner.css";

function EnrolledCourse({ course, progress }) {
  if (!course || course.unavailable) {
    return (
      <article className="enrolled-course unavailable-course">
        <LockKeyhole size={28} aria-hidden="true" />
        <h2>Course currently unavailable</h2>
      </article>
    );
  }

  return (
    <article className="enrolled-course">
      <CourseCover course={course} />
      <div className="enrolled-course-body">
        {course.category && <span className="enrolled-category">{course.category}</span>}
        <h2>{course.title}</h2>
        <div className="learning-progress">
          <p>Progress: {progress}%</p>
          <progress aria-label={`Progress in ${course.title}`} max="100" value={progress} />
        </div>
        <Link className="button secondary" to={`/learner/courses/${course._id}`}>
          {progress === 100 ? "Review Course" : "Continue Learning"} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default function EnrollmentGrid({ page = 1, onPageChange, limit }) {
  const enrollments = useQuery({
    queryKey: enrollmentKeys.list(page),
    queryFn: ({ signal }) => getEnrollments(page, signal),
  });

  if (!enrollments.isSuccess) return <QueryState query={enrollments} loading="Loading enrollments..." />;
  const { data, totalPages } = enrollments.data;
  return (
    <>
      {data.length === 0 ? (
        <div className="learning-empty">
          <BookOpen size={36} aria-hidden="true" />
          <h2>No active enrollments.</h2>
          <p>Choose a course to start learning and track your progress here.</p>
        </div>
      ) : (
        <div className="course-list">
          {data.slice(0, limit).map(({ _id, courseId: course, progress }) => (
            <EnrolledCourse key={_id} course={course} progress={progress} />
          ))}
        </div>
      )}
      {onPageChange && <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />}
    </>
  );
}
