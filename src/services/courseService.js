export const getCourses = async () => {
  const response = await fetch("/api/courses");

  if (!response.ok) {
    throw new Error("Failed to fetch courses");
  }

  const data = await response.json();

  return data.data;
};

export const getCourseById = async (id) => {
  const response = await fetch(`/api/courses/${encodeURIComponent(id)}`);

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Course not found"
        : "Failed to fetch course"
    );
  }

  const data = await response.json();

  return data.data;
};


export const createCourse = async (courseData, token) => {
  const response = await fetch("/api/courses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(courseData),
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.message || "Failed to create course"
    );
    error.status = response.status;
    throw error;
  }

  return data;
};
