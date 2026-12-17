import api from "../api/axiosInstance";

const roles = ["admin", "trainer", "learner"];

export async function getProfile(token, signal) {
  const { data } = await api.get("/auth/me", {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    skipSession: Boolean(token),
  });

  if (data.status === false || !roles.includes(data.role)) {
    throw new Error("Your account cannot access the platform.");
  }
  return data;
}

export async function login(credentials) {
  const { data } = await api.post("/auth/login", credentials, { skipSession: true });
  if (!data.token) throw new Error("No session token was returned.");
  return { token: data.token, user: await getProfile(data.token) };
}
