import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import CourseForm from "../../components/CourseForm";
import { showNotification } from "../../features/ui/uiSlice";
import { courseKeys, createCourse } from "../../services/courseService";

export default function CreateCoursePage() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const mutation = useMutation({
    mutationFn: createCourse,
    onSuccess: (course) => {
      client.setQueryData(courseKeys.detail(course._id), course);
      return client.invalidateQueries({ queryKey: courseKeys.lists });
    },
  });

  return (
    <main>
      <div className="login-form">
        <h2>Create Course</h2>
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
