import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldAlert,
  Sparkles,
  User,
  Briefcase,
  GraduationCap,
  Clock,
  AlertCircle,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { authApi } from '../../lib/api.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register' | 'forgot' | 'reset';
  defaultRole?: 'TRAINEE' | 'TRAINER';
  initialResetToken?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  defaultRole = 'TRAINEE',
  initialResetToken = '',
}) => {
  const { login, switchPersona } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [role, setRole] = useState<'TRAINEE' | 'TRAINER'>(defaultRole);

  // Sync mode and token when initialMode or initialResetToken changes
  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [department, setDepartment] = useState('');
  // Trainer specific
  const [expertise, setExpertise] = useState('');
  const [yearsExperience, setYearsExperience] = useState('5');
  const [qualifications, setQualifications] = useState('');
  const [bio, setBio] = useState('');

  // Password reset specific
  const [resetToken, setResetToken] = useState(initialResetToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [generatedResetUrl, setGeneratedResetUrl] = useState<string | null>(null);
  const [tokenFromForgot, setTokenFromForgot] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialResetToken) {
      setResetToken(initialResetToken);
      setMode('reset');
    }
  }, [initialResetToken]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        onClose();
      } else {
        const payload: any = {
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          role,
          phone: phone.trim() || undefined,
          organization: organization.trim() || undefined,
          department: department.trim() || undefined,
        };

        if (role === 'TRAINER') {
          payload.expertise = expertise.trim() || undefined;
          payload.yearsExperience = parseInt(yearsExperience, 10) || 0;
          payload.qualifications = qualifications.trim() || undefined;
          payload.bio = bio.trim() || undefined;
        }

        const res = await authApi.register(payload);

        if (role === 'TRAINER') {
          setSuccessMsg(
            res.message ||
              'Trainer application submitted! An Administrator will review your credentials before account activation.'
          );
        } else {
          // Automatic login for Trainees
          if (res.token) {
            await login(email, password);
            onClose();
          } else {
            setSuccessMsg('Account created successfully! You can now log in.');
            setMode('login');
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    setResetSent(false);

    try {
      const res = await authApi.forgotPassword(email.trim());
      setResetSent(true);
      setSuccessMsg(res.message || 'If an account exists with this email, a password reset link has been dispatched.');
      if (res.resetUrl) {
        setGeneratedResetUrl(res.resetUrl);
      }
      if (res.token) {
        setTokenFromForgot(res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch password reset link.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!resetToken.trim()) {
      setError('Password reset token is required.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please verify and try again.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword(resetToken.trim(), newPassword);
      setSuccessMsg(res.message || 'Password successfully updated! You can now log in with your new password.');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
      // Clean query parameters from URL if present
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPersona = async (persona: 'ADMIN' | 'TRAINER' | 'TRAINEE' | 'PENDING_TRAINER') => {
    setError(null);
    setLoading(true);
    try {
      await switchPersona(persona);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to switch persona.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto"
    >
      <div
        id="auth-modal-dialog"
        className="relative w-full max-w-lg rounded-3xl bg-[#0c0d12]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl border border-white/15 my-8 text-white animate-in fade-in zoom-in-95 duration-150"
      >
        <button
          id="auth-modal-close-btn"
          onClick={onClose}
          className="absolute top-5 right-5 text-white/50 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-2 border border-blue-500/30 font-mono">
            {mode === 'forgot' || mode === 'reset' ? (
              <KeyRound className="w-3.5 h-3.5 text-blue-400" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {mode === 'forgot'
              ? 'Password Recovery'
              : mode === 'reset'
              ? 'Set New Password'
              : 'Capacity Connect Identity'}
          </div>
          <h2 className="text-xl font-bold text-white">
            {mode === 'login'
              ? 'Sign in to your account'
              : mode === 'register'
              ? 'Join Capacity Connect'
              : mode === 'forgot'
              ? 'Forgot your password?'
              : 'Create new password'}
          </h2>
          <p className="text-xs text-white/60 mt-1">
            {mode === 'login'
              ? 'Access your training courses, assessments, and verified competencies.'
              : mode === 'register'
              ? 'Select your account profile to get started.'
              : mode === 'forgot'
              ? 'Enter your registered email address to receive a secure reset link.'
              : 'Please enter your new password below (minimum 8 characters).'}
          </p>
        </div>

        {/* Quick Demo Persona Switcher (Only visible in login/register mode) */}
        {(mode === 'login' || mode === 'register') && (
          <div className="mb-5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-[11px] font-semibold text-white/60 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              Instant Demo Sign-in (Pre-configured Test Personas)
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                id="persona-admin-btn"
                onClick={() => handleQuickPersona('ADMIN')}
                disabled={loading}
                className="flex items-center gap-1.5 p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:border-rose-500/40 hover:bg-rose-500/10 font-medium transition-all shadow-xs text-left"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold leading-tight">Admin Portal</div>
                  <div className="text-[10px] text-white/50">System Admin</div>
                </div>
              </button>

              <button
                type="button"
                id="persona-trainer-btn"
                onClick={() => handleQuickPersona('TRAINER')}
                disabled={loading}
                className="flex items-center gap-1.5 p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:border-indigo-500/40 hover:bg-indigo-500/10 font-medium transition-all shadow-xs text-left"
              >
                <Briefcase className="w-4 h-4 text-indigo-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold leading-tight">Approved Trainer</div>
                  <div className="text-[10px] text-white/50">Dr. Elena Rostova</div>
                </div>
              </button>

              <button
                type="button"
                id="persona-trainee-btn"
                onClick={() => handleQuickPersona('TRAINEE')}
                disabled={loading}
                className="flex items-center gap-1.5 p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:border-emerald-500/40 hover:bg-emerald-500/10 font-medium transition-all shadow-xs text-left"
              >
                <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold leading-tight">Active Trainee</div>
                  <div className="text-[10px] text-white/50">Jordan Rivera</div>
                </div>
              </button>

              <button
                type="button"
                id="persona-pending-btn"
                onClick={() => handleQuickPersona('PENDING_TRAINER')}
                disabled={loading}
                className="flex items-center gap-1.5 p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:border-amber-500/40 hover:bg-amber-500/10 font-medium transition-all shadow-xs text-left"
              >
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold leading-tight">Pending Trainer</div>
                  <div className="text-[10px] text-white/50">Marcus Vance</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Tab switch for Login / Register */}
        {(mode === 'login' || mode === 'register') && (
          <div className="flex border-b border-white/10 mb-4">
            <button
              type="button"
              id="tab-login-btn"
              onClick={() => {
                setMode('login');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
                mode === 'login'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              Sign In with Email
            </button>
            <button
              type="button"
              id="tab-register-btn"
              onClick={() => {
                setMode('register');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
                mode === 'register'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              Create New Account
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. FORGOT PASSWORD MODE */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-white/70 mb-1.5">Registered Account Email</label>
              <input
                id="forgot-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <button
              type="submit"
              id="forgot-submit-btn"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Dispatching Reset Link...' : 'Send Password Reset Link'}
            </button>

            {resetSent && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Reset Link Dispatched
                </div>
                <p className="text-white/70 leading-relaxed mb-2">
                  A reset link has been dispatched to <strong>{email}</strong>. Please check your inbox or spam folder.
                </p>
                {generatedResetUrl && (
                  <div className="mt-2 pt-2 border-t border-emerald-500/25">
                    <span className="text-[10px] uppercase font-semibold text-emerald-400 block mb-1.5 font-mono">
                      Quick Reset Shortcut (Direct Link):
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          if (tokenFromForgot) setResetToken(tokenFromForgot);
                          setError(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        Open Reset Form Now
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedResetUrl);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 text-xs font-medium flex items-center gap-1 transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied' : 'Copy Link'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="text-xs text-white/60 hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 2. RESET PASSWORD WITH TOKEN MODE */}
        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-white/70 mb-1">Security Reset Token</label>
              <input
                id="reset-token-input"
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Enter reset token from email"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-white/70 mb-1">New Password (8+ characters)</label>
              <input
                id="reset-new-password-input"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-white/70 mb-1">Confirm New Password</label>
              <input
                id="reset-confirm-password-input"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <button
              type="submit"
              id="reset-submit-btn"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all focus:outline-none disabled:opacity-50 mt-4 flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              {loading ? 'Saving New Password...' : 'Save New Password & Sign In'}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="text-xs text-white/60 hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 3. LOGIN & REGISTER MODES */}
        {(mode === 'login' || mode === 'register') && (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                {/* Role Picker */}
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1.5">
                    I want to join as:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('TRAINEE')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                        role === 'TRAINEE'
                          ? 'border-blue-500 bg-blue-500/20 text-blue-300 shadow-md shadow-blue-500/20'
                          : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      Trainee / Learner
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('TRAINER')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                        role === 'TRAINER'
                          ? 'border-blue-500 bg-blue-500/20 text-blue-300 shadow-md shadow-blue-500/20'
                          : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Briefcase className="w-4 h-4" />
                      Trainer / Expert
                    </button>
                  </div>
                  {role === 'TRAINER' && (
                    <p className="text-[11px] text-amber-300 bg-amber-500/15 p-2.5 rounded-xl mt-2 border border-amber-500/30 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                      Trainer accounts require administrative review and verification before publishing courses.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Full Name</label>
                  <input
                    id="reg-fullname-input"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Organization</label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g. Apex Health"
                      className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Engineering"
                      className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                    />
                  </div>
                </div>

                {role === 'TRAINER' && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-white/70 mb-1">Expertise / Discipline</label>
                        <input
                          type="text"
                          value={expertise}
                          onChange={(e) => setExpertise(e.target.value)}
                          placeholder="e.g. Cloud Security, TOGAF"
                          className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-white/70 mb-1">Years of Experience</label>
                        <input
                          type="number"
                          min="0"
                          value={yearsExperience}
                          onChange={(e) => setYearsExperience(e.target.value)}
                          className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/70 mb-1">Qualifications & Certifications</label>
                      <input
                        type="text"
                        value={qualifications}
                        onChange={(e) => setQualifications(e.target.value)}
                        placeholder="e.g. CISSP, AWS SA Pro, M.S. CS"
                        className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                      />
                    </div>
                  </>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-white/70 mb-1">Work or Institutional Email</label>
              <input
                id="auth-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-white/70">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    id="forgot-password-link-btn"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <button
              type="submit"
              id="auth-submit-btn"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold shadow-lg shadow-white/10 transition-all focus:outline-none disabled:opacity-50 mt-4"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In to Workspace'
                : role === 'TRAINER'
                ? 'Submit Trainer Application'
                : 'Create Trainee Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
