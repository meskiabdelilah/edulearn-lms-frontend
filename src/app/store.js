import { configureStore } from "@reduxjs/toolkit";

import auth from "../features/auth/authSlice";
import ui from "../features/ui/uiSlice";

import { selectToken } from "../features/auth/authSelectors";

export const SESSION_KEY = "edulearn.token";

function readToken() {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function saveToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(SESSION_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Keep the session in memory if storage is unavailable.
  }
}

function sanitizeState(state) {
  return {
    ...state,
    auth: {
      ...state.auth,
      token: undefined
    }
  };
}

function sanitizeAction(action) {
  if (action.type !== "auth/signedIn") {
    return action;
  }

  return {
    ...action,
    payload: {
      user: action.payload.user
    }
  };
}

const enableDevTools =
  import.meta.env.DEV && import.meta.env.MODE !== "test";

let storedToken = readToken();

export const store = configureStore({
  reducer: {
    auth,
    ui
  },

  preloadedState: {
    auth: {
      token: storedToken,
      user: null,
      version: 0,
      manualLogout: false
    }
  },

  devTools: enableDevTools && {
    stateSanitizer: sanitizeState,
    actionSanitizer: sanitizeAction
  }
});

store.subscribe(() => {
  const token = selectToken(store.getState());

  if (token === storedToken) return;

  storedToken = token;
  saveToken(token);
});
