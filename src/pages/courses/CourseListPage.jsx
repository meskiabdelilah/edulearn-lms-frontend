import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getCourses } from "../../services/courseService";

const CourseListPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        const data = await getCourses();

        if (active) {
          setCourses(data);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCourses();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <main><p>Loading courses...</p></main>;
  }

  if (error) {
    return <main><p role="alert">{error}</p></main>;
  }

  return (
    <main>
      <h2>Courses</h2>

      {courses.length === 0 ? (
        <p>No courses available.</p>
      ) : (
        <div className="course-list">
          { courses.map((course) => (
            <div key={course._id} className="course-card">
              <h3>{course.title}</h3>
              <p>{course.description}</p>

              <Link to={`/courses/${course._id}`}>
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default CourseListPage;