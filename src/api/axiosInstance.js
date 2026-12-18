import axios from "axios";
import { store } from "../app/store";
import { selectSessionVersion, selectToken } from "../features/auth/authSelectors";
import { signedOut } from "../features/auth/authSlice";
import { showNotification } from "../features/ui/uiSlice";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10000
});

// Request handler
function handleRequest(config) {
  const state = store.getState();
  const token = selectToken(state);

  config.sessionVersion = selectSessionVersion(state);

  const hasAuthorization = config.headers.has("Authorization");

  if (token && !config.skipSession && !hasAuthorization) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
}

// Check expired session
function isSessionExpired(error) {
  const state = store.getState();
  const token = selectToken(state);
  const config = error.config;

  if (error.response?.status !== 401) return false;
  if (!token || !config) return false;
  if (config.skipSession) return false;

  const sameSession =
    config.sessionVersion === selectSessionVersion(state);

  const sameToken =
    config.headers.get("Authorization") === `Bearer ${token}`;

  return sameSession && sameToken;
}

// Logout expired session
function handleExpiredSession() {
  store.dispatch(signedOut());

  store.dispatch(
    showNotification("Your session expired. Please sign in again.")
  );
}

// Read API error body
async function getErrorBody(error) {
  const body = error.response?.data;

  if (body instanceof Blob && body.type.includes("json")) {
    try {
      const text = await body.text();
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  return body;
}

// Get error message
function getErrorMessage(body, status) {
  if (body?.message) {
    return body.message;
  }

  if (status === 403) {
    return "Access denied.";
  }

  if (status === 404) {
    return "Not found.";
  }

  if (!status) {
    return "Unable to reach the server. Please try again.";
  }

  return `Request failed (${status}).`;
}

// Response error handler
async function handleResponseError(error) {
  if (isSessionExpired(error)) {
    handleExpiredSession();
  }

  if (axios.isCancel(error)) {
    return Promise.reject(error);
  }

  const status = error.response?.status;
  const body = await getErrorBody(error);
  const message = getErrorMessage(body, status);

  const requestError = new Error(message);
  requestError.status = status;

  return Promise.reject(requestError);
}

// Request interceptor
api.interceptors.request.use(
  handleRequest,
  (error) => {
    throw error;
  },
  { synchronous: true }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  handleResponseError
);

export default api;
