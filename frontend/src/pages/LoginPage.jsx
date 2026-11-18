import React, { useState } from 'react';
import { Shield, Lock, User, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Insa@2026!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login/', { username, password });
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      localStorage.setItem('user_info', JSON.stringify(res.data.user));
      onLoginSuccess(res.data.user);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Authentication failed. Ensure Django backend is running on port 8000.'
      );
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-14 w-14 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-3">
            <Shield className="h-8 w-8 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Data Filtering & Dissemination System
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Information Network Security Administration (INSA) • JWT & RBAC Portal
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Username</label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold rounded-lg text-sm transition"
          >
            {loading ? 'Authenticating...' : 'Sign In with JWT'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800">
          <p className="text-[11px] text-slate-400 mb-2 text-center">
            Quick Demo Role Switcher (RBAC Test Accounts):
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => quickFill('admin', 'Insa@2026!')}
              className="py-1.5 px-2 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 font-medium"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => quickFill('analyst', 'Analyst@2026!')}
              className="py-1.5 px-2 rounded bg-slate-800 hover:bg-slate-700 text-sky-400 font-medium"
            >
              Analyst
            </button>
            <button
              type="button"
              onClick={() => quickFill('recipient', 'Recipient@2026!')}
              className="py-1.5 px-2 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 font-medium"
            >
              Recipient
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
