import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ThemeProvider, useTheme } from './context/ThemeContext.tsx';
import { Navbar } from './components/layout/Navbar.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { HeroSection } from './components/public/HeroSection.tsx';
import { CourseCatalog } from './components/public/CourseCatalog.tsx';
import { CompetencyDirectory } from './components/public/CompetencyDirectory.tsx';
import { TrainerDirectory } from './components/public/TrainerDirectory.tsx';
import { CertificateVerification } from './components/public/CertificateVerification.tsx';
import { PlatformVisualShowcase } from './components/public/PlatformVisualShowcase.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';
import { TrainerDashboard } from './components/trainer/TrainerDashboard.tsx';
import { TraineeDashboard } from './components/trainee/TraineeDashboard.tsx';
import { AiSkillGapAnalyserModal } from './components/trainee/AiSkillGapAnalyserModal.tsx';
import { UserProfileArea } from './components/profile/UserProfileArea.tsx';
import { AuthModal } from './components/auth/AuthModal.tsx';
import { GeminiChatbot } from './components/chat/GeminiChatbot.tsx';
import { SkillOpportunitiesView } from './components/opportunities/SkillOpportunitiesView.tsx';
import { GamificationLeaderboardView } from './components/gamification/GamificationLeaderboardView.tsx';
import { GlobalSearchModal } from './components/common/GlobalSearchModal.tsx';
import { DemoModeFloatingDock } from './components/common/DemoModeFloatingDock.tsx';

