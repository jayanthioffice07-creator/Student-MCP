# ==============================================
# autogen_runner.py (MCP-Enabled Version with Debug Prints)
# ==============================================
import os
import sys
import asyncio
from dotenv import load_dotenv

from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.messages import TextMessage
from autogen_ext.models.openai import OpenAIChatCompletionClient
from autogen_ext.models.openai._model_info import ModelInfo as OpenAIModelInfo
from autogen_core import CancellationToken

print("Starting autogen_runner.py with MCP integration")

# --------------------------------------------------
# Load .env and API key
# --------------------------------------------------
dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
print(f"Loading .env from {dotenv_path}")
load_dotenv(dotenv_path=dotenv_path, override=True)

groq_api_key = os.getenv("GROQ_API_KEY", "").strip()
if not groq_api_key or not groq_api_key.startswith("gsk_"):
    print("ERROR: Invalid or missing GROQ_API_KEY in .env")
    sys.exit(1)
else:
    print(f"GROQ API key loaded: {groq_api_key[:10]}...")

# --------------------------------------------------
# MCP Client setup
# --------------------------------------------------
import subprocess
import json

def detect_tool_from_question(question: str) -> tuple[str, dict]:
    question_lower = question.lower()
    if any(word in question_lower for word in ["flashcard", "flash card", "cards for studying"]):
        topic = question
        for phrase in ["generate flashcards on", "create flashcards for", "flashcards on", "flash cards on"]:
            if phrase in question_lower:
                topic = question_lower.split(phrase, 1)[1].strip()
                break
        return "flashcards", {"topic": topic}
    elif any(word in question_lower for word in ["quiz", "questions", "test me"]):
        topic = question
        for phrase in ["quiz on", "questions on", "test me on", "generate quiz"]:
            if phrase in question_lower:
                topic = question_lower.split(phrase, 1)[1].strip()
                break
        return "quiz", {"topic": topic}
    elif any(word in question_lower for word in ["study plan", "learning plan", "schedule"]):
        course = question
        weeks = 4
        for phrase in ["study plan for", "learning plan for", "schedule for"]:
            if phrase in question_lower:
                course = question_lower.split(phrase, 1)[1].strip()
                break
        return "study_plan", {"course": course, "weeks": weeks}
    elif any(word in question_lower for word in ["summarize", "summary", "bullet points"]):
        return "summarize_chapter", {"text": question}
    elif any(word in question_lower for word in ["motivate", "motivation", "encourage"]):
        return "motivation_boost", {"student_name": "Student"}
    else:
        return "ask", {"question": question}

# --------------------------------------------------
# Call MCP Tool
# --------------------------------------------------
async def call_mcp_tool(tool_name: str, **kwargs) -> str:
    try:
        print(f"[MCP] Calling tool '{tool_name}' with args: {kwargs}")
        mcp_script = os.path.join(os.path.dirname(__file__), "student_mcp_server.py")
        process = subprocess.Popen(
            [sys.executable, mcp_script],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )

        # Prepare MCP protocol messages
        messages = []
        init_request = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "initialize",
            "params": {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "autogen-client", "version": "1.0.0"},
            },
        }
        messages.append(json.dumps(init_request))
        initialized_notification = {
            "jsonrpc": "2.0",
            "method": "notifications/initialized",
        }
        messages.append(json.dumps(initialized_notification))
        tool_request = {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {"name": tool_name, "arguments": kwargs},
        }
        messages.append(json.dumps(tool_request))

        input_data = "\n".join(messages) + "\n"
        print(f"[MCP] Sending to server: {input_data}")
        stdout, stderr = process.communicate(input=input_data, timeout=30)

        print(f"[MCP] Server stdout: {stdout}")
        print(f"[MCP] Server stderr: {stderr}")

        if process.returncode != 0:
            raise Exception(f"MCP server failed with return code {process.returncode}")

        responses = stdout.strip().split("\n")
        for response_line in responses:
            if response_line.strip():
                try:
                    response_data = json.loads(response_line)
                    if response_data.get("id") == 2 and "result" in response_data:
                        result = response_data["result"]
                        if isinstance(result, dict) and "content" in result:
                            # ✅ DEBUG LINE: MCP worked successfully
                            print("[DEBUG] >>> MCP SUCCESS: response coming from MCP server")
                            return result["content"][0]["text"]
                        elif isinstance(result, str):
                            print("[DEBUG] >>> MCP SUCCESS: simple string result from MCP server")
                            return result
                        else:
                            return str(result)
                except json.JSONDecodeError:
                    continue

        raise Exception("No valid tool response found in MCP server output")

    except subprocess.TimeoutExpired:
        print("[MCP] Server timeout - falling back to direct call")
        return await fallback_direct_call(tool_name, **kwargs)
    except Exception as e:
        print(f"[MCP] Error calling MCP server: {e}")
        print("[MCP] Falling back to direct call")
        return await fallback_direct_call(tool_name, **kwargs)

