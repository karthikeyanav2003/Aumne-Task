@echo off
echo === SETTING UP BACKEND ===

:: Create venv
if not exist backend\venv python -m venv backend\venv
call backend\venv\Scripts\activate

:: Install deps
pip install -r backend\requirements.txt

:: Initialize DB
python -c "from backend.database import engine, Base; from sqlalchemy import text; Base.metadata.create_all(bind=engine); with engine.connect() as conn: with open('backend\seed_data.sql') as f: [conn.execute(text(s)) for s in f.read().split(';') if s.strip()]; conn.commit(); print('DB seeded')"

echo Backend setup complete!
pause