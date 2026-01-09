// frontend/src/api/studentAdvisor.js

export async function askStudentAdvisor(prompt) {
  try {
    const res = await fetch("http://localhost:8000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: prompt }), // Changed from { prompt } to { question: prompt }
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();

    // Handle error responses from backend
    if (data.error) {
      throw new Error(data.error);
    }

    // ✅ Ensure the backend response is always a string
    if (typeof data.answer === "object") {
      data.answer = JSON.stringify(data.answer);
    }

    return data.answer || "No response received";
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}
