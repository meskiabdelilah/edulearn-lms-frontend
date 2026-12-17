import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { account, mockLogin } from "./server";

it("restores the session from storage and requests the current profile on startup", async () => {
  const session = account("learner");
  sessionStorage.setItem("edulearn.token", session.token);
  mockLogin(session);
  const { renderApp } = await import("./renderApp");
  renderApp("/");
  expect(await screen.findByRole("heading", { name: "Learner Dashboard" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
});
