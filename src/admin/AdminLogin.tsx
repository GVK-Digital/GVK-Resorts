import React, { useEffect, useState } from 'react';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  MessageSquare,
  Download,
} from 'lucide-react';
import { adminFetch, setAdminCsrfToken, setCachedAdminData } from './api';
import { useAdminPwaInstall } from './adminPwa';
import type { AdminUser, OverviewPayload } from './types';

interface AdminLoginProps {
  onLoginSuccess: (admin: AdminUser, preloadedOverview?: OverviewPayload | null) => void;
  sessionNotice?: string;
}

const GVK_LOGO_COLOR =
  'https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-color.png?updatedAt=1796280973663';
const GVK_LOGO_WHITE =
  'https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-white.png?updatedAt=1796280973635';

let lastWarmAuthAt = 0;

function warmAuthBackend() {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (now - lastWarmAuthAt < 15000) return;
  lastWarmAuthAt = now;
  void fetch('/api/health', { cache: 'no-store' }).catch(() => {});
}

export default function AdminLogin({ onLoginSuccess, sessionNotice }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetUsername, setResetUsername] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSuccessNonce, setResetSuccessNonce] = useState(0);
  const [resetStatus, setResetStatus] = useState('');
  const [resetError, setResetError] = useState('');
  const { canInstall, promptInstall } = useAdminPwaInstall();

  useEffect(() => {
    warmAuthBackend();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetStatus('');
    if (!username.trim() || !password) {
      setError('Please enter your administrator username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await adminFetch<{
        ok: boolean;
        csrfToken: string;
        admin: AdminUser;
        overview?: OverviewPayload;
      }>('/api/admin/auth/login?withOverview=1', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });

      setAdminCsrfToken(data.csrfToken);
      if (data.overview) {
        setCachedAdminData('/api/admin/overview', data.overview);
      }
      onLoginSuccess(data.admin, data.overview || null);
    } catch (err: any) {
      setError(err?.message || 'Sign in failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetStatus('');
    const cleanUser = resetUsername.trim();
    if (!cleanUser) {
      setResetError('Enter your administrator username.');
      return;
    }
    setResetUsername(cleanUser);

    setIsSubmitting(true);
    try {
      const res = await adminFetch<{ ok: boolean; message: string }>(
        '/api/admin/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ username: cleanUser }),
        }
      );
      setResetStatus(res.message);
      setResetCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setMode('reset');
    } catch (err: any) {
      setResetError(err?.message || 'Could not initiate password reset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetStatus('');
    const cleanUser = resetUsername.trim();
    const cleanCode = resetCode.replace(/\s+/g, '').trim();
    if (!cleanUser) {
      setResetError('Administrator username is required.');
      return;
    }
    if (!cleanCode || newPassword.length < 8) {
      setResetError('Enter the 6-digit code and a new password of at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('New password and confirm password do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await adminFetch<{ ok: boolean; message: string }>(
        '/api/admin/auth/reset-password',
        {
          method: 'POST',
          body: JSON.stringify({
            username: cleanUser,
            code: cleanCode,
            newPassword,
          }),
        }
      );
      setUsername(cleanUser);
      setPassword('');
      setResetCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setResetSuccessNonce((n) => n + 1);
      setResetStatus(res.message);
      setError('');
      setMode('login');
    } catch (err: any) {
      setResetError(err?.message || 'Could not verify reset code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] font-['Inter',sans-serif] text-[#20242B] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Architecture Panel (Desktop / Laptop) */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#253775] text-[#FFFFFF] p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div className="space-y-8 relative z-10">
          <div className="flex items-center justify-between">
            <img src={GVK_LOGO_WHITE} alt="GVK Resorts" className="h-10 w-auto object-contain" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[12px] font-medium text-white/90">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              IST Sync Active
            </span>
          </div>

          <div className="pt-6 space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/75">
              Hospitality Control Suite
            </p>
            <h2 className="text-[28px] leading-[1.25] font-semibold tracking-[-0.02em] text-[#FFFFFF]">
              Manage full-resort bookings, live availability, and guest enquiries in one place.
            </h2>
            <p className="text-[14px] leading-[1.6] text-white/75 max-w-[40ch]">
              Every reservation, blocked date, payment transaction, and enquiry updates in real time with the public booking website.
            </p>
          </div>
        </div>

        <div className="space-y-3 relative z-10">
          {[
            {
              icon: CalendarDays,
              title: 'Full-Resort Availability Calendar',
              desc: 'Instant blocking and conflict-proof atomic locks in Asia/Kolkata.',
            },
            {
              icon: CalendarCheck,
              title: 'Booking & Payment Tracking',
              desc: 'Track confirmed stays, balances, refunds, and manual entries.',
            },
            {
              icon: MessageSquare,
              title: 'Enquiry & Customer Pipeline',
              desc: 'Follow up with guests and inspect full reservation history.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/8 border border-white/12"
              >
                <div className="w-9 h-9 rounded-lg bg-white/12 flex items-center justify-center shrink-0">
                  <Icon className="size-4 text-[#FFFFFF]" />
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-[#FFFFFF]">{item.title}</p>
                  <p className="text-[12.5px] text-white/70 mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Sign-In Form Surface */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center px-5 py-10 sm:px-10 bg-[#FFFFFF]">
        <div className="w-full max-w-[400px] space-y-6">
          {/* Mobile / Compact Logo Header */}
          <div className="flex flex-col items-start gap-2">
            <img
              src={GVK_LOGO_COLOR}
              alt="GVK Resorts"
              className="h-10 w-auto object-contain lg:hidden mb-1"
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] text-[12px] font-medium text-[#253775]">
              <ShieldCheck className="size-3.5" />
              GVK Resorts Admin Console
            </span>
            <h1 className="text-[24px] leading-[1.25] font-semibold tracking-[-0.02em] text-[#20242B]">
              {mode === 'login'
                ? 'Administrator Sign In'
                : mode === 'forgot'
                ? 'Reset Admin Password'
                : 'Verify Reset Code'}
            </h1>
            <p className="text-[14px] text-[#737373]">
              {mode === 'login'
                ? 'Enter your administrator credentials to access the workspace.'
                : mode === 'forgot'
                ? 'We will send a 6-digit verification code to your configured resort email.'
                : 'Enter the code from your email and choose a new strong password.'}
            </p>
          </div>

          {sessionNotice && mode === 'login' && !resetStatus && (
            <div className="p-3.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] text-[13px] font-medium flex items-start gap-2.5">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <span>{sessionNotice}</span>
            </div>
          )}

          {resetStatus && mode === 'login' && (
            <div className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#16A34A]/30 text-[#16A34A] text-[13px] font-medium">
              {resetStatus}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-[13px] font-medium text-[#20242B] mb-1.5"
                >
                  Username
                </label>
                <div className="flex items-center h-11 border border-[#E5E5E5] focus-within:border-[#253775] focus-within:ring-4 focus-within:ring-[#253775]/10 rounded-lg bg-[#F5F5F5]/60 px-3.5 transition-all">
                  <User className="size-4 text-[#737373] mr-2.5 shrink-0" />
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onFocus={warmAuthBackend}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter Username"
                    className="w-full bg-transparent text-[14px] text-[#20242B] outline-none placeholder:text-[#737373]"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-[13px] font-medium text-[#20242B]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setResetUsername((prev) => username.trim() || prev);
                      setPassword('');
                      setError('');
                      setResetError('');
                      setResetStatus('');
                    }}
                    className="text-[12.5px] font-medium text-[#253775] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="flex items-center h-11 border border-[#E5E5E5] focus-within:border-[#253775] focus-within:ring-4 focus-within:ring-[#253775]/10 rounded-lg bg-[#F5F5F5]/60 px-3.5 transition-all">
                  <Lock className="size-4 text-[#737373] mr-2.5 shrink-0" />
                  <input
                    key={`admin-password-${resetSuccessNonce}`}
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={resetSuccessNonce > 0 ? 'off' : 'current-password'}
                    value={password}
                    onFocus={warmAuthBackend}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent text-[14px] text-[#20242B] outline-none placeholder:text-[#737373]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="text-[#737373] hover:text-[#20242B] ml-2 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] text-[13px] font-medium flex items-start gap-2.5"
                >
                  <AlertCircle className="size-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-[#253775] hover:bg-[#1D2B5C] disabled:opacity-60 text-[#FFFFFF] text-[14px] font-semibold rounded-lg shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="size-4" />
                <span>{isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
              </button>

              <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-[13px]">
                <a
                  href="/"
                  className="text-[#737373] hover:text-[#20242B] no-underline inline-flex items-center gap-1.5 font-medium"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Return to Public Website</span>
                </a>
                {canInstall ? (
                  <button
                    type="button"
                    onClick={() => {
                      void promptInstall();
                    }}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#253775] hover:underline cursor-pointer"
                  >
                    <Download className="size-3.5" />
                    <span>Install App</span>
                  </button>
                ) : (
                  <span className="text-[12px] text-[#737373]">Protected Session</span>
                )}
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                  Administrator Username
                </label>
                <div className="flex items-center h-11 border border-[#E5E5E5] focus-within:border-[#253775] focus-within:ring-4 focus-within:ring-[#253775]/10 rounded-lg bg-[#F5F5F5]/60 px-3.5">
                  <KeyRound className="size-4 text-[#737373] mr-2.5 shrink-0" />
                  <input
                    type="text"
                    value={resetUsername}
                    onChange={(e) => setResetUsername(e.target.value)}
                    placeholder="Enter Username"
                    className="w-full bg-transparent text-[14px] text-[#20242B] outline-none"
                    required
                  />
                </div>
              </div>

              {resetError && (
                <p className="text-[13px] text-[#FF0008] bg-[#FFF5F5] border border-[#FF0008]/30 p-3 rounded-lg">
                  {resetError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-[#253775] hover:bg-[#1D2B5C] text-[#FFFFFF] text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Sending Code...' : 'Send Verification Code'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetStatus('');
                  setResetError('');
                  setMode('login');
                }}
                className="w-full py-2 text-[13px] font-medium text-[#737373] hover:text-[#20242B] cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              {resetStatus && (
                <p className="text-[13px] text-[#16A34A] bg-[#F0FDF4] border border-[#16A34A]/30 p-3 rounded-lg">
                  {resetStatus}
                </p>
              )}
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={resetUsername}
                readOnly
                tabIndex={-1}
                aria-hidden="true"
                className="sr-only"
              />
              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                  6-Digit Verification Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={8}
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full h-11 border border-[#E5E5E5] focus:border-[#253775] rounded-lg bg-[#F5F5F5]/60 px-3.5 text-[14px] outline-none font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                  New Password (min 8 characters)
                </label>
                <div className="flex items-center h-11 border border-[#E5E5E5] focus-within:border-[#253775] focus-within:ring-4 focus-within:ring-[#253775]/10 rounded-lg bg-[#F5F5F5]/60 px-3.5 transition-all">
                  <Lock className="size-4 text-[#737373] mr-2.5 shrink-0" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full bg-transparent text-[14px] text-[#20242B] outline-none placeholder:text-[#737373]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((p) => !p)}
                    className="text-[#737373] hover:text-[#20242B] ml-2 cursor-pointer"
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  >
                    {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                  Confirm New Password
                </label>
                <div className="flex items-center h-11 border border-[#E5E5E5] focus-within:border-[#253775] focus-within:ring-4 focus-within:ring-[#253775]/10 rounded-lg bg-[#F5F5F5]/60 px-3.5 transition-all">
                  <Lock className="size-4 text-[#737373] mr-2.5 shrink-0" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full bg-transparent text-[14px] text-[#20242B] outline-none placeholder:text-[#737373]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((p) => !p)}
                    className="text-[#737373] hover:text-[#20242B] ml-2 cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              {resetError && (
                <p className="text-[13px] text-[#FF0008] bg-[#FFF5F5] border border-[#FF0008]/30 p-3 rounded-lg">
                  {resetError}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-[#253775] hover:bg-[#1D2B5C] disabled:opacity-60 text-[#FFFFFF] text-[14px] font-semibold rounded-lg cursor-pointer"
              >
                {isSubmitting ? 'Updating...' : 'Reset Password'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetStatus('');
                  setResetError('');
                  setPassword('');
                  setMode('login');
                }}
                className="w-full py-2 text-[13px] font-medium text-[#737373] hover:text-[#20242B] cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
