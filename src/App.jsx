import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router";
import "./App.css";

import Header from "./components/Header";
import Footer from "./components/Footer";
import LoginForm from "./components/LoginForm";
import AdminLayout from "./components/AdminLayout";
import LearnerLayout from "./components/LearnerLayout";
import { selectUser } from "./features/auth/authSelectors";
import { signedOut } from "./features/auth/authSlice";
import { dismissNotification, selectNotification } from "./features/ui/uiSlice";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleGuard from "./routes/RoleGuard";
import SessionGate from "./routes/SessionGate";
import ManagedCourse from "./routes/ManagedCourse";

import CourseListPage from "./pages/courses/CourseListPage";
import CourseDetailsPage from "./pages/courses/CourseDetailsPage";
import CreateCoursePage from "./pages/courses/CreateCoursePage";
import EditCoursePage from "./pages/courses/EditCoursePage";
import MyCoursesPage from "./pages/courses/MyCoursesPage";
import UsersPage from "./pages/admin/UsersPage";
import EditUserPage from "./pages/admin/EditUserPage";
import CourseContentPage from "./pages/trainer/CourseContentPage";
import CourseLearnersPage from "./pages/trainer/CourseLearnersPage";
import MyLearningPage from "./pages/learner/MyLearningPage";
import LearningPage from "./pages/learner/LearningPage";

function Layout() {
  const user = useSelector(selectUser);
  const notification = useSelector(selectNotification);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function logout() {
    dispatch(signedOut());
    navigate("/login", { replace: true });
  }

  return (
    <>
      <Header />
      <nav className="main-nav" aria-label="Main navigation">
        <Link to="/">Home</Link>
        <Link to="/courses">Courses</Link>
        {user?.role === "admin" && <Link to="/admin/users">Users</Link>}
        {user?.role === "admin" && <Link to="/admin/courses">Manage Courses</Link>}
        {user?.role === "trainer" && <Link to="/trainer/courses">My Courses</Link>}
        {user?.role === "learner" && <Link to="/learner/courses">My Learning</Link>}
        {["admin", "trainer"].includes(user?.role) && <Link to="/courses/new">Create Course</Link>}
        {!user && <Link to="/login">Sign in</Link>}
      </nav>
      {user && <button type="button" className="logout-btn" onClick={logout}>Logout</button>}
      {notification && (
        <div className="notification">
          <span role="status">{notification}</span>{" "}
          <button type="button" onClick={() => dispatch(dismissNotification())}>Dismiss</button>
        </div>
      )}
      <Outlet />
      <Footer />
    </>
  );
}

function LoginPage() {
  const user = useSelector(selectUser);
  const { state } = useLocation();
  if (user) return <Navigate to={state?.from ?? "/"} replace />;
  return <main><LoginForm /></main>;
}

function Dashboard() {
  const user = useSelector(selectUser);
  if (user.role === "admin") return <AdminLayout user={user} />;
  if (user.role === "learner") return <LearnerLayout user={user} />;
  return (
    <main>
      <h2>Trainer Dashboard</h2>
      <p>Welcome, {user.fullName}</p>
      <Link to="/trainer/courses">My Courses</Link>
    </main>
  );
}

function ErrorPage({ title }) {
  return <main><h2>{title}</h2><Link to="/courses">Back to courses</Link></main>;
}

export default function App() {
  return (
    <SessionGate>
      <Routes>
        <Route element={<Layout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="courses" element={<CourseListPage />} />
          <Route path="courses/:id" element={<CourseDetailsPage />} />
          <Route path="403" element={<ErrorPage title="Access denied" />} />
          <Route path="404" element={<ErrorPage title="Page not found" />} />
          <Route element={<ProtectedRoute />}>
            <Route index element={<Dashboard />} />
            <Route element={<RoleGuard roles={["admin", "trainer"]} />}>
              <Route path="courses/new" element={<CreateCoursePage />} />
              <Route path="courses/:id" element={<ManagedCourse />}>
                <Route path="edit" element={<EditCoursePage />} />
                <Route path="content" element={<CourseContentPage />} />
                <Route path="learners" element={<CourseLearnersPage />} />
              </Route>
            </Route>
            <Route element={<RoleGuard roles={["admin"]} />}>
              <Route path="admin/courses" element={<CourseListPage key="admin" type="admin" />} />
              <Route path="admin/users" element={<UsersPage />} />
              <Route path="admin/users/new" element={<EditUserPage />} />
              <Route path="admin/users/:id/edit" element={<EditUserPage />} />
            </Route>
            <Route element={<RoleGuard roles={["trainer"]} />}>
              <Route path="trainer/courses" element={<MyCoursesPage />} />
            </Route>
            <Route element={<RoleGuard roles={["learner"]} />}>
              <Route path="learner/courses" element={<MyLearningPage />} />
              <Route path="learner/courses/:id" element={<LearningPage />} />
            </Route>
          </Route>
          <Route path="*" element={<ErrorPage title="Page not found" />} />
        </Route>
      </Routes>
    </SessionGate>
  );
}
