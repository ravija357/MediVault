import React, { useState } from 'react';
import { Lock, Unlock, Plus, Activity, Eye, ShieldCheck, Database, AlertCircle } from 'lucide-react';

export default function DashboardView({ activeRole, user, records, onAddRecord, logs }) {
  const [patientId, setPatientId] = useState('65ab39c01f89d4e2a1b73011');
  const [diagnosisNotes, setDiagnosisNotes] = useState('Patient presents with mild hypertension (145/90 mmHg). Recommended low-sodium diet and follow-up in 4 weeks.');
  const [labStatus, setLabStatus] = useState('Pending');
  const [showInspector, setShowInspector] = useState(true);

  // Generate simulated AES-256-GCM structured string (iv:authTag:ciphertext) for live inspection
  const simulatedIv = '5437b08777e9d59698165f7f';
  const simulatedAuthTag = 'f7f373c88e88797ab7551029384756ad';
  const simulatedCiphertext = Array.from(diagnosisNotes || '')
    .map((c) => (c.charCodeAt(0) ^ 0x5a).toString(16).padStart(2, '0'))
    .join('');
  const fullEncryptedString = `${simulatedIv}:${simulatedAuthTag}:${simulatedCiphertext}`;

  const handleSubmitRecord = (e) => {
    e.preventDefault();
    if (!diagnosisNotes.trim()) return;

    onAddRecord({
      patientId,
      diagnosisNotes,
      labStatus,
      encryptedPayload: fullEncryptedString,
      timestamp: new Date().toLocaleTimeString(),
    });

    setDiagnosisNotes('Follow-up ECG shows normal sinus rhythm. Cholesterol screening scheduled.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Role Header */}
      <div className="glass-card p-6 md:p-8 mb-8 border-l-4 border-l-brand-500 flex flex-col md:flex-row md:items-center justify-between gap-6 animate-slide-up stagger-1">
        <div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-brand-100 text-brand-700 mb-3 tracking-wide">
            Active Session: {user?.username}
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            {activeRole === 'Doctor' && 'Doctor Portal | Encrypted Medical Record Entry'}
            {activeRole === 'Patient' && 'Patient Portal | Authorized Plaintext View'}
            {activeRole === 'Admin' && 'Admin Portal | Zero-Trust Telemetry Logs'}
          </h2>
          <p className="text-sm font-medium text-slate-500 max-w-3xl leading-relaxed">
            {activeRole === 'Doctor' && 'Intercepts and transforms sensitive diagnosis notes via AES-256-GCM pre-save Mongoose hook before storage.'}
            {activeRole === 'Patient' && 'Triggers Mongoose post(init) and post(find) hooks to automatically verify and decrypt ciphertext upon authorized retrieval.'}
            {activeRole === 'Admin' && 'Monitors Mongoose strict: throw violations, global DB caching pool health, and rate limit tracking.'}
          </p>
        </div>
        <div className="md:text-right hidden md:block">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Database Driver</div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
            <Database size={16} /> Mongoose Pool
          </div>
        </div>
      </div>

      {/* DOCTOR PORTAL */}
      {activeRole === 'Doctor' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          <div className="xl:col-span-6 glass-card p-6 sm:p-8 animate-slide-up stagger-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-brand-50 rounded-lg text-brand-600">
                  <Plus size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Create Medical Record</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInspector(!showInspector)}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
              >
                <Eye size={14} /> {showInspector ? 'Hide' : 'Show'} Inspector
              </button>
            </div>

            <form onSubmit={handleSubmitRecord} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">Patient Mongoose ObjectId (ref: User)</label>
                <input
                  type="text"
                  className="input-field font-mono text-sm text-slate-600"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700 flex items-center justify-between">
                  <span>Sensitive Diagnosis Notes</span>
                  <span className="text-[10px] uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded flex items-center gap-1">
                    <Lock size={10} /> Encrypted at rest
                  </span>
                </label>
                <textarea
                  className="input-field resize-y min-h-[120px]"
                  value={diagnosisNotes}
                  onChange={(e) => setDiagnosisNotes(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">Lab Status (Strict Enum)</label>
                <select
                  className="input-field cursor-pointer font-medium"
                  value={labStatus}
                  onChange={(e) => setLabStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Flagged">Flagged</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="pt-4">
                <button type="submit" className="btn-primary w-full py-3 text-base shadow-brand-500/30 flex items-center justify-center gap-2">
                  <Lock size={18} /> Encrypt & Save to MongoDB
                </button>
              </div>
            </form>
          </div>

          {/* AES-256-GCM Live Transformation Inspector */}
          {showInspector && (
            <div className="xl:col-span-6 glass-card p-6 sm:p-8 bg-slate-900 border-none shadow-xl relative overflow-hidden animate-slide-up stagger-3">
              <div className="absolute top-0 right-0 p-32 bg-brand-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none animate-pulse-slow"></div>
              
              <div className="flex items-center space-x-3 mb-6 relative z-10">
                <div className="p-2 bg-brand-500/20 rounded-lg text-brand-400 border border-brand-500/30">
                  <Lock size={20} />
                </div>
                <h3 className="text-lg font-bold text-white">Live AES-256-GCM Transformation</h3>
              </div>
              
              <p className="text-sm text-slate-400 mb-8 relative z-10 leading-relaxed">
                When you save, the Mongoose <code>crypto.createCipheriv</code> pre-save hook transforms plaintext into this exact structured hexadecimal format:
              </p>

              <div className="space-y-4 font-mono text-xs sm:text-sm relative z-10">
                <div className="bg-slate-800/80 p-4 rounded-xl border-l-2 border-brand-400 backdrop-blur-sm">
                  <div className="text-slate-400 text-xs font-semibold tracking-wider mb-2">1. INITIALIZATION VECTOR (12 BYTES HEX):</div>
                  <div className="text-brand-300 font-bold break-all">{simulatedIv}</div>
                </div>

                <div className="bg-slate-800/80 p-4 rounded-xl border-l-2 border-emerald-400 backdrop-blur-sm">
                  <div className="text-slate-400 text-xs font-semibold tracking-wider mb-2">2. AUTHENTICATION TAG (16 BYTES HEX):</div>
                  <div className="text-emerald-300 font-bold break-all">{simulatedAuthTag}</div>
                </div>

                <div className="bg-slate-800/80 p-4 rounded-xl border-l-2 border-purple-400 backdrop-blur-sm">
                  <div className="text-slate-400 text-xs font-semibold tracking-wider mb-2">3. CIPHERTEXT (ENCRYPTED HEX):</div>
                  <div className="text-purple-300 break-all max-h-[120px] overflow-y-auto leading-relaxed pr-2">
                    {simulatedCiphertext || '...'}
                  </div>
                </div>

                <div className="bg-brand-900/50 p-5 rounded-xl border border-brand-500/30 mt-6 relative shadow-inner">
                  <div className="absolute top-0 right-0 -mt-2 -mr-2 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-brand-500"></span>
                  </div>
                  <div className="text-brand-200 text-[10px] sm:text-xs font-bold tracking-widest uppercase mb-2">
                    Final Database String (iv:authTag:ciphertext):
                  </div>
                  <div className="text-white break-all leading-relaxed opacity-90 text-sm">
                    {fullEncryptedString}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* PATIENT PORTAL */}
      {activeRole === 'Patient' && (
        <div className="animate-slide-up stagger-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h3 className="text-xl font-bold text-slate-900">Your Decrypted Medical Records</h3>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm animate-pop-in">
              <Unlock size={14} className="animate-pulse-slow" /> Auto-Decryption Active
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {records.map((rec, i) => (
              <div key={i} className={`glass-card hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col animate-slide-up stagger-${(i % 3) + 2} hover:-translate-y-1`}>
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <span className="text-xs font-mono text-slate-500 font-medium bg-slate-100 px-2 py-1 rounded">
                    ID: {rec.patientId.substring(0, 12)}...
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    rec.labStatus === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    rec.labStatus === 'Flagged' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {rec.labStatus}
                  </span>
                </div>

                <div className="p-6 flex-1">
                  <div className="mb-6">
                    <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Unlock size={14} /> Decrypted Plaintext
                    </div>
                    <p className="text-sm sm:text-base text-slate-800 leading-relaxed bg-emerald-50/50 p-4 rounded-xl border-l-4 border-emerald-400">
                      {rec.diagnosisNotes}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Lock size={14} /> Raw Encrypted Payload
                    </div>
                    <div className="text-[11px] sm:text-xs font-mono text-slate-400 bg-slate-900 p-4 rounded-xl break-all max-h-[80px] overflow-y-auto border border-slate-800 shadow-inner">
                      {rec.encryptedPayload || `${simulatedIv}:${simulatedAuthTag}:${simulatedCiphertext}`}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-xs font-semibold text-slate-400 text-right">
                  Recorded: {rec.timestamp || 'Just now'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADMIN PORTAL */}
      {activeRole === 'Admin' && (
        <div className="animate-slide-up stagger-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h3 className="text-xl font-bold text-slate-900">Security Telemetry & System Logs</h3>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200 shadow-sm animate-pop-in">
              <Activity size={14} className="animate-pulse-slow" /> Live Audit Stream
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            
            <div className="xl:col-span-8 glass-card p-6 sm:p-8 animate-slide-up stagger-3">
              <h4 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-3">
                <div className="p-1.5 bg-purple-100 text-purple-600 rounded-md">
                  <ShieldCheck size={18} />
                </div>
                Real-Time Enforcement Events
              </h4>

              <div className="space-y-4">
                {logs.map((log, index) => (
                  <div key={index} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start gap-4 hover:shadow-sm transition-shadow">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${
                      log.type === 'alert' ? 'bg-rose-100 text-rose-600' :
                      log.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-brand-100 text-brand-600'
                    }`}>
                      <Activity size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-1 gap-1">
                        <strong className="text-sm font-bold text-slate-900 truncate">{log.title}</strong>
                        <span className="text-xs font-medium text-slate-400 whitespace-nowrap">{log.time}</span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{log.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-4 flex flex-col gap-6">
              <div className="glass-card p-6 bg-slate-900 text-white border-none shadow-xl">
                <h4 className="text-base font-bold text-white mb-5 flex items-center gap-3">
                  <Database size={18} className="text-brand-400" /> Database Driver
                </h4>
                <div className="space-y-3.5 text-sm font-medium">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                    <span className="text-slate-400">Pattern</span>
                    <span className="text-emerald-400 font-mono text-xs bg-emerald-400/10 px-2 py-1 rounded">global.mongoose</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                    <span className="text-slate-400">Max Pool</span>
                    <span className="text-white">10 Sockets</span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-400">Status</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-brand-300 bg-brand-500/20 px-2 py-1 rounded-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse"></span> Active
                    </span>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 bg-rose-50 border border-rose-200">
                <h4 className="text-base font-bold text-rose-700 mb-3 flex items-center gap-2">
                  <AlertCircle size={18} /> Mass Assignment Defense
                </h4>
                <p className="text-sm text-rose-600/90 leading-relaxed">
                  Both <code>User</code> and <code>Record</code> Mongoose schemas enforce <strong>strict: 'throw'</strong>. Any attempt to inject unmapped properties throws an immediate <code>StrictModeError</code> before reaching MongoDB.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
