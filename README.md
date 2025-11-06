Setup & Run Instructions
1. Backend Setup
batsetup_backend.bat

Creates virtual environment
Installs FastAPI, SQLAlchemy, Uvicorn
Creates events.db
Seeds initial data from seed_data.sql


2. Frontend Setup
batsetup_frontend.bat

Installs React, Tailwind, Framer Motion, Lucide Icons
Sets up development environment


3. Generate Python SDK
Step 1: Install OpenAPI Generator CLI
batnpm install -g @openapitools/openapi-generator-cli

Step 2: Start Backend
batrun_backend.bat

Step 3: Generate SDK (in new terminal)
batopenapi-generator-cli generate -i http://localhost:8000/openapi.json -g python -o event_sdk
pip install -e event_sdk

4. Run Application
Start Backend
batrun_backend.bat

API: http://localhost:8000
Docs: http://localhost:8000/docs

Start Frontend
batrun_frontend.bat

UI: http://localhost:3000


5. Test SDK
batpython sdk_test.py
Expected Output:
textEvents: ['Tech Conference 2025', 'Music Fest', 'Hackathon']

6. Run Unit Tests
batcd backend
pytest tests/test_events.py -v