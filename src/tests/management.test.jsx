import { afterEach, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { http } from "msw";
import { renderApp, resetSession } from "./renderApp";
import { account, apiUrl, list, reply, server } from "./server";

afterEach(resetSession);

const course = { _id: "course", title: "Web", status: "draft", trainer: "trainer" };

it("lets an admin create a trainer and deactivate the account", async () => {
  let saved = null;
  let createdPasswordLength = 0;
  server.use(
    http.get(apiUrl("/users"), () => list(saved ? [saved] : [])),
    http.post(apiUrl("/users"), async ({ request }) => {
      const { password, ...fields } = await request.json();
      createdPasswordLength = password.length;
      saved = { _id: "u1", ...fields };
      return reply(saved, 201);
    }),
    http.patch(apiUrl("/users/u1"), async ({ request }) => {
      saved = { ...saved, ...await request.json() };
      return reply(saved);
    }),
  );
  const { user } = renderApp("/admin/users", account("admin"));
  await user.click(screen.getByRole("link", { name: "Create User" }));
  await user.type(screen.getByLabelText("Full name"), "New Trainer");
  await user.type(screen.getByLabelText("Email"), "new@example.test");
  await user.type(screen.getByLabelText("Password"), "test-pass-123");
  await user.selectOptions(screen.getByLabelText("Role"), "trainer");
  await user.click(screen.getByRole("button", { name: "Save User" }));
  expect(await screen.findByRole("heading", { name: "New Trainer" })).toBeInTheDocument();
  expect(createdPasswordLength).toBe(13);
  expect(saved.role).toBe("trainer");
  await user.click(screen.getByRole("link", { name: "Edit User" }));
  expect(screen.getByLabelText("New password (optional)")).toHaveValue("");
  await user.click(screen.getByRole("checkbox", { name: "Active" }));
  await user.click(screen.getByRole("button", { name: "Save User" }));
  expect(await screen.findByText("trainer · Inactive")).toBeInTheDocument();
  expect(saved).not.toHaveProperty("password");
});

it("lets the owning trainer add and edit a module and a text resource", async () => {
  let module;
  let resource;
  server.use(
    http.get(apiUrl("/courses/course"), () => reply(course)),
    http.get(apiUrl("/courses/course/modules"), () => reply(module ? [module] : [])),
    http.post(apiUrl("/courses/course/modules"), async ({ request }) => {
      module = { _id: "m1", ...await request.json() };
      return reply(module, 201);
    }),
    http.patch(apiUrl("/modules/m1"), async ({ request }) => {
      module = { ...module, ...await request.json() };
      return reply(module);
    }),
    http.get(apiUrl("/modules/m1/resources"), () => reply(resource ? [resource] : [])),
    http.post(apiUrl("/modules/m1/resources"), async ({ request }) => {
      resource = { _id: "r1", ...await request.json() };
      return reply(resource, 201);
    }),
    http.patch(apiUrl("/modules/m1/resources/r1"), async ({ request }) => {
      resource = { ...resource, ...await request.json() };
      return reply(resource);
    }),
  );
  const { user } = renderApp("/courses/course/content", account("trainer"));
  await user.click(await screen.findByRole("button", { name: "Add Module" }));
  await user.type(screen.getByLabelText("Module title"), "Intro");
  await user.click(screen.getByRole("button", { name: "Save Module" }));
  await user.click(await screen.findByRole("button", { name: "Edit Module" }));
  await user.type(screen.getByLabelText("Module title"), " updated");
  await user.click(screen.getByRole("button", { name: "Save Module" }));
  expect(await screen.findByRole("heading", { name: "1. Intro updated" })).toBeInTheDocument();
  await user.click(screen.getByText("Resources", { selector: "summary" }));
  await user.click(await screen.findByRole("button", { name: "Add Resource" }));
  await user.type(screen.getByLabelText("Resource title"), "Notes");
  await user.type(screen.getByLabelText("Content"), "Read this.");
  await user.click(screen.getByRole("button", { name: "Save Resource" }));
  await user.click(await screen.findByRole("button", { name: "Edit Resource" }));
  expect(screen.getByLabelText("Content")).toHaveValue("Read this.");
  await user.type(screen.getByLabelText("Content"), " More notes.");
  await user.click(screen.getByRole("button", { name: "Save Resource" }));
  expect(await screen.findByText("1. Notes (text)")).toBeInTheDocument();
  expect(resource.content).toBe("Read this. More notes.");
  expect(resource.order).toBe(1);
});

it("lets a trainer see their learners and inspect completed resources", async () => {
  server.use(
    http.get(apiUrl("/courses/course"), () => reply(course)),
    http.get(apiUrl("/trainer/courses/course/learners"), () => list([
      { _id: "e1", progress: 50, learner: { _id: "l1", fullName: "Alex", email: "alex@example.test" } },
    ])),
    http.get(apiUrl("/trainer/courses/course/learners/l1/progress"), () => Response.json({
      progress: 50, completedCount: 1, totalResources: 2,
      completedResources: [{ _id: "c1", resource: { title: "Introduction" } }],
    })),
  );
  const { user } = renderApp("/courses/course/learners", account("trainer"));
  const card = await screen.findByRole("article");
  expect(within(card).getByText("Progress: 50%")).toBeInTheDocument();
  await user.click(within(card).getByRole("button", { name: "Progress Details" }));
  expect(await within(card).findByText("Resources completed: 1 / 2")).toBeInTheDocument();
  expect(within(card).getByText("Introduction")).toBeInTheDocument();
});

it("combines user search and filters without exposing account controls to a trainer", async () => {
  server.use(http.get(apiUrl("/users"), ({ request }) => {
    const params = new URL(request.url).searchParams;
    if (params.get("role") === "trainer" && params.get("status") === "inactive" && params.get("keyword") === "alex") {
      return list([{ _id: "a", fullName: "Alex Trainer", email: "alex@example.test", role: "trainer", status: false }]);
    }
    return list([]);
  }));
  const { user, unmount } = renderApp("/admin/users", account("admin"));
  await user.selectOptions(screen.getByRole("combobox", { name: "Role" }), "trainer");
  await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "inactive");
  await user.type(screen.getByLabelText("Search users"), "alex");
  await user.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByRole("heading", { name: "Alex Trainer" })).toBeInTheDocument();
  unmount();
  renderApp("/admin/users/a/edit", account("trainer"));
  expect(await screen.findByRole("heading", { name: "Access denied" })).toBeInTheDocument();
});

