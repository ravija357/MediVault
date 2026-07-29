import React, { useState } from 'react';
import { Lock, Unlock, Plus, Activity, Eye, ShieldCheck, Database, AlertCircle } from 'lucide-react';

export default function DashboardView({ activeRole, user, records, onAddRecord, logs }) {
  const [patientId, setPatientId] = useState('65ab39c01f89d4e2a1b73011');
  const [diagnosisNotes, setDiagnosisNotes] = useState('Patient presents with mild hypertension (145/90 mmHg). Recommended low-sodium diet and follow-up in 4 weeks.');
  const [labStatus, setLabStatus] = useState('Pending');
  const [showInspector, setShowInspector] = useState(true);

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
      <div className="pro-card p-6 border-l-4 border-l-primary-600 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="badge badge-blue mb-3">
            Session active: {user?.username}
          </span>
          <h2 className="text-xl font-bold text-slate-900 mb-1.5">
            {activeRole === 'Doctor' && 'Medical Record Entry'}
            {activeRole === 'Patient' && 'Authorized Health History'}
            {activeRole === 'Admin' && 'System Telemetry Logs'}
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
            {activeRole === 'Doctor' && 'Sensitive diagnosis notes are transformed via AES-256-GCM before storage.'}
            {activeRole === 'Patient' && 'Mongoose post-hooks automatically verify and decrypt ciphertext upon authorized retrieval.'}
            {activeRole === 'Admin' && 'Monitoring schema violations, database connection pool health, and endpoint rate limiting.'}
          </p>
        </div>
        <div className="md:text-right hidden md:block">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Database Layer</div>
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 bg-slate-100 px-3 py-1.5 rounded border border-slate-200">
            <Database size={14} className="text-slate-500" /> Mongoose Driver
          </div>
        </div>
      </div>

      {/* DOCTOR PORTAL */}
      {activeRole === 'Doctor' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
          
          <div className="pro-card p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Plus size={18} className="text-primary-600" /> Create Record
              </h3>
              <button
                type="button"
                onClick={() => setShowInspector(!showInspector)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200 transition-colors"
              >
                {showInspector ? 'Hide' : 'Show'} Inspector
              </button>
            </div>

            <form onSubmit={handleSubmitRecord} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Patient ID (ObjectId ref)</label>
                <input
                  type="text"
                  className="input-field font-mono text-sm text-slate-700"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-1">
                  <span>Diagnosis Notes</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                    <Lock size={10} /> Encrypted
                  </span>
                </label>
                <textarea
                  className="input-field resize-y min-h-[100px]"
                  value={diagnosisNotes}
                  onChange={(e) => setDiagnosisNotes(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lab Status</label>
                <select
                  className="input-field"
                  value={labStatus}
                  onChange={(e) => setLabStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Flagged">Flagged</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="pt-2">
                <button type="submit" className="btn-primary w-full py-2.5">
                  <Lock size={16} className="mr-2" /> Save to Database
                </button>
              </div>
            </form>
          </div>

          {showInspector && (
            <div className="pro-card bg-slate-900 border-slate-800 p-6 animate-fade-in">
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <Lock size={18} className="text-slate-400" /> AES-256-GCM Transformation
              </h3>
              
              <p className="text-sm text-slate-400 mb-6">
                Pre-save hook structure mapping (iv : authTag : ciphertext):
              </p>

              <div className="space-y-3 font-mono text-xs">
                <div className="bg-slate-800 p-3 rounded border border-slate-700">
                  <div className="text-slate-500 mb-1">1. INITIALIZATION VECTOR (12 BYTES):</div>
                  <div className="text-blue-400 break-all">{simulatedIv}</div>
                </div>

                <div className="bg-slate-800 p-3 rounded border border-slate-700">
                  <div className="text-slate-500 mb-1">2. AUTHENTICATION TAG (16 BYTES):</div>
                  <div className="text-green-400 break-all">{simulatedAuthTag}</div>
                </div>

                <div className="bg-slate-800 p-3 rounded border border-slate-700">
                  <div className="text-slate-500 mb-1">3. CIPHERTEXT:</div>
                  <div className="text-purple-400 break-all max-h-[100px] overflow-y-auto">
                    {simulatedCiphertext || '...'}
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded border border-slate-700 mt-4">
                  <div className="text-slate-500 font-bold mb-2">FINAL STORED PAYLOAD:</div>
                  <div className="text-slate-300 break-all leading-relaxed">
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
        <div className="animate-slide-in">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">Your Records</h3>
            <span className="badge badge-green bg-green-50">
              <Unlock size={12} className="mr-1" /> Auto-Decrypted
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {records.map((rec, i) => (
              <div key={i} className="pro-card flex flex-col">
                <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <span className="text-xs font-mono text-slate-600 font-medium">
                    {rec.patientId.substring(0, 12)}...
                  </span>
                  <span className={`badge ${
                    rec.labStatus === 'Completed' ? 'badge-green' :
                    rec.labStatus === 'Flagged' ? 'badge-red' : 'badge-blue'
                  }`}>
                    {rec.labStatus}
                  </span>
                </div>

                <div className="p-5 flex-1">
                  <div className="mb-5">
                    <div className="text-xs font-bold text-slate-900 uppercase mb-2 flex items-center gap-1.5">
                      <Unlock size={12} className="text-green-600" /> Decrypted Notes
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded border border-slate-100">
                      {rec.diagnosisNotes}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-900 uppercase mb-2 flex items-center gap-1.5">
                      <Lock size={12} className="text-slate-400" /> Raw Ciphertext
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 bg-slate-50 p-3 rounded break-all border border-slate-100">
                      {rec.encryptedPayload || `${simulatedIv}:${simulatedAuthTag}:${simulatedCiphertext}`}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-500 bg-slate-50 text-right">
                  {rec.timestamp || 'Just now'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADMIN PORTAL */}
      {activeRole === 'Admin' && (
        <div className="animate-slide-in">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">Security Telemetry</h3>
            <span className="badge badge-gray bg-white border border-slate-200">
              <Activity size={12} className="mr-1 text-slate-500" /> Live Audit Stream
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            <div className="xl:col-span-2 pro-card p-6">
              <h4 className="text-base font-semibold text-slate-900 mb-4">Event Logs</h4>

              <div className="space-y-3">
                {logs.map((log, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
                    <div className={`p-1.5 rounded flex-shrink-0 ${
                      log.type === 'alert' ? 'bg-red-50 text-red-600' :
                      log.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      <Activity size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <strong className="text-sm font-semibold text-slate-900 truncate">{log.title}</strong>
                        <span className="text-xs text-slate-500 whitespace-nowrap ml-2">{log.time}</span>
                      </div>
                      <p className="text-sm text-slate-600">{log.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-1 flex flex-col gap-6">
              <div className="pro-card p-5">
                <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <Database size={14} className="text-slate-500" /> Database Status
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">Instance</span>
                    <span className="font-mono text-xs text-slate-900">global.mongoose</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">Connections</span>
                    <span className="text-slate-900">10 Sockets</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500">State</span>
                    <span className="text-green-600 font-medium">Active</span>
                  </div>
                </div>
              </div>

              <div className="pro-card p-5 bg-slate-50">
                <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
                  <AlertCircle size={14} className="text-slate-500" /> Schema Strict Mode
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Models enforce <code>strict: 'throw'</code>. Unmapped parameter injections trigger immediate rejection before database writes occur.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
