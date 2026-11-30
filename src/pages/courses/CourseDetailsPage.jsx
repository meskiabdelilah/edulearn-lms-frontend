
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getCourseById } from "../../services/courseService";

const CourseDetailsPage = ({ canEdit = false }) => {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      setError(null);
      setCourse(null);

      try {
        const data = await getCourseById(id);

        if (active) {
          setCourse(data);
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

  if (loading) {
    return (
      <main>
        <p>Loading course...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/courses">Back to courses</Link>
      </main>
    );
  }

  if (!course) {
    return (
      <main>
        <p>Course not found.</p>
        <Link to="/courses">Back to courses</Link>
      </main>
    );
  }

  return (
    <main>
      <div className="course-details">
        <Link to="/courses">Back to courses</Link>

        {canEdit && (
          <p>
            <Link to={`/courses/${id}/edit`}>
              Edit Course
            </Link>
          </p>
        )}

        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <p>Category: {course.category}</p>
        <p>Level: {course.level}</p>
      </div>
    </main>
  );
};

export default CourseDetailsPage;
