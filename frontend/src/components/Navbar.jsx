import React from 'react';
import { ShieldCheck, Activity, UserCheck, Lock, LogOut } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, isLoggedIn, onLogout, rateLimitCount }) {
  const roles = [
    { id: 'Doctor', label: 'Doctor Portal' },
    { id: 'Patient', label: 'Patient Portal' },
    { id: 'Admin', label: 'Admin Logs' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Brand & Zero-Trust Badge */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-200">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent">MediVault</h1>
                <p className="text-xs font-medium text-slate-500 tracking-wide uppercase">Zero-Trust Architecture</p>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-3 border-l border-slate-200 pl-6">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
                <Activity size={14} /> Connected
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 ring-1 ring-slate-300/50">
                <Lock size={14} /> AES-256-GCM
              </span>
            </div>
          </div>

          {/* Role Selector & Navigation */}
          {isLoggedIn && (
            <div className="flex items-center space-x-6">
              <div className="hidden lg:flex items-center bg-slate-100 p-1 rounded-lg">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setActiveRole(r.id)}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
                      activeRole === r.id
                        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/50'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-4 border-l border-slate-200 pl-6">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-slate-900">{activeRole}</div>
                  <div className="text-xs text-slate-500 font-medium">Rate Limit: {rateLimitCount}/10</div>
                </div>
                <button
                  onClick={onLogout}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 shadow-sm"
                  title="Secure Logout"
                >
                  <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
