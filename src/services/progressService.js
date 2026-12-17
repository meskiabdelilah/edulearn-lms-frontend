import api from "../api/axiosInstance";
import { enrollmentKeys } from "./enrollmentService";

export const progressKey = (id) => ["progress", id];

export async function getProgress(id, signal) {
  const { data } = await api.get(`/learner/courses/${id}/progress`, { signal });
  return data.data;
}

export function completeResource(id) {
  return api.post(`/resources/${id}/complete`);
}

export function refreshProgress(client, courseId) {
  return Promise.all([
    client.invalidateQueries({ queryKey: progressKey(courseId) }),
    client.invalidateQueries({ queryKey: enrollmentKeys.lists }),
    client.invalidateQueries({ queryKey: enrollmentKeys.detail(courseId) }),
  ]);
}
