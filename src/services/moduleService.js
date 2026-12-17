import api from "../api/axiosInstance";

export const moduleKey = (courseId) => ["modules", courseId];

export async function getModules(courseId, signal) {
  const { data } = await api.get(`/courses/${courseId}/modules`, { signal });
  return data.data;
}

export async function saveModule(courseId, id, fields) {
  if (id) return api.patch(`/modules/${id}`, fields);
  return api.post(`/courses/${courseId}/modules`, fields);
}
