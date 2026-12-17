import api from "../api/axiosInstance";

export const enrollmentKeys = {
  lists: ["enrollments", "list"],
  list: (page) => ["enrollments", "list", page],
  detail: (id) => ["enrollments", "detail", id],
};

export async function getEnrollments(page, signal) {
  const { data } = await api.get("/learner/enrollments", { params: { page }, signal });
  return data;
}

export async function getEnrollment(id, signal) {
  const { data } = await api.get(`/learner/enrollments/${id}`, { signal });
  return data.data;
}

export function changeEnrollment(id, enrolled) {
  const path = `/courses/${id}/enroll`;
  if (enrolled) return api.delete(path);
  return api.post(path);
}
