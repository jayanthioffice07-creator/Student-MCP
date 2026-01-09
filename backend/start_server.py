#!/usr/bin/env python3
"""Simple script to start the API server"""

import uvicorn

if __name__ == "__main__":
    print("Starting Student Advisor API server...")
    uvicorn.run(
        "api_server:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )