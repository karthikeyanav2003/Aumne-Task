from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func
from .database import Base

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    description = Column(String)
    total_seats = Column(Integer, nullable=False)
    available_seats = Column(Integer, nullable=False)
    date = Column(DateTime, nullable=False)

class Booking(Base):
    __tablename__ = "bookings"
    id = Column(Integer, primary_key=True)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    user_name = Column(String, nullable=False)
    booking_date = Column(DateTime, default=func.now())