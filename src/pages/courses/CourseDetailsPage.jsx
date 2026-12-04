
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getCourseById } from "../../services/courseService";
import CourseStatusActions from "../../components/CourseStatusActions";

function CourseDetailsPage({
  canEdit = false,
  token,
  onUnauthorized,
}) {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      setError("");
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

  const handleStatusChange = (status) => {
    setCourse((prev) => ({
      ...prev,
      status,
    }));
  };

  if (loading) {
    return <main>Loading course...</main>;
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
    return <main>Course not found.</main>;
  }

  return (
    <main>
      <div className="course-details">
        <Link to="/courses">Back to courses</Link>

        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <p>Category: {course.category}</p>
        <p>Level: {course.level}</p>

        {canEdit && token && (
          <>
            {course.status === "published" && (
              <Link to={`/courses/${id}/edit`}>
                Edit Course
              </Link>
            )}

            <CourseStatusActions
              key={id}
              id={id}
              token={token}
              status={course.status}
              onStatusChange={handleStatusChange}
              onUnauthorized={onUnauthorized}
            />
          </>
        )}
      </div>
    </main>
  );
}

export default CourseDetailsPage;
