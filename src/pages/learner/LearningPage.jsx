import { useState } from "react";
import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router";
import QueryState from "../../components/QueryState";
import { store } from "../../app/store";
import { selectSessionVersion } from "../../features/auth/authSelectors";
import { getProgress, completeResource, progressKey, refreshProgress } from "../../services/progressService";
import { markResourceComplete } from "../../utils/learningProgress";
import LearningResource from "./LearningResource";
import LearningQuiz from "./LearningQuiz";

function LearningContent({ courseId }) {
  const [resourceId, setResourceId] = useState(null);
  const [quizModuleId, setQuizModuleId] = useState(null);
  const version = useSelector(selectSessionVersion);
  const client = useQueryClient();
  const key = progressKey(courseId);
  const progress = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getProgress(courseId, signal),
  });
  const quizPending = useIsMutating({ mutationKey: ["quiz-attempt", courseId] }) > 0;
  const completion = useMutation({
    mutationFn: (id) => {
      if (version !== selectSessionVersion(store.getState())) throw new Error("The session changed.");
      return completeResource(id);
    },
    onMutate: async (id) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData(key);
      client.setQueryData(key, markResourceComplete(previous, id));
      return previous;
    },
    onError: (_error, _id, previous) => {
      if (previous) client.setQueryData(key, previous);
    },
    onSettled: () => refreshProgress(client, courseId),
  });

  if (!progress.isSuccess) return <QueryState query={progress} loading="Loading learning progress..." />;

  const snapshot = progress.data;
  const accessible = snapshot.modules.filter((module) => !module.locked);
  const activeResource = accessible.flatMap((module) => module.resources).find((resource) => resource._id === resourceId);
  const activeQuiz = accessible.find((module) => module._id === quizModuleId && module.quizzes.length > 0);
  const nextResource = snapshot.nextResource;
  const nextQuiz = accessible.find((module) => module.quizzes.some((quiz) => quiz.required && !quiz.passed));
  const pending = completion.isPending || quizPending;

  function openResource(id) {
    completion.reset();
    setResourceId(id);
    setQuizModuleId(null);
  }

  function openQuiz(id) {
    setQuizModuleId(id);
    setResourceId(null);
  }

  return (
    <div className="learning-content">
      <p>Progress: {snapshot.progress}%</p>
      <progress aria-label="Course progress" max="100" value={snapshot.progress} />
      {nextResource && <button type="button" disabled={pending} onClick={() => openResource(nextResource._id)}>
        Resume: {nextResource.title}
      </button>}
      {!nextResource && nextQuiz && <button type="button" disabled={pending} onClick={() => openQuiz(nextQuiz._id)}>
        Resume with required quiz
      </button>}
      {snapshot.modules.length === 0 && <p>No modules available.</p>}
      <div className="course-list">
        {snapshot.modules.map((module) => (
          <section className="course-card" key={module._id}>
            <h3>{module.order}. {module.title}</h3>
            {module.locked && <p>Locked. Complete the earlier modules to continue.</p>}
            {module.completed && <p>Module completed</p>}
            <ul>
              {module.resources.map((resource) => (
                <li key={resource._id}>
                  <button type="button" disabled={module.locked || pending} onClick={() => openResource(resource._id)}>
                    {resource.title}{resource.completed ? " (completed)" : ""}
                  </button>
                </li>
              ))}
              {module.quizzes.map((quiz) => (
                <li key={quiz._id}>
                  <button type="button" disabled={module.locked || pending} onClick={() => openQuiz(module._id)}>
                    {quiz.title}{quiz.required ? " (required)" : ""}{quiz.passed ? " (passed)" : ""}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {activeResource && <LearningResource key={activeResource._id} courseId={courseId}
        resource={activeResource} completion={completion} />}
      {activeQuiz && <LearningQuiz key={activeQuiz._id} courseId={courseId} moduleId={activeQuiz._id} />}
    </div>
  );
}

export default function LearningPage() {
  const { id } = useParams();
  return (
    <main>
      <Link to="/learner/courses">Back to my learning</Link>
      <Link to={`/courses/${id}`}>Course details</Link>
      <h2>Learning</h2>
      <LearningContent key={id} courseId={id} />
    </main>
  );
}
