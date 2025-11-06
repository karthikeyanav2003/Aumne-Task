import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000',
});

export const fetchEvents = () => API.get('/events/');
export const bookEvent = (eventId, userName) => API.post(`/events/${eventId}/book`, { user_name: userName });
export const cancelBooking = (bookingId) => API.delete(`/bookings/${bookingId}`);