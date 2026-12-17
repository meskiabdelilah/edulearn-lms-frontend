import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";
import { selectUser } from "../features/auth/authSelectors";

export default function ProtectedRoute() {
  const user = useSelector(selectUser);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
