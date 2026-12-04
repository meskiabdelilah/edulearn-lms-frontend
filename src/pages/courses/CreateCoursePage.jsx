
import { useState } from "react";
import { createCourse } from "../../services/courseService";
import CourseStatusActions from "../../components/CourseStatusActions";

const INITIAL_COURSE = {
  title: "",
  description: "",
  category: "",
  level: "beginner",
};

const CreateCoursePage = ({ token, onUnauthorized }) => {
  const [course, setCourse] = useState(INITIAL_COURSE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [createdCourse, setCreatedCourse] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCourse((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError(null);
    setSuccess(null);
    setCreatedCourse(null);

    try {
      const result = await createCourse(course, token);

      const newCourse =
        result?.data?.course ??
        result?.data ??
        result?.course ??
        result;

      if (newCourse?._id) {
        setCreatedCourse(newCourse);
        setSuccess("Course created successfully!");
      } else {
        setSuccess(
          "Course created, but its ID was not returned."
        );
      }

      setCourse(INITIAL_COURSE);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }

      setError(
        err.status === 403
          ? "Access denied. You cannot create courses."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (status) => {
    setCreatedCourse((prev) => ({
      ...prev,
      status,
    }));
  };

  return (
    <main>
      <div className="login-form">
        <h2>Create Course</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title</label>

            <input
              id="title"
              name="title"
              value={course.title}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={course.description}
              onChange={handleChange}
              disabled={loading}
              required
              rows={4}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>

            <input
              id="category"
              name="category"
              value={course.category}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="level">Level</label>

            <select
              id="level"
              name="level"
              value={course.level}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="beginner">
                Beginner
              </option>

              <option value="intermediate">
                Intermediate
              </option>

              <option value="advanced">
                Advanced
              </option>
            </select>
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p role="status">{success}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Course"}
          </button>
        </form>

        {createdCourse && (
          <div className="created-course">
            <h3>{createdCourse.title}</h3>

            <CourseStatusActions
              key={createdCourse._id}
              id={createdCourse._id}
              token={token}
              status={createdCourse.status ?? "draft"}
              onUnauthorized={onUnauthorized}
              onStatusChange={handleStatusChange}
            />
          </div>
        )}
      </div>
    </main>
  );
};

export default CreateCoursePage;
