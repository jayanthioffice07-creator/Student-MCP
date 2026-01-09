# ==============================================
# api_server.py — FULLY FIXED VERSION
# ==============================================
import os
import asyncio
import json
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# --------------------------------------------------
# Load environment variables
# --------------------------------------------------
dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=dotenv_path, override=True)

# --------------------------------------------------
# FastAPI setup
# --------------------------------------------------
app = FastAPI(title="Student Advisor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class AskRequest(BaseModel):
    question: str | None = None
    topic: str | None = None
    prompt: str | None = None


# --------------------------------------------------
# Utility: call autogen_runner.py as subprocess
# --------------------------------------------------
async def call_autogen_agent(prompt: str) -> str:
    """Run autogen_runner.py with the provided prompt."""
    import subprocess
    import sys
    
    try:
        print(f"\nLaunching autogen_runner.py with prompt: {prompt!r}")

        clean_prompt = prompt.replace("\n", " ").strip()

        script_dir = os.path.dirname(os.path.abspath(__file__))
        autogen_script = os.path.join(script_dir, "autogen_runner.py")

        if not os.path.exists(autogen_script):
            return f"ERROR: autogen_runner.py not found at {autogen_script}"

        # Ensure .env is available for the subprocess
        env = os.environ.copy()
        groq_key = env.get("GROQ_API_KEY", "")
        if not groq_key:
            print("WARNING: GROQ_API_KEY missing in environment.")

        # Use synchronous subprocess to avoid Windows asyncio issues
        try:
            result = subprocess.run(
                [sys.executable, autogen_script, clean_prompt],
                capture_output=True,
                text=True,
                cwd=script_dir,
                env=env,
                timeout=30  # 30 second timeout
            )
        except subprocess.TimeoutExpired:
            return "ERROR: Agent execution timed out after 30 seconds"

        stdout_text = result.stdout.strip()
        stderr_text = result.stderr.strip()

        print(f"Process return code: {result.returncode}")
        if stderr_text:
            print("STDERR:", stderr_text)
        if stdout_text:
            print("STDOUT:", stdout_text)

        if result.returncode != 0:
            print(f"ERROR: Process exited with {result.returncode}")
            return f"ERROR: Agent error (code {result.returncode}): {stderr_text or 'Unknown failure'}"

        if not stdout_text:
            print("WARNING: No output received from autogen_runner.")
            return "WARNING: No output from agent."

        # Look for RESULT: prefix in output and extract everything after it
        if 'RESULT: ' in stdout_text:
            result_start = stdout_text.find('RESULT: ')
            if result_start != -1:
                final_result = stdout_text[result_start + 8:].strip()  # Skip "RESULT: "
                print(f"SUCCESS: Extracted result: {final_result[:100]}...")
                return final_result
        
        # Fallback: look for "Final Answer:" section
        if 'Final Answer:' in stdout_text:
            final_start = stdout_text.find('Final Answer:')
            if final_start != -1:
                final_result = stdout_text[final_start + 13:].strip()  # Skip "Final Answer:"
                print(f"SUCCESS: Using Final Answer section: {final_result[:100]}...")
                return final_result
        
        # Last fallback to full stdout
        print("SUCCESS: Using full stdout as result")
        return stdout_text

    except Exception as e:
        print("ERROR: Exception in call_autogen_agent:", e)
        import traceback
        traceback.print_exc()
        return f"ERROR: Exception running agent: {str(e)}"


# --------------------------------------------------
# POST /ask
# --------------------------------------------------
@app.post("/ask")
async def ask(req: Request):
    """Handles questions from frontend UI."""
    try:
        data = await req.json()
        print("\nIncoming JSON:", json.dumps(data, indent=2))

        # Flexible key lookup - handle both question and prompt
        question = (
            data.get("question")
            or data.get("prompt") 
            or data.get("topic")
            or ""
        ).strip()

        # Remove prefixed words like “Tool:” or “Question:”
        # Clean up the question by removing tool prefixes but keeping the actual question
        if "Question:" in question:
            # Extract just the part after "Question:"
            parts = question.split("Question:", 1)
            if len(parts) > 1:
                question = parts[1].strip()
        
        # Remove other prefixes
        question = (
            question.replace("Tool: ask", "")
            .replace("Tool: quiz", "")
            .replace("Tool:", "")
            .strip()
        )

        if not question:
            return {"answer": "WARNING: No valid question provided."}

        answer = await call_autogen_agent(question)
        return {"answer": answer}

    except Exception as e:
        print("ERROR: Error in /ask:", e)
        return {"error": str(e)}


# --------------------------------------------------
# GET /
# --------------------------------------------------
@app.get("/")
async def root():
    return {"status": "SUCCESS: API running successfully"}
