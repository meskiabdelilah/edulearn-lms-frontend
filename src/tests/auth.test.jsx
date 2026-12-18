import { afterEach, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { http } from "msw";
import { renderApp, resetSession, signIn } from "./renderApp";
import { account, apiUrl, failure, list, mockLogin, reply, server } from "./server";
import { SESSION_KEY } from "../app/store";

afterEach(resetSession);

it("toggles password visibility and keeps the current form while browsing the welcome slides", async () => {
  const { user } = renderApp("/login");
  const password = screen.getByLabelText("Password");
  await user.type(password, "typed value");
  await user.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  await user.click(screen.getByRole("button", { name: "Hide password" }));
  expect(password).toHaveAttribute("type", "password");
  await user.click(screen.getByRole("button", { name: "Previous slide" }));
  expect(screen.getByRole("heading", { name: "Put your skills to work." })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next slide" }));
  expect(screen.getByRole("heading", { name: "Learn at your own pace." })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Find your next course." }));
  expect(screen.getByRole("heading", { name: "Find your next course." })).toBeInTheDocument();
  expect(password).toHaveValue("typed value");
});

it("shows the new account's dashboard after signing out of a protected page", async () => {
  const learner = account("learner");
  mockLogin(learner);
  server.use(
    http.get(apiUrl("/users"), () => list([])),
    http.get(apiUrl("/learner/enrollments"), () => list([])),
  );
  const { user } = renderApp("/admin/users", account("admin"));
  await user.click(await screen.findByRole("button", { name: "Logout" }));
  await screen.findByLabelText("Password");
  await signIn(user, learner.user.email);
  expect(await screen.findByRole("heading", { name: "Learner Dashboard" })).toBeInTheDocument();
  expect(await screen.findByText("No active enrollments.")).toBeInTheDocument();
});

it("signs in, persists only the JWT and returns to the requested page", async () => {
  const session = account("trainer");
  mockLogin(session);
  const { user } = renderApp("/courses/new");
  expect(await screen.findByLabelText("Password")).toBeInTheDocument();
  await signIn(user, session.user.email);
  expect(await screen.findByRole("heading", { name: "Create Course" })).toBeInTheDocument();
  expect(sessionStorage.getItem(SESSION_KEY)).toBe(session.token);
  expect(sessionStorage.length).toBe(1);
  await user.click(screen.getByRole("button", { name: "Logout" }));
  expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
});

it("shows an unsuccessful login and clears the controlled password", async () => {
  mockLogin(account("learner"));
  const { user } = renderApp("/login");
  await signIn(user, "wrong@example.test");
  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  expect(screen.getByLabelText("Email address")).toHaveValue("wrong@example.test");
  expect(screen.getByLabelText("Password")).toHaveValue("");
  expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
});

it("blocks a learner from admin routes and shows a 404 for an unknown route", async () => {
  renderApp("/admin/users", account("learner"));
  expect(await screen.findByRole("heading", { name: "Access denied" })).toBeInTheDocument();
});

it("renders the 404 page for unknown routes", async () => {
  renderApp("/unknown");
  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
});

it("keeps a session on a 403 and signs out on an authenticated 401", async () => {
  const session = account("admin");
  server.use(http.get(apiUrl("/users"), () => failure("Forbidden by API", 403)));
  const { user } = renderApp("/admin/users", session);
  expect(await screen.findByRole("alert")).toHaveTextContent("Forbidden by API");
  expect(sessionStorage.getItem(SESSION_KEY)).toBe(session.token);
  server.use(http.get(apiUrl("/users"), () => failure("Expired token", 401)));
  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Your session expired");
  expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
});

it("keeps cached private content out of the next account", async () => {
  const first = account("trainer", "first");
  const second = account("trainer", "second");
  const course = { _id: "draft", trainer: "first", title: "First trainer's private draft", status: "draft" };
  server.use(
    http.get(apiUrl("/courses/draft"), ({ request }) => {
      if (request.headers.get("Authorization") === `Bearer ${first.token}`) return reply(course);
      return failure("Course not found", 404);
    }),
    http.get(apiUrl("/courses"), () => list([{ ...course, title: "Catalog entry" }])),
    http.get(apiUrl("/trainer/courses"), () => list([])),
  );
  mockLogin(second);
  const { user } = renderApp("/courses/draft", first);
  expect(await screen.findByRole("heading", { name: course.title })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Logout" }));
  await signIn(user, second.user.email);
  expect(await screen.findByRole("heading", { name: "Trainer Dashboard" })).toBeInTheDocument();
  expect(await screen.findByText("No courses available.")).toBeInTheDocument();
  expect(screen.queryByText(course.title)).toBeNull();
  await user.click(screen.getByRole("link", { name: "Courses", exact: true }));
  await user.click(await screen.findByRole("link", { name: "View Details" }));
  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(screen.queryByText(course.title)).toBeNull();
});

it("ignores a late 401 from the previous account", async () => {
  const { default: api } = await import("../api/axiosInstance");
  const { store } = await import("../app/store");
  const { signedIn, signedOut } = await import("../features/auth/authSlice");
  const first = account("admin", "first");
  const second = account("admin", "second");
  const captured = Promise.withResolvers();
  const response = Promise.withResolvers();
  server.use(http.get(apiUrl("/users"), ({ request }) => {
    captured.resolve(request.headers.get("Authorization"));
    return response.promise;
  }));

  store.dispatch(signedIn(first));
  const request = api.get("/users").catch((error) => error);
  expect(await captured.promise).toBe(`Bearer ${first.token}`);
  store.dispatch(signedOut());
  store.dispatch(signedIn(second));
  response.resolve(failure("Expired token", 401));
  expect(await request).toMatchObject({ status: 401 });
  expect(sessionStorage.getItem(SESSION_KEY)).toBe(second.token);
});
