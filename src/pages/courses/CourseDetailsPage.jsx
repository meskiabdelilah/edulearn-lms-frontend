import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router";
import { courseDetailOptions } from "../../services/courseService";
import CourseStatusActions from "../../components/CourseStatusActions";
import QueryState from "../../components/QueryState";
import EnrollmentActions from "../learner/EnrollmentActions";
import { selectToken, selectUser } from "../../features/auth/authSelectors";
import { canManageCourse, getAccountId } from "../../utils/coursePermissions";

export default function CourseDetailsPage() {
  const { id } = useParams();
  const user = useSelector(selectUser);
  const token = useSelector(selectToken);
  const query = useQuery(courseDetailOptions(id));

  if (query.error?.status === 404) return <Navigate to="/404" replace />;
  if (query.error?.status === 403) return <Navigate to="/403" replace />;
  if (!query.isSuccess) return <main><QueryState query={query} loading="Loading course..." /></main>;

  const course = query.data;
  return (
    <main>
      <div className="course-details">
        <Link to="/courses">Back to courses</Link>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <p>Category: {course.category}</p>
        <p>Level: {course.level}</p>
        {canManageCourse(user, getAccountId(token), course) && (
          <>
            <nav className="list-controls" aria-label="Course management">
              <Link to={`/courses/${id}/edit`}>Edit Course</Link>
              <Link to={`/courses/${id}/content`}>Manage Content</Link>
              <Link to={`/courses/${id}/learners`}>Learner Progress</Link>
            </nav>
            <CourseStatusActions course={course} />
          </>
        )}
        {user?.role === "learner" && <EnrollmentActions key={id} id={id} />}
      </div>
    </main>
  );
}
