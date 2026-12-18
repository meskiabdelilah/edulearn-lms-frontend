import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ClipboardCheck, Pencil, Plus } from "lucide-react";
import QueryState from "../../../components/shared/QueryState";
import { getQuiz, quizKey } from "../../../services/quizService";
import QuizForm from "./QuizForm";

function QuizSettings({ courseId, moduleId }) {
  const [editing, setEditing] = useState(false);
  const quiz = useQuery({
    queryKey: quizKey(courseId, moduleId),
    queryFn: async ({ signal }) => {
      try {
        return await getQuiz(moduleId, signal);
      } catch (error) {
        if (error.status === 404) return null;
        throw error;
      }
    },
  });

  if (!quiz.isSuccess) return <QueryState query={quiz} loading="Loading quiz..." />;
  if (editing) {
    return <QuizForm courseId={courseId} moduleId={moduleId} quiz={quiz.data}
      onClose={() => setEditing(false)} />;
  }
  return (
    <div className="module-panel quiz-settings">
      {quiz.data ? (
        <p>{quiz.data.title} · {quiz.data.required ? "Required" : "Optional"} · {quiz.data.passingScore}% to pass</p>
      ) : <p>No quiz yet.</p>}
      <button type="button" className="secondary" onClick={() => setEditing(true)}>
        {quiz.data ? <Pencil size={15} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
        {quiz.data ? "Edit Quiz" : "Add Quiz"}
      </button>
    </div>
  );
}

export default function QuizPanel({ courseId, moduleId }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <ClipboardCheck size={18} aria-hidden="true" /> Quiz
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      {open && <QuizSettings courseId={courseId} moduleId={moduleId} />}
    </details>
  );
}
