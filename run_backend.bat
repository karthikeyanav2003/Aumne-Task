@echo off
echo === STARTING BACKEND ===
call backend\venv\Scripts\activate
uvicorn backend.main:app --reload --port 8000