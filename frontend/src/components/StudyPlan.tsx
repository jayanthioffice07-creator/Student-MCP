import React from "react";

interface Props {
  course: string;
}

export default function StudyPlan({ course }: Props) {
  return (
    <div className="bg-white shadow rounded-lg p-4">
      <h3 className="font-bold mb-2">Study Plan for {course}</h3>
      <ul className="list-disc ml-4">
        <li>Week 1: Introduction & Basics</li>
        <li>Week 2: Deep Dive into Key Concepts</li>
        <li>Week 3: Practice with Quizzes</li>
        <li>Week 4: Final Exam & Review</li>
      </ul>
    </div>
  );
}
