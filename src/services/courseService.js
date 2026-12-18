import api from "../api/axiosInstance";

const coursePaths = {
  public: "/courses",
  admin: "/admin/courses",
  trainer: "/trainer/courses"
};

export const courseKeys = {
  lists: ["courses", "list"],
  list: (type, params) => ["courses", "list", type, params],
  detail: (id) => ["courses", "detail", id],
  write: (id) => ["courses", "write", id]
};

export async function getCourses(type, params, signal) {
  const { data } = await api.get(coursePaths[type], {
    params,
    signal,
    skipSession: type === "public"
  });

  return data;
}

export async function getCourseDetails(id, signal) {
  const { data } = await api.get(
    `/courses/${encodeURIComponent(id)}`,
    { signal }
  );

  return data.data;
}

export function courseDetailOptions(id) {
  return {
    queryKey: courseKeys.detail(id),
    queryFn: ({ signal }) => getCourseDetails(id, signal)
  };
}

export async function createCourse(fields) {
  const { data } = await api.post("/courses", fields);
  return data.data;
}

export async function updateCourse(id, fields) {
  const { data } = await api.patch(`/courses/${id}`, fields);
  return data.data;
}

export async function changeCourseStatus(id, action) {
  const { data } = await api.patch(`/courses/${id}/${action}`);
  return data.data;
}
