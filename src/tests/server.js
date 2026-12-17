import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const server = setupServer();
export const apiUrl = (path) => `*/api${path}`;
export const reply = (data, status = 200) => HttpResponse.json({ success: true, data }, { status });
export const failure = (message, status) => HttpResponse.json({ message }, { status });
export const list = (data) => HttpResponse.json({ data, page: 1, totalPages: 1 });

export function account(role, id = role) {
  return {
    token: `jwt.${btoa(JSON.stringify({ id })).replaceAll("=", "")}.signature`,
    user: { fullName: role, email: `${id}@example.test`, role, status: true },
  };
}

export function mockLogin(session) {
  server.use(
    http.post(apiUrl("/auth/login"), async ({ request }) => {
      const { email } = await request.json();
      if (email !== session.user.email) return failure("Invalid credentials", 403);
      return HttpResponse.json({ token: session.token });
    }),
    http.get(apiUrl("/auth/me"), ({ request }) => {
      if (request.headers.get("Authorization") !== `Bearer ${session.token}`) return failure("Invalid session", 401);
      return HttpResponse.json(session.user);
    }),
  );
}
