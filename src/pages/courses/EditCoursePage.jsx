import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router";
import CourseForm from "../../components/CourseForm";
import CourseStatusActions from "../../components/CourseStatusActions";
import { courseKeys, updateCourse } from "../../services/courseService";

export default function EditCoursePage() {
  const course = useOutletContext();
  const id = course._id;
  const client = useQueryClient();
  const savingCourse = useIsMutating({ mutationKey: courseKeys.write(id) }) > 0;
  const mutation = useMutation({
    mutationKey: courseKeys.write(id),
    mutationFn: (fields) => updateCourse(id, fields),
    onSuccess: async (updated) => {
      await client.cancelQueries({ queryKey: courseKeys.detail(id) });
      client.setQueryData(courseKeys.detail(id), updated);
      return client.invalidateQueries({ queryKey: courseKeys.lists });
    },
  });

  return (
    <main>
      <Link to={`/courses/${id}`}>Back to course</Link>
      <Link to={`/courses/${id}/content`}>Manage Content</Link>
      <div className="login-form">
        <h2>Edit Course</h2>
        <CourseForm course={course} submitLabel="Save Changes" mutation={mutation} disabled={savingCourse} />
        {mutation.isSuccess && <p role="status">Course updated.</p>}
        <CourseStatusActions course={course} />
      </div>
    </main>
  );
}
