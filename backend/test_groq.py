import os
from dotenv import load_dotenv

print("CWD:", os.getcwd())

load_dotenv(dotenv_path="./.env")
api_key = os.getenv("GROQ_API_KEY")

print("DEBUG Loaded key:", repr(api_key))
print("DEBUG Starts with gsk_:", api_key.startswith("gsk_") if api_key else None)
