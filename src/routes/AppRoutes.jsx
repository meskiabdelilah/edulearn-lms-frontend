import { Route, Routes } from "react-router";

import MainLayout from "../layouts/MainLayout";

import ProtectedRoute from "./ProtectedRoute";
import RoleGuard from "./RoleGuard";
import ManagedCourse from "./ManagedCourse";

import LoginPage from "../pages/auth/LoginPage";
import ErrorPage from "../pages/errors/ErrorPage";
import Dashboard from "../pages/Dashboard";

import CourseListPage from "../pages/courses/CourseListPage";
import CourseDetailsPage from "../pages/courses/CourseDetailsPage";
import CreateCoursePage from "../pages/courses/CreateCoursePage";
import EditCoursePage from "../pages/courses/EditCoursePage";
import MyCoursesPage from "../pages/courses/MyCoursesPage";

import UsersPage from "../pages/admin/UsersPage";
import EditUserPage from "../pages/admin/EditUserPage";

import CourseContentPage from "../pages/trainer/CourseContentPage";
import CourseLearnersPage from "../pages/trainer/CourseLearnersPage";

import MyLearningPage from "../pages/learner/MyLearningPage";
import LearningPage from "../pages/learner/LearningPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />

      <Route element={<MainLayout />}>

        {/* Public routes */}
        <Route path="courses" element={<CourseListPage />} />
        <Route path="courses/:id" element={<CourseDetailsPage />} />

        {/* Error routes */}
        <Route path="403" element={<ErrorPage title="Access denied" />} />
        <Route path="404" element={<ErrorPage title="Page not found" />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>

          <Route index element={<Dashboard />} />

          {/* Admin and Trainer */}
          <Route element={<RoleGuard roles={["admin", "trainer"]} />}>

            <Route path="courses/new" element={<CreateCoursePage />} />

            <Route path="courses/:id" element={<ManagedCourse />}>
              <Route path="edit" element={<EditCoursePage />} />
              <Route path="content" element={<CourseContentPage />} />
              <Route path="learners" element={<CourseLearnersPage />} />
            </Route>

          </Route>

          {/* Admin routes */}
          <Route element={<RoleGuard roles={["admin"]} />}>
            <Route
              path="admin/courses"
              element={<CourseListPage key="admin" type="admin" />}
            />
            <Route path="admin/users" element={<UsersPage />} />
            <Route path="admin/users/new" element={<EditUserPage />} />
            <Route path="admin/users/:id/edit" element={<EditUserPage />} />
          </Route>

          {/* Trainer routes */}
          <Route element={<RoleGuard roles={["trainer"]} />}>
            <Route path="trainer/courses" element={<MyCoursesPage />} />
          </Route>

          {/* Learner routes */}
          <Route element={<RoleGuard roles={["learner"]} />}>
            <Route path="learner/courses" element={<MyLearningPage />} />
            <Route path="learner/courses/:id" element={<LearningPage />} />
          </Route>

        </Route>

        {/* Fallback route */}
        <Route path="*" element={<ErrorPage title="Page not found" />} />

      </Route>
    </Routes>
  );
}