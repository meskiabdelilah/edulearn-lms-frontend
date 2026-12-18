import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  selectToken,
  selectUser
} from "../features/auth/authSelectors";

import {
  sessionRestored,
  signedOut
} from "../features/auth/authSlice";

import { getProfile } from "../services/authService";

export default function SessionGate({ children }) {
  const token = useSelector(selectToken);
  const user = useSelector(selectUser);
  const dispatch = useDispatch();

  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || user) return;

    const controller = new AbortController();

    async function restoreSession() {
      try {
        const profile = await getProfile(
          undefined,
          controller.signal
        );

        if (!controller.signal.aborted) {
          dispatch(sessionRestored(profile));
        }
      } catch (failure) {
        if (!controller.signal.aborted && failure.status !== 401) {
          setError(failure.message);
        }
      }
    }

    restoreSession();

    return () => controller.abort();
  }, [token, user, attempt, dispatch]);

  function handleRetry() {
    setError("");
    setAttempt(previous => previous + 1);
  }

  function handleLogout() {
    dispatch(signedOut("manual"));
  }

  if (!token || user) {
    return children;
  }

  if (!error) {
    return (
      <main className="query-state">
        <p role="status">Restoring session...</p>
      </main>
    );
  }

  return (
    <main className="query-state">
      <p role="alert">{error}</p>

      <button onClick={handleRetry}>
        Retry
      </button>

      <button
        className="text-button"
        onClick={handleLogout}
      >
        Logout
      </button>
    </main>
  );
}