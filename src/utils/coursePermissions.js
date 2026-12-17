export function getAccountId(token) {
  try {
    const payload = token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/");
    return JSON.parse(atob(payload)).id;
  } catch {
    return null;
  }
}

export function canManageCourse(user, accountId, course) {
  if (user?.role === "admin") return true;
  return user?.role === "trainer" && Boolean(accountId) && course.trainer === accountId;
}
