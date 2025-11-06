import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, Clock, Users, Ticket, X, Loader2, CheckCircle, 
  AlertCircle, Plus, Edit2, Trash2, Save, ArrowLeft 
} from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

export default function App() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('events'); // 'events', 'admin', 'bookings'
  
  // Modals
  const [selected, setSelected] = useState(null);
  const [editEvent, setEditEvent] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  
  // Forms
  const [form, setForm] = useState({ name: '', description: '', total_seats: '', date: '' });
  const [bookForm, setBookForm] = useState({ user_name: '' });
  const [status, setStatus] = useState(null);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API_URL}/events/`);
      setEvents(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings/`); // Add this endpoint in backend
      setBookings(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (view === 'bookings') fetchBookings();
  }, [view]);

  // CREATE EVENT
  const createEvent = async () => {
    if (!form.name || !form.total_seats || !form.date) return;
    setStatus('loading');
    try {
      await axios.post(`${API_URL}/events/`, {
        ...form,
        total_seats: parseInt(form.total_seats),
      });
      setStatus('success');
      setForm({ name: '', description: '', total_seats: '', date: '' });
      setShowCreate(false);
      fetchEvents();
    } catch (err) {
      setStatus('error');
    }
  };

  // UPDATE EVENT
  const updateEvent = async () => {
    if (!editEvent) return;
    try {
      await axios.patch(`${API_URL}/events/${editEvent.id}`, editEvent);
      setEditEvent(null);
      fetchEvents();
    } catch (err) { console.error(err); }
  };

  // DELETE EVENT
  const deleteEvent = async (id) => {
    if (!confirm('Delete this event?')) return;
    try {
      await axios.delete(`${API_URL}/events/${id}`);
      fetchEvents();
    } catch (err) { console.error(err); }
  };

  // BOOK SEAT
  const bookSeat = async () => {
    if (!bookForm.user_name.trim()) return;
    setStatus('loading');
    try {
      await axios.post(`${API_URL}/events/${selected.id}/book`, bookForm);
      setStatus('success');
      setBookForm({ user_name: '' });
      fetchEvents();
      setTimeout(() => setSelected(null), 1500);
    } catch (err) {
      setStatus('error');
    }
  };

  // CANCEL BOOKING
  const cancelBooking = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await axios.delete(`${API_URL}/bookings/${id}`);
      fetchEvents();
      fetchBookings();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-gray-100">
      {/* Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 w-full z-50 backdrop-blur-xl bg-slate-900/80 border-b border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Ticket className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              EVENTPRO
            </span>
          </div>
          <div className="flex gap-6 font-bold text-xs tracking-widest">
            <button onClick={() => setView('events')} className={`px-4 py-2 rounded-lg transition ${view === 'events' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-cyan-400'}`}>
              EVENTS
            </button>
            <button onClick={() => setView('admin')} className={`px-4 py-2 rounded-lg transition ${view === 'admin' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-cyan-400'}`}>
              ADMIN
            </button>
            <button onClick={() => setView('bookings')} className={`px-4 py-2 rounded-lg transition ${view === 'bookings' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-cyan-400'}`}>
              BOOKINGS
            </button>
          </div>
        </div>
      </motion.nav>

      {/* EVENTS VIEW */}
      {view === 'events' && (
        <section className="pt-32 px-6 pb-24">
          <div className="max-w-7xl mx-auto">
            <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-5xl font-black text-center mb-12 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
              AVAILABLE EVENTS
            </motion.h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence>
                {events.map((event, i) => (
                  <motion.div
                    key={event.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="glass-card p-7 rounded-2xl cursor-pointer"
                    onClick={() => event.available_seats > 0 && setSelected(event)}
                  >
                    <div className="flex justify-between mb-4">
                      <h3 className="text-xl font-bold text-white">{event.name}</h3>
                      {event.available_seats === 0 && (
                        <span className="bg-red-500/20 text-red-400 text-xs px-3 py-1 rounded-full font-bold">SOLD OUT</span>
                      )}
                    </div>
                    <p className="text-slate-400 mb-4">{event.description}</p>
                    <div className="text-sm space-y-2 text-slate-300">
                      <div className="flex gap-2"><Calendar className="w-4 h-4 text-cyan-400" /> {new Date(event.date).toLocaleDateString()}</div>
                      <div className="flex gap-2"><Clock className="w-4 h-4 text-cyan-400" /> {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-700 flex justify-between items-center">
                      <div>
                        <div className="text-3xl font-black text-cyan-400">{event.available_seats}</div>
                        <div className="text-xs text-slate-500">SEATS LEFT</div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-2 ${event.available_seats > 0 ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
                        disabled={event.available_seats === 0}
                      >
                        <Ticket className="w-4 h-4" /> BOOK
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>
      )}

      {/* ADMIN VIEW - CRUD */}
      {view === 'admin' && (
        <section className="pt-32 px-6 pb-24">
          <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">ADMIN PANEL</h1>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => setShowCreate(true)}
                className="bg-gradient-to-r from-emerald-500 to-cyan-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> CREATE EVENT
              </motion.button>
            </div>

            <div className="space-y-6">
              {events.map(event => (
                <motion.div key={event.id} layout className="glass-card p-6 rounded-xl flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-white">{event.name}</h3>
                    <p className="text-slate-400">{event.total_seats} total • {event.available_seats} available</p>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setEditEvent(event)} className="p-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/40">
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button onClick={() => deleteEvent(event.id)} className="p-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/40">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BOOKINGS VIEW */}
      {view === 'bookings' && (
        <section className="pt-32 px-6 pb-24">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-4xl font-black mb-8 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">ALL BOOKINGS</h1>
            <div className="space-y-4">
              {bookings.map(booking => (
                <div key={booking.id} className="glass-card p-5 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="font-bold text-white">{booking.user_name}</p>
                    <p className="text-sm text-slate-400">Event ID: {booking.event_id} • {new Date(booking.booking_date).toLocaleString()}</p>
                  </div>
                  <button onClick={() => cancelBooking(booking.id)} className="text-red-400 hover:text-red-300">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CREATE EVENT MODAL */}
      <AnimatePresence>
        {showCreate && (
          <Modal onClose={() => setShowCreate(false)}>
            <h2 className="text-2xl font-bold mb-6">CREATE NEW EVENT</h2>
            <input placeholder="Event Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input" />
            <textarea placeholder="Description (optional)" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input h-24" />
            <input type="number" placeholder="Total Seats" value={form.total_seats} onChange={e => setForm({...form, total_seats: e.target.value})} className="input" />
            <input type="datetime-local" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="input" />
            <motion.button whileHover={{ scale: 1.02 }} onClick={createEvent} className="btn-primary w-full mt-4">
              {status === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'CREATE EVENT'}
            </motion.button>
          </Modal>
        )}
      </AnimatePresence>

      {/* BOOKING MODAL */}
      <AnimatePresence>
        {selected && (
          <Modal onClose={() => setSelected(null)}>
            <h2 className="text-2xl font-bold mb-6">BOOK SEAT</h2>
            <p className="text-lg font-semibold text-cyan-400 mb-4">{selected.name}</p>
            <input placeholder="Your Name" value={bookForm.user_name} onChange={e => setBookForm({user_name: e.target.value})} className="input" />
            <motion.button whileHover={{ scale: 1.02 }} onClick={bookSeat} className="btn-primary w-full mt-4">
              {status === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'CONFIRM BOOKING'}
            </motion.button>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// Reusable Modal
function Modal({ children, onClose }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onClose}>
      <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} className="glass-card p-8 max-w-md w-full" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="float-right text-slate-400 hover:text-white"><X className="w-6 h-6" /></button>
        {children}
      </motion.div>
    </motion.div>
  );
}