it("creates a required quiz and edits its settings without sending hidden correct answers", async () => {
  let saved;
  let patch;
  server.use(
    http.get(apiUrl("/courses/course"), () => reply(course)),
    http.get(apiUrl("/courses/course/modules"), () => reply([{ _id: "m1", title: "Intro", order: 1 }])),
    http.get(apiUrl("/quizzes/modules/m1/quizzes"), () => {
      if (!saved) return reply(null, 404);
      const questions = saved.questions.map(({ question, options }) => ({ _id: "q1", question, options }));
      return reply({ ...saved, questions });
    }),
    http.post(apiUrl("/quizzes/modules/m1/quizzes"), async ({ request }) => {
      saved = await request.json();
      return reply(saved, 201);
    }),
    http.patch(apiUrl("/quizzes/modules/m1/quizzes/update"), async ({ request }) => {
      patch = await request.json();
      saved = { ...saved, ...patch };
      return reply(saved);
    }),
  );
  const { user } = renderApp("/courses/course/content", account("trainer"));
  await user.click(await screen.findByText("Quiz", { selector: "summary" }));
  await user.click(await screen.findByRole("button", { name: "Add Quiz" }));
  await user.type(screen.getByLabelText("Quiz title"), "Intro check");
  await user.click(screen.getByRole("checkbox", { name: "Required quiz" }));
  await user.type(screen.getByLabelText("Question text"), "Which is first?");
  await user.type(screen.getByLabelText("Option 1"), "First");
  await user.type(screen.getByLabelText("Option 2"), "Second");
  await user.click(screen.getByRole("button", { name: "Add Option" }));
  await user.click(screen.getByRole("button", { name: "Remove Last Option" }));
  await user.click(screen.getByRole("button", { name: "Add Question" }));
  await user.click(screen.getAllByRole("button", { name: "Remove Question" })[1]);
  await user.selectOptions(screen.getByRole("combobox", { name: "Correct option" }), "0");
  await user.click(screen.getByRole("button", { name: "Save Quiz" }));
  expect(await screen.findByText("Intro check · Required · 60% to pass")).toBeInTheDocument();
  expect(saved.questions).toEqual([{ question: "Which is first?", options: ["First", "Second"], correctAnswer: 0 }]);
  await user.click(screen.getByRole("button", { name: "Edit Quiz" }));
  await user.clear(screen.getByLabelText("Passing score (%)"));
  await user.type(screen.getByLabelText("Passing score (%)"), "80");
  await user.click(screen.getByRole("button", { name: "Save Quiz" }));
  expect(await screen.findByText("Intro check · Required · 80% to pass")).toBeInTheDocument();
  expect(patch).toEqual({ title: "Intro check", required: true, passingScore: 80 });
  await user.click(screen.getByRole("button", { name: "Edit Quiz" }));
  await user.click(screen.getByRole("checkbox", { name: "Edit questions" }));
  expect(screen.getByLabelText("Question text")).toHaveValue("Which is first?");
  expect(screen.getByRole("combobox", { name: "Correct option" })).toHaveValue("");
  await user.selectOptions(screen.getByRole("combobox", { name: "Correct option" }), "1");
  await user.click(screen.getByRole("button", { name: "Save Quiz" }));
  expect(await screen.findByText("Intro check · Required · 80% to pass")).toBeInTheDocument();
  expect(patch.questions[0].correctAnswer).toBe(1);
});
