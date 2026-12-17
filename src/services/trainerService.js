import api from "../api/axiosInstance";

export const learnersKey = (id, page) => ["trainer-learners", id, page];
export const learnerProgressKey = (id, learnerId) => ["trainer-progress", id, learnerId];

export async function getLearners(id, page, signal) {
  const { data } = await api.get(`/trainer/courses/${id}/learners`, { params: { page }, signal });
  return data;
}

export async function getLearnerProgress(id, learnerId, signal) {
  const { data } = await api.get(`/trainer/courses/${id}/learners/${learnerId}/progress`, { signal });
  return data;
}
