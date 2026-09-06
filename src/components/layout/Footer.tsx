import React from 'react';
import { Layers, ShieldCheck, Award, Users, BookOpen } from 'lucide-react';

export const Footer: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0c0d12]/60 backdrop-blur-xl text-white/60 text-xs py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-1">
            <div
              id="footer-brand-header"
              className="flex items-center gap-2 text-white keep-white font-semibold text-base mb-2"
              style={{ color: '#ffffff' }}
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-white keep-white" style={{ color: '#ffffff' }}>
                Capacity Connect
              </span>
            </div>
            <p className="text-white/60 text-xs leading-relaxed mb-4">
              A unified digital training and competency management platform. Build skills, connect expertise, and verify measurable organizational growth.
            </p>
            <div className="text-[11px] text-white/40 font-mono">
              v1.0.0 Enterprise • PostgreSQL Powered
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors">
                  Course Catalog
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('competencies')} className="hover:text-white transition-colors">
                  Competency Framework
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('trainers')} className="hover:text-white transition-colors">
                  Expert Trainers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('verify')} className="hover:text-white transition-colors">
                  Public Certificate Verification
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Competency Categories */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Focus Areas</h4>
            <ul className="space-y-2 text-white/60">
              <li>Technical Infrastructure & Cloud</li>
              <li>Agile Delivery & Technical Leadership</li>
              <li>Data Governance & Regulatory Compliance</li>
              <li>CI/CD Automation & Site Reliability</li>
              <li>AI-Assisted Operations & Analytics</li>
            </ul>
          </div>

          {/* Col 4: Trust & Verification */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Integrity & Standards</h4>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Cryptographically verifiable certificate IDs and real-time QR lookup.</span>
              </div>
              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Server-side grading with anti-tampering validation.</span>
              </div>
              <div className="flex items-start gap-2">
                <Users className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Rigorous administrative vetting for all trainer credentials.</span>
              </div>
            </div>
          </div>
        </div>

        <div
          id="footer-bottom-bar"
          className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white keep-white gap-2"
          style={{ color: '#ffffff' }}
        >
          <div className="keep-white" style={{ color: '#ffffff' }}>
            © {new Date().getFullYear()} Capacity Connect. All rights reserved.
          </div>
          <div className="flex items-center gap-4 keep-white" style={{ color: '#ffffff' }}>
            <span className="keep-white" style={{ color: '#ffffff' }}>Enterprise Training Standard</span>
            <span className="keep-white opacity-60" style={{ color: '#ffffff' }}>•</span>
            <span className="keep-white" style={{ color: '#ffffff' }}>Role-Based Security</span>
            <span className="keep-white opacity-60" style={{ color: '#ffffff' }}>•</span>
            <span className="keep-white" style={{ color: '#ffffff' }}>Full Audit Trail</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
