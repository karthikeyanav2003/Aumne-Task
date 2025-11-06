from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class EventBase(BaseModel):
    name: str
    description: Optional[str] = None
    total_seats: int
    date: datetime

class EventCreate(EventBase):
    pass

class Event(EventBase):
    id: int
    available_seats: int
    class Config:
        from_attributes = True

class BookingCreate(BaseModel):
    user_name: str

class Booking(BaseModel):
    id: int
    event_id: int
    user_name: str
    booking_date: datetime
    class Config:
        from_attributes = True