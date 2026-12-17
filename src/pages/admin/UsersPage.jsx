import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { getUsers, userKeys } from "../../services/userService";
import Pagination from "../../components/Pagination";
import QueryState from "../../components/QueryState";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const params = { page, role: role || undefined, status: status || undefined, keyword: keyword || undefined };
  const users = useQuery({
    queryKey: userKeys.list(params),
    queryFn: ({ signal }) => getUsers(params, signal),
  });

  function applySearch(event) {
    event.preventDefault();
    setKeyword(search.trim());
    setPage(1);
  }

  return (
    <main>
      <h2>Users</h2>
      <Link to="/admin/users/new">Create User</Link>
      <form onSubmit={applySearch} className="list-controls">
        <label>Search users <input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <button>Search</button>
        <label>
          Role{" "}
          <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="learner">Learner</option>
            <option value="trainer">Trainer</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>
          Status{" "}
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </form>
      <QueryState query={users} loading="Loading users..." />
      {users.isSuccess && (
        <>
          {users.data.data.length === 0 && <p>No users found.</p>}
          <div className="course-list">
            {users.data.data.map((user) => (
              <article className="course-card" key={user._id}>
                <h3>{user.fullName}</h3>
                <p>{user.email}</p>
                <p>{user.role} · {user.status ? "Active" : "Inactive"}</p>
                <Link to={`/admin/users/${user._id}/edit`}>Edit User</Link>
              </article>
            ))}
          </div>
          <Pagination page={page} totalPages={users.data.totalPages} onChange={setPage} />
        </>
      )}
    </main>
  );
}
