import { afterEach, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { renderApp, resetSession } from "./renderApp";
import { account, apiUrl, failure, list, reply, server } from "./server";

afterEach(resetSession);

it("applies keyword, category and level, then resets pagination on a new search", async () => {
  server.use(http.get(apiUrl("/courses"), ({ request }) => {
    const { searchParams } = new URL(request.url);
    if (!searchParams.has("keyword")) return list([{ _id: "all", title: "Full catalog" }]);
    const page = Number(searchParams.get("page"));
    if (searchParams.get("keyword") !== "React" || searchParams.get("category") !== "Web"
        || searchParams.get("level") !== "beginner") {
      return list([{ _id: "other", title: "Other search" }]);
    }
    return HttpResponse.json({ page, totalPages: 2, data: [{ _id: String(page), title: `React result ${page}` }] });
  }));
  const { user } = renderApp("/courses");
  expect(await screen.findByText("Full catalog")).toBeInTheDocument();
  await user.type(screen.getByLabelText("Search courses"), "React");
  await user.type(screen.getByLabelText("Category"), "Web");
  await user.selectOptions(screen.getByRole("combobox", { name: "Level" }), "beginner");
  await user.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText("React result 1")).toBeInTheDocument();
  const pagination = within(screen.getByRole("navigation", { name: "Pagination" }));
  expect(pagination.getByRole("button", { name: "Previous" })).toBeDisabled();
  await user.click(pagination.getByRole("button", { name: "Next" }));
  expect(await screen.findByText("React result 2")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(await screen.findByText("React result 1")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("React result 2");
  await user.clear(screen.getByLabelText("Search courses"));
  await user.type(screen.getByLabelText("Search courses"), "Other");
  await user.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText("Other search")).toBeInTheDocument();
  expect(screen.queryByRole("navigation", { name: "Pagination" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(await screen.findByText("Full catalog")).toBeInTheDocument();
  expect(screen.getByLabelText("Category")).toHaveValue("");
  expect(screen.getByRole("combobox", { name: "Level" })).toHaveValue("");
});

it("shows an admin three courses on the dashboard and the full list on demand", async () => {
  const courses = ["Web", "Design", "Data", "Music"].map((title) => ({ _id: title, title, status: "published" }));
  server.use(http.get(apiUrl("/admin/courses"), () => list(courses)));
  const { user } = renderApp("/", account("admin"));
  expect(await screen.findByRole("heading", { name: "Admin Dashboard" })).toBeInTheDocument();
  expect(await screen.findAllByRole("article")).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Manage users" })).toHaveAttribute("href", "/admin/users");
  await user.click(screen.getByRole("link", { name: "View all" }));
  expect(await screen.findByRole("heading", { name: "Manage Courses" })).toBeInTheDocument();
  expect(await screen.findAllByRole("article")).toHaveLength(4);
});

it("loads a trainer's own published and draft courses and opens the private draft", async () => {
  const trainer = account("trainer");
  const draft = { _id: "draft", title: "Private draft", status: "draft", trainer: "trainer" };
  server.use(
    http.get(apiUrl("/trainer/courses"), ({ request }) => {
      if (request.headers.get("Authorization") !== `Bearer ${trainer.token}`) return failure("Unauthorized", 401);
      return list([draft, { ...draft, _id: "published", title: "Published course", status: "published" }]);
    }),
    http.get(apiUrl("/courses/draft"), () => reply(draft)),
  );
  const { user } = renderApp("/trainer/courses", trainer);
  expect(await screen.findByRole("heading", { name: "My Courses" })).toBeInTheDocument();
  expect(await screen.findByText("Status: published")).toBeInTheDocument();
  const card = screen.getByRole("heading", { name: draft.title }).closest("article");
  expect(within(card).getByText("Status: draft")).toBeInTheDocument();
  await user.click(within(card).getByRole("link", { name: "View Details" }));
  expect(await screen.findByRole("link", { name: "Edit Course" })).toBeInTheDocument();
});

it("filters archived courses for an admin and retains the session after a failed write", async () => {
  const draft = { _id: "archived", title: "Archived course", status: "archived", trainer: "trainer" };
  server.use(
    http.get(apiUrl("/admin/courses"), ({ request }) => {
      return list(new URL(request.url).searchParams.get("status") === "archived" ? [draft] : []);
    }),
    http.get(apiUrl("/courses/archived"), () => reply(draft)),
    http.patch(apiUrl("/courses/archived"), () => failure("Could not update course", 500)),
  );
  const { user } = renderApp("/admin/courses", account("admin"));
  await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "archived");
  expect(await screen.findByText("Archived course")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "View Details" }));
  await user.click(await screen.findByRole("link", { name: "Edit Course" }));
  await user.clear(screen.getByLabelText("Title"));
  await user.type(screen.getByLabelText("Title"), "Retained input");
  await user.type(screen.getByLabelText("Description"), "Description");
  await user.type(screen.getByLabelText("Category"), "Web");
  await user.click(screen.getByRole("button", { name: "Save Changes" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not update course");
  expect(screen.getByLabelText("Title")).toHaveValue("Retained input");
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
});