function MainAppContent() {
  const { user, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const [currentView, setCurrentView] = useState<string>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login');
  const [authDefaultRole, setAuthDefaultRole] = useState<'TRAINEE' | 'TRAINER'>('TRAINEE');
  const [resetToken, setResetToken] = useState<string>('');
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [skillGapModalOpen, setSkillGapModalOpen] = useState(false);

  // Global Ctrl+K / Cmd+K listener to trigger powerful search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle URL query parameters for password reset links (?resetToken=... or ?action=forgot-password)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('resetToken') || params.get('token');
      const action = params.get('action');
      if (token) {
        setResetToken(token);
        setAuthModalMode('reset');
        setAuthModalOpen(true);
      } else if (action === 'forgot-password' || action === 'reset') {
        setAuthModalMode('forgot');
        setAuthModalOpen(true);
      }
    } catch {
      // Ignore if URLSearchParams is unavailable
    }
  }, []);

  const openAuth = (
    mode: 'login' | 'register' | 'forgot' | 'reset' = 'login',
    defaultRole: 'TRAINEE' | 'TRAINER' = 'TRAINEE',
    token?: string
  ) => {
    setAuthModalMode(mode);
    setAuthDefaultRole(defaultRole);
    if (token) setResetToken(token);
    setAuthModalOpen(true);
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'courses':
        return (
          <CourseCatalog
            onOpenAuth={openAuth}
            onNavigateHome={() => handleNavigate('home')}
            onNavigateToPlayer={(courseId) => {
              if (isAuthenticated && user?.role === 'TRAINEE') {
                setCurrentView('dashboard');
              } else {
                openAuth('login');
              }
            }}
          />
        );

      case 'competencies':
        return (
          <CompetencyDirectory
            onNavigateToCourses={() => handleNavigate('courses')}
            onNavigateHome={() => handleNavigate('home')}
          />
        );

      case 'trainers':
        return (
          <TrainerDirectory
            onNavigateToCourses={() => handleNavigate('courses')}
            onNavigateHome={() => handleNavigate('home')}
          />
        );

      case 'verify':
        return <CertificateVerification onNavigateHome={() => handleNavigate('home')} />;

      case 'opportunities':
        return (
          <div className="py-8 min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SkillOpportunitiesView
              currentUser={user}
              onNavigateToCourse={() => handleNavigate('courses')}
            />
          </div>
        );

      case 'gamification':
        return (
          <div className="py-8 min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <GamificationLeaderboardView currentUser={user} />
          </div>
        );

      case 'dashboard':
        if (!isAuthenticated) {
          return (
            <div className="py-20 text-center bg-transparent min-h-screen flex items-center justify-center px-4">
              <div className="max-w-md w-full mx-auto p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl text-white">
                <h2 className="text-xl font-semibold text-white mb-2">Authentication Required</h2>
                <p className="text-xs text-white/60 mb-6">
                  Please sign in or select a demo role from the top navigation to access your role-specific dashboard.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    id="auth-req-home-btn"
                    onClick={() => handleNavigate('home')}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-colors"
                  >
                    Return to Home
                  </button>
                  <button
                    onClick={() => openAuth('login')}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-slate-950 text-xs font-semibold shadow-lg shadow-white/10 hover:bg-slate-200 transition-colors"
                  >
                    Sign In / Switch Persona
                  </button>
                </div>
              </div>
            </div>
          );
        }

        if (user?.role === 'ADMIN') {
          return <AdminDashboard onNavigateHome={() => handleNavigate('home')} />;
        }

        if (user?.role === 'TRAINER') {
          return <TrainerDashboard onNavigateHome={() => handleNavigate('home')} />;
        }

        return (
          <TraineeDashboard
            onNavigateToCourses={() => handleNavigate('courses')}
            onNavigateToVerify={(certNumber) => handleNavigate('verify')}
            onNavigateHome={() => handleNavigate('home')}
          />
        );

      case 'profile':
        if (!isAuthenticated) {
          openAuth('login');
          return null;
        }
        return (
          <div className="py-8 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <UserProfileArea
                onNavigateToLearningPath={() => handleNavigate('dashboard')}
                onNavigateToCourses={() => handleNavigate('courses')}
                onNavigateHome={() => handleNavigate('home')}
              />
            </div>
          </div>
        );

      case 'home':
      default:
        return (
          <div className="relative">
            {/* Hero Section */}
            <HeroSection
              onNavigate={handleNavigate}
              onOpenAuth={openAuth}
              onOpenSkillGap={() => setSkillGapModalOpen(true)}
              stats={{
                totalTrainees: 24,
                totalCourses: 6,
                totalCertificates: 18,
                completionRate: 84,
              }}
            />

            {/* Platform Visual Showcase: Learning Journey, Study Materials, Certificates, Skill Gap & Opportunities */}
            <PlatformVisualShowcase
              onNavigate={handleNavigate}
              onOpenSkillGap={() => setSkillGapModalOpen(true)}
            />

            {/* Catalog Section preview */}
            <CourseCatalog
              onOpenAuth={openAuth}
              onNavigateToPlayer={() => {
                if (isAuthenticated) handleNavigate('dashboard');
                else openAuth('login');
              }}
            />

            {/* Competency Framework summary */}
            <CompetencyDirectory onNavigateToCourses={() => handleNavigate('courses')} />

            {/* Trainer Directory */}
            <TrainerDirectory onNavigateToCourses={() => handleNavigate('courses')} />

            {/* Certificate Verification quick check banner */}
            <div className="py-20 px-4">
              <div
                className={`max-w-4xl mx-auto rounded-3xl p-10 sm:p-14 text-center shadow-2xl relative overflow-hidden transition-all border ${
                  theme === 'light'
                    ? 'bg-white/90 border-slate-200/90 text-slate-900 shadow-slate-900/5'
                    : 'bg-white/5 backdrop-blur-2xl border-white/10 text-white shadow-black/40'
                }`}
              >
                <div
                  className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-[80px] pointer-events-none ${
                    theme === 'light' ? 'bg-blue-400/15' : 'bg-blue-600/10'
                  }`}
                />
                <div className="relative z-10">
                  <span
                    className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold border mb-3.5 ${
                      theme === 'light'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                    }`}
                  >
                    Tamper-Evident Credentials
                  </span>
                  <h3
                    className={`text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 ${
                      theme === 'light' ? 'text-slate-950' : 'text-white'
                    }`}
                  >
                    Instantly Verify Any Certificate in the Public Ledger
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mt-3 max-w-xl mx-auto leading-relaxed ${
                      theme === 'light' ? 'text-slate-600' : 'text-white/60'
                    }`}
                  >
                    Every Capacity Connect qualification is backed by an auditable record and real-time QR validation.
                  </p>
                  <button
                    onClick={() => handleNavigate('verify')}
                    className={`mt-8 px-6 py-3.5 rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-lg ${
                      theme === 'light'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 hover:shadow-blue-500/40'
                        : 'bg-white text-slate-950 hover:bg-slate-200 shadow-white/10'
                    }`}
                  >
                    Launch Verification Tool
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans relative overflow-x-hidden transition-colors duration-200 ${
        theme === 'dark'
          ? 'bg-[#0c0d12] text-white selection:bg-blue-500/30 selection:text-white'
          : 'bg-[#f6f8fc] text-slate-900 selection:bg-blue-500/20 selection:text-slate-900'
      }`}
    >
      {/* Frosted Glass ambient background glowing orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {theme === 'dark' ? (
          <>
            <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/20 blur-[100px]" />
            <div className="absolute top-[25%] right-[5%] w-[35%] h-[35%] rounded-full bg-emerald-500/10 blur-[90px]" />
            <div className="absolute top-[65%] left-[5%] w-[35%] h-[35%] rounded-full bg-indigo-600/15 blur-[100px]" />
          </>
        ) : (
          <>
            <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full bg-blue-400/15 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-300/20 blur-[100px]" />
            <div className="absolute top-[20%] right-[5%] w-[30%] h-[30%] rounded-full bg-emerald-400/15 blur-[90px]" />
            <div className="absolute top-[60%] left-[5%] w-[30%] h-[30%] rounded-full bg-purple-300/15 blur-[100px]" />
          </>
        )}
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenAuth={openAuth}
          onOpenSearch={() => setSearchModalOpen(true)}
        />

        <main className="flex-1">{renderCurrentView()}</main>

        <Footer onNavigate={handleNavigate} />

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialMode={authModalMode}
          defaultRole={authDefaultRole}
          initialResetToken={resetToken}
        />

        <GlobalSearchModal
          isOpen={searchModalOpen}
          onClose={() => setSearchModalOpen(false)}
          onNavigate={(view) => handleNavigate(view)}
        />

        <AiSkillGapAnalyserModal
          isOpen={skillGapModalOpen}
          onClose={() => setSkillGapModalOpen(false)}
          onOpenRoadmap={() => {
            setSkillGapModalOpen(false);
            if (isAuthenticated) handleNavigate('dashboard');
            else openAuth('login');
          }}
        />

        {/* Free Multi-turn Gemini AI Learning Mentor */}
        <GeminiChatbot />

        {/* 1-Click Demo Mode Quick-Switch Dock (Always Accessible) */}
        <DemoModeFloatingDock onNavigate={(view) => handleNavigate(view)} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
