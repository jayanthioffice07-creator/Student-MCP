import os
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
print("Looking in:", dotenv_path)

load_dotenv(dotenv_path=dotenv_path)

key = os.getenv("GROQ_API_KEY")
print("Loaded:", key[:10] + "..." if key else None)
