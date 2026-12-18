import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import CourseForm from "../../components/courses/CourseForm";
import CourseStatusActions from "../../components/courses/CourseStatusActions";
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
    <main className="course-editor-page">
      <nav className="editor-links" aria-label="Course management">
        <Link to={`/courses/${id}`}><ArrowLeft size={17} /> Back to course</Link>
        <Link to={`/courses/${id}/content`}><BookOpen size={17} /> Manage Content</Link>
      </nav>
      <div className="course-editor">
        <h1>Edit Course</h1>
        <CourseForm course={course} submitLabel="Save Changes" mutation={mutation} disabled={savingCourse} />
        {mutation.isSuccess && <p role="status">Course updated.</p>}
        <CourseStatusActions course={course} />
      </div>
    </main>
  );
}
