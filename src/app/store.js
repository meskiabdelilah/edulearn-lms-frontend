import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import { selectToken } from "../features/auth/authSelectors";
import ui from "../features/ui/uiSlice";

export const SESSION_KEY = "edulearn.token";

function readToken() {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

let storedToken = readToken();

export const store = configureStore({
  reducer: { auth, ui },
  preloadedState: { auth: { token: storedToken, user: null, version: 0, manualLogout: false } },
  devTools: import.meta.env.DEV && import.meta.env.MODE !== "test" && {
    stateSanitizer: (state) => ({ ...state, auth: { ...state.auth, token: undefined } }),
    actionSanitizer: (action) => {
      if (action.type !== "auth/signedIn") return action;
      return { ...action, payload: { user: action.payload.user } };
    },
  },
});

store.subscribe(() => {
  const token = selectToken(store.getState());
  if (token === storedToken) return;
  storedToken = token;
  try {
    if (token) sessionStorage.setItem(SESSION_KEY, token);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // La session en mémoire reste utilisable si le navigateur bloque le stockage.
  }
});
