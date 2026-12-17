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
