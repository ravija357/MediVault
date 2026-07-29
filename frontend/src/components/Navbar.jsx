import React from 'react';
import { ShieldCheck, Activity, Lock, LogOut } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, isLoggedIn, onLogout, rateLimitCount }) {
  const roles = [
    { id: 'Doctor', label: 'Doctor Portal' },
    { id: 'Patient', label: 'Patient Portal' },
    { id: 'Admin', label: 'Admin Logs' },
  ];

  return (
    <header className="bg-primary-950 border-b border-primary-900 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          
          {/* Brand */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <ShieldCheck size={22} className="text-primary-400" />
              <h1 className="text-lg font-bold text-white tracking-wide">MediVault</h1>
            </div>

            <div className="hidden md:flex items-center space-x-3 border-l border-primary-800 pl-6">
              <span className="badge badge-green bg-green-500/10 text-green-400 ring-green-500/20">
                <Activity size={12} className="mr-1" /> Connected
              </span>
              <span className="badge badge-gray bg-slate-800 text-slate-300 ring-slate-700">
                <Lock size={12} className="mr-1" /> AES-256-GCM
              </span>
            </div>
          </div>

          {/* Role Selector & Navigation */}
          {isLoggedIn && (
            <div className="flex items-center space-x-6">
              <div className="hidden lg:flex items-center bg-primary-900 p-0.5 rounded-md border border-primary-800">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setActiveRole(r.id)}
                    className={`px-3 py-1 text-sm font-medium rounded-sm transition-colors duration-150 ${
                      activeRole === r.id
                        ? 'bg-white text-primary-900 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-primary-800'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-4 border-l border-primary-800 pl-6">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-semibold text-white">{activeRole}</div>
                  <div className="text-[11px] text-slate-400 font-medium tracking-wide">Rate Limit: {rateLimitCount}/10</div>
                </div>
                <button
                  onClick={onLogout}
                  className="inline-flex items-center justify-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-200 bg-primary-800 border border-primary-700 rounded-md hover:bg-primary-700 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary-950 focus:ring-primary-500"
                  title="Secure Logout"
                >
                  <LogOut size={14} /> <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
