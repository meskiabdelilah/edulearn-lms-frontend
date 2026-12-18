import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { renderApp, resetSession } from "./renderApp";
import { account, apiUrl, failure, reply, server } from "./server";
import { downloadResource } from "../services/resourceService";
import { store } from "../app/store";
import { signedIn } from "../features/auth/authSlice";

afterEach(() => {
  resetSession();
  vi.restoreAllMocks();
});

const course = { _id: "course", title: "Web", status: "draft", trainer: "trainer" };
const resource = { _id: "pdf", title: "Handout", type: "pdf", order: 1 };

function mockModuleResources(resources) {
  server.use(
    http.get(apiUrl("/courses/course"), () => reply(course)),
    http.get(apiUrl("/courses/course/modules"), () => reply([{ _id: "m1", title: "Intro", order: 1 }])),
    http.get(apiUrl("/modules/m1/resources"), () => reply(resources)),
  );
}

it("uploads an authenticated multipart PDF and downloads it from the trainer's module", async () => {
  const trainer = account("trainer");
  const resources = [];
  let uploaded;
  const downloadClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const objectUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:handout");
  mockModuleResources(resources);
  server.use(
    http.post(apiUrl("/modules/m1/resources/upload"), async ({ request }) => {
      if (request.headers.get("Authorization") !== `Bearer ${trainer.token}`) return failure("Forbidden", 403);
      uploaded = {
        contentType: request.headers.get("Content-Type"),
        body: await request.text(),
      };
      resources.push(resource);
      return reply(resource, 201);
    }),
    http.get(apiUrl("/resources/pdf/download"), ({ request }) => {
      if (request.headers.get("Authorization") !== `Bearer ${trainer.token}`) return failure("Forbidden", 403);
      return new HttpResponse("%PDF-handout", { headers: { "Content-Type": "application/pdf" } });
    }),
  );
  const { user } = renderApp("/courses/course/content", trainer);
  await user.click(await screen.findByText("Resources", { selector: "summary" }));
  await user.click(await screen.findByRole("button", { name: "Add Resource" }));
  await user.type(screen.getByLabelText("Resource title"), "Handout");
  await user.selectOptions(screen.getByRole("combobox", { name: "Type" }), "pdf");
  await user.selectOptions(screen.getByRole("combobox", { name: "Source" }), "file");
  const fileInput = screen.getByLabelText("File (max. 5 MiB)");
  await user.upload(fileInput, new File(["%PDF-handout"], "handout.pdf", { type: "application/pdf" }));
  expect(fileInput.files[0].name).toBe("handout.pdf");
  // jsdom's native validation does not see the FileList supplied by userEvent.
  fireEvent.submit(fileInput.form);
  const button = await screen.findByRole("button", { name: "Download Resource" });
  expect(uploaded.contentType).toMatch(/^multipart\/form-data; boundary=/i);
  expect(uploaded.body).toContain('name="title"\r\n\r\nHandout');
  expect(uploaded.body).toContain('name="type"\r\n\r\npdf');
  expect(uploaded.body).toContain('name="order"\r\n\r\n1');
  expect(uploaded.body).toContain('name="file"; filename="handout.pdf"');
  expect(uploaded.body).toContain("%PDF-handout");
  await user.click(button);
  await waitFor(() => expect(downloadClick).toHaveBeenCalledOnce());
  expect(downloadClick.mock.contexts[0].download).toBe("Handout.pdf");
  expect(objectUrl.mock.calls[0][0].type).toBe("application/pdf");
});

it("shows the API's download refusal without removing the trainer's session", async () => {
  mockModuleResources([resource]);
  server.use(http.get(apiUrl("/resources/pdf/download"), () => failure("File access denied", 403)));
  const { user } = renderApp("/courses/course/content", account("trainer"));
  await user.click(await screen.findByText("Resources", { selector: "summary" }));
  await user.click(await screen.findByRole("button", { name: "Download Resource" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("File access denied");
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
});

it("does not start a file download once the requesting session has closed", async () => {
  const requested = Promise.withResolvers();
  const response = Promise.withResolvers();
  const downloadClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  store.dispatch(signedIn(account("trainer")));
  server.use(http.get(apiUrl("/resources/pdf/download"), () => {
    requested.resolve();
    return response.promise;
  }));
  const download = downloadResource(resource);
  await requested.promise;
  resetSession();
  store.dispatch(signedIn(account("learner")));
  response.resolve(new HttpResponse("%PDF-handout", { headers: { "Content-Type": "application/pdf" } }));
  await download;
  expect(downloadClick).not.toHaveBeenCalled();
});
