import { useState } from 'react';
import { bookEvent, cancelBooking } from '../api';

export default function EventCard({ event, onUpdate }) {
  const [userName, setUserName] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleBook = async () => {
    if (!userName.trim()) return;
    setLoading(true);
    try {
      await bookEvent(event.id, userName);
      onUpdate();
      setShowModal(false);
      setUserName('');
    } catch (err) {
      alert(err.response?.data?.detail || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 transform hover:scale-105 transition-transform">
      <h3 className="text-xl font-bold text-indigo-700">{event.name}</h3>
      <p className="text-gray-600 mt-1">{event.description || 'No description'}</p>
      <p className="text-sm text-gray-500 mt-2">{new Date(event.date).toLocaleString()}</p>

      <div className="mt-4 flex justify-between items-center">
        <div>
          <span className={`font-bold text-lg ${event.available_seats > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {event.available_seats} / {event.total_seats} seats
          </span>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={event.available_seats === 0 || loading}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            event.available_seats > 0
              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
              : 'bg-gray-400 text-gray-200 cursor-not-allowed'
          }`}
        >
          {event.available_seats > 0 ? 'Book Now' : 'Sold Out'}
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Book {event.name}</h3>
            <input
              type="text"
              placeholder="Your Name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full p-3 border rounded-lg mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={handleBook}
                disabled={loading}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                {loading ? 'Booking...' : 'Confirm'}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}