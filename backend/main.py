from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import crud, models, schemas
from .database import SessionLocal, engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Event Booking System")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/events/", response_model=schemas.Event)
def create_event(event: schemas.EventCreate, db: Session = Depends(get_db)):
    return crud.create_event(db=db, event=event)

@app.get("/events/", response_model=list[schemas.Event])
def read_events(db: Session = Depends(get_db)):
    return crud.get_events(db)

@app.get("/events/{event_id}", response_model=schemas.Event)
def read_event(event_id: int, db: Session = Depends(get_db)):
    event = crud.get_event(db, event_id)
    if not event:
        raise HTTPException(404, "Event not found")
    return event

@app.post("/events/{event_id}/book", response_model=schemas.Booking)
def book_event(event_id: int, booking: schemas.BookingCreate, db: Session = Depends(get_db)):
    result = crud.book_seat(db, event_id, booking)
    if result is None:
        raise HTTPException(400, "No seats available or event not found")
    return result

@app.delete("/bookings/{booking_id}")
def cancel_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = crud.cancel_booking(db, booking_id)
    if not booking:
        raise HTTPException(404, "Booking not found")
    return {"detail": "Booking cancelled"}
@app.get("/bookings/", response_model=list[schemas.Booking])
def read_bookings(db: Session = Depends(get_db)):
    return db.query(models.Booking).all()
@app.patch("/events/{event_id}", response_model=schemas.Event)
def update_event(event_id: int, update_data: dict, db: Session = Depends(get_db)):
    event = crud.get_event(db, event_id)
    if not event:
        raise HTTPException(404, "Event not found")
    for key, value in update_data.items():
        if hasattr(event, key):
            setattr(event, key, value)
    db.commit()
    db.refresh(event)
    return event