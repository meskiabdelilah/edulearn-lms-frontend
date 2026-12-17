import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Provider } from "react-redux";
import App from "../App";
import AppQueryProvider from "../app/AppQueryProvider";
import { store } from "../app/store";
import { signedIn, signedOut } from "../features/auth/authSlice";

export function renderApp(path, session) {
  if (session) store.dispatch(signedIn(session));
  return {
    user: userEvent.setup(),
    ...render(
      <StrictMode>
        <Provider store={store}>
          <MemoryRouter initialEntries={[path]}>
            <AppQueryProvider><App /></AppQueryProvider>
          </MemoryRouter>
        </Provider>
      </StrictMode>,
    ),
  };
}

export function resetSession() {
  store.dispatch(signedOut());
}

export async function signIn(user, email) {
  await user.type(screen.getByLabelText("Email address"), email);
  await user.type(screen.getByLabelText("Password"), "example-pass-1");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
