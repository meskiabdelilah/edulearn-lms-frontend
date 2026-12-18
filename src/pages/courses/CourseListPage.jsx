import { useState } from "react";
import { Search, X } from "lucide-react";
import CourseGrid from "./components/CourseGrid";

const titles = { public: "Courses", admin: "Manage Courses", trainer: "My Courses" };

export default function CourseListPage({ type = "public" }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [filters, setFilters] = useState({});
  const [status, setStatus] = useState("");

  function applySearch(event) {
    event.preventDefault();
    setFilters({
      keyword: search.trim() || undefined,
      category: category.trim() || undefined,
      level: level || undefined,
    });
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setCategory("");
    setLevel("");
    setStatus("");
    setFilters({});
    setPage(1);
  }

  return (
    <main>
      <div className="catalog-heading">
        <h1>{titles[type]}</h1>
        {(status || filters.keyword || filters.category || filters.level) && (
          <button className="text-button" onClick={clearFilters}><X size={16} /> Clear filters</button>
        )}
      </div>
      {type !== "trainer" && (
        <form onSubmit={applySearch} className={`directory-filters ${type}-filters`}>
          <label className="directory-search">
            Search courses
            <span>
              <Search size={18} />
              <input type="search" placeholder="Search by keyword" value={search} onChange={(event) => setSearch(event.target.value)} />
            </span>
          </label>
          <label>
            Category
            <input placeholder="All categories" value={category} onChange={(event) => setCategory(event.target.value)} />
          </label>
          <label>
            Level
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              <option value="">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          {type === "admin" && (
            <label>
              Status
              <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                <option value="">All statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          )}
          <button>Search</button>
        </form>
      )}
      <CourseGrid type={type} filters={{ ...filters, status: status || undefined }} page={page} onPageChange={setPage} />
    </main>
  );
}
