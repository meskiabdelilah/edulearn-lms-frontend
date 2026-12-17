import { useState } from "react";
import { useDispatch } from "react-redux";
import { signedIn } from "../features/auth/authSlice";
import { login } from "../services/authService";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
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
    }
  }

  return (
    <div className="login-form">
      <h2>Welcome back</h2>
      <p className="login-description">
        Sign in to access your learning platform.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter your email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default LoginForm;
