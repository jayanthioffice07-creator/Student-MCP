import React, { useState } from "react";

interface Props {
  course: string;
}

export default function QuizPanel({ course }: Props) {
  const [questions, setQuestions] = useState<string[]>([]);

  const generateQuiz = () => {
    setQuestions([
      `What is ${course}?`,
      `Explain one key concept from ${course}.`,
      `Why is ${course} important?`,
    ]);
  };

  return (
    <div className="bg-white shadow rounded-lg p-4">
      <h3 className="font-bold mb-2">Quiz for {course}</h3>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded mb-2"
        onClick={generateQuiz}
      >
        Generate Quiz
      </button>
      <ul className="list-disc ml-4">
        {questions.map((q, i) => (
          <li key={i}>{q}</li>
        ))}
      </ul>
    </div>
  );
}
