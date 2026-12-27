import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isSupabaseConfigured } from '../../config/env';
import { supabase } from '../../lib/supabase';
import { BrandMark } from '../../components/ui/BrandMark';

type Mode = 'password' | 'otp' | 'reset' | 'mfa';

export function AdminLoginPage({ onMfaSuccess }: { onMfaSuccess?: () => void }) {
  const { signInWithPassword, sendEmailOtp, verifyEmailOtp, sendPasswordReset } = useAuth();
  const { pushToast } = useToast();

  const [mode, setMode] = useState<Mode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    const res = await signInWithPassword(email, password);
    setBusy(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    if (res.mfaRequired) {
      setMode('mfa');
      setInfoMsg('Enter the 6-digit code from your authenticator app.');
    } else {
      pushToast('success', 'Signed in to Malhar Admin');
    }
  };

  const handleOtpRequest = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    const res = await sendEmailOtp(email);
    setBusy(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setOtpSent(true);
    setInfoMsg('A short-lived 6-digit sign-in code has been sent to your email.');
  };

  const handleOtpVerify = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    const res = await verifyEmailOtp(email, otpCode);
    setBusy(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    pushToast('success', 'Verified & signed in');
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    const res = await sendPasswordReset(email);
    setBusy(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setInfoMsg('Password reset instructions sent if this email is registered.');
  };

  const handleMfaVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totp = factors?.totp?.[0];
      if (!totp) throw new Error('No TOTP authenticator factor found.');
      const { data: chal, error: chalErr } = await supabase.auth.mfa.challenge({ factorId: totp.id });
      if (chalErr) throw chalErr;
      const { error: verErr } = await supabase.auth.mfa.verify({
        factorId: totp.id,
        challengeId: chal.id,
        code: mfaCode.trim(),
      });
      if (verErr) throw verErr;
      pushToast('success', 'MFA verified');
      onMfaSuccess?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid MFA code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-12">
      {/* Left Enterprise Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-emerald-deep p-12 text-ivory lg:col-span-5 lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-ivory/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-96 w-96 rounded-full border border-brass-line/15" />

        <Link to="/" className="relative flex items-center gap-3">
          <BrandMark inverted className="h-10 w-10" />
          <div>
            <p className="font-editorial text-2xl leading-none">Malhar Medicals</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              Pharmacy Operations Portal
            </p>
          </div>
        </Link>

        <div className="relative max-w-md space-y-5">
          <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
            Protected Workspace
          </p>
          <h1 className="font-editorial text-4xl leading-[1.08] tracking-editorial">
            Inventory, compliance &amp; store governance in one quiet desk.
          </h1>
          <p className="text-sm leading-relaxed text-ivory/75">
            Secured with Supabase Auth, PostgreSQL Row Level Security, role-based access control,
            private compliance storage, and full audit logging.
          </p>
          <div className="flex flex-wrap gap-2 pt-2 font-mono text-[10px] uppercase tracking-wider text-ivory/75">
            <span className="rounded-full border border-ivory/15 px-3 py-1">Email + Password</span>
            <span className="rounded-full border border-ivory/15 px-3 py-1">6-Digit OTP</span>
            <span className="rounded-full border border-ivory/15 px-3 py-1">TOTP MFA</span>
            <span className="rounded-full border border-ivory/15 px-3 py-1">RLS RBAC</span>
          </div>
        </div>

        <p className="relative font-mono text-[10px] uppercase tracking-wider text-ivory/50">
          No hardcoded passwords or permanent PINs · Session-enforced auth
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-col items-center justify-center px-5 py-12 lg:col-span-7">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md"
        >
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-muted hover:text-emerald-deep"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to public website
          </Link>

          <div className="rounded-3xl border border-stone-line bg-paper p-7 shadow-elevated sm:p-9">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <BrandMark className="h-9 w-9" />
              <span className="font-editorial text-xl text-charcoal">Malhar Admin</span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
              <Lock className="h-3.5 w-3.5" />
              Staff Sign In
            </div>
            <h2 className="mt-2 font-editorial text-3xl text-charcoal">
              {mode === 'password' && 'Welcome back'}
              {mode === 'otp' && 'Sign in with OTP'}
              {mode === 'reset' && 'Reset password'}
              {mode === 'mfa' && 'Two-factor check'}
            </h2>

            {!isSupabaseConfigured && (
              <div className="mt-4 rounded-xl border border-dashed border-brass-line bg-brass-soft p-3 text-xs text-brass-deep">
                Supabase environment variables are missing. Set <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> before signing in.
              </div>
            )}

            {mode !== 'mfa' && (
              <div className="mt-5 grid grid-cols-3 gap-1 rounded-full border border-stone-line bg-ivory p-1 text-xs font-medium">
                {[
                  { id: 'password', label: 'Password' },
                  { id: 'otp', label: 'Email OTP' },
                  { id: 'reset', label: 'Reset' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id as Mode);
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className={`rounded-full py-1.5 transition-colors ${
                      mode === tab.id ? 'bg-emerald-deep text-ivory' : 'text-charcoal-soft hover:text-charcoal'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="mt-4 rounded-xl border border-emerald-deep/20 bg-emerald-mist px-3.5 py-2.5 text-xs text-emerald-ink">
                {infoMsg}
              </div>
            )}

            {mode === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-stone-line bg-ivory py-2.5 pl-10 pr-4 text-sm text-charcoal focus:border-emerald-deep focus:outline-none focus:ring-2 focus:ring-emerald-deep/15"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-stone-line bg-ivory py-2.5 pl-10 pr-4 text-sm text-charcoal focus:border-emerald-deep focus:outline-none focus:ring-2 focus:ring-emerald-deep/15"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy || !isSupabaseConfigured}
                  className="w-full rounded-full bg-emerald-deep py-3 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink disabled:opacity-55"
                >
                  {busy ? 'Signing in...' : 'Sign In Securely'}
                </button>
              </form>
            )}

            {mode === 'otp' && !otpSent && (
              <form onSubmit={handleOtpRequest} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Authorized Staff Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || !isSupabaseConfigured}
                  className="w-full rounded-full bg-emerald-deep py-3 text-sm font-medium text-ivory hover:bg-emerald-ink disabled:opacity-55"
                >
                  {busy ? 'Sending code...' : 'Send 6-Digit OTP'}
                </button>
              </form>
            )}

            {mode === 'otp' && otpSent && (
              <form onSubmit={handleOtpVerify} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    6-Digit One-Time Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-charcoal"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || otpCode.length !== 6}
                  className="w-full rounded-full bg-emerald-deep py-3 text-sm font-medium text-ivory disabled:opacity-55"
                >
                  {busy ? 'Verifying...' : 'Verify OTP & Enter'}
                </button>
              </form>
            )}

            {mode === 'reset' && (
              <form onSubmit={handleReset} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || !isSupabaseConfigured}
                  className="w-full rounded-full bg-emerald-deep py-3 text-sm font-medium text-ivory disabled:opacity-55"
                >
                  {busy ? 'Sending link...' : 'Send Reset Link'}
                </button>
              </form>
            )}

            {mode === 'mfa' && (
              <form onSubmit={handleMfaVerify} className="mt-5 space-y-4">
                <div className="flex items-center gap-2 text-xs text-charcoal-muted">
                  <ShieldCheck className="h-4 w-4 text-emerald-deep" />
                  <span>Open your authenticator app (TOTP)</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-charcoal"
                />
                <button
                  type="submit"
                  disabled={busy || mfaCode.length !== 6}
                  className="w-full rounded-full bg-emerald-deep py-3 text-sm font-medium text-ivory disabled:opacity-55"
                >
                  {busy ? 'Verifying...' : 'Confirm MFA'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
