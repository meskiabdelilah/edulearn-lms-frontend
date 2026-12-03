import axiosInstance from "../api/axiosInstance.js";

export const getCourses = async () => {
  const response = await axiosInstance.get("/courses");
   
  const data = response.data.data;
  console.log("response data:", data);

  console.log("is array:", Array.isArray(response.data.data));
  return data;

}




// export const getCourses = async () => {
//   const response = await fetch("/api/courses");

//   if (!response.ok) {
//     throw new Error("Failed to fetch courses");
//   }

//   const data = await response.json();

//   return data.data;
// };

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

export const updateCourse = async (id, courseData, token) => {
  const response = await fetch(
    `/api/courses/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(courseData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.message || "Failed to update course"
    );

    error.status = response.status;
    throw error;
  }

  return data;
};
    

const changeCourseStatus = async (id, token, action) => {
  const response = await fetch(
    `/api/courses/${encodeURIComponent(id)}/${action}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    const error = new Error(
      data?.message || `Failed to ${action} course`
    );

    error.status = response.status;
    throw error;
  }

  return data;
};

export const publishCourse = (id, token) => {
  return changeCourseStatus(id, token, "publish");
};

export const unpublishCourse = (id, token) => {
  return changeCourseStatus(id, token, "unpublish");
};