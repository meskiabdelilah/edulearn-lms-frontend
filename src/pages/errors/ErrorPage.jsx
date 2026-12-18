import { Link } from "react-router";
import { ArrowLeft, FileQuestion, LockKeyhole } from "lucide-react";

export default function ErrorPage({ title }) {
  const Icon = title === "Access denied" ? LockKeyhole : FileQuestion;

  return (
    <main className="error-screen">
      <Icon size={42} />

      <h1>{title}</h1>

      <Link className="button" to="/courses">
        <ArrowLeft size={18} />
        Back to courses
      </Link>
    </main>
  );
}