import { useState } from "react";
import { BookOpen } from "lucide-react";
import { Link } from "react-router";
import EnrollmentGrid from "./components/EnrollmentGrid";

export default function MyLearningPage() {
  const [page, setPage] = useState(1);

  return (
    <main className="my-learning">
      <div className="learning-heading">
        <h1>My Learning</h1>
        <Link className="button secondary" to="/courses">
          <BookOpen size={18} /> Browse courses
        </Link>
      </div>
      <EnrollmentGrid page={page} onPageChange={setPage} />
    </main>
  );
}