# --------------------------------------------------
# Fallback Groq call
# --------------------------------------------------
async def fallback_direct_call(tool_name: str, **kwargs) -> str:
    """Fallback to direct Groq call if MCP fails"""
    # ⚙️ DEBUG: show that fallback is being used
    print("[DEBUG] >>> FALLBACK GROQ USED: MCP failed, using Groq API directly")
    try:
        from groq import Groq
        client = Groq(api_key=groq_api_key)
        system_msg = (
            "You are a helpful AI Student Advisor. Provide clear, educational answers to student questions."
        )

        if tool_name == "ask":
            user_msg = kwargs.get("question", "")
        elif tool_name == "flashcards":
            topic = kwargs.get("topic", "")
            user_msg = f"Generate 10 flashcards on {topic}."
        elif tool_name == "quiz":
            topic = kwargs.get("topic", "")
            user_msg = f"Generate 5 quiz questions on {topic}."
        elif tool_name == "study_plan":
            course = kwargs.get("course", "")
            weeks = kwargs.get("weeks", 4)
            user_msg = f"Create a {weeks}-week study plan for {course}."
        elif tool_name == "summarize_chapter":
            text = kwargs.get("text", "")
            user_msg = f"Summarize this in 5 bullet points:\n\n{text}"
        elif tool_name == "motivation_boost":
            student_name = kwargs.get("student_name", "Student")
            user_msg = f"Give a motivational note for {student_name}."
        else:
            user_msg = kwargs.get("question", "")

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "system", "content": system_msg}, {"role": "user", "content": user_msg}],
            max_tokens=1000,
            temperature=0.7,
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"[FALLBACK] Error in direct call: {e}")
        return f"Error: {str(e)}"

# --------------------------------------------------
# Fallback LLM client for AutoGen
# --------------------------------------------------
model_client = OpenAIChatCompletionClient(
    model="llama-3.1-8b-instant",
    api_key=groq_api_key,
    base_url="https://api.groq.com/openai/v1",
    model_info=OpenAIModelInfo(
        type="chat.completions",
        mode="completion",
        vision=False,
        function_calling=False,
        json_output=False,
        structured_output=False,
        family="llama",
    ),
)

# --------------------------------------------------
# Main
# --------------------------------------------------
async def main():
    try:
        user_input = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else "Hello! What can you do?"
        print(f"User input: {user_input}")
        print("Detecting appropriate MCP tool...")
        tool_name, tool_kwargs = detect_tool_from_question(user_input)
        print(f"Selected tool: {tool_name} with args: {tool_kwargs}")

        mcp_response = await call_mcp_tool(tool_name, **tool_kwargs)

        if mcp_response and not mcp_response.startswith("Error"):
            print("MCP Response:", mcp_response)
            print(f"RESULT: {mcp_response}")
            return mcp_response

        print("MCP failed, falling back to direct autogen...")
        # 🤖 DEBUG: show that AutoGen fallback is happening
        print("[DEBUG] >>> AUTOGEN FALLBACK USED: Both MCP and Groq failed")

        agent = AssistantAgent(
            name="StudentAdvisor",
            model_client=model_client,
            system_message=(
                "You are a helpful AI Student Advisor. Provide educational answers about science, AI, and tech."
            ),
        )

        stream = agent.run_stream(
            task=TextMessage(source="user", content=user_input),
            cancellation_token=CancellationToken(),
        )

        output_chunks = []
        async for event in stream:
            if hasattr(event, "content") and isinstance(event.content, str):
                print("Agent output:", event.content)
                output_chunks.append(event.content)

        final_output = "\n".join(output_chunks).strip()
        print("\nFinal Answer:\n", final_output or "No output from agent.")
        if final_output:
            print(f"RESULT: {final_output}")
        return final_output or "No output from agent."

    except Exception as e:
        print(f"ERROR: Exception in autogen_runner: {e}")
        import traceback
        traceback.print_exc()
        error_msg = f"Error running agent: {e}"
        print(f"RESULT: {error_msg}")
        return error_msg


if __name__ == "__main__":
    try:
        result = asyncio.run(main())
        sys.exit(0)
    except Exception as e:
        print(f"FATAL ERROR: {e}")
        sys.exit(1)
