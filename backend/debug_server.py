#!/usr/bin/env python3
import asyncio
import sys
import os
from api_server import call_autogen_agent

async def test_direct():
    print("Testing call_autogen_agent directly...")
    try:
        result = await call_autogen_agent("Hello, what is AI?")
        print("SUCCESS:", result[:100] + "..." if len(result) > 100 else result)
    except Exception as e:
        print("ERROR:", e)
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_direct())