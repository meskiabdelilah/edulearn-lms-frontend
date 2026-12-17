import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router";
import { selectUser } from "../features/auth/authSelectors";

export default function RoleGuard({ roles }) {
  const user = useSelector(selectUser);
  if (!roles.includes(user?.role)) return <Navigate to="/403" replace />;
  return <Outlet />;
}
