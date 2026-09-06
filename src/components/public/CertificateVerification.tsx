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
} from 'lucide-react';
import { certificatesApi } from '../../lib/api.ts';
import { Certificate } from '../../types.ts';

export const CertificateVerification: React.FC = () => {
  const [query, setQuery] = useState('CC-2026-CLOUD-001');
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
    <section id="certificate-verification-section" className="py-12 bg-transparent min-h-screen text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-3 border border-emerald-500/30 backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Public Verification Engine
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Verify Digital Certificate Authenticity
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-2">
            Enter the unique Certificate ID or Certificate Number to validate qualification records against the Capacity Connect tamper-evident ledger.
          </p>
        </div>

        {/* Search Input Box */}
        <form onSubmit={handleVerify} className="max-w-xl mx-auto mb-10">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="cert-verify-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. CC-2026-CLOUD-001 or cert_..."
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 backdrop-blur-md shadow-sm"
              />
            </div>
            <button
              id="cert-verify-submit-btn"
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-white text-slate-950 font-semibold text-xs sm:text-sm hover:bg-slate-200 transition-colors shadow-lg shadow-white/10 disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </div>
          <div className="text-[11px] text-white/50 mt-2 text-center">
            Try default sample: <span className="font-mono font-bold text-white/80">CC-2026-CLOUD-001</span>
          </div>
        </form>

        {/* Error message */}
        {error && (
          <div className="max-w-xl mx-auto p-4 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3 backdrop-blur-md">
            <XCircle className="w-5 h-5 shrink-0 text-rose-400" />
            <div>
              <div className="font-bold">Record Not Verified</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        {/* Verified Certificate Display Card */}
        {certData && (
          <div
            id="verified-certificate-card"
            className="max-w-2xl mx-auto rounded-3xl bg-white/5 border border-white/15 p-8 sm:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden text-white"
          >
            {/* Top decorative badge banner */}
            <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-600/30">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white text-base">Capacity Connect</div>
                  <div className="text-xs text-white/50">Official Certificate of Competency</div>
                </div>
              </div>

              {certData.status === 'ACTIVE' ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold backdrop-blur-md">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  AUTHENTIC & ACTIVE
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold backdrop-blur-md">
                  <XCircle className="w-4 h-4 text-rose-400" />
                  REVOKED
                </div>
              )}
            </div>

            {/* Certificate Body */}
            <div className="text-center my-6">
              <div className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-2 font-mono">
                This is proudly presented to
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {certData.trainee_name}
              </h3>
              <p className="text-xs sm:text-sm text-white/60 mt-3 max-w-lg mx-auto leading-relaxed">
                for demonstrating comprehensive mastery, active module completion, and passing certified assessment standards in
              </p>
              <div className="text-lg sm:text-xl font-bold text-blue-300 mt-2">
                {certData.course_title}
              </div>
              <div className="inline-block mt-2 px-3 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
                {certData.course_category} • {certData.course_difficulty}
              </div>
            </div>

            {/* Revocation Warning if revoked */}
            {certData.status === 'REVOKED' && (
              <div className="my-6 p-4 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs backdrop-blur-md">
                <span className="font-bold">Revocation Notice: </span>
                {certData.revocation_reason || 'Revoked by administrative authority.'}
              </div>
            )}

            {/* Footer details & QR Code */}
            <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div className="text-left space-y-1 text-xs">
                <div className="text-white/40 text-[11px] font-medium font-mono">Certificate Number:</div>
                <div className="font-mono font-bold text-white">{certData.certificate_number}</div>
                <div className="text-white/40 text-[11px] font-medium pt-2">Issue Date:</div>
                <div className="font-semibold text-white/80">
                  {new Date(certData.issue_date).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>

              <div className="text-center sm:text-left space-y-1 text-xs">
                <div className="text-white/40 text-[11px] font-medium">Instructor / Evaluator:</div>
                <div className="font-semibold text-white/80">{certData.trainer_name}</div>
                <div className="text-white/40 text-[11px] font-medium pt-2">Issuing Body:</div>
                <div className="font-semibold text-white/80">{certData.issuing_organization}</div>
              </div>

              <div className="flex flex-col items-center sm:items-end justify-center">
                {certData.qr_code_data ? (
                  <img
                    src={certData.qr_code_data}
                    alt="Verification QR Code"
                    className="w-20 h-20 border border-white/15 rounded-xl p-1 bg-white shadow-md"
                  />
                ) : (
                  <div className="w-20 h-20 border border-white/10 rounded-xl flex items-center justify-center bg-white/5 text-white/40">
                    <QrCode className="w-8 h-8" />
                  </div>
                )}
                <span className="text-[10px] text-white/40 mt-1 font-mono">Scan to Verify</span>
              </div>
            </div>

            {/* Print action button */}
            <div className="mt-8 text-center print:hidden">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors border border-white/10 backdrop-blur-md"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
