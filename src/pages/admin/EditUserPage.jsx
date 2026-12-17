import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router";
import { selectUser } from "../../features/auth/authSelectors";
import { sessionRestored } from "../../features/auth/authSlice";
import { showNotification } from "../../features/ui/uiSlice";
import QueryState from "../../components/QueryState";
import { getUser, saveUser, userKeys } from "../../services/userService";

function UserForm({ user }) {
  const [fields, setFields] = useState({
    fullName: user?.fullName ?? "",
    email: user?.email ?? "",
    role: user?.role ?? "learner",
    status: user?.status ?? true,
  });
  const [password, setPassword] = useState("");
  const currentUser = useSelector(selectUser);
  const ownAccount = currentUser.email === user?.email;
  const client = useQueryClient();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const mutation = useMutation({
    mutationFn: () => saveUser(user?._id, password ? { ...fields, password } : fields),
    onSuccess: (updated) => {
      client.setQueryData(userKeys.detail(updated._id), updated);
      return client.invalidateQueries({ queryKey: userKeys.lists });
    },
  });

  function change(event) {
    const { name, value, checked, type } = event.target;
    setFields((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  }

  function submit(event) {
    event.preventDefault();
    mutation.mutate(undefined, {
      onSettled: () => setPassword(""),
      onSuccess: (updated) => {
        if (ownAccount) {
          const { fullName, email, role, status } = updated;
          dispatch(sessionRestored({ fullName, email, role, status }));
        }
        dispatch(showNotification(user ? "User updated." : "User created."));
        navigate("/admin/users", { replace: true });
      },
    });
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={mutation.isPending}>
        <label className="form-group">
          Full name <input name="fullName" value={fields.fullName} onChange={change} required />
        </label>
        <label className="form-group">
          Email <input name="email" type="email" value={fields.email} onChange={change} required />
        </label>
        <label className="form-group">
          {user ? "New password (optional)" : "Password"}
          <input type="password" minLength={8} autoComplete="new-password" value={password}
            onChange={(event) => setPassword(event.target.value)} required={!user} />
        </label>
        <label className="form-group">
          Role
          <select name="role" value={fields.role} onChange={change} disabled={ownAccount}>
            <option value="learner">Learner</option>
            <option value="trainer">Trainer</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label><input name="status" type="checkbox" checked={fields.status} onChange={change} disabled={ownAccount} /> Active</label>
        {mutation.isError && <p role="alert">{mutation.error.message}</p>}
        <button>{mutation.isPending ? "Saving..." : "Save User"}</button>
      </fieldset>
    </form>
  );
}

export default function EditUserPage() {
  const { id } = useParams();
  const user = useQuery({
    queryKey: userKeys.detail(id),
    queryFn: ({ signal }) => getUser(id, signal),
    enabled: Boolean(id),
  });

  return (
    <main>
      <Link to="/admin/users">Back to users</Link>
      <div className="login-form">
        <h2>{id ? "Edit User" : "Create User"}</h2>
        {id && <QueryState query={user} loading="Loading user..." />}
        {(!id || user.isSuccess) && <UserForm key={id ?? "new"} user={user.data} />}
      </div>
    </main>
  );
}
