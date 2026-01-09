#!/usr/bin/env python3
"""Quick test script to debug the API issue"""

import asyncio
import requests
import json
import subprocess
import sys
import os

async def test_direct_call():
    """Test calling autogen_runner.py directly"""
    print("=== Testing direct call ===")
    try:
        result = subprocess.run([
            sys.executable, "autogen_runner.py", "what is science?"
        ], capture_output=True, text=True, cwd=os.path.dirname(__file__))
        
        print(f"Return code: {result.returncode}")
        print(f"STDOUT: {result.stdout}")
        print(f"STDERR: {result.stderr}")
        return result.returncode == 0
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_api_call():
    """Test calling the API"""
    print("\n=== Testing API call ===")
    try:
        response = requests.post(
            "http://localhost:8000/ask",
            json={"question": "what is science?"},
            timeout=30
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    print("Running API debugging tests...")
    
    # Test 1: Direct call
    direct_ok = asyncio.run(test_direct_call())
    
    # Test 2: API call
    api_ok = test_api_call()
    
    print(f"\nResults:")
    print(f"Direct call: {'SUCCESS' if direct_ok else 'FAILED'}")
    print(f"API call: {'SUCCESS' if api_ok else 'FAILED'}")