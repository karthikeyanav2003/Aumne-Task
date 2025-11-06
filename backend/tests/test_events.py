from fastapi.testclient import TestClient
from ..main import app
from ..database import SessionLocal, Base, engine
from sqlalchemy import text

client = TestClient(app)

def setup_module():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    with open("../seed_data.sql") as f:
        for line in f.read().split(';'):
            if line.strip():
                db.execute(text(line))
    db.commit()
    db.close()

def test_create_event():
    response = client.post("/events/", json={
        "name": "Test Event",
        "total_seats": 10,
        "date": "2025-12-01T10:00:00"
    })
    assert response.status_code == 200
    assert response.json()["name"] == "Test Event"

def test_book_seat():
    event = client.get("/events/").json()[0]
    response = client.post(f"/events/{event['id']}/book", json={"user_name": "Alice"})
    assert response.status_code == 200
    assert event["available_seats"] - 1 == client.get(f"/events/{event['id']}").json()["available_seats"]