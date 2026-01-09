#!/usr/bin/env python3
"""Quick test to verify the fix works"""

import asyncio
import sys
import os

# Add the current directory to the path
sys.path.insert(0, os.path.dirname(__file__))

from api_server import call_autogen_agent

async def test_agent():
    """Test the agent function directly"""
    print("Testing call_autogen_agent function...")
    try:
        result = await call_autogen_agent("what is science?")
        print(f"Result: {result[:100]}...")
        return "ERROR:" not in result
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    success = asyncio.run(test_agent())
    print(f"Test {'PASSED' if success else 'FAILED'}")