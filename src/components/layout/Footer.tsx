import React from 'react';
import { Layers, ShieldCheck, Award, Users } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.tsx';

export const Footer: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <footer
      id="app-main-footer"
      className={`text-xs py-12 transition-colors duration-200 ${
        isLight
          ? 'bg-slate-100 border-t border-slate-300 text-slate-800'
          : 'bg-[#0c0d12]/90 backdrop-blur-xl text-white/70 border-t border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand & Overview */}
          <div className="md:col-span-1" id="footer-section-brand">
            <div
              id="footer-brand-header"
              className="flex items-center gap-2.5 font-bold text-base mb-2.5 select-none"
              onClick={() => onNavigate('home')}
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
                <Layers className="w-4 h-4" />
              </div>
              <span
                id="footer-brand-title"
                className={`font-black tracking-tight text-base ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                Capacity Connect
              </span>
            </div>
            <p
              id="footer-brand-description"
              className={`text-xs leading-relaxed mb-4 ${
                isLight ? 'text-slate-700 font-medium' : 'text-white/70'
              }`}
            >
              A unified digital training and competency management platform. Build skills, connect expertise, and verify measurable organizational growth.
            </p>
            <div
              id="footer-brand-version"
              className={`text-[11px] font-mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md ${
                isLight
                  ? 'bg-slate-200 text-slate-700 border border-slate-300 font-semibold'
                  : 'bg-white/5 text-white/50 border border-white/10'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              v1.0.0 Enterprise • PostgreSQL Powered
            </div>
          </div>

          {/* Col 2: Platform Navigation */}
          <div id="footer-section-platform">
            <h4
              id="footer-platform-heading"
              className={`text-xs font-black uppercase tracking-wider mb-3.5 ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              Platform
            </h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  id="footer-nav-courses-btn"
                  onClick={() => onNavigate('courses')}
                  className={`text-left transition-colors font-semibold ${
                    isLight
                      ? 'text-slate-700 hover:text-blue-600'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Course Catalog
                </button>
              </li>
              <li>
                <button
                  id="footer-nav-competencies-btn"
                  onClick={() => onNavigate('competencies')}
                  className={`text-left transition-colors font-semibold ${
                    isLight
                      ? 'text-slate-700 hover:text-blue-600'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Competency Framework
                </button>
              </li>
              <li>
                <button
                  id="footer-nav-trainers-btn"
                  onClick={() => onNavigate('trainers')}
                  className={`text-left transition-colors font-semibold ${
                    isLight
                      ? 'text-slate-700 hover:text-blue-600'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Expert Trainers
                </button>
              </li>
              <li>
                <button
                  id="footer-nav-verify-btn"
                  onClick={() => onNavigate('verify')}
                  className={`text-left transition-colors font-semibold ${
                    isLight
                      ? 'text-slate-700 hover:text-blue-600'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Public Certificate Verification
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Focus Areas */}
          <div id="footer-section-focus-areas">
            <h4
              id="footer-focus-heading"
              className={`text-xs font-black uppercase tracking-wider mb-3.5 ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              Focus Areas
            </h4>
            <ul
              className={`space-y-2.5 font-semibold ${
                isLight ? 'text-slate-700' : 'text-white/70'
              }`}
            >
              <li className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-blue-600' : 'bg-blue-400'}`} />
                <span>Technical Infrastructure & Cloud</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-blue-600' : 'bg-blue-400'}`} />
                <span>Agile Delivery & Technical Leadership</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-blue-600' : 'bg-blue-400'}`} />
                <span>Data Governance & Regulatory Compliance</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-blue-600' : 'bg-blue-400'}`} />
                <span>CI/CD Automation & Site Reliability</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-blue-600' : 'bg-blue-400'}`} />
                <span>AI-Assisted Operations & Analytics</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Integrity & Standards */}
          <div id="footer-section-integrity">
            <h4
              id="footer-integrity-heading"
              className={`text-xs font-black uppercase tracking-wider mb-3.5 ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              Integrity & Standards
            </h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    isLight ? 'text-emerald-700' : 'text-emerald-400'
                  }`}
                />
                <span className={isLight ? 'text-slate-700 font-semibold' : 'text-white/70'}>
                  Cryptographically verifiable certificate IDs and real-time QR lookup.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Award
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    isLight ? 'text-blue-700' : 'text-blue-400'
                  }`}
                />
                <span className={isLight ? 'text-slate-700 font-semibold' : 'text-white/70'}>
                  Server-side grading with anti-tampering validation.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Users
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    isLight ? 'text-indigo-700' : 'text-indigo-400'
                  }`}
                />
                <span className={isLight ? 'text-slate-700 font-semibold' : 'text-white/70'}>
                  Rigorous administrative vetting for all trainer credentials.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          id="footer-bottom-bar"
          className={`pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] gap-2 border-t ${
            isLight
              ? 'border-slate-300 text-slate-700 font-medium'
              : 'border-white/10 text-white/50'
          }`}
        >
          <div>
            © {new Date().getFullYear()} Capacity Connect. All rights reserved.
          </div>
          <div className="flex items-center gap-3 sm:gap-4 font-semibold">
            <span>Enterprise Training Standard</span>
            <span className="opacity-40">•</span>
            <span>Role-Based Security</span>
            <span className="opacity-40">•</span>
            <span>Full Audit Trail</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
