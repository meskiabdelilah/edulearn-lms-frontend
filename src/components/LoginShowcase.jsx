import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const slides = [
  {
    image: "listen",
    title: "Learn at your own pace.",
    description: "Pick up where you left off and track your progress, one lesson at a time.",
  },
  {
    image: "study",
    title: "Find your next course.",
    description: "Explore the catalog by subject and level to find a course that fits your goals.",
  },
  {
    image: "practice",
    title: "Put your skills to work.",
    description: "Test what you’ve learned with quizzes and revisit lessons whenever you need them.",
  },
];

export default function LoginShowcase() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  return (
    <aside className="showcase" aria-label="Learning on EduLearn" aria-roledescription="carousel">
      <img className="showcase-image" src={`/images/${slide.image}.webp`} alt="" fetchPriority="high" />
      <div className="showcase-content">
        <div aria-live="polite" aria-atomic="true">
          <h2>{slide.title}</h2>
          <p>{slide.description}</p>
        </div>
        <div className="showcase-controls">
          <div className="indicators">
            {slides.map(({ image, title }, position) => (
              <button key={image} aria-label={title} aria-pressed={position === index}
                onClick={() => setIndex(position)} />
            ))}
          </div>
          <button className="slide-control" aria-label="Previous slide" onClick={() => setIndex((index + slides.length - 1) % slides.length)}>
            <ArrowLeft size={21} />
          </button>
          <button className="slide-control" aria-label="Next slide" onClick={() => setIndex((index + 1) % slides.length)}>
            <ArrowRight size={21} />
          </button>
        </div>
      </div>
    </aside>
  );
}
