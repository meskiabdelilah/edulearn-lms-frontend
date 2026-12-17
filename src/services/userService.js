import api from "../api/axiosInstance";

export const userKeys = {
  lists: ["users", "list"],
  list: (params) => ["users", "list", params],
  detail: (id) => ["users", "detail", id],
};

export async function getUsers(params, signal) {
  const { data } = await api.get("/users", { params, signal });
  return data;
}

export async function getUser(id, signal) {
  const { data } = await api.get(`/users/${id}`, { signal });
  return data.data;
}

export async function saveUser(id, fields) {
  const response = id ? await api.patch(`/users/${id}`, fields) : await api.post("/users", fields);
  return response.data.data;
}
