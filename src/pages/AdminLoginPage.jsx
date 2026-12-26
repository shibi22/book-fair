import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useBookFair } from '../context/BookFairContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { showToast } = useBookFair();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!isSupabaseConfigured || !supabase) {
        sessionStorage.setItem('dyfi_sample_admin', 'true');
        showToast('Signed in to Admin Preview Mode');
        navigate('/admin');
        return;
      }

      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr) throw authErr;
      showToast('Signed in successfully');
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md paper-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C8102E]/10 text-[#C8102E] mb-3">
            <Lock className="w-6 h-6" />
          </span>
          <h1 className="font-display font-extrabold text-2xl text-[#1F1A24]">
            Organizer Admin Login
          </h1>
          <p className="text-xs text-[#5A5260] mt-1">
            Restricted to authorized DYFI Book Fair organizers (1–3 staff).
          </p>
        </div>

        {!isSupabaseConfigured ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#FFB000]/20 border border-[#FFB000] text-xs text-[#1F1A24] flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#8F0A20]" />
              <span>
                <strong>Preview Mode:</strong> No <code>.env</code> Supabase keys are configured, so no email or password is needed to test the Admin tools.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full min-h-[48px] rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Enter Admin Preview Mode
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-[#1F1A24] mb-1">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organizer@dyfi-fair.org"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-bold text-[#1F1A24] mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-[#C8102E]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Signing in...' : 'Sign In to Admin'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default AdminLoginPage;
