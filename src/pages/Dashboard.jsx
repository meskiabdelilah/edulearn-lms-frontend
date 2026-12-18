import { useSelector } from "react-redux";
import { Link } from "react-router";
import { ArrowRight, BookOpen, Plus, Users } from "lucide-react";
import { selectUser } from "../features/auth/authSelectors";
import CourseGrid from "./courses/components/CourseGrid";
import EnrollmentGrid from "./learner/components/EnrollmentGrid";

const dashboards = {
  learner: { title: "Learner Dashboard", section: "My Learning", action: "Browse courses", path: "/courses", icon: BookOpen },
  trainer: { title: "Trainer Dashboard", section: "My Courses", action: "Create a course", path: "/courses/new", icon: Plus },
  admin: { title: "Admin Dashboard", section: "Course overview", action: "Manage users", path: "/admin/users", icon: Users },
};

export default function Dashboard() {
  const user = useSelector(selectUser);
  const firstName = user.fullName.trim().split(/\s+/)[0];
  const { title, section, action, path, icon: Icon } = dashboards[user.role];
  return (
    <main>
      <div className="welcome-banner">
        <h1>{title}</h1>
        <p>Welcome back, <span>{firstName}</span>!</p>
        <Link className="button" to={path}><Icon size={18} /> {action}</Link>
      </div>
      <div className="dashboard-section">
        <h2>{section}</h2>
        <Link to={`/${user.role}/courses`}>View all <ArrowRight size={17} /></Link>
      </div>
      {user.role === "learner" ? <EnrollmentGrid limit={3} /> : <CourseGrid type={user.role} limit={3} />}
    </main>
  );
}
