import { afterEach, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { delay, http } from "msw";
import { renderApp, resetSession } from "./renderApp";
import { account, apiUrl, failure, list, reply, server } from "./server";

afterEach(resetSession);

const initial = {
  _id: "course-1", title: "React Basics", description: "First steps",
  category: "Web", level: "beginner", status: "draft", trainer: "trainer",
};

it("shows loading and an empty catalog", async () => {
  server.use(http.get(apiUrl("/courses"), async () => {
    await delay(100);
    return list([]);
  }));
  renderApp("/courses");
  expect(screen.getByRole("status")).toHaveTextContent("Loading courses");
  expect(await screen.findByText("No courses available.")).toBeInTheDocument();
});

it("shows a fetch error and refetches the catalog", async () => {
  server.use(http.get(apiUrl("/courses"), () => failure("Catalog unavailable", 500)));
  const { user } = renderApp("/courses");
  expect(await screen.findByRole("alert")).toHaveTextContent("Catalog unavailable");
  server.use(http.get(apiUrl("/courses"), () => list([{ ...initial, status: "published" }])));
  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByRole("heading", { name: initial.title })).toBeInTheDocument();
});

it("creates and updates a draft, then publishes and unpublishes it", async () => {
  let course;
  const session = account("trainer");
  const bearer = `Bearer ${session.token}`;
  server.use(
    http.post(apiUrl("/courses"), async ({ request }) => {
      if (request.headers.get("Authorization") !== bearer) return failure("Missing token", 401);
      await delay(150);
      course = { ...initial, ...await request.json() };
      return reply(course, 201);
    }),
    http.get(apiUrl("/courses/course-1"), ({ request }) => {
      if (request.headers.get("Authorization") !== bearer) return failure("Course not found", 404);
      return reply(course);
    }),
    http.patch(apiUrl("/courses/course-1"), async ({ request }) => {
      course = { ...course, ...await request.json() };
      return reply(course);
    }),
    http.patch(apiUrl("/courses/course-1/publish"), async () => {
      await delay(120);
      course.status = "published";
      return reply(course);
    }),
    http.patch(apiUrl("/courses/course-1/unpublish"), () => {
      course.status = "draft";
      return reply(course);
    }),
    http.get(apiUrl("/courses"), () => list(course.status === "published" ? [course] : [])),
  );

  const { user } = renderApp("/courses/new", session);
  await user.type(screen.getByLabelText("Title"), "React Basics");
  await user.type(screen.getByLabelText("Description"), "First steps");
  await user.type(screen.getByLabelText("Category"), "Web");
  await user.selectOptions(screen.getByLabelText("Level"), "intermediate");
  await user.click(screen.getByRole("button", { name: "Create Course" }));
  expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
  expect(await screen.findByRole("heading", { name: "Edit Course" })).toBeInTheDocument();
  expect(screen.getByLabelText("Level")).toHaveValue("intermediate");
  expect(screen.getByText("Status: draft")).toBeInTheDocument();

  await user.type(screen.getByLabelText("Title"), " updated");
  await user.click(screen.getByRole("button", { name: "Save Changes" }));
  expect(await screen.findByText("Course updated.")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Publish" }));
  expect(screen.getByRole("button", { name: "Please wait..." })).toBeDisabled();
  expect(await screen.findByRole("button", { name: "Unpublish" })).toBeEnabled();

  await user.click(screen.getByRole("link", { name: "Courses", exact: true }));
  expect(await screen.findByRole("heading", { name: "React Basics updated" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "View Details" }));
  await user.click(await screen.findByRole("button", { name: "Unpublish" }));
  expect(await screen.findByRole("button", { name: "Publish" })).toBeEnabled();
  await user.click(screen.getByRole("link", { name: "Back to courses" }));
  expect(await screen.findByText("No courses available.")).toBeInTheDocument();
  expect(course.level).toBe("intermediate");
});

it("loads a private draft with Bearer when opened directly", async () => {
  const session = account("trainer");
  server.use(http.get(apiUrl("/courses/course-1"), ({ request }) => {
    if (request.headers.get("Authorization") === `Bearer ${session.token}`) return reply(initial);
    return failure("Course not found", 404);
  }));
  renderApp("/courses/course-1/edit", session);
  expect(await screen.findByLabelText("Title")).toHaveValue(initial.title);
  expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument();
});

it("blocks the trainer editor for another owner's published course", async () => {
  server.use(http.get(apiUrl("/courses/course-1"), () => reply({ ...initial, status: "published" })));
  renderApp("/courses/course-1/edit", account("trainer", "other-user"));
  expect(await screen.findByRole("heading", { name: "Access denied" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Title")).toBeNull();
});
