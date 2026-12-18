import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { quizKey, saveQuiz } from "../../../services/quizService";

function newQuestion(id) {
  return { id, question: "", options: ["", ""], correctAnswer: "" };
}

function QuestionFields({ question, number, onChange, onRemove }) {
  function updateOption(index, value) {
    onChange({ ...question, options: question.options.map((option, position) => position === index ? value : option) });
  }

  function removeLastOption() {
    const lastIndex = question.options.length - 1;
    const correctAnswer = question.correctAnswer === String(lastIndex) ? "" : question.correctAnswer;
    onChange({ ...question, options: question.options.slice(0, -1), correctAnswer });
  }

  return (
    <fieldset className="quiz-question">
      <legend>Question {number}</legend>
      <label className="form-group">
        Question text
        <input required value={question.question} onChange={(event) => onChange({ ...question, question: event.target.value })} />
      </label>
      {question.options.map((option, index) => (
        <label className="form-group" key={index}>
          Option {index + 1}
          <input required value={option} onChange={(event) => updateOption(index, event.target.value)} />
        </label>
      ))}
      <label className="form-group">
        Correct option
        <select required value={question.correctAnswer}
          onChange={(event) => onChange({ ...question, correctAnswer: event.target.value })}>
          <option value="">Choose an option</option>
          {question.options.map((option, index) => (
            <option value={index} key={index}>{index + 1}. {option}</option>
          ))}
        </select>
      </label>
      <div className="trainer-actions">
        <button type="button" className="secondary" onClick={() => onChange({ ...question, options: [...question.options, ""] })}>Add Option</button>
        {question.options.length > 2 && <button type="button" className="secondary" onClick={removeLastOption}>Remove Last Option</button>}
        {onRemove && <button type="button" className="ghost" onClick={onRemove}>Remove Question</button>}
      </div>
    </fieldset>
  );
}

export default function QuizForm({ courseId, moduleId, quiz, onClose }) {
  const [title, setTitle] = useState(quiz?.title ?? "");
  const [passingScore, setPassingScore] = useState(quiz?.passingScore ?? 60);
  const [required, setRequired] = useState(quiz?.required ?? false);
  const [editQuestions, setEditQuestions] = useState(!quiz);
  const [questions, setQuestions] = useState(() => {
    if (!quiz?.questions.length) return [newQuestion(0)];
    return quiz.questions.map(({ _id, question, options }) => ({ id: _id, question, options, correctAnswer: "" }));
  });
  const nextId = useRef(1);
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (fields) => saveQuiz(moduleId, fields, Boolean(quiz)),
    onSuccess: () => client.invalidateQueries({ queryKey: quizKey(courseId, moduleId) }),
  });

  function submit(event) {
    event.preventDefault();
    const fields = { title: title.trim(), passingScore: Number(passingScore), required };
    if (editQuestions) {
      fields.questions = questions.map(({ question, options, correctAnswer }) => ({
        question: question.trim(),
        options: options.map((option) => option.trim()),
        correctAnswer: Number(correctAnswer),
      }));
    }
    save.mutate(fields, { onSuccess: onClose });
  }

  function addQuestion() {
    const question = newQuestion(nextId.current);
    nextId.current += 1;
    setQuestions((current) => [...current, question]);
  }

  return (
    <form className="trainer-form" onSubmit={submit}>
      <h3>{quiz ? "Edit Quiz" : "Add Quiz"}</h3>
      <fieldset disabled={save.isPending}>
        <label className="form-group">Quiz title <input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label className="form-group">
          Passing score (%)
          <input required type="number" min="0" max="100" step="any" value={passingScore}
            onChange={(event) => setPassingScore(event.target.value)} />
        </label>
        <label className="quiz-setting"><input type="checkbox" checked={required} onChange={(event) => setRequired(event.target.checked)} /> Required quiz</label>
        {quiz && <label className="quiz-setting">
          <input type="checkbox" checked={editQuestions} onChange={(event) => setEditQuestions(event.target.checked)} /> Edit questions
        </label>}
        {editQuestions && (
          <>
            {quiz && <p>Select the correct option for each question before saving.</p>}
            {questions.map((question, index) => (
              <QuestionFields key={question.id} question={question} number={index + 1}
                onChange={(updated) => setQuestions((current) => current.map((item) => item.id === question.id ? updated : item))}
                onRemove={questions.length > 1 ? () => setQuestions((current) => current.filter((item) => item.id !== question.id)) : undefined} />
            ))}
            <button type="button" className="secondary add-quiz-question" onClick={addQuestion}>Add Question</button>
          </>
        )}
        <div className="trainer-actions">
          <button>{save.isPending ? "Saving..." : "Save Quiz"}</button>
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        </div>
      </fieldset>
      {save.isError && <p role="alert">{save.error.message}</p>}
    </form>
  );
}
