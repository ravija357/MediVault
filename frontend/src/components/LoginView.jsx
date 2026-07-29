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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Left Form Column */}
        <div className="pro-card p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">System Authentication</h2>
            <p className="text-sm text-slate-500 mt-1">Zero-Trust Medical Records Portal</p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 border border-red-200 bg-red-50 rounded-md text-red-700 flex items-start gap-3">
              <ShieldAlert size={18} className="mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-semibold">Security Alert ({errorMsg.status})</h4>
                <p className="text-sm mt-1">{errorMsg.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  className="input-field pl-9"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Key size={16} />
                </div>
                <input
                  type="password"
                  className="input-field pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">Access Role</label>
              <select
                className="input-field cursor-pointer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Patient">Patient</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-md p-4 mt-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">Rate Limit Tracker</span>
                <span className={`text-xs font-bold ${rateLimitCount >= 10 ? 'text-red-600' : 'text-primary-600'}`}>
                  {rateLimitCount} / 10
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${rateLimitCount >= 10 ? 'bg-red-500' : 'bg-primary-500'}`}
                  style={{ width: `${Math.min((rateLimitCount / 10) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                className="btn-primary flex-1 py-2.5"
                disabled={isSimulatingHash || rateLimitCount >= 10}
              >
                {isSimulatingHash ? 'Hashing Payload...' : 'Sign In'}
              </button>
              
              {rateLimitCount > 0 && (
                <button
                  type="button"
                  onClick={() => { setRateLimitCount(0); setErrorMsg(null); }}
                  className="btn-secondary py-2.5"
                  title="Simulate window expiration"
                >
                  Reset Limit
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Info Column */}
        <div className="flex flex-col gap-6">
          
          <div className="pro-card p-6 border-l-4 border-l-primary-500">
            <div className="flex items-center space-x-2 mb-3">
              <Terminal size={18} className="text-primary-600" />
              <h3 className="text-base font-semibold text-slate-900">Bcrypt Salt Interception</h3>
            </div>
            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              Upon submission, the backend <code>userSchema.pre('save')</code> hook intercepts the plaintext payload and hashes it using bcrypt (salt factor 12) prior to storage.
            </p>
            <div className="bg-slate-900 p-4 rounded-md font-mono text-xs text-slate-300">
              <div className="text-slate-500 mb-1">// Intercepted Input:</div>
              <div className="text-green-400 mb-4 break-all">"{password || '...'}"</div>
              
              <div className="text-slate-500 mb-1">// bcrypt.hash(password, 12):</div>
              <div className="text-primary-300 break-all leading-relaxed">
                {simulatedHash}
              </div>
            </div>
          </div>

          <div className="pro-card p-6 bg-slate-50 border-slate-200">
            <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <ShieldCheck size={18} className="text-slate-600" /> Enterprise Compliance Policies
            </h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-slate-900 block">Mass Assignment Defense</strong>
                  Mongoose <code>strict: 'throw'</code> rejects unmapped schema parameters.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-slate-900 block">AES-256-GCM Encryption</strong>
                  Native crypto module secures sensitive notes at rest.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-slate-900 block">JWT & HTTP-Only Storage</strong>
                  Stateless token architecture with XSS-resistant cookie delivery.
                </div>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
