function coverTopic(course) {
  const subject = `${course.category ?? ""} ${course.title}`.toLowerCase();
  if (/photo|camera|video|film/.test(subject)) return "photo";
  if (/design|figma|illustrat|creative|art\b/.test(subject)) return "design";
  if (/data|analytics|financ|excel/.test(subject)) return "data";
  if (/music|audio|sound|language|english|podcast|content marketing/.test(subject)) return "audio";
  if (/develop|web|cod(e|ing)|react|python|program|javascript|software/.test(subject)) return "code";
  return "books";
}

export default function CourseCover({ course }) {
  return <div aria-hidden="true" className={`course-cover cover-${coverTopic(course)}`} />;
}
