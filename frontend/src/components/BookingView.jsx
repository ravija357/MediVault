import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle, AlertCircle } from 'lucide-react';
import { formatDate } from '../utils/formatDate';

const BookingView = ({ user }) => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]); // Dummy for now
  const [loading, setLoading] = useState(true);

  // In a real app, fetch doctors and available slots
  // For now, we simulate fetching appointments
  useEffect(() => {
    setTimeout(() => {
      setAppointments([
        { _id: '1', date: '2026-08-01', timeSlot: '10:00 AM', status: 'Confirmed', doctor: 'Dr. Smith' },
        { _id: '2', date: '2026-08-05', timeSlot: '02:00 PM', status: 'Pending', doctor: 'Dr. Adams' }
      ]);
      setDoctors([{ id: 'doc1', name: 'Dr. Smith' }, { id: 'doc2', name: 'Dr. Adams' }]);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return <div className="animate-pulse text-slate-400">Loading appointments...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-slate-100 flex items-center gap-2">
          <Calendar className="text-teal-400" /> Appointments
        </h2>
        {user?.role === 'Patient' && (
          <button className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Book New
          </button>
        )}
      </div>

      <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
        {appointments.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No upcoming appointments.</p>
        ) : (
          <div className="space-y-4">
            {appointments.map((apt) => (
              <div key={apt._id} className="flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-700/50 p-3 rounded-lg text-slate-300">
                    <Clock size={20} />
                  </div>
                  <div>
                    <h3 className="text-slate-200 font-medium">{formatDate(apt.date)} at {apt.timeSlot}</h3>
                    <p className="text-slate-400 text-sm flex items-center gap-1 mt-1">
                      <User size={14} /> {user?.role === 'Patient' ? apt.doctor : 'Patient Details'}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  apt.status === 'Confirmed' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 
                  'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingView;
