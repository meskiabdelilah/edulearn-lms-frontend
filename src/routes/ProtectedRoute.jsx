import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";
import { selectManualLogout, selectUser } from "../features/auth/authSelectors";

export default function ProtectedRoute() {
  const user = useSelector(selectUser);
  const manualLogout = useSelector(selectManualLogout);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={manualLogout ? null : { from: location }} />;
  return <Outlet />;
}
