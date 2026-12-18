import { Link } from "react-router";

export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="EduLearn home">
      <img width="42" height="42" src="/edulearn.svg" alt="" />
      EduLearn
    </Link>
  );
}
