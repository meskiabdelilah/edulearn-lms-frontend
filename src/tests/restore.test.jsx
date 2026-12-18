import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { http } from "msw";
import { account, apiUrl, failure, list, mockLogin, server } from "./server";

it("restores the session from storage and requests the current profile on startup", async () => {
  const session = account("learner");
  sessionStorage.setItem("edulearn.token", session.token);
  mockLogin(session);
  server.use(http.get(apiUrl("/learner/enrollments"), () => list([
    { _id: "e1", courseId: { _id: "c1", title: "Interface Design" }, progress: 40 },
  ])));
  const { renderApp } = await import("./renderApp");
  renderApp("/");
  expect(await screen.findByRole("heading", { name: "Learner Dashboard" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  expect(await screen.findByText("Progress: 40%")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Continue Learning" })).toHaveAttribute("href", "/learner/courses/c1");
});

it("retains the token after a temporary restoration error and retries the profile", async () => {
  const session = account("trainer");
  server.use(http.get(apiUrl("/auth/me"), () => failure("Profile temporarily unavailable", 500)));
  const { renderApp } = await import("./renderApp");
  const { user } = renderApp("/", { ...session, user: null });
  expect(await screen.findByRole("alert")).toHaveTextContent("Profile temporarily unavailable");
  expect(sessionStorage.getItem("edulearn.token")).toBe(session.token);
  mockLogin(session);
  server.use(http.get(apiUrl("/trainer/courses"), () => list([{ _id: "draft", title: "New course", status: "draft" }])));
  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByRole("heading", { name: "Trainer Dashboard" })).toBeInTheDocument();
  expect(await screen.findByText("Status: draft")).toBeInTheDocument();
});
