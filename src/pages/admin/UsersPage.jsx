import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Pencil, Search, UserPlus, UsersRound } from "lucide-react";
import { getUsers, userKeys } from "../../services/userService";
import Pagination from "../../components/shared/Pagination";
import QueryState from "../../components/shared/QueryState";
import "./users.css";

function AccountRow({ user }) {
  const names = user.fullName.trim().split(/\s+/);
  const initials = names.slice(0, 2).map((name) => name[0]).join("");

  return (
    <article className="account-row">
      <span className={`account-avatar ${user.role}`} aria-hidden="true">{initials}</span>
      <h2>{user.fullName}</h2>
      <p className="account-email">{user.email}</p>
      <p className={`account-access ${user.status ? "active" : "inactive"}`}>
        {user.role} · {user.status ? "Active" : "Inactive"}
      </p>
      <Link to={`/admin/users/${user._id}/edit`} className="account-edit">
        <Pencil size={15} aria-hidden="true" />
        Edit User
      </Link>
    </article>
  );
}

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
    <main className="user-directory">
      <div className="directory-title">
        <h1>Users</h1>
        <Link className="button" to="/admin/users/new">
          <UserPlus size={18} aria-hidden="true" /> Create User
        </Link>
      </div>
      <form onSubmit={applySearch} className="directory-filters">
        <label className="directory-search">
          Search users
          <span>
            <Search size={18} aria-hidden="true" />
            <input type="search" placeholder="Name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
          </span>
        </label>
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
        <button>Search</button>
      </form>
      <QueryState query={users} loading="Loading users..." />
      {users.isSuccess && (
        <>
          <div className="account-list">
            {users.data.data.length === 0 ? (
              <p className="accounts-empty"><UsersRound size={28} aria-hidden="true" /> No users found.</p>
            ) : (
              <div className="account-columns" aria-hidden="true">
                <span>Name</span><span>Email</span><span>Role &amp; status</span><span>Action</span>
              </div>
            )}
            {users.data.data.map((user) => <AccountRow key={user._id} user={user} />)}
          </div>
          <Pagination page={page} totalPages={users.data.totalPages} onChange={setPage} />
        </>
      )}
    </main>
  );
}
