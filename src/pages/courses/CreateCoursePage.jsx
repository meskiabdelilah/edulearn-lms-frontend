import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { selectUser } from "../../features/auth/authSelectors";
import CourseForm from "../../components/courses/CourseForm";
import { showNotification } from "../../features/ui/uiSlice";
import { courseKeys, createCourse } from "../../services/courseService";

export default function CreateCoursePage() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const mutation = useMutation({
    mutationFn: createCourse,
    onSuccess: (course) => {
      client.setQueryData(courseKeys.detail(course._id), course);
      return client.invalidateQueries({ queryKey: courseKeys.lists });
    },
  });

  return (
    <main className="course-editor-page">
      <Link className="course-back" to={`/${user.role}/courses`}><ArrowLeft size={17} /> Back to courses</Link>
      <div className="course-editor">
        <h1>Create Course</h1>
        <CourseForm
          submitLabel="Create Course"
          mutation={mutation}
          onSubmit={(fields) => mutation.mutate(fields, {
            onSuccess: (course) => {
              dispatch(showNotification("Course created."));
              navigate(`/courses/${course._id}/edit`, { replace: true });
            },
          })}
        />
      </div>
    </main>
  );
}
