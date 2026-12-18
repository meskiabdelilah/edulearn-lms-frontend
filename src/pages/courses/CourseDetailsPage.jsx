import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router";
import { ArrowLeft, ArrowRight, BookOpen, ChartNoAxesColumnIncreasing, Pencil, Users } from "lucide-react";
import { courseDetailOptions } from "../../services/courseService";
import CourseCover from "../../components/courses/CourseCover";
import CourseStatusActions from "../../components/courses/CourseStatusActions";
import QueryState from "../../components/shared/QueryState";
import EnrollmentActions from "../learner/components/EnrollmentActions";
import { selectToken, selectUser } from "../../features/auth/authSelectors";
import { canManageCourse, getAccountId } from "../../utils/coursePermissions";
import "./courses.css";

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
      <Link className="course-back" to="/courses"><ArrowLeft size={17} /> Back to courses</Link>
      <article className="course-details">
        <div>
          <div className="course-meta">
            <span>{course.category}</span>
            {course.level && <span><ChartNoAxesColumnIncreasing size={18} /> {course.level}</span>}
          </div>
          <h1>{course.title}</h1>
          <p className="course-description">{course.description}</p>
          {!user && (
            <Link className="button sign-in-to-enroll" to="/login" state={{ from: `/courses/${id}` }}>
              Sign in to enroll <ArrowRight size={18} />
            </Link>
          )}
          {user?.role === "learner" && <EnrollmentActions key={id} id={id} />}
        </div>
        <CourseCover course={course} />
        {canManageCourse(user, getAccountId(token), course) && (
          <div className="course-management">
            <nav className="list-controls" aria-label="Course management">
              <Link className="button" to={`/courses/${id}/content`}><BookOpen size={17} /> Manage Content</Link>
              <Link className="button secondary" to={`/courses/${id}/edit`}><Pencil size={16} /> Edit Course</Link>
              <Link className="button secondary" to={`/courses/${id}/learners`}><Users size={17} /> Learner Progress</Link>
            </nav>
            <CourseStatusActions course={course} />
          </div>
        )}
      </article>
    </main>
  );
}
