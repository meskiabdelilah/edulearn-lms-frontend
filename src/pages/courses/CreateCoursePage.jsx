
import { useState } from "react";
import { createCourse } from "../../services/courseService";

const CreateCoursePage = ({ token, onUnauthorized }) => {
  const [course, setCourse] = useState({
    title: "",
    description: "",
    category: "",
    level: "beginner",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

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

    try {
      await createCourse(course, token);

      setSuccess("Course created successfully!");

      setCourse({
        title: "",
        description: "",
        category: "",
        level: "beginner",
      });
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
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">
                Intermediate
              </option>
              <option value="advanced">
                Advanced
              </option>
            </select>
          </div>

          {error && <p className="error" role="alert">{error}</p>}

          {success && <p role="status">{success}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Course"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default CreateCoursePage;
        