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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Form Column */}
        <div className="lg:col-span-5 glass-card p-8 sm:p-10 animate-slide-up stagger-1">
          <div className="flex items-center space-x-4 mb-8">
            <div className="flex-shrink-0 w-14 h-14 flex items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 text-brand-600 shadow-sm border border-white">
              <Lock size={26} className="animate-float" />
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
            <div className="space-y-1.5 animate-slide-up stagger-2">
              <label className="block text-sm font-semibold text-slate-700">Username</label>
              <div className="relative group">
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

            <div className="space-y-1.5 animate-slide-up stagger-3">
              <label className="block text-sm font-semibold text-slate-700">Password</label>
              <div className="relative group">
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

            <div className="space-y-1.5 animate-slide-up stagger-4">
              <label className="block text-sm font-semibold text-slate-700">Select Role</label>
              <div className="relative">
                <select
                  className="input-field cursor-pointer font-semibold text-slate-800 appearance-none"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Patient">Patient</option>
                  <option value="Doctor">Doctor</option>
                  <option value="Admin">Admin</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* Rate Limit Indicator */}
            <div className="p-5 bg-slate-50/80 backdrop-blur-sm border border-slate-200 rounded-xl mt-8 animate-slide-up stagger-5 shadow-inner">
              <div className="flex justify-between items-center mb-3">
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

            <div className="flex flex-col sm:flex-row gap-3 pt-4 animate-slide-up stagger-5">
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
          
          <div className="glass-card p-8 border-l-4 border-l-brand-500 animate-slide-up stagger-3 group">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-brand-50 rounded-lg group-hover:scale-110 transition-transform duration-300">
                <Terminal size={22} className="text-brand-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Live Bcrypt Interception</h3>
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

          <div className="glass-card p-8 bg-slate-900 border-none shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-white animate-slide-up stagger-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none animate-pulse-slow"></div>
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3 relative z-10">
              <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
                <ShieldCheck className="text-emerald-400" size={20} />
              </div>
               Enterprise Security Standard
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
