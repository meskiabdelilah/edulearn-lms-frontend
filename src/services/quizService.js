import api from "../api/axiosInstance";

const quizPath = (moduleId) => `/quizzes/modules/${moduleId}/quizzes`;

export const quizKey = (courseId, moduleId) => ["learning-quiz", courseId, moduleId];

export async function getQuiz(moduleId, signal) {
  const { data } = await api.get(quizPath(moduleId), { signal });
  return data.data;
}

export async function submitQuiz(moduleId, answers) {
  const { data } = await api.post(`${quizPath(moduleId)}/answer`, { answers });
  return data.data;
}
