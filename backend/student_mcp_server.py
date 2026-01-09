import os
import sys
from dotenv import load_dotenv
from fastmcp import FastMCP
from groq import Groq
import asyncio

# --------------------------------------------------
# Load environment variables
# --------------------------------------------------
dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
sys.stderr.write(f"[INFO] Loading .env from: {dotenv_path}\n")
load_dotenv(dotenv_path=dotenv_path)

api_key = os.getenv("GROQ_API_KEY", "").strip()
sys.stderr.write(f"[INFO] Key head: {api_key[:10]} ...\n")
sys.stderr.write(f"[INFO] Key length: {len(api_key)}\n")

if not api_key or not api_key.startswith("gsk_"):
    raise RuntimeError("Invalid GROQ_API_KEY")

# --------------------------------------------------
# Initialize Groq + FastMCP
# --------------------------------------------------
client = Groq(api_key=api_key)
mcp = FastMCP("student-advisor-mcp")

def chat_response(prompt: str) -> str:
    """Get response from Groq LLM"""
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system", 
                    "content": "You are a helpful AI Student Advisor. Provide clear, educational answers to student questions about science, AI, and technology."
                },
                {
                    "role": "user", 
                    "content": prompt
                }
            ],
            max_tokens=1000,
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Error getting response: {str(e)}"

# --------------------------------------------------
# Tools
# --------------------------------------------------
@mcp.tool()
def ask(question: str) -> str:
    """Answer general questions about science, AI, and technology"""
    print("Jayanthi")
    return chat_response(question)

@mcp.tool()
def quiz(topic: str) -> str:
    """Generate quiz questions on a specific topic"""
    return chat_response(f"Generate 5 quiz questions on {topic}.")

@mcp.tool()
def summarize_chapter(text: str) -> str:
    """Summarize a chapter or text in bullet points"""
    return chat_response(f"Summarize this chapter in 5 bullet points:\n\n{text}")

@mcp.tool()
def flashcards(topic: str) -> str:
    """Generate flashcards for studying a topic"""
    return chat_response(f"Generate 10 flashcards on {topic}. Format each flashcard as:\n\nFLASHCARD [number]:\nFRONT: [question only]\nBACK: [answer only]\n\nMake questions concise and answers clear. Perfect for flip-card studying.")

@mcp.tool()
def study_plan(course: str, weeks: int = 4) -> str:
    """Create a study plan for a course"""
    return chat_response(f"Create a {weeks}-week study plan for {course}.")

@mcp.tool()
def motivation_boost(student_name: str = "Student") -> str:
    """Provide motivational message for students"""
    return chat_response(f"Give a 2-line motivational note for {student_name} preparing for exams.")

# --------------------------------------------------
# Run MCP server
# --------------------------------------------------
if __name__ == "__main__":
    sys.stderr.write("[INFO] Starting MCP server: student-advisor-mcp\n")
    sys.stderr.flush()
    
    async def main():
        try:
            # Run the MCP server with stdio transport
            await mcp.run_stdio_async()
        except Exception as e:
            sys.stderr.write(f"[ERROR] MCP server crashed: {e}\n")
            sys.stderr.flush()
            raise
    
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        sys.stderr.write("[INFO] MCP server stopped by user\n")
    except Exception as e:
        sys.stderr.write(f"[FATAL] MCP server fatal error: {e}\n")
        sys.exit(1)