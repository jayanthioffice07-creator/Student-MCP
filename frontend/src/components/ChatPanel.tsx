import React, { useState } from "react";
import { askStudentAdvisor } from "../api/studentAdvisor"; // ✅ using unified API

export default function ChatPanel() {
  const [question, setQuestion] = useState("");
  const [tool, setTool] = useState("ask"); // default tool
  const [response, setResponse] = useState("");

  const handleSubmit = async () => {
    if (!question.trim()) return;
    try {
      // Combine tool + question into a single formatted prompt for backend
      const prompt = `Tool: ${tool}\nQuestion: ${question}`;
      
      const answer = await askStudentAdvisor(prompt);
      setResponse(answer);
    } catch (err: any) {
      setResponse("❌ Error: " + err.message);
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow col-span-2">
      <h3 className="text-lg font-bold mb-2">🧑‍🎓 Ask Student Advisor</h3>

      {/* Tool Selector */}
      <select
        className="border p-2 rounded mb-2 w-full"
        value={tool}
        onChange={(e) => setTool(e.target.value)}
      >
        <option value="ask">Ask a Question</option>
        <option value="quiz">Generate Quiz</option>
        <option value="summarize_chapter">Summarize Chapter</option>
        <option value="flashcards">Flashcards</option>
        <option value="study_plan">Study Plan</option>
        <option value="analyze_mistakes">Analyze Mistakes</option>
        <option value="motivation_boost">Motivation Boost</option>
        <option value="next_steps">Next Steps</option>
      </select>

      {/* Input box */}
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Type your question, topic, or text here..."
        className="border w-full p-2 rounded mb-2"
      />

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Submit
      </button>

      {/* Response */}
      <div className="mt-4 bg-gray-100 p-2 rounded">
        <h4 className="font-semibold">Answer:</h4>
        <pre className="text-sm whitespace-pre-wrap">{response}</pre>
      </div>
    </div>
  );
}
