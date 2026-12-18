import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { Link } from "react-router";
import { changeEnrollment, enrollmentKeys, getEnrollment } from "../../../services/enrollmentService";
import { progressKey } from "../../../services/progressService";
import QueryState from "../../../components/shared/QueryState";
import "../learner.css";

export default function EnrollmentActions({ id }) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: enrollmentKeys.detail(id),
    queryFn: ({ signal }) => getEnrollment(id, signal),
  });
  const mutation = useMutation({
    mutationFn: (enrolled) => changeEnrollment(id, enrolled),
    onSuccess: async (_response, enrolled) => {
      if (enrolled) {
        client.setQueryData(enrollmentKeys.detail(id), { enrolled: false, enrollment: null });
        client.removeQueries({ queryKey: progressKey(id) });
        client.removeQueries({ queryKey: ["resource-content", id] });
        client.removeQueries({ queryKey: ["learning-quiz", id] });
      }
      await Promise.all([
        client.invalidateQueries({ queryKey: enrollmentKeys.detail(id) }),
        client.invalidateQueries({ queryKey: enrollmentKeys.lists }),
      ]);
    },
  });
  if (!query.isSuccess) return <QueryState query={query} loading="Checking enrollment..." />;

  const enrolled = query.data.enrolled;
  let label = enrolled ? "Cancel Enrollment" : "Enroll";
  if (mutation.isPending) label = "Please wait...";
  return (
    <section className="enrollment-actions">
      {enrolled && !mutation.isPending && (
        <Link className="button" to={`/learner/courses/${id}`}>
          Continue Learning <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
      <button className={enrolled ? "ghost cancel-enrollment" : undefined}
        type="button" disabled={mutation.isPending} onClick={() => mutation.mutate(enrolled)}>
        {!enrolled && <BookOpenCheck size={18} aria-hidden="true" />} {label}
      </button>
      {mutation.isError && <p role="alert">{mutation.error.message}</p>}
      {mutation.isSuccess && <p role="status">{enrolled ? "Enrollment active." : "Enrollment cancelled."}</p>}
    </section>
  );
}
