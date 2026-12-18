import api from "../api/axiosInstance";
import { store } from "../app/store";
import { selectSessionVersion } from "../features/auth/authSelectors";
import { downloadFile } from "../utils/downloadFile";

export const resourceKey = (moduleId) =>
  ["resources", moduleId];

export const contentKey = (courseId, resourceId) =>
  ["resource-content", courseId, resourceId];

export async function getResources(moduleId, signal) {
  const { data } = await api.get(
    `/modules/${moduleId}/resources`,
    { signal }
  );

  return data.data;
}

export async function saveResource(moduleId, id, fields) {
  const path = `/modules/${moduleId}/resources`;

  if (id) {
    return api.patch(`${path}/${id}`, fields);
  }

  return api.post(path, fields);
}

export function uploadResource(moduleId, fields, file) {
  const body = new FormData();

  body.append("title", fields.title);
  body.append("type", fields.type);
  body.append("order", fields.order);
  body.append("file", file);

  return api.post(
    `/modules/${moduleId}/resources/upload`,
    body
  );
}

export async function getResourceContent(id, signal) {
  const { data } = await api.get(
    `/resources/${id}/content`,
    { signal }
  );

  return data.data;
}

export async function downloadResource(resource) {
  const version = selectSessionVersion(store.getState());

  const { data } = await api.get(
    `/resources/${resource._id}/download`,
    { responseType: "blob" }
  );

  if (selectSessionVersion(store.getState()) !== version) {
    return;
  }

  const extension = resource.type === "pdf" ? "pdf" : "mp4";
  const filename = `${resource.title}.${extension}`;

  downloadFile(data, filename);
}
