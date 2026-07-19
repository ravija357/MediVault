import React from 'react';
import { ShieldCheck, Activity, UserCheck, Lock, LogOut } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, isLoggedIn, onLogout, rateLimitCount }) {
  const roles = [
    { id: 'Doctor', label: 'Doctor Portal', color: 'badge-cyan' },
    { id: 'Patient', label: 'Patient Portal', color: 'badge-emerald' },
    { id: 'Auditor', label: 'Auditor Logs', color: 'badge-purple' },
  ];

  return (
    <header className="glass-panel" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 0, padding: '1rem 2rem', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Brand & Zero-Trust Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: 'rgba(6, 182, 212, 0.2)', padding: '0.5rem', borderRadius: '10px', border: '1px solid rgba(6, 182, 212, 0.4)' }}>
              <ShieldCheck size={24} color="#06B6D4" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.4rem', margin: 0 }} className="gradient-text-cyan">MediVault</h1>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Zero-Trust Medical Architecture</p>
            </div>
          </div>

          <span className="badge badge-emerald" style={{ marginLeft: '0.5rem' }}>
            <Activity size={12} /> API status: Connected (Port 5000)
          </span>
          <span className="badge badge-cyan">
            <Lock size={12} /> AES-256-GCM / Bcrypt Salt 12
          </span>
        </div>

        {/* Role Selector & Navigation */}
        {isLoggedIn && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.8)', padding: '0.25rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              {roles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActiveRole(r.id)}
                  style={{
                    background: activeRole === r.id ? 'rgba(6, 182, 212, 0.2)' : 'transparent',
                    color: activeRole === r.id ? '#22D3EE' : 'var(--text-secondary)',
                    border: activeRole === r.id ? '1px solid rgba(6, 182, 212, 0.4)' : '1px solid transparent',
                    padding: '0.45rem 1rem',
                    borderRadius: '8px',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Role: {activeRole}</div>
                <div style={{ color: 'var(--text-muted)' }}>Rate Limit: {rateLimitCount}/5 attempts</div>
              </div>
              <button
                onClick={onLogout}
                className="btn-secondary"
                style={{ padding: '0.45rem 0.8rem', fontSize: '0.85rem' }}
                title="Secure Logout"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
