import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BookOpen, ChartNoAxesColumnIncreasing } from "lucide-react";
import { Link } from "react-router";
import { courseDetailOptions, courseKeys, getCourses } from "../../../services/courseService";
import CourseCover from "../../../components/courses/CourseCover";
import Pagination from "../../../components/shared/Pagination";
import QueryState from "../../../components/shared/QueryState";
import "../courses.css";

function CourseCard({ course, showStatus }) {
  const client = useQueryClient();
  const prefetch = () => client.prefetchQuery(courseDetailOptions(course._id));
  return (
    <article className="course-card">
      <CourseCover course={course} />
      {showStatus && <span className={`course-status ${course.status}`}>Status: {course.status}</span>}
      <div className="course-summary">
        <div className="course-meta">
          <span>{course.category}</span>
          {course.level && <span><ChartNoAxesColumnIncreasing size={17} /> {course.level}</span>}
        </div>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <Link to={`/courses/${course._id}`} onFocus={prefetch} onMouseEnter={prefetch}>
          View Details <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
}

export default function CourseGrid({ type, page = 1, filters, onPageChange, limit }) {
  const params = { page, ...filters };
  const courses = useQuery({
    queryKey: courseKeys.list(type, params),
    queryFn: ({ signal }) => getCourses(type, params, signal),
  });

  if (!courses.isSuccess) return <QueryState query={courses} loading="Loading courses..." />;
  const { data, totalPages } = courses.data;
  return (
    <>
      {data.length === 0 ? (
        <div className="query-state empty-courses">
          <BookOpen size={35} />
          <p>No courses available.</p>
        </div>
      ) : (
        <div className="course-list">
          {data.slice(0, limit).map((course) => (
            <CourseCard key={course._id} course={course} showStatus={type !== "public"} />
          ))}
        </div>
      )}
      {onPageChange && <Pagination page={page} totalPages={totalPages ?? 1} onChange={onPageChange} />}
    </>
  );
}
