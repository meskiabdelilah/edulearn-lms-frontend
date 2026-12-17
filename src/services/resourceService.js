import api from "../api/axiosInstance";

export const resourceKey = (moduleId) => ["resources", moduleId];
export const contentKey = (courseId, resourceId) => ["resource-content", courseId, resourceId];

export async function getResources(moduleId, signal) {
  const { data } = await api.get(`/modules/${moduleId}/resources`, { signal });
  return data.data;
}

export async function saveResource(moduleId, id, fields) {
  const path = `/modules/${moduleId}/resources`;
  if (id) return api.patch(`${path}/${id}`, fields);
  return api.post(path, fields);
}

export function uploadResource(moduleId, fields, file) {
  const body = new FormData();
  body.append("title", fields.title);
  body.append("type", fields.type);
  body.append("order", fields.order);
  body.append("file", file);
  return api.post(`/modules/${moduleId}/resources/upload`, body);
}

export async function getResourceContent(id, signal) {
  const { data } = await api.get(`/resources/${id}/content`, { signal });
  return data.data;
}

export async function downloadResource(resource) {
  const { data } = await api.get(`/resources/${resource._id}/download`, { responseType: "blob" });
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${resource.title}.${resource.type === "pdf" ? "pdf" : "mp4"}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
