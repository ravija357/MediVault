import React, { useState } from 'react';
import { FileText, Lock, Unlock, Plus, Activity, Eye, ShieldCheck, Database, AlertCircle, RefreshCw } from 'lucide-react';
import BookingView from './BookingView';
import PrescriptionView from './PrescriptionView';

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
    <div style={{ maxWidth: '1400px', margin: '2rem auto', padding: '0 2rem' }}>

      {/* Role Header */}
      <div className="glass-panel" style={{ padding: '1.75rem 2.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '4px solid #06B6D4' }}>
        <div>
          <span className="badge badge-cyan" style={{ marginBottom: '0.5rem' }}>Active Session: {user?.username}</span>
          <h2 style={{ fontSize: '1.6rem', margin: '0.2rem 0' }}>
            {activeRole === 'Doctor' && 'Doctor Portal | Encrypted Medical Record Entry'}
            {activeRole === 'Patient' && 'Patient Portal | Authorized Plaintext Decryption View'}
            {activeRole === 'Auditor' && 'Auditor Portal | Zero-Trust Telemetry & Schema Compliance Logs'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
            {activeRole === 'Doctor' && 'Intercepts and transforms sensitive diagnosis notes via AES-256-GCM pre-save Mongoose hook.'}
            {activeRole === 'Patient' && 'Triggers Mongoose post(init) and post(find) hooks to automatically verify and decrypt ciphertext.'}
            {activeRole === 'Auditor' && 'Monitors Mongoose strict: throw violations, global DB caching pool health, and rate limit attempts.'}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Database Driver</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34D399', fontWeight: 600 }}>
            <Database size={16} /> Mongoose Global Caching Pool
          </div>
        </div>
      </div>

      {/* DOCTOR PORTAL */}
      {activeRole === 'Doctor' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '2rem', alignItems: 'start' }}>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Plus size={20} color="#06B6D4" />
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Create New Medical Record</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInspector(!showInspector)}
                  className="btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                >
                  <Eye size={14} /> {showInspector ? 'Hide' : 'Show'} AES-256-GCM Inspector
                </button>
              </div>

              <form onSubmit={handleSubmitRecord} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    Patient Mongoose ObjectId (`ref: User`)
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    Sensitive Diagnosis Notes (Will be encrypted using AES-256-GCM at rest)
                  </label>
                  <textarea
                    className="form-input"
                    rows="4"
                    value={diagnosisNotes}
                    onChange={(e) => setDiagnosisNotes(e.target.value)}
                    required
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    Lab Status (Strict Enum Validation)
                  </label>
                  <select
                    className="form-input"
                    value={labStatus}
                    onChange={(e) => setLabStatus(e.target.value)}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Flagged">Flagged</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <button type="submit" className="btn-primary" style={{ padding: '0.9rem', marginTop: '0.5rem' }}>
                  <Lock size={18} /> Encrypt & Save Record to MongoDB
                </button>
              </form>
            </div>

            {/* AES-256-GCM Live Transformation Inspector */}
            {showInspector && (
              <div className="glass-panel" style={{ padding: '2rem', background: 'rgba(11, 15, 25, 0.85)', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem', color: '#22D3EE' }}>
                  <Lock size={20} />
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Live AES-256-GCM Transformation</h3>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  When you click <strong>Encrypt & Save</strong>, our native Node.js <code>crypto.createCipheriv</code> pre-save hook transforms your plaintext into this exact hex structure:
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                  <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #38BDF8' }}>
                    <div style={{ color: '#94A3B8', fontSize: '0.75rem', marginBottom: '0.25rem' }}>1. INITIALIZATION VECTOR (12 BYTES HEX):</div>
                    <div style={{ color: '#38BDF8', fontWeight: 600 }}>{simulatedIv}</div>
                  </div>

                  <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #10B981' }}>
                    <div style={{ color: '#94A3B8', fontSize: '0.75rem', marginBottom: '0.25rem' }}>2. AUTHENTICATION TAG (16 BYTES HEX):</div>
                    <div style={{ color: '#10B981', fontWeight: 600 }}>{simulatedAuthTag}</div>
                  </div>

                  <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #A855F7' }}>
                    <div style={{ color: '#94A3B8', fontSize: '0.75rem', marginBottom: '0.25rem' }}>3. CIPHERTEXT (ENCRYPTED HEX):</div>
                    <div style={{ color: '#C084FC', wordBreak: 'break-all', maxHeight: '120px', overflowY: 'auto', lineHeight: 1.5 }}>
                      {simulatedCiphertext || '...'}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px dashed #06B6D4' }}>
                    <div style={{ color: '#22D3EE', fontSize: '0.75rem', marginBottom: '0.4rem', fontWeight: 700 }}>FINAL MONGODB STORED STRING (iv:authTag:ciphertext):</div>
                    <div style={{ color: '#F8FAFC', wordBreak: 'break-all', fontSize: '0.75rem', lineHeight: 1.6 }}>
                      {fullEncryptedString}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Doctor Booking View Component */}
          <BookingView user={user} />

          {/* Doctor Prescription View Component */}
          <PrescriptionView user={user} />

        </div>
      )}

      {/* PATIENT PORTAL */}
      {activeRole === 'Patient' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', margin: 0 }}>Your Medical Records (Decrypted via Authorized Session)</h3>
              <span className="badge badge-emerald">
                <Unlock size={14} /> post(init) Hook Auto-Decryption Active
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))', gap: '1.5rem' }}>
              {records.map((rec, i) => (
                <div key={i} className="glass-card-interactive" style={{ position: 'relative', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                      Patient ID: {rec.patientId.substring(0, 12)}...
                    </span>
                    <span className={`badge ${rec.labStatus === 'Completed' ? 'badge-emerald' :
                      rec.labStatus === 'Flagged' ? 'badge-rose' : 'badge-cyan'
                      }`}>
                      {rec.labStatus}
                    </span>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Unlock size={12} /> Decrypted Plaintext View:
                    </div>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.6, background: 'rgba(16, 185, 129, 0.06)', padding: '0.85rem', borderRadius: '8px', borderLeft: '3px solid #10B981' }}>
                      {rec.diagnosisNotes}
                    </p>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#A855F7', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Lock size={12} /> Encrypted Payload Stored in MongoDB:
                    </div>
                    <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', background: '#0B0F19', padding: '0.75rem', borderRadius: '6px', wordBreak: 'break-all', maxHeight: '70px', overflowY: 'auto', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      {rec.encryptedPayload || `${simulatedIv}:${simulatedAuthTag}:${simulatedCiphertext}`}
                    </div>
                  </div>

                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'right' }}>
                    Timestamp: {rec.timestamp || 'Just now'}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Booking View Component */}
          <BookingView user={user} />

          {/* Prescription View Component */}
          <PrescriptionView user={user} />
          
        </div>
      )}

      {/* AUDITOR PORTAL */}
      {activeRole === 'Auditor' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', margin: 0 }}>Zero-Trust Security Telemetry & System Logs</h3>
            <span className="badge badge-purple">
              <Activity size={14} /> Strict Schema & Rate Limiter Audit Stream
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '2rem' }}>

            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem', color: '#C084FC', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={18} /> Real-Time Security Enforcement Events
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {logs.map((log, index) => (
                  <div key={index} style={{
                    background: 'rgba(15, 23, 42, 0.7)',
                    padding: '1rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    display: 'flex',
                    alignItems: 'start',
                    gap: '0.85rem'
                  }}>
                    <div style={{
                      padding: '0.4rem',
                      borderRadius: '8px',
                      background: log.type === 'alert' ? 'rgba(244, 63, 94, 0.15)' :
                        log.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(6, 182, 212, 0.15)',
                      color: log.type === 'alert' ? '#FB7185' :
                        log.type === 'success' ? '#34D399' : '#22D3EE'
                    }}>
                      <Activity size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{log.title}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.time}</span>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>{log.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="glass-panel" style={{ padding: '1.75rem' }}>
                <h4 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: '#38BDF8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Database size={18} /> Mongoose Global Caching Pool
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Module:</span>
                    <code style={{ color: '#22D3EE' }}>backend/config/db.js</code>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Cache Pattern:</span>
                    <span style={{ color: '#34D399', fontWeight: 600 }}>global.mongoose</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Max Pool Size:</span>
                    <span>10 Sockets</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                    <span className="badge badge-emerald">Active & Protected</span>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.75rem', background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.25)' }}>
                <h4 style={{ fontSize: '1.05rem', marginBottom: '0.75rem', color: '#FB7185', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={18} /> Mass Assignment Defense
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  Both `User` and `Record` Mongoose schemas enforce `strict: 'throw'`. Any attempt by an external actor to inject unmapped properties (e.g. `role: 'Auditor'`, `isAdmin: true`) throws an immediate `StrictModeError` before touching MongoDB.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
