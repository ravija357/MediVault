import React, { useState, useEffect } from 'react';
import { Pill, DollarSign, FileText, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const PrescriptionView = ({ user }) => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // In a real app, fetch prescriptions from API
  useEffect(() => {
    setTimeout(() => {
      setPrescriptions([
        { _id: '1', medication: 'Amoxicillin', dosage: '500mg', status: 'Pending', amount: 25.00 },
        { _id: '2', medication: 'Lisinopril', dosage: '10mg', status: 'Paid', amount: 15.50 }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return <div className="animate-pulse text-slate-400">Loading prescriptions...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-slate-100 flex items-center gap-2">
          <Pill className="text-teal-400" /> Prescriptions & Payments
        </h2>
        {user?.role === 'Doctor' && (
          <button className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Issue New
          </button>
        )}
      </div>

      <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
        {prescriptions.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No prescriptions found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prescriptions.map((script) => (
              <div key={script._id} className="p-5 bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-medium text-slate-200">{script.medication}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      script.status === 'Paid' ? 'bg-teal-500/10 text-teal-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {script.status}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm flex items-center gap-2 mb-1">
                    <FileText size={14} /> Dosage: {script.dosage}
                  </p>
                  <p className="text-slate-400 text-sm flex items-center gap-2">
                    <DollarSign size={14} /> Amount: {formatCurrency(script.amount)}
                  </p>
                </div>
                
                {user?.role === 'Patient' && script.status === 'Pending' && (
                  <button className="mt-4 w-full bg-slate-700 hover:bg-slate-600 text-slate-200 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-600">
                    Pay Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrescriptionView;
