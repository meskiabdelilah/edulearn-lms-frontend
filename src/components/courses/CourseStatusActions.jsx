import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { changeCourseStatus, courseKeys } from "../../services/courseService";

export default function CourseStatusActions({ course }) {
  const client = useQueryClient();
  const id = course._id;
  const action = course.status === "published" ? "unpublish" : "publish";
  const savingCourse = useIsMutating({ mutationKey: courseKeys.write(id) }) > 0;
  const mutation = useMutation({
    mutationKey: courseKeys.write(id),
    mutationFn: () => changeCourseStatus(id, action),
    onSuccess: async (updated) => {
      await client.cancelQueries({ queryKey: courseKeys.detail(id) });
      client.setQueryData(courseKeys.detail(id), updated);
      return client.invalidateQueries({ queryKey: courseKeys.lists });
    },
  });

  return (
    <div className="course-status-actions">
      <p className={`course-status ${course.status}`}>Status: {course.status}</p>
      {mutation.isError && <p role="alert">{mutation.error.message}</p>}
      {course.status !== "archived" && (
        <button className="secondary" type="button" disabled={savingCourse} onClick={() => mutation.mutate()}>
          {mutation.isPending ? "Please wait..." : action === "publish" ? "Publish" : "Unpublish"}
        </button>
      )}
    </div>
  );
}
