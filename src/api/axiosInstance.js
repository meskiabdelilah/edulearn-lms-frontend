import axios from "axios";
import { store } from "../app/store";
import { selectSessionVersion, selectToken } from "../features/auth/authSelectors";
import { signedOut } from "../features/auth/authSlice";
import { showNotification } from "../features/ui/uiSlice";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const state = store.getState();
  config.sessionVersion = selectSessionVersion(state);
  const token = selectToken(state);
  if (token && !config.skipSession && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
}, (error) => { throw error; }, { synchronous: true });

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const state = store.getState();
    const token = selectToken(state);
    const config = error.config;

    if (status === 401 && token && config?.sessionVersion === selectSessionVersion(state)
        && !config.skipSession && config.headers.get("Authorization") === `Bearer ${token}`) {
      store.dispatch(signedOut());
      store.dispatch(showNotification("Your session expired. Please sign in again."));
    }

    if (axios.isCancel(error)) return Promise.reject(error);
    let body = error.response?.data;
    if (body instanceof Blob && body.type.includes("json")) {
      body = await body.text().then(JSON.parse).catch(() => null);
    }
    let message = body?.message;
    if (!message && status === 403) message = "Access denied.";
    if (!message && status === 404) message = "Not found.";
    if (!message && !status) message = "Unable to reach the server. Please try again.";
    const requestError = new Error(message || `Request failed (${status}).`);
    requestError.status = status;
    return Promise.reject(requestError);
  },
);

export default api;
