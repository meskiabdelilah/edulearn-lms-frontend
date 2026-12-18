import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router";
import LoginForm from "../../components/auth/LoginForm";
import { selectUser } from "../../features/auth/authSelectors";

export default function LoginPage() {
  const user = useSelector(selectUser);
  const { state } = useLocation();

  if (user) {
    return <Navigate to={state?.from ?? "/"} replace />;
  }

  return <LoginForm />;
}