import { afterEach, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { delay, http } from "msw";
import { renderApp, resetSession } from "./renderApp";
import { account, apiUrl, failure, list, reply, server } from "./server";

afterEach(resetSession);

const course = { _id: "course", title: "React Course", status: "published", trainer: "trainer" };
const intro = { _id: "intro", title: "Introduction", type: "text" };
const lesson = { _id: "lesson", title: "Next lesson", type: "text" };
const quiz = { _id: "quiz", title: "Check understanding", required: true };

function progress({ completed = false, passed = false } = {}) {
  return {
    progress: passed ? 66.67 : completed ? 33.33 : 0,
    nextResource: passed ? lesson : completed ? null : intro,
    modules: [
      { _id: "first", title: "First module", order: 1, locked: false, completed: passed,
        resources: [{ ...intro, completed }], quizzes: [{ ...quiz, passed }] },
      { _id: "second", title: "Second module", order: 2, locked: !passed, completed: false,
        resources: [{ ...lesson, completed: false }], quizzes: [] },
    ],
  };
}

it("enrolls, lists the enrolled course and cancels the enrollment", async () => {
  let enrolled = false;
  const session = account("learner");
  server.use(
    http.get(apiUrl("/courses/course"), () => reply(course)),
    http.get(apiUrl("/courses"), () => list([course])),
    http.get(apiUrl("/learner/enrollments/course"), () => reply({ enrolled, enrollment: enrolled ? { progress: 0 } : null })),
    http.get(apiUrl("/learner/enrollments"), () => list(enrolled ? [{ _id: "e1", courseId: course, progress: 0 }] : [])),
    http.post(apiUrl("/courses/course/enroll"), async () => {
      await delay(100);
      enrolled = true;
      return reply(null, 201);
    }),
    http.delete(apiUrl("/courses/course/enroll"), () => {
      enrolled = false;
      return reply(null);
    }),
  );
  const { user } = renderApp("/courses/course", session);
  await user.click(await screen.findByRole("button", { name: "Enroll" }));
  expect(screen.getByRole("button", { name: "Please wait..." })).toBeDisabled();
  expect(await screen.findByRole("link", { name: "Continue Learning" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "My Learning" }));
  expect(await screen.findByRole("heading", { name: course.title })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Courses" }));
  await user.click(await screen.findByRole("link", { name: "View Details" }));
  await user.click(await screen.findByRole("button", { name: "Cancel Enrollment" }));
  expect(await screen.findByRole("button", { name: "Enroll" })).toBeEnabled();
  expect(screen.queryByRole("link", { name: "Continue Learning" })).toBeNull();
});

it("resumes at the next resource, updates optimistically and rolls back a 403", async () => {
  let lockedReads = 0;
  server.use(
    http.get(apiUrl("/learner/courses/course/progress"), () => reply(progress())),
    http.get(apiUrl("/resources/intro/content"), () => reply({ ...intro, content: "Read the introduction." })),
    http.get(apiUrl("/resources/lesson/content"), () => { lockedReads += 1; return failure("Locked", 403); }),
    http.post(apiUrl("/resources/intro/complete"), async () => {
      await delay(200);
      return failure("Cannot complete this resource", 403);
    }),
  );
  const { user } = renderApp("/learner/courses/course", account("learner"));
  expect(await screen.findByText("Progress: 0%")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next lesson" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Next lesson" }));
  expect(lockedReads).toBe(0);
  await user.click(screen.getByRole("button", { name: "Resume: Introduction" }));
  expect(await screen.findByText("Read the introduction.")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Mark Complete" }));
  expect(await screen.findByText("Progress: 33.33%")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Completed", exact: true })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Next lesson" })).toBeDisabled();
  expect(await screen.findByRole("alert")).toHaveTextContent("Cannot complete this resource");
  expect(screen.getByText("Progress: 0%")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
});

it("keeps the next module locked until the server confirms a required quiz", async () => {
  let completed = false;
  let passed = false;
  server.use(
    http.get(apiUrl("/learner/courses/course/progress"), () => reply(progress({ completed, passed }))),
    http.get(apiUrl("/resources/intro/content"), () => reply({ ...intro, content: "Read this." })),
    http.post(apiUrl("/resources/intro/complete"), () => { completed = true; return reply({}, 201); }),
    http.get(apiUrl("/quizzes/modules/first/quizzes"), () => reply({
      ...quiz, passingScore: 60, questions: [{ _id: "q1", question: "Pick A", options: ["A", "B"] }],
    })),
    http.post(apiUrl("/quizzes/modules/first/quizzes/answer"), async ({ request }) => {
      const { answers } = await request.json();
      passed = answers[0].questionId === "q1" && answers[0].selectedAnswer === 0;
      return reply({ passed, score: passed ? 100 : 0 }, 201);
    }),
  );
  const { user } = renderApp("/learner/courses/course", account("learner"));
  await user.click(await screen.findByRole("button", { name: "Resume: Introduction" }));
  await user.click(await screen.findByRole("button", { name: "Mark Complete" }));
  const resumeQuiz = await screen.findByRole("button", { name: "Resume with required quiz" });
  await waitFor(() => expect(resumeQuiz).toBeEnabled());
  expect(screen.getByRole("button", { name: "Next lesson" })).toBeDisabled();
  await user.click(resumeQuiz);
  await user.click(await screen.findByRole("radio", { name: "A" }));
  await user.click(screen.getByRole("button", { name: "Submit Quiz" }));
  expect(await screen.findByText("Passed · 100%")).toBeInTheDocument();
  expect(screen.getByText("Progress: 66.67%")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next lesson" })).toBeEnabled();
});
