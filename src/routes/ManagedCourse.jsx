import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useParams } from "react-router";
import { selectUser, selectToken } from "../features/auth/authSelectors";
import { courseDetailOptions } from "../services/courseService";
import { canManageCourse, getAccountId } from "../utils/coursePermissions";
import QueryState from "../components/shared/QueryState";

export default function ManagedCourse() {
  const { id } = useParams();
  const user = useSelector(selectUser);
  const token = useSelector(selectToken);
  const course = useQuery(courseDetailOptions(id));

  if (course.error?.status === 404) return <Navigate to="/404" replace />;
  if (course.error?.status === 403) return <Navigate to="/403" replace />;
  if (!course.isSuccess) return <main><QueryState query={course} loading="Loading course..." /></main>;
  if (!canManageCourse(user, getAccountId(token), course.data)) return <Navigate to="/403" replace />;
  return <Outlet key={id} context={course.data} />;
}
