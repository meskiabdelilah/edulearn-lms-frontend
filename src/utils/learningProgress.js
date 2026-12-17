export function calculateProgress(modules) {
  const resources = modules.flatMap((module) => module.resources);
  const quizzes = modules.flatMap((module) => module.quizzes).filter((quiz) => quiz.required);
  const total = resources.length + quizzes.length;
  const completed = resources.filter((resource) => resource.completed).length + quizzes.filter((quiz) => quiz.passed).length;
  if (!total) return 0;
  if (completed === total) return 100;
  return Math.min(99.99, Number((100 * completed / total).toFixed(2)));
}

export function markResourceComplete(snapshot, resourceId) {
  if (!snapshot) return snapshot;
  const modules = snapshot.modules.map((module) => {
    if (module.locked || !module.resources.some((resource) => resource._id === resourceId)) return module;
    return {
      ...module,
      resources: module.resources.map((resource) => resource._id === resourceId
        ? { ...resource, completed: true }
        : resource),
    };
  });
  // Le serveur confirme ensuite les modules déverrouillés et la prochaine ressource.
  return { ...snapshot, modules, progress: calculateProgress(modules) };
}
