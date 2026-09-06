import React, { useState } from 'react';
import { X, ShieldAlert, Sparkles, User, Briefcase, GraduationCap, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { authApi } from '../../lib/api.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  defaultRole?: 'TRAINEE' | 'TRAINER';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  defaultRole = 'TRAINEE',
}) => {
  const { login, switchPersona } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'TRAINEE' | 'TRAINER'>(defaultRole);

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
            <Sparkles className="w-3.5 h-3.5" />
            Capacity Connect Identity
          </div>
          <h2 className="text-xl font-bold text-white">
            {mode === 'login' ? 'Sign in to your account' : 'Join Capacity Connect'}
          </h2>
          <p className="text-xs text-white/60 mt-1">
            {mode === 'login'
              ? 'Access your training courses, assessments, and verified competencies.'
              : 'Select your account profile to get started.'}
          </p>
        </div>

        {/* Quick Demo Persona Switcher */}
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

        {/* Tab switch */}
        <div className="flex border-b border-white/10 mb-4">
          <button
            type="button"
            id="tab-login-btn"
            onClick={() => {
              setMode('login');
              setError(null);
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

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <GraduationCap className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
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
            <label className="block text-xs font-medium text-white/70 mb-1">Password</label>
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
      </div>
    </div>
  );
};
