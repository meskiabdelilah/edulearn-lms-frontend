import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import QueryState from "../../components/QueryState";
import { refreshProgress } from "../../services/progressService";
import { getQuiz, quizKey, submitQuiz } from "../../services/quizService";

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
    <form className="course-card" onSubmit={submit}>
      <h3>{quiz.data.title}</h3>
      <p>Passing score: {quiz.data.passingScore}%</p>
      <fieldset disabled={attempt.isPending}>
        {quiz.data.questions.map((question) => (
          <fieldset key={question._id}>
            <legend>{question.question}</legend>
            {question.options.map((option, index) => (
              <label key={index} className="quiz-option">
                <input type="radio" name={question._id} checked={answers[question._id] === index}
                  onChange={() => setAnswers((current) => ({ ...current, [question._id]: index }))} required />
                {" "}{option}
              </label>
            ))}
          </fieldset>
        ))}
        <button>{attempt.isPending ? "Submitting..." : "Submit Quiz"}</button>
      </fieldset>
      {attempt.isError && <p role="alert">{attempt.error.message}</p>}
      {attempt.isSuccess && <p role="status">{attempt.data.passed ? "Passed" : "Try again"} · {attempt.data.score}%</p>}
    </form>
  );
}
