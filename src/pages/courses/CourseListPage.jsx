import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { courseDetailOptions, courseKeys, getCourses } from "../../services/courseService";
import QueryState from "../../components/QueryState";
import Pagination from "../../components/Pagination";

const titles = { public: "Courses", admin: "Manage Courses", trainer: "My Courses" };

export default function CourseListPage({ type = "public" }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const params = { page, keyword: keyword || undefined, status: status || undefined };
  const client = useQueryClient();
  const courses = useQuery({
    queryKey: courseKeys.list(type, params),
    queryFn: ({ signal }) => getCourses(type, params, signal),
  });

  function applySearch(event) {
    event.preventDefault();
    setKeyword(search.trim());
    setPage(1);
  }

  return (
    <main>
      <h2>{titles[type]}</h2>
      {type !== "trainer" && (
        <form onSubmit={applySearch} className="list-controls">
          <label>Search courses <input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <button>Search</button>
          {type === "admin" && (
            <label>
              Status{" "}
              <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                <option value="">All</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          )}
        </form>
      )}
      <QueryState query={courses} loading="Loading courses..." />
      {courses.isSuccess && (
        <>
          {courses.data.data.length === 0 && <p>No courses available.</p>}
          <div className="course-list">
            {courses.data.data.map((course) => {
              const prefetch = () => client.prefetchQuery(courseDetailOptions(course._id));
              return (
                <article key={course._id} className="course-card">
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  {type !== "public" && <p>Status: {course.status}</p>}
                  <Link to={`/courses/${course._id}`} onFocus={prefetch} onMouseEnter={prefetch}>
                    View Details
                  </Link>
                </article>
              );
            })}
          </div>
          <Pagination page={page} totalPages={courses.data.totalPages ?? 1} onChange={setPage} />
        </>
      )}
    </main>
  );
}
