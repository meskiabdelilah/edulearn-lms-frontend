import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router";
import { ArrowRight, BookOpen, CircleHelp, Eye, EyeOff, LockKeyhole, Mail, X } from "lucide-react";
import { signedIn } from "../../features/auth/authSlice";
import { login } from "../../services/authService";
import Brand from "../layout/Brand";
import Footer from "../layout/Footer";
import LoginShowcase from "./LoginShowcase";
import Notification from "../shared/Notification";
import "./login.css";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const help = useRef(null);
  const dispatch = useDispatch();

  async function handleSubmit(event) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const session = await login({ email, password });
      dispatch(signedIn(session));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setIsLoading(false);
      setPassword("");
      setIsVisible(false);
    }
  }

  return (
    <main className="sign-in">
      <div className="sign-in-panel">
        <Brand />
        <div className="sign-in-content">
          <Notification />
          <h1>Welcome back</h1>
          <p className="login-description">Sign in to continue your learning journey.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <div className="field-with-icon">
                <Mail size={20} aria-hidden="true" />
                <input type="email" id="email" name="email" placeholder="Enter your email"
                  autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>
                <button className="text-button" type="button" onClick={() => help.current.showModal()}>Forgot password?</button>
              </div>
              <div className="field-with-icon">
                <LockKeyhole size={20} aria-hidden="true" />
                <input type={isVisible ? "text" : "password"} id="password" name="password"
                  placeholder="Enter your password" autoComplete="current-password" required
                  value={password} onChange={(event) => setPassword(event.target.value)} />
                <button type="button" className="ghost icon-button" aria-label={isVisible ? "Hide password" : "Show password"}
                  onClick={() => setIsVisible(!isVisible)}>
                  {isVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Sign in"} <ArrowRight size={19} />
            </button>
          </form>
          <div className="login-divider">or</div>
          <Link className="button secondary" to="/courses"><BookOpen size={20} /> Browse courses</Link>
        </div>
        <div className="login-footer">
          <Footer />
          <button className="text-button" type="button" onClick={() => help.current.showModal()}>
            <CircleHelp size={17} /> Get help
          </button>
        </div>
        <dialog ref={help} aria-labelledby="sign-in-help">
          <button type="button" className="ghost icon-button" aria-label="Close" onClick={() => help.current.close()}>
            <X size={20} />
          </button>
          <h2 id="sign-in-help">Help signing in</h2>
          <p>Use the email address registered with your school or training provider.</p>
          <p>If you forgot your password or your account is inactive, contact your course administrator to restore access.</p>
        </dialog>
      </div>
      <LoginShowcase />
    </main>
  );
}

export default LoginForm;
