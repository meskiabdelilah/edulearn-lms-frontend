import { useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router";
import { ArrowRight, LogOut, Menu, Plus, X } from "lucide-react";
import { selectUser } from "../../features/auth/authSelectors";
import { signedOut } from "../../features/auth/authSlice";
import Brand from "./Brand";

export default function Header() {
  const user = useSelector(selectUser);
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function logout() {
    dispatch(signedOut("manual"));
    navigate("/login", { replace: true });
  }

  function closeOnEscape(event) {
    if (open && event.key === "Escape") {
      setOpen(false);
      menuButton.current.focus();
    }
  }

  return (
    <header className="app-header">
      <div className="header-inner">
        <Brand />
        <div className="header-menu" onKeyDown={closeOnEscape} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
          <button ref={menuButton} className="ghost icon-button nav-toggle" aria-expanded={open} aria-controls="navigation"
            onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={open ? "main-nav is-open" : "main-nav"} id="navigation" aria-label="Main navigation"
            onClick={() => setOpen(false)}>
            {user && <NavLink to="/" end>Home</NavLink>}
            <NavLink to="/courses" end>Courses</NavLink>
            {user?.role === "admin" && <NavLink to="/admin/users">Users</NavLink>}
            {user?.role === "admin" && <NavLink to="/admin/courses">Manage Courses</NavLink>}
            {user?.role === "trainer" && <NavLink to="/trainer/courses">My Courses</NavLink>}
            {user?.role === "learner" && <NavLink to="/learner/courses">My Learning</NavLink>}
          </nav>
        </div>
        <div className="header-actions">
          {["admin", "trainer"].includes(user?.role) && (
            <Link className="button header-create" to="/courses/new" aria-label="Create Course">
              <Plus size={17} /><span>Create Course</span>
            </Link>
          )}
          {user ? (
            <>
              <div className="user-profile">
                <span className="avatar">{user.fullName.trim().slice(0, 1)}</span>
                <span className="identity">{user.fullName}<small>{user.role}</small></span>
              </div>
              <button type="button" className="ghost icon-button" onClick={logout} title="Logout" aria-label="Logout">
                <LogOut size={19} />
              </button>
            </>
          ) : (
            <Link className="button" to="/login">Sign in <ArrowRight size={17} /></Link>
          )}
        </div>
      </div>
    </header>
  );
}
