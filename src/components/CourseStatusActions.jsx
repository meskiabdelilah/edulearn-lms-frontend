import { useState } from "react";
import {
  publishCourse,
  unpublishCourse,
} from "../services/courseService";

function CourseStatusActions({
  id,
  token,
  status,
  onStatusChange,
  onUnauthorized,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isPublished = status === "published";

  const handleStatusChange = async () => {
    setLoading(true);
    setError("");

    try {
      const data = isPublished
        ? await unpublishCourse(id, token)
        : await publishCourse(id, token);

      const nextStatus =
        data?.data?.status ??
        data?.course?.status ??
        data?.status ??
        (isPublished ? "draft" : "published");

      onStatusChange(nextStatus);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
      } else if (err.status === 403) {
        setError("Access denied.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p>Status: {status}</p>

      {error && <p role="alert">{error}</p>}

      <button
        type="button"
        onClick={handleStatusChange}
        disabled={loading}
      >
        {loading
          ? "Please wait..."
          : isPublished
            ? "Unpublish"
            : "Publish"}
      </button>
    </div>
  );
}

export default CourseStatusActions;