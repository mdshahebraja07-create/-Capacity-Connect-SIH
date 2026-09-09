import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  Award,
  Calendar,
  User,
  BookOpen,
  Printer,
  ShieldCheck,
  Building,
  QrCode,
  Sparkles,
  Home,
} from 'lucide-react';
import { certificatesApi } from '../../lib/api.ts';
import { Certificate } from '../../types.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

interface CertificateVerificationProps {
  onNavigateHome?: () => void;
  initialCertNumber?: string;
}

export const CertificateVerification: React.FC<CertificateVerificationProps> = ({
  onNavigateHome,
  initialCertNumber,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [query, setQuery] = useState(initialCertNumber || 'CC-2026-CLOUD-001');
  const [loading, setLoading] = useState(false);
  const [certData, setCertData] = useState<Certificate | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setCertData(null);
    setIsValid(null);

    try {
      const res = await certificatesApi.verify(query.trim());
      setCertData(res.certificate);
      setIsValid(res.isValid);
    } catch (err: any) {
      setError(err.message || 'Certificate verification failed or record not found.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="certificate-verification-section"
      className={`py-14 min-h-screen transition-colors duration-200 ${
        isLight ? 'bg-transparent text-slate-900' : 'bg-transparent text-white'
      }`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            {onNavigateHome && (
              <button
                id="cert-home-btn"
                onClick={onNavigateHome}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-2xs'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                }`}
              >
                <Home className="w-3.5 h-3.5 text-blue-500" />
                <span>Home</span>
              </button>
            )}
            <div
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border backdrop-blur-md ${
                isLight
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Public Verification Engine</span>
            </div>
          </div>
          <h2
            className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            Verify Digital Certificate Authenticity
          </h2>
          <p
            className={`text-sm sm:text-base mt-2 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-white/60'
            }`}
          >
            Enter any Certificate ID or unique code to validate qualification records against the Capacity Connect tamper-evident ledger.
          </p>
        </div>

        {/* Search Input Box */}
        <form onSubmit={handleVerify} className="max-w-xl mx-auto mb-10">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                  isLight ? 'text-slate-400' : 'text-white/40'
                }`}
              />
              <input
                id="cert-verify-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. CC-2026-CLOUD-001 or cert_..."
                className={`w-full pl-10 pr-4 py-3 rounded-2xl text-xs sm:text-sm font-medium transition-all focus:outline-none focus:ring-2 shadow-xs ${
                  isLight
                    ? 'bg-white border border-slate-200/90 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-emerald-500/20'
                    : 'bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-emerald-500/60 focus:ring-emerald-500/40 backdrop-blur-md'
                }`}
              />
            </div>
            <button
              id="cert-verify-submit-btn"
              type="submit"
              disabled={loading}
              className={`px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-lg disabled:opacity-50 ${
                isLight
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25'
                  : 'bg-white text-slate-950 hover:bg-slate-200 shadow-white/10'
              }`}
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </div>
          <div
            className={`text-xs mt-2.5 text-center font-medium ${
              isLight ? 'text-slate-500' : 'text-white/50'
            }`}
          >
            Try sample code:{' '}
            <button
              type="button"
              onClick={() => setQuery('CC-2026-CLOUD-001')}
              className={`font-mono font-bold hover:underline ${
                isLight ? 'text-blue-600' : 'text-blue-400'
              }`}
            >
              CC-2026-CLOUD-001
            </button>
          </div>
        </form>

        {/* Error message */}
        {error && (
          <div
            className={`max-w-xl mx-auto p-4 rounded-2xl border text-xs flex items-center gap-3 shadow-md ${
              isLight
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-rose-500/20 border-rose-500/30 text-rose-300 backdrop-blur-md'
            }`}
          >
            <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
            <div>
              <div className="font-bold">Record Not Verified</div>
              <div className="mt-0.5">{error}</div>
            </div>
          </div>
        )}

        {/* Verified Certificate Display Card */}
        {certData && (
          <div
            id="verified-certificate-card"
            className={`max-w-2xl mx-auto rounded-3xl p-8 sm:p-10 shadow-2xl transition-all relative overflow-hidden border ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/10'
                : 'bg-white/[0.04] border-white/15 backdrop-blur-2xl text-white shadow-black/40'
            }`}
          >
            {/* Top decorative badge banner */}
            <div
              className={`flex items-center justify-between border-b pb-6 mb-6 ${
                isLight ? 'border-slate-100' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/25">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className={`font-extrabold text-base ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    Capacity Connect
                  </div>
                  <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                    Official Certificate of Competency
                  </div>
                </div>
              </div>

              {certData.status === 'ACTIVE' ? (
                <div
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold ${
                    isLight
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  AUTHENTIC & ACTIVE
                </div>
              ) : (
                <div
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold ${
                    isLight
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  }`}
                >
                  <XCircle className="w-4 h-4 text-rose-500" />
                  REVOKED
                </div>
              )}
            </div>

            {/* Certificate Body */}
            <div className="text-center my-6">
              <div
                className={`text-xs uppercase tracking-widest font-bold mb-2 font-mono ${
                  isLight ? 'text-slate-400' : 'text-white/40'
                }`}
              >
                This is proudly presented to
              </div>
              <h3
                className={`text-2xl sm:text-3xl font-black tracking-tight ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                {certData.trainee_name}
              </h3>
              <p
                className={`text-xs sm:text-sm mt-3 max-w-lg mx-auto leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-white/60'
                }`}
              >
                for demonstrating comprehensive mastery, active module completion, and passing certified assessment standards in
              </p>
              <div
                className={`text-lg sm:text-xl font-extrabold mt-2.5 ${
                  isLight ? 'text-blue-700' : 'text-blue-300'
                }`}
              >
                {certData.course_title}
              </div>
              <div
                className={`inline-block mt-2.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  isLight
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                }`}
              >
                {certData.course_category} • {certData.course_difficulty}
              </div>
            </div>

            {/* Revocation Warning if revoked */}
            {certData.status === 'REVOKED' && (
              <div
                className={`my-6 p-4 rounded-2xl border text-xs ${
                  isLight
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : 'bg-rose-500/20 border-rose-500/30 text-rose-300'
                }`}
              >
                <span className="font-bold">Revocation Notice: </span>
                {certData.revocation_reason || 'Revoked by administrative authority.'}
              </div>
            )}

            {/* Footer details & QR Code */}
            <div
              className={`mt-8 pt-6 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 items-center ${
                isLight ? 'border-slate-100' : 'border-white/10'
              }`}
            >
              <div className="text-left space-y-1 text-xs">
                <div className={`text-[11px] font-mono ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                  Certificate Number:
                </div>
                <div className={`font-mono font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {certData.certificate_number}
                </div>
                <div className={`text-[11px] pt-2 ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                  Issue Date:
                </div>
                <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-white/80'}`}>
                  {new Date(certData.issue_date).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>

              <div className="text-center sm:text-left space-y-1 text-xs">
                <div className={`text-[11px] ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                  Instructor / Evaluator:
                </div>
                <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-white/80'}`}>
                  {certData.trainer_name}
                </div>
                <div className={`text-[11px] pt-2 ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                  Issuing Body:
                </div>
                <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-white/80'}`}>
                  {certData.issuing_organization}
                </div>
              </div>

              <div className="flex flex-col items-center sm:items-end justify-center">
                {certData.qr_code_data ? (
                  <img
                    src={certData.qr_code_data}
                    alt="Verification QR Code"
                    className="w-20 h-20 border rounded-xl p-1 bg-white shadow-md border-slate-200"
                  />
                ) : (
                  <div
                    className={`w-20 h-20 border rounded-xl flex items-center justify-center ${
                      isLight ? 'bg-slate-50 border-slate-200 text-slate-400' : 'bg-white/5 border-white/10 text-white/40'
                    }`}
                  >
                    <QrCode className="w-8 h-8" />
                  </div>
                )}
                <span className={`text-[10px] mt-1 font-mono ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                  Scan to Verify
                </span>
              </div>
            </div>

            {/* Print action button */}
            <div className="mt-8 text-center print:hidden">
              <button
                onClick={handlePrint}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all border shadow-xs ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                }`}
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF Copy</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
