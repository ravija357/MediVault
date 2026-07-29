import React, { useState } from 'react';
import { Lock, Key, ShieldAlert, CheckCircle2, Terminal, User, ShieldCheck } from 'lucide-react';

export default function LoginView({ onLogin, rateLimitCount, setRateLimitCount }) {
  const [username, setUsername] = useState('dr_jaiswal');
  const [password, setPassword] = useState('SecurePass2026!');
  const [role, setRole] = useState('Doctor');
  const [errorMsg, setErrorMsg] = useState(null);
  const [isSimulatingHash, setIsSimulatingHash] = useState(false);

  const simulatedHash = password.length >= 8
    ? `$2b$12$eX8pZ9kR3mQ7wL2yV1nX5.oP4qE8rT6uI9wO3lK7jM5nB2vC4xZ8`
    : 'Waiting for min 8 characters...';

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (rateLimitCount >= 10) {
      setErrorMsg({
        status: 429,
        message: 'Too many authentication attempts. Please try again after 15 minutes.',
      });
      return;
    }

    const newCount = rateLimitCount + 1;
    setRateLimitCount(newCount);

    if (newCount >= 10) {
      setErrorMsg({
        status: 429,
        message: 'Rate limit threshold exceeded. Access blocked by rateLimiter middleware.',
      });
      return;
    }

    setIsSimulatingHash(true);
    setTimeout(() => {
      setIsSimulatingHash(false);
      onLogin({ username, role });
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Form Column */}
        <div className="lg:col-span-5 glass-card p-8 sm:p-10">
          <div className="flex items-center space-x-4 mb-8">
            <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-200">
              <Lock size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Secure Access</h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Zero-Trust Authentication Portal</p>
            </div>
          </div>

          {errorMsg && (
            <div className="animate-fade-in mb-8 flex items-start p-4 border border-rose-200 bg-rose-50 rounded-xl text-rose-700">
              <ShieldAlert size={20} className="mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-semibold">Security Alert ({errorMsg.status})</h4>
                <p className="text-sm mt-1 opacity-90">{errorMsg.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-6">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  className="input-field pl-10"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Key size={18} />
                </div>
                <input
                  type="password"
                  className="input-field pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">Select Role</label>
              <select
                className="input-field cursor-pointer font-medium"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Patient">Patient</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            {/* Rate Limit Indicator */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl mt-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rate Limit Window</span>
                <span className={`text-sm font-bold ${rateLimitCount >= 10 ? 'text-rose-600' : 'text-brand-600'}`}>
                  {rateLimitCount} / 10 Attempts
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ease-out ${rateLimitCount >= 10 ? 'bg-rose-500' : 'bg-brand-500'}`}
                  style={{ width: `${Math.min((rateLimitCount / 10) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                className="btn-primary flex-1 py-3 text-base shadow-brand-500/30"
                disabled={isSimulatingHash || rateLimitCount >= 10}
              >
                {isSimulatingHash ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Hashing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2"><Lock size={18} /> Secure Sign In</span>
                )}
              </button>
              
              {rateLimitCount > 0 && (
                <button
                  type="button"
                  onClick={() => { setRateLimitCount(0); setErrorMsg(null); }}
                  className="btn-secondary py-3"
                  title="Simulate 15-minute window expiration"
                >
                  Reset
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Info Column */}
        <div className="lg:col-span-7 flex flex-col gap-6 lg:mt-10">
          
          <div className="glass-card p-8 border-l-4 border-l-brand-500">
            <div className="flex items-center space-x-3 mb-4">
              <Terminal size={22} className="text-brand-600" />
              <h3 className="text-lg font-bold text-slate-900">Live Bcrypt Interception</h3>
            </div>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              When this form is submitted, the backend <code>userSchema.pre('save')</code> hook intercepts the plaintext password and hashes it using bcrypt (salt factor 12) before persistence.
            </p>
            <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-inner overflow-hidden relative group">
              <div className="font-mono text-xs sm:text-sm">
                <div className="text-slate-500 mb-2">// Intercepted Plaintext Input:</div>
                <div className="text-emerald-400 mb-5 break-all">"{password || '...'}"</div>
                
                <div className="text-slate-500 mb-2">// Transformed via bcrypt.hash(password, 12):</div>
                <div className="text-brand-300 break-all leading-relaxed transition-opacity duration-300 opacity-90 group-hover:opacity-100">
                  {simulatedHash}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 bg-slate-850 text-white">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <ShieldCheck className="text-brand-400" /> Enterprise Security Compliance
            </h3>
            <ul className="space-y-4 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white block mb-0.5">Mass Assignment Block</strong>
                  Mongoose <code>strict: 'throw'</code> rejects unexpected parameters protecting against injection attacks.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white block mb-0.5">AES-256-GCM Encryption</strong>
                  Native Node.js crypto hook encrypts sensitive diagnosis notes at rest in the database.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white block mb-0.5">JWT & HTTP-Only Cookies</strong>
                  Stateless authentication using 15-day access and refresh tokens secured via HTTP-only flags.
                </div>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
