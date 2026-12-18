import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, RotateCcw } from "lucide-react";
import QueryState from "../../../components/shared/QueryState";
import { refreshProgress } from "../../../services/progressService";
import { getQuiz, quizKey, submitQuiz } from "../../../services/quizService";

export default function LearningQuiz({ courseId, moduleId }) {
  const [answers, setAnswers] = useState({});
  const client = useQueryClient();
  const quiz = useQuery({
    queryKey: quizKey(courseId, moduleId),
    queryFn: ({ signal }) => getQuiz(moduleId, signal),
  });
  const attempt = useMutation({
    mutationKey: ["quiz-attempt", courseId],
    mutationFn: (values) => submitQuiz(moduleId, values),
    onSuccess: () => refreshProgress(client, courseId),
  });

  if (!quiz.isSuccess) return <QueryState query={quiz} loading="Loading quiz..." />;

  function submit(event) {
    event.preventDefault();
    attempt.mutate(quiz.data.questions.map((question) => ({
      questionId: question._id,
      selectedAnswer: answers[question._id],
    })));
  }

  return (
    <form className="reader-quiz" onSubmit={submit}>
      <span className="lesson-type">{quiz.data.required ? "Required quiz" : "Quiz"}</span>
      <h2>{quiz.data.title}</h2>
      <p className="quiz-threshold">Passing score: {quiz.data.passingScore}%</p>
      <fieldset disabled={attempt.isPending}>
        {quiz.data.questions.map((question, number) => (
          <fieldset key={question._id} className="reader-question">
            <legend><span aria-hidden="true">{number + 1}</span> {question.question}</legend>
            {question.options.map((option, index) => (
              <label key={index} className="quiz-option">
                <input type="radio" name={question._id} checked={answers[question._id] === index}
                  onChange={() => {
                    attempt.reset();
                    setAnswers((current) => ({ ...current, [question._id]: index }));
                  }} required />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
        ))}
        <button>{attempt.isPending ? "Submitting..." : "Submit Quiz"}</button>
      </fieldset>
      {attempt.isError && <p role="alert">{attempt.error.message}</p>}
      {attempt.isSuccess && (
        <p role="status" className={attempt.data.passed ? "quiz-result passed" : "quiz-result"}>
          {attempt.data.passed
            ? <CheckCircle2 size={18} aria-hidden="true" />
            : <RotateCcw size={18} aria-hidden="true" />}
          {attempt.data.passed ? "Passed" : "Try again"} · {attempt.data.score}%
        </p>
      )}
    </form>
  );
}
