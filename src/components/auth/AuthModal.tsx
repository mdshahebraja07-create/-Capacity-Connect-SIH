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
  Eye,
  EyeOff,
  Circle,
  Shield,
  Bot,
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
  const { login, loginWithGoogle, switchPersona } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [role, setRole] = useState<'TRAINEE' | 'TRAINER'>(defaultRole);

  // Google Account Chooser & Auth State
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [googleCustomEmail, setGoogleCustomEmail] = useState('');
  const [googleCustomName, setGoogleCustomName] = useState('');
  const [googleView, setGoogleView] = useState<'picker' | 'custom'>('picker');

  // Sync mode and token when initialMode or initialResetToken changes
  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  // Password rule verifiers
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const hasLength = password.length >= 8;

  useEffect(() => {
    if (initialResetToken) {
      setResetToken(initialResetToken);
      setMode('reset');
    }
  }, [initialResetToken]);

  // Handle ESC key to go back / close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showGoogleChooser) {
          setShowGoogleChooser(false);
          setGoogleView('picker');
        } else {
          onClose();
        }
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, showGoogleChooser, onClose]);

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

  const handleSocialLogin = async (provider: string) => {
    setError(null);
    setLoading(true);
    try {
      // Fast demo authentication simulation for SSO / ChatGPT Identity
      await switchPersona('TRAINEE');
      onClose();
    } catch (err: any) {
      setError(`Unable to connect with ${provider}.`);
    } finally {
      setLoading(false);
    }
  };

  const executeGoogleAuth = async (emailToUse: string, nameToUse?: string, avatarToUse?: string) => {
    if (!emailToUse || !emailToUse.includes('@')) {
      setError('Please provide a valid Google email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle({
        email: emailToUse,
        fullName: nameToUse || emailToUse.split('@')[0],
        avatarUrl: avatarToUse || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
        role: mode === 'register' ? role : undefined,
      });
      setShowGoogleChooser(false);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Google account sign-in/up failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="auth-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md overflow-y-auto cursor-pointer"
    >
      {/* Google Account Selector Dialog */}
      {showGoogleChooser && (
        <div
          id="google-account-chooser-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowGoogleChooser(false);
              setGoogleView('picker');
            }
          }}
          className="fixed inset-0 z-60 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-lg overflow-y-auto cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100vh-3rem)] overflow-y-auto rounded-3xl bg-[#0f111a] border border-white/20 p-5 sm:p-6 shadow-2xl text-white relative my-auto cursor-default"
          >
            <button
              id="google-chooser-close-btn"
              onClick={() => {
                setShowGoogleChooser(false);
                setGoogleView('picker');
              }}
              className="absolute top-4 right-4 text-white/50 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Google Header */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {mode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}
                </h3>
                <p className="text-[11px] text-white/60">Choose an account to continue to Capacity Connect</p>
              </div>
            </div>

            {googleView === 'picker' ? (
              <div className="space-y-3">
                {/* Detected Google Account */}
                <button
                  id="google-account-primary-btn"
                  onClick={() => executeGoogleAuth('fldhbt@gmail.com', 'fldhbt', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80')}
                  disabled={loading}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-blue-400/50 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-md text-sm">
                      F
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors flex items-center gap-1.5">
                        <span>fldhbt</span>
                        <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono">Google Verified</span>
                      </div>
                      <div className="text-xs text-white/60 font-mono mt-0.5">fldhbt@gmail.com</div>
                    </div>
                  </div>
                  <div className="text-white/40 group-hover:text-white transition-colors">
                    <CheckCircle2 className="w-4 h-4 text-blue-400" />
                  </div>
                </button>

                {/* Second preset option for demo/switching */}
                <button
                  id="google-account-work-btn"
                  onClick={() => executeGoogleAuth('trainer.google@capacityconnect.org', 'Google Certified Trainer', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80')}
                  disabled={loading}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-blue-400/50 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center font-bold text-white shadow-md text-sm">
                      G
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                        Google Certified Trainer
                      </div>
                      <div className="text-xs text-white/60 font-mono mt-0.5">trainer.google@capacityconnect.org</div>
                    </div>
                  </div>
                  <div className="text-white/40 group-hover:text-white transition-colors">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  </div>
                </button>

                {/* Use another Google account option */}
                <button
                  id="google-account-use-another-btn"
                  onClick={() => setGoogleView('custom')}
                  className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-left text-xs font-semibold text-white/80 hover:text-white"
                >
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/70">
                    <User className="w-4 h-4" />
                  </div>
                  <span>Use another Google account</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Google Account Email Address
                  </label>
                  <input
                    id="google-custom-email-input"
                    type="email"
                    placeholder="example@gmail.com"
                    value={googleCustomEmail}
                    onChange={(e) => setGoogleCustomEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Your Name (Optional)
                  </label>
                  <input
                    id="google-custom-name-input"
                    type="text"
                    placeholder="Your Full Name"
                    value={googleCustomName}
                    onChange={(e) => setGoogleCustomName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setGoogleView('picker')}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    id="google-custom-submit-btn"
                    onClick={() => executeGoogleAuth(googleCustomEmail, googleCustomName)}
                    disabled={loading || !googleCustomEmail.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Authenticating...' : 'Sign in with this Account'}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-white/50">
              <span>Protected by Google Identity Services</span>
              <button
                type="button"
                onClick={() => {
                  setShowGoogleChooser(false);
                  setGoogleView('picker');
                }}
                className="hover:underline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        id="auth-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[calc(100dvh-1.25rem)] sm:max-h-[min(90vh,860px)] overflow-y-auto rounded-2xl sm:rounded-3xl bg-[#0c0d12]/95 backdrop-blur-2xl p-4 sm:p-6 md:p-7 shadow-2xl border border-white/15 my-auto text-white animate-in fade-in zoom-in-95 duration-200 cursor-default"
      >
        {/* Top Header: Back Button & Close Button */}
        <div className="sticky top-0 z-20 flex items-center justify-between pb-2.5 pt-0.5 bg-[#0c0d12]/95 backdrop-blur-md border-b border-white/10 -mx-4 sm:-mx-6 md:-mx-7 px-4 sm:px-6 md:px-7 mb-3.5">
          <button
            id="auth-modal-back-btn"
            type="button"
            onClick={() => {
              if (mode === 'forgot' || mode === 'reset') {
                setMode('login');
                setError(null);
                setSuccessMsg(null);
              } else {
                onClose();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-white/80 hover:text-white text-xs font-semibold border border-white/10 transition-all active:scale-95 group"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-white/70 group-hover:text-white transition-transform group-hover:-translate-x-0.5" />
            <span>{mode === 'forgot' || mode === 'reset' ? 'Back to Sign In' : 'Back'}</span>
          </button>

          <button
            id="auth-modal-close-btn"
            type="button"
            onClick={onClose}
            className="text-white/50 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
            aria-label="Close dialog"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Header */}
        <div className="mb-3.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[11px] font-semibold mb-1.5 border border-blue-500/30 font-mono">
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
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">
            {mode === 'login'
              ? 'Sign in to your account'
              : mode === 'register'
              ? 'Create your account'
              : mode === 'forgot'
              ? 'Forgot your password?'
              : 'Create new password'}
          </h2>
          <p className="text-xs text-white/70 mt-0.5">
            {mode === 'login'
              ? 'Access your training courses, assessments, and verified competencies.'
              : mode === 'register'
              ? 'Equip skills, track professional development, and verify qualifications.'
              : mode === 'forgot'
              ? 'Enter your registered email address to receive a secure reset link.'
              : 'Please enter your new password below (minimum 8 characters).'}
          </p>
        </div>

        {/* Social / Single Sign-On Providers */}
        {(mode === 'login' || mode === 'register') && (
          <div className="mb-3.5 space-y-2">
            {/* Primary Google Sign-in / Sign-up Button */}
            <button
              type="button"
              id="auth-google-btn"
              onClick={() => {
                setError(null);
                setShowGoogleChooser(true);
              }}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 py-2 px-3.5 rounded-xl border border-white/20 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs transition-all shadow-md hover:shadow-lg group"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>
                {mode === 'login'
                  ? 'Sign in with Google'
                  : `Sign up with Google (${role === 'TRAINER' ? 'Trainer' : 'Trainee'})`}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="auth-chatgpt-sso-btn"
                onClick={() => handleSocialLogin('ChatGPT')}
                disabled={loading}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 hover:border-white/25 text-[11px] font-semibold transition-all shadow-xs group"
              >
                <Bot className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span>ChatGPT SSO</span>
              </button>

              <button
                type="button"
                id="auth-enterprise-sso-btn"
                onClick={() => handleSocialLogin('Enterprise SSO')}
                disabled={loading}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 hover:border-white/25 text-[11px] font-semibold transition-all shadow-xs group"
              >
                <Shield className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
                <span>Workplace SSO</span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-2.5">
              <div className="border-t border-white/15 w-full" />
              <span className="bg-[#0c0d12] px-3 text-[10px] sm:text-[11px] font-semibold text-white/50 uppercase tracking-widest font-mono">
                or continue with email
              </span>
              <div className="border-t border-white/15 w-full" />
            </div>
          </div>
        )}

        {/* Quick Demo Persona Switcher (visible in login/register mode) */}
        {(mode === 'login' || mode === 'register') && (
          <div className="mb-3.5 p-2.5 sm:p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-[10px] sm:text-[11px] font-semibold text-white/60 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              1-Click Demo Evaluation Personas
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                type="button"
                id="persona-admin-btn"
                onClick={() => handleQuickPersona('ADMIN')}
                disabled={loading}
                className="flex items-center gap-1.5 p-1.5 sm:p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:border-rose-500/40 hover:bg-rose-500/10 font-medium transition-all shadow-xs text-left"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-xs leading-tight">Admin Portal</div>
                  <div className="text-[10px] text-white/60">System Admin</div>
                </div>
              </button>

              <button
                type="button"
                id="persona-trainer-btn"
                onClick={() => handleQuickPersona('TRAINER')}
                disabled={loading}
                className="flex items-center gap-1.5 p-1.5 sm:p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:border-indigo-500/40 hover:bg-indigo-500/10 font-medium transition-all shadow-xs text-left"
              >
                <Briefcase className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-xs leading-tight">Approved Trainer</div>
                  <div className="text-[10px] text-white/60">Dr. Elena Rostova</div>
                </div>
              </button>

              <button
                type="button"
                id="persona-trainee-btn"
                onClick={() => handleQuickPersona('TRAINEE')}
                disabled={loading}
                className="flex items-center gap-1.5 p-1.5 sm:p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:border-emerald-500/40 hover:bg-emerald-500/10 font-medium transition-all shadow-xs text-left"
              >
                <GraduationCap className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-xs leading-tight">Active Trainee</div>
                  <div className="text-[10px] text-white/60">Jordan Rivera</div>
                </div>
              </button>

              <button
                type="button"
                id="persona-pending-btn"
                onClick={() => handleQuickPersona('PENDING_TRAINER')}
                disabled={loading}
                className="flex items-center gap-1.5 p-1.5 sm:p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:border-amber-500/40 hover:bg-amber-500/10 font-medium transition-all shadow-xs text-left"
              >
                <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-xs leading-tight">Pending Trainer</div>
                  <div className="text-[10px] text-white/60">Marcus Vance</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Tab switch for Login / Register */}
        {(mode === 'login' || mode === 'register') && (
          <div className="flex border-b border-white/15 mb-3">
            <button
              type="button"
              id="tab-login-btn"
              onClick={() => {
                setMode('login');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-colors ${
                mode === 'login'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-white/60 hover:text-white'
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
              className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-colors ${
                mode === 'register'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-white/60 hover:text-white'
              }`}
            >
              Create New Account
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1">
              <div className="leading-snug">{error}</div>
              {error.toLowerCase().includes('no account') && (
                <div className="mt-1.5 pt-1.5 border-t border-rose-500/20 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className="text-xs font-semibold text-white underline hover:text-rose-200"
                  >
                    Switch to Create New Account
                  </button>
                </div>
              )}
            </div>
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
              <label className="block text-xs font-semibold text-white/90 mb-1.5">Registered Account Email</label>
              <input
                id="forgot-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <button
              type="submit"
              id="forgot-submit-btn"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/25 transition-all focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Dispatching Reset Link...' : 'Send Password Reset Link'}
            </button>

            {resetSent && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Reset Link Dispatched
                </div>
                <p className="text-white/80 leading-relaxed mb-2">
                  A reset link has been dispatched to <strong>{email}</strong>. Please check your inbox or spam folder.
                </p>
                {generatedResetUrl && (
                  <div className="mt-2 pt-2 border-t border-emerald-500/25">
                    <span className="text-[10px] uppercase font-semibold text-emerald-400 block mb-1.5 font-mono">
                      Quick Reset Shortcut:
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
                className="text-xs text-white/70 hover:text-white inline-flex items-center gap-1.5 transition-colors"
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
              <label className="block text-xs font-semibold text-white/90 mb-1">Security Reset Token</label>
              <input
                id="reset-token-input"
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Enter reset token from email"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/90 mb-1">New Password (8+ characters)</label>
              <input
                id="reset-new-password-input"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/90 mb-1">Confirm New Password</label>
              <input
                id="reset-confirm-password-input"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            <button
              type="submit"
              id="reset-submit-btn"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-500/25 transition-all focus:outline-none disabled:opacity-50 mt-4 flex items-center justify-center gap-1.5"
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
                className="text-xs text-white/70 hover:text-white inline-flex items-center gap-1.5 transition-colors"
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
                  <label className="block text-xs font-semibold text-white/90 mb-1.5">
                    I want to join as:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('TRAINEE')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                        role === 'TRAINEE'
                          ? 'border-blue-500 bg-blue-500/20 text-blue-300 shadow-md shadow-blue-500/20'
                          : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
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
                          : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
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
                  <label className="block text-xs font-semibold text-white/90 mb-1">Full Name</label>
                  <input
                    id="reg-fullname-input"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-white/90 mb-1">Organization</label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g. Apex Health"
                      className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/90 mb-1">Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Engineering"
                      className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                    />
                  </div>
                </div>

                {role === 'TRAINER' && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-white/90 mb-1">Expertise / Discipline</label>
                        <input
                          type="text"
                          value={expertise}
                          onChange={(e) => setExpertise(e.target.value)}
                          placeholder="e.g. Cloud Security, TOGAF"
                          className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-white/90 mb-1">Years of Experience</label>
                        <input
                          type="number"
                          min="0"
                          value={yearsExperience}
                          onChange={(e) => setYearsExperience(e.target.value)}
                          className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/90 mb-1">Qualifications & Certifications</label>
                      <input
                        type="text"
                        value={qualifications}
                        onChange={(e) => setQualifications(e.target.value)}
                        placeholder="e.g. CISSP, AWS SA Pro, M.S. CS"
                        className="w-full px-3.5 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-white/90 mb-1">
                {mode === 'register' ? 'Work or Personal Email' : 'Email Address'}
              </label>
              <input
                id="auth-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
              />
            </div>

            {/* Password with Eye Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-white/90">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    id="forgot-password-link-btn"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white p-1 rounded-md transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {mode === 'login' && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1.5 text-[11px] text-white/60">
                  <span className="font-mono text-[10px] uppercase text-white/40">Quick Fill:</span>
                  <button
                    type="button"
                    id="quickfill-user-btn"
                    onClick={() => {
                      setEmail('fldhbt@gmail.com');
                      setPassword('CapacityConnect2026!Admin');
                      setError(null);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 hover:text-white border border-white/10 transition-colors text-[10px] font-medium"
                  >
                    fldhbt (Admin)
                  </button>
                  <button
                    type="button"
                    id="quickfill-admin-btn"
                    onClick={() => {
                      setEmail('admin@capacityconnect.org');
                      setPassword('CapacityConnect2026!Admin');
                      setError(null);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 hover:text-white border border-white/10 transition-colors text-[10px] font-medium"
                  >
                    Platform Admin
                  </button>
                  <button
                    type="button"
                    id="quickfill-trainer-btn"
                    onClick={() => {
                      setEmail('elena.trainer@capacityconnect.org');
                      setPassword('Trainer#Secure2026');
                      setError(null);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 hover:text-white border border-white/10 transition-colors text-[10px] font-medium"
                  >
                    Trainer
                  </button>
                  <button
                    type="button"
                    id="quickfill-trainee-btn"
                    onClick={() => {
                      setEmail('jordan.trainee@capacityconnect.org');
                      setPassword('Trainee#Secure2026');
                      setError(null);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 hover:text-white border border-white/10 transition-colors text-[10px] font-medium"
                  >
                    Trainee
                  </button>
                </div>
              )}
            </div>

            {/* Real-time Password Security Criteria Checklist (Active on Register Mode or when entering password) */}
            {(mode === 'register' || (mode === 'login' && password.length > 0)) && (
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 text-xs text-white/80">
                <div className="text-[11px] font-semibold text-white/60 uppercase tracking-wider mb-2 font-mono">
                  Password Requirements:
                </div>
                
                <div className="flex items-center gap-2">
                  {hasUpper ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-in zoom-in duration-150" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-white/30 shrink-0" />
                  )}
                  <span className={hasUpper ? 'text-emerald-300 font-medium' : 'text-white/70'}>
                    Uppercase letter
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {hasLower ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-in zoom-in duration-150" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-white/30 shrink-0" />
                  )}
                  <span className={hasLower ? 'text-emerald-300 font-medium' : 'text-white/70'}>
                    Lowercase letter
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {hasNumber ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-in zoom-in duration-150" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-white/30 shrink-0" />
                  )}
                  <span className={hasNumber ? 'text-emerald-300 font-medium' : 'text-white/70'}>
                    Number
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {hasSpecial ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-in zoom-in duration-150" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-white/30 shrink-0" />
                  )}
                  <span className={hasSpecial ? 'text-emerald-300 font-medium' : 'text-white/70'}>
                    Special character (e.g. !?&lt;&gt;@#$%)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {hasLength ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-in zoom-in duration-150" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-white/30 shrink-0" />
                  )}
                  <span className={hasLength ? 'text-emerald-300 font-medium' : 'text-white/70'}>
                    8 characters or more
                  </span>
                </div>
              </div>
            )}

            {/* Submit & Back Action Buttons */}
            <div className="flex items-center gap-2.5 mt-4">
              <button
                type="button"
                id="auth-form-back-btn"
                onClick={onClose}
                className="py-3 px-4 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all flex items-center justify-center gap-1.5 active:scale-95 shrink-0"
                title="Go back"
              >
                <ArrowLeft className="w-4 h-4 text-white/70" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                id="auth-submit-btn"
                disabled={loading}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-semibold shadow-lg transition-all focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2 ${
                  mode === 'register'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/25'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/25'
                }`}
              >
                {loading
                  ? 'Authenticating...'
                  : mode === 'login'
                  ? 'Sign in'
                  : role === 'TRAINER'
                  ? 'Submit Trainer Application'
                  : 'Sign up'}
              </button>
            </div>

            {/* Bottom Toggle Link */}
            <div className="pt-2 text-center text-xs text-white/70">
              {mode === 'login' ? (
                <span>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-2 transition-colors ml-1"
                  >
                    Sign up
                  </button>
                </span>
              ) : (
                <span>
                  Have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-2 transition-colors ml-1"
                  >
                    Sign in
                  </button>
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
