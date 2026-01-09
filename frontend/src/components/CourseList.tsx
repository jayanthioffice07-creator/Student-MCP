
import React from "react";

interface Props {
  onSelect: (course: string) => void;
}

export default function CourseList({ onSelect }: Props) {
  const courses = ["AI Fundamentals", "Data Science", "Statistics"];

  return (
    <div className="bg-white shadow rounded-lg p-4">
      <h3 className="font-bold mb-2">Courses</h3>
      <ul>
        {courses.map((course) => (
          <li key={course}>
            <button
              className="text-blue-600 hover:underline"
              onClick={() => onSelect(course)}
            >
              {course}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
