from sqlalchemy.orm import Session
from . import models, schemas

def get_events(db: Session):
    return db.query(models.Event).all()

def get_event(db: Session, event_id: int):
    return db.query(models.Event).filter(models.Event.id == event_id).first()

def create_event(db: Session, event: schemas.EventCreate):
    db_event = models.Event(**event.dict(), available_seats=event.total_seats)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

def book_seat(db: Session, event_id: int, booking: schemas.BookingCreate):
    event = get_event(db, event_id)
    if not event or event.available_seats <= 0:
        return None
    db_booking = models.Booking(event_id=event_id, user_name=booking.user_name)
    db.add(db_booking)
    event.available_seats -= 1
    db.commit()
    db.refresh(db_booking)
    return db_booking

def cancel_booking(db: Session, booking_id: int):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        return None
    event = get_event(db, booking.event_id)
    db.delete(booking)
    if event:
        event.available_seats += 1
    db.commit()
    return booking