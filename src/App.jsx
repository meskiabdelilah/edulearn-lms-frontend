
import { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router";

import "./App.css";

// Course pages
import CourseListPage from "./pages/courses/CourseListPage";
import CourseDetailsPage from "./pages/courses/CourseDetailsPage";
import CreateCoursePage from "./pages/courses/CreateCoursePage";
import EditCoursePage from "./pages/courses/EditCoursePage";

// Components
import Header from "./components/Header";
import Footer from "./components/Footer";
import AdminLayout from "./components/AdminLayout";
import LearnerLayout from "./components/LearnerLayout";
import LoginForm from "./components/LoginForm";

function App() {
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  // Save the authenticated user session.
  const handleLogin = (newSession) => {
    setSession(newSession);
    navigate("/");
  };

  // Clear session and redirect to login.
  const handleLogout = () => {
    setSession(null);
    navigate("/");
  };

  // Check whether the user can manage courses.
  const canManageCourses =
    session !== null &&
    ["admin", "trainer"].includes(session.user.role);

  // Select the home page based on user role.
  let content;

  if (!session) {
    content = (
      <main>
        <LoginForm onLogin={handleLogin} />
      </main>
    );
  } else if (session.user.role === "admin") {
    content = <AdminLayout user={session.user} />;
  } else if (session.user.role === "learner") {
    content = <LearnerLayout user={session.user} />;
  } else if (session.user.role === "trainer") {
    content = (
      <main>
        <h2>Trainer Dashboard</h2>
        <p>Welcome, {session.user.fullName}</p>
        <Link to="/courses/new">Create Course</Link>
      </main>
    );
  } else {
    content = (
      <main>
        <h2>Unsupported role</h2>
      </main>
    );
  }

  return (
    <>
      <Header />

      {/* Main navigation */}
      <nav aria-label="Main navigation">
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/courses">Courses</Link>

        {canManageCourses && (
          <>
            {" | "}
            <Link to="/courses/new">Create Course</Link>
          </>
        )}
      </nav>

      {/* Logout */}
      {session && (
        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      )}

      {/* Application routes */}
      <Routes>
        {/* Home / Dashboard */}
        <Route path="/" element={content} />

        {/* List published courses */}
        <Route
          path="/courses"
          element={<CourseListPage />}
        />

        {/* Create course */}
        <Route
          path="/courses/new"
          element={
            !session ? (
              <Navigate to="/" replace />
            ) : canManageCourses ? (
              <CreateCoursePage
                token={session.token}
                onUnauthorized={handleLogout}
              />
            ) : (
              <main>
                <h2>Access denied</h2>
                <p>You cannot create courses.</p>
              </main>
            )
          }
        />

        {/* Edit course */}
        <Route
          path="/courses/:id/edit"
          element={
            !session ? (
              <Navigate to="/" replace />
            ) : canManageCourses ? (
              <EditCoursePage
                token={session.token}
                onUnauthorized={handleLogout}
              />
            ) : (
              <main>
                <h2>Access denied</h2>
                <p>You cannot edit courses.</p>
              </main>
            )
          }
        />

        {/* Course details */}
        <Route
          path="/courses/:id"
          element={
            <CourseDetailsPage
              canEdit={canManageCourses}
              token={session?.token}
              onUnauthorized={handleLogout}
            />
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <main>
              <h2>Page not found</h2>
              <Link to="/">Back to home</Link>
            </main>
          }
        />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
