
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import {
  getCourseById,
  updateCourse,
} from "../../services/courseService";

const EditCoursePage = ({ token, onUnauthorized }) => {
  const { id } = useParams();

  const [course, setCourse] = useState({
    title: "",
    description: "",
    category: "",
    level: "beginner",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Load the existing course when the ID changes.
  useEffect(() => {
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      setError(null);
      setSuccess(null);

      try {
        const data = await getCourseById(id);

        if (active) {
          setCourse({
            title: data.title ?? "",
            description: data.description ?? "",
            category: data.category ?? "",
            level: data.level ?? "beginner",
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCourse();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCourse((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await updateCourse(id, course, token);
      setSuccess("Course updated successfully!");
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }

      setError(
        err.status === 403
          ? "Access denied. You cannot edit this course."
          : err.message
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main>
        <p>Loading course...</p>
      </main>
    );
  }

  return (
    <main>
      <div className="login-form">
        <Link to="/courses">Back to courses</Link>

        <h2>Edit Course</h2>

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
              rows={4}
              required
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
              <option value="advanced">Advanced</option>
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

          <button type="submit" disabled={saving || !!error && error === "Course not found"}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default EditCoursePage;
