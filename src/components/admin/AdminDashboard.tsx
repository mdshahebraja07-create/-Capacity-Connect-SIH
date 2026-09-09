import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  BookOpen,
  Award,
  AlertTriangle,
  TrendingUp,
  FileText,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  Bell,
  RefreshCw,
  Eye,
  Sliders,
  Sparkles,
  Home,
} from 'lucide-react';
import {
  analyticsApi,
  usersApi,
  certificatesApi,
  auditApi,
  announcementsApi,
  apiRequest,
} from '../../lib/api.ts';
import { AdminAnalyticsData, User, Certificate, AuditLogItem } from '../../types.ts';
import { GuidanceProviderManagement } from '../guidance/GuidanceProviderManagement.tsx';
import { TrainerRatingBadge } from '../ratings/TrainerRatingBadge.tsx';

interface AdminDashboardProps {
  onNavigateHome?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateHome }) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'users' | 'approvals' | 'certificates' | 'audit' | 'settings' | 'guidance'
  >('overview');

  const [stats, setStats] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Users state
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');

  // Pending approvals
  const [pendingTrainers, setPendingTrainers] = useState<User[]>([]);

  // Certificates state
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  // System settings state
  const [settings, setSettings] = useState<Record<string, string>>({});

  // Action modals
  const [rejectModalUser, setRejectModalUser] = useState<User | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [revokeCertId, setRevokeCertId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState('');

  // Announcement modal
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceContent, setAnnounceContent] = useState('');
  const [announceCategory, setAnnounceCategory] = useState('GENERAL');

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMsg = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes] = await Promise.all([
        analyticsApi.getAdminStats(),
        usersApi.getPendingTrainers(),
      ]);
      setStats(statsRes);
      setPendingTrainers(pendingRes.pendingTrainers || []);
    } catch (err: any) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await usersApi.list({
        search: userSearch.trim() || undefined,
        role: userRoleFilter !== 'ALL' ? userRoleFilter : undefined,
        status: userStatusFilter !== 'ALL' ? userStatusFilter : undefined,
      });
      setUsers(res.users || []);
    } catch (err: any) {
      console.error('Failed to load users:', err);
    }
  };

  const loadCertificates = async () => {
    try {
      const res = await certificatesApi.listAll();
      setCertificates(res.certificates || []);
    } catch (err: any) {
      console.error('Failed to load certificates:', err);
    }
  };

  const loadAuditLogs = async () => {
    try {
      const res = await auditApi.list({ limit: 40 });
      setAuditLogs(res.logs || []);
    } catch (err: any) {
      console.error('Failed to load audit logs:', err);
    }
  };

  const loadSettings = async () => {
    try {
      const res = await apiRequest<{ settings: Record<string, string> }>('/settings');
      setSettings(res.settings || {});
    } catch (err: any) {
      console.error('Failed to load settings:', err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
    else if (activeTab === 'certificates') loadCertificates();
    else if (activeTab === 'audit') loadAuditLogs();
    else if (activeTab === 'settings') loadSettings();
  }, [activeTab, userSearch, userRoleFilter, userStatusFilter]);

  // Actions
  const handleApproveTrainer = async (trainerId: string) => {
    try {
      const res = await usersApi.approve(trainerId);
      showMsg(res.message);
      await loadAllData();
      if (activeTab === 'users') loadUsers();
    } catch (err: any) {
      showMsg(err.message, 'error');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectModalUser) return;
    try {
      const res = await usersApi.reject(rejectModalUser.id, rejectReason);
      showMsg(res.message);
      setRejectModalUser(null);
      setRejectReason('');
      await loadAllData();
      if (activeTab === 'users') loadUsers();
    } catch (err: any) {
      showMsg(err.message, 'error');
    }
  };

  const handleSuspendUser = async (userId: string) => {
    if (!confirm('Are you sure you want to suspend this user?')) return;
    try {
      const res = await usersApi.suspend(userId);
      showMsg(res.message);
      loadUsers();
    } catch (err: any) {
      showMsg(err.message, 'error');
    }
  };

  const handleRestoreUser = async (userId: string) => {
    try {
      const res = await usersApi.restore(userId);
      showMsg(res.message);
      loadUsers();
    } catch (err: any) {
      showMsg(err.message, 'error');
    }
  };

  const handleConfirmRevokeCert = async () => {
    if (!revokeCertId) return;
    try {
      const res = await certificatesApi.revoke(revokeCertId, revokeReason);
      showMsg(res.message);
      setRevokeCertId(null);
      setRevokeReason('');
      loadCertificates();
    } catch (err: any) {
      showMsg(err.message, 'error');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await announcementsApi.create({
        title: announceTitle,
        content: announceContent,
        category: announceCategory,
      });
      showMsg('Announcement published successfully.');
      setShowAnnounceModal(false);
      setAnnounceTitle('');
      setAnnounceContent('');
    } catch (err: any) {
      showMsg(err.message, 'error');
    }
  };

  return (
    <div id="admin-workspace" className="py-8 bg-transparent min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Workspace Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 backdrop-blur-md font-mono">
                Administrator
              </span>
              <span className="text-xs text-white/50 font-mono">
                Central Management Console
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Executive Governance & Operations
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {onNavigateHome && (
              <button
                id="admin-home-btn"
                onClick={onNavigateHome}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/15"
                title="Return to Home"
              >
                <Home className="w-3.5 h-3.5 text-blue-400" />
                <span>Home</span>
              </button>
            )}
            <button
              id="admin-new-announcement-btn"
              onClick={() => setShowAnnounceModal(true)}
              className="px-4 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-lg shadow-white/10"
            >
              <Bell className="w-3.5 h-3.5 text-blue-600" />
              Post Announcement
            </button>
            <button
              onClick={() => {
                loadAllData();
                if (activeTab === 'users') loadUsers();
              }}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-md shadow-sm transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Feedback Banner */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 backdrop-blur-md animate-in fade-in ${
              message.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-white/10 mb-8 overflow-x-auto space-x-1 sm:space-x-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Capacity Analytics
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            User Management
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'approvals'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Pending Approvals
            {pendingTrainers.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white text-[10px] font-bold">
                {pendingTrainers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'certificates'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Certificates & Revocations
          </button>
          <button
            onClick={() => setActiveTab('guidance')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'guidance'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Guidance Providers & Mentors
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'audit'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Audit Logs
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'settings'
                ? 'border-blue-500 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            System Settings
          </button>
        </div>

        {/* TAB 1: OVERVIEW & ORGANIZATIONAL CAPACITY ANALYTICS */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Primary KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <div className="text-xs text-white/50 font-medium">Active Trainees</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {stats?.overview.totalTrainees || 0}
                </div>
                <div className="text-[11px] text-white/40 mt-1">Participating learners</div>
              </div>

              <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <div className="text-xs text-white/50 font-medium">Approved Instructors</div>
                <div className="text-2xl font-bold text-blue-300 mt-1">
                  {stats?.overview.approvedTrainers || 0}
                </div>
                <div className="text-[11px] text-amber-300/80 font-medium mt-1">
                  {stats?.overview.pendingTrainers || 0} pending reviews
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <div className="text-xs text-white/50 font-medium">Course Completion Rate</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {stats?.overview.completionRate || 0}%
                </div>
                <div className="text-[11px] text-white/40 mt-1">
                  {stats?.overview.completedEnrollments || 0} / {stats?.overview.totalEnrollments || 0} completed
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <div className="text-xs text-white/50 font-medium">Verified Certificates Issued</div>
                <div className="text-2xl font-bold text-blue-400 mt-1">
                  {stats?.overview.totalCertificates || 0}
                </div>
                <div className="text-[11px] text-white/40 mt-1">Ledger verified credentials</div>
              </div>
            </div>

            {/* Section 43: Organizational Capability Heatmap Matrix */}
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Organizational Competency Heatmap Matrix
                  </h3>
                  <p className="text-xs text-white/60 mt-0.5">
                    Distribution of workforce skill mastery across recognized domain categories.
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-white/70 bg-white/10 border border-white/10 px-3 py-1 rounded-xl font-mono">
                  Real Database Aggregate
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-white/40 uppercase tracking-wider font-semibold font-mono">
                      <th className="py-2.5 pr-4">Category</th>
                      <th className="py-2.5 px-3 text-center">Beginner</th>
                      <th className="py-2.5 px-3 text-center">Intermediate</th>
                      <th className="py-2.5 px-3 text-center">Advanced</th>
                      <th className="py-2.5 px-3 text-center">Expert</th>
                      <th className="py-2.5 pl-3 text-right">Total Assessed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-medium">
                    {stats?.competencyHeatmap && stats.competencyHeatmap.length > 0 ? (
                      stats.competencyHeatmap.map((item, idx) => (
                        <tr key={idx} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 pr-4 font-semibold text-white">{item.category}</td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold font-mono">
                              {item.beginner_count}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold font-mono">
                              {item.intermediate_count}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold font-mono">
                              {item.advanced_count}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold font-mono">
                              {item.expert_count}
                            </span>
                          </td>
                          <td className="py-3 pl-3 text-right font-bold text-white font-mono">
                            {item.total_assessed}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-white/40">
                          No competency assessments recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Two Column Grid: Skill Shortages & Pre/Post Assessment Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Skill Shortages */}
              <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">
                    Highest Organizational Skill Gaps
                  </h3>
                </div>
                <p className="text-xs text-white/60 mb-4">
                  Critical competencies with the widest discrepancy between baseline and target levels.
                </p>

                <div className="space-y-3">
                  {stats?.skillShortages && stats.skillShortages.length > 0 ? (
                    stats.skillShortages.map((shortage, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white">{shortage.name}</div>
                          <div className="text-[11px] text-white/50">
                            {shortage.category} • <span className="font-mono">{shortage.code}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-[11px] font-mono">
                            {shortage.critical_gap_count} High Gaps
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-white/40 py-4 text-center">
                      No skill shortages flagged.
                    </div>
                  )}
                </div>
              </div>

              {/* Pre-Test vs Post-Test Score Improvement */}
              <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">
                    Assessment Score Improvements
                  </h3>
                </div>
                <p className="text-xs text-white/60 mb-4">
                  Empirical training impact: Pre-test baseline vs Post-test outcome across courses.
                </p>

                <div className="space-y-3">
                  {stats?.improvementTrends && stats.improvementTrends.length > 0 ? (
                    stats.improvementTrends.map((trend, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold text-white mb-1.5">
                          <span className="truncate pr-2">{trend.courseTitle}</span>
                          <span className="text-emerald-400 font-extrabold whitespace-nowrap font-mono">
                            +{trend.delta}% Points
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-white/50">
                          <span>Pre-Test: {trend.preScore}%</span>
                          <span className="w-24 h-1.5 bg-white/10 rounded-full mx-2 overflow-hidden flex">
                            <div
                              className="bg-blue-500 h-full"
                              style={{ width: `${trend.preScore}%` }}
                            />
                            <div
                              className="bg-emerald-500 h-full"
                              style={{ width: `${trend.delta}%` }}
                            />
                          </span>
                          <span>Post-Test: {trend.postScore}%</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-white/40 py-4 text-center">
                      No pre/post assessment data recorded yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Filter Toolbar */}
            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col sm:flex-row gap-3 items-center justify-between shadow-xl">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by name, email, organization..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-white/10 bg-[#13151f] text-white focus:outline-none focus:border-blue-500/60"
                >
                  <option value="ALL">All Roles</option>
                  <option value="ADMIN">Administrators</option>
                  <option value="TRAINER">Trainers</option>
                  <option value="TRAINEE">Trainees</option>
                </select>

                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-white/10 bg-[#13151f] text-white focus:outline-none focus:border-blue-500/60"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="APPROVED">Approved</option>
                  <option value="PENDING">Pending</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white/5 border-b border-white/10 text-white/40 uppercase tracking-wider font-semibold font-mono">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-3">Role</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Organization</th>
                      <th className="py-3 px-3">Registered</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{u.fullName}</div>
                          <div className="text-[11px] text-white/50 font-mono">{u.email}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                              u.role === 'ADMIN'
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                : u.role === 'TRAINER'
                                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                              u.status === 'APPROVED'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : u.status === 'PENDING'
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                : 'bg-white/10 text-white/70 border-white/15'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-white/70">
                          {u.organization || '—'}
                        </td>
                        <td className="py-3 px-3 text-white/40 text-[11px] font-mono">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          {u.status === 'PENDING' && (
                            <button
                              onClick={() => handleApproveTrainer(u.id)}
                              className="px-3 py-1 bg-emerald-500 text-white rounded-lg font-semibold hover:bg-emerald-600 transition-colors shadow-md shadow-emerald-500/20"
                            >
                              Approve
                            </button>
                          )}
                          {u.status === 'APPROVED' ? (
                            <button
                              onClick={() => handleSuspendUser(u.id)}
                              className="px-2.5 py-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 rounded-lg transition-colors"
                            >
                              Suspend
                            </button>
                          ) : u.status === 'SUSPENDED' ? (
                            <button
                              onClick={() => handleRestoreUser(u.id)}
                              className="px-2.5 py-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/15 rounded-lg font-semibold transition-colors"
                            >
                              Restore
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PENDING APPROVALS */}
        {activeTab === 'approvals' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="bg-blue-500/10 border border-blue-500/20 backdrop-blur-md rounded-2xl p-4 text-xs text-blue-200">
              <span className="font-bold">Pending Review Queue: </span>
              In accordance with administrative governance rules, instructors cannot publish courses or assess trainees until their credentials have been explicitly validated.
            </div>

            {pendingTrainers.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <h3 className="text-sm font-semibold text-white">All caught up!</h3>
                <p className="text-xs text-white/50 mt-1">
                  There are currently no trainer applications awaiting review.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingTrainers.map((pt) => (
                  <div
                    key={pt.id}
                    className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                          Awaiting Approval
                        </span>
                        <span className="text-[11px] text-white/40 font-mono">
                          Applied: {pt.createdAt ? new Date(pt.createdAt).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white">{pt.fullName}</h3>
                      <div className="text-xs text-white/50 font-mono mt-0.5">{pt.email}</div>

                      <div className="mt-3 space-y-2 text-xs text-white/70">
                        <div>
                          <span className="font-semibold text-white">Organization: </span>
                          {pt.organization || 'Independent Professional'} ({pt.department || 'General'})
                        </div>
                        <div>
                          <span className="font-semibold text-white">Expertise: </span>
                          {pt.expertise || 'Domain Specialist'} • {pt.yearsExperience || 5}+ years
                        </div>
                        {pt.qualifications && (
                          <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-white/80">
                            <span className="font-bold text-white">Qualifications: </span>
                            {pt.qualifications}
                          </div>
                        )}
                        {pt.bio && (
                          <p className="text-xs text-white/60 italic mt-1 leading-relaxed">
                            "{pt.bio}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setRejectModalUser(pt);
                          setRejectReason('Application did not meet current eligibility requirements.');
                        }}
                        className="px-3 py-1.5 rounded-xl border border-white/15 text-white/70 hover:text-white hover:bg-white/10 text-xs font-semibold transition-colors"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleApproveTrainer(pt.id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-colors"
                      >
                        Approve Trainer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CERTIFICATES & REVOCATIONS */}
        {activeTab === 'certificates' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Certificate Registry</h3>
                  <p className="text-xs text-white/60">
                    Audit and manage all issued competency credentials.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white/5 border-b border-white/10 text-white/40 uppercase tracking-wider font-semibold font-mono">
                    <tr>
                      <th className="py-3 px-4">Certificate ID</th>
                      <th className="py-3 px-3">Trainee</th>
                      <th className="py-3 px-3">Course</th>
                      <th className="py-3 px-3">Trainer</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {certificates.map((cert) => (
                      <tr key={cert.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-white">
                            {cert.certificate_number}
                          </div>
                          <div className="text-[10px] text-white/40 font-mono">
                            Issued: {new Date(cert.issue_date).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-white">
                          {cert.trainee_name}
                        </td>
                        <td className="py-3 px-3 text-white/70">{cert.course_title}</td>
                        <td className="py-3 px-3 text-white/70">{cert.trainer_name}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                              cert.status === 'ACTIVE'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            }`}
                          >
                            {cert.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {cert.status === 'ACTIVE' ? (
                            <button
                              onClick={() => {
                                setRevokeCertId(cert.id);
                                setRevokeReason('Violation of academic integrity or revoked eligibility.');
                              }}
                              className="text-xs font-semibold text-rose-400 hover:text-rose-300 hover:underline"
                            >
                              Revoke
                            </button>
                          ) : (
                            <span className="text-[11px] text-white/40 font-mono">Revoked</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AUDIT LOGS */}
        {activeTab === 'audit' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-white/10">
                <h3 className="text-sm font-bold text-white">Platform Audit Trail</h3>
                <p className="text-xs text-white/60">
                  Tamper-evident logs of administrative actions, credential generation, role status updates, and security events.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white/5 border-b border-white/10 text-white/40 uppercase tracking-wider font-semibold font-mono">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-3">Actor</th>
                      <th className="py-3 px-3">Action</th>
                      <th className="py-3 px-3">Target</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 text-white/40 whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-white">
                          <span className="font-bold text-blue-300">{log.actor_role}: </span>
                          <span className="text-white/80">{log.actor_email}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-lg bg-white/10 text-white/90 border border-white/10 font-bold font-mono">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-white/70">
                          {log.target_type} ({log.target_id?.slice(0, 10) || '—'})
                        </td>
                        <td className="py-3 px-4 text-white/50 max-w-xs truncate">
                          {log.metadata ? JSON.stringify(log.metadata) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SYSTEM SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-xl animate-in fade-in space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">Governance Configurations</h3>
              <p className="text-xs text-white/60 mt-1">
                Configure platform policies for trainer vetting and organizational branding.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-white/80 mb-1">Platform Organization Name</label>
                <input
                  type="text"
                  defaultValue={settings['PLATFORM_ORG_NAME'] || 'Capacity Connect Central'}
                  className="w-full px-3 py-2 border border-white/10 bg-white/5 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 backdrop-blur-md"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Trainer Vetting Requirement</label>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/80">
                  Manual Administrative Review is strictly enforced on all public registrations.
                </div>
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Certificate Signing Authority</label>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/80 font-mono">
                  SHA-256 Verified Ledger • Public Lookup Enabled
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: GUIDANCE PROVIDERS & MENTOR DIRECTORY */}
        {activeTab === 'guidance' && <GuidanceProviderManagement />}
      </div>

      {/* Reject Reason Modal */}
      {rejectModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 max-w-md w-full shadow-2xl border border-white/15 text-white">
            <h3 className="text-base font-bold text-white mb-2">
              Reject Trainer Application
            </h3>
            <p className="text-xs text-white/60 mb-4">
              Please specify the review reason for rejecting {rejectModalUser.fullName}:
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-3 border border-white/10 bg-white/5 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/40 mb-4 backdrop-blur-md"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectModalUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-colors"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Certificate Modal */}
      {revokeCertId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 max-w-md w-full shadow-2xl border border-white/15 text-white">
            <h3 className="text-base font-bold text-white mb-2">
              Revoke Digital Certificate
            </h3>
            <p className="text-xs text-white/60 mb-4">
              This action will permanently change the certificate status to REVOKED and record the revocation in public verifications.
            </p>
            <textarea
              rows={3}
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              className="w-full p-3 border border-white/10 bg-white/5 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/40 mb-4 backdrop-blur-md"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRevokeCertId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevokeCert}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-colors"
              >
                Revoke Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Announcement Modal */}
      {showAnnounceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 max-w-md w-full shadow-2xl border border-white/15 text-white">
            <h3 className="text-base font-bold text-white mb-4">Publish Announcement</h3>
            <form onSubmit={handleCreateAnnouncement} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-white/80 mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={announceTitle}
                  onChange={(e) => setAnnounceTitle(e.target.value)}
                  placeholder="e.g. New Cloud Architecture Certification Available"
                  className="w-full p-2.5 border border-white/10 bg-white/5 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 backdrop-blur-md"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Category</label>
                <select
                  value={announceCategory}
                  onChange={(e) => setAnnounceCategory(e.target.value)}
                  className="w-full p-2.5 border border-white/10 rounded-xl bg-[#13151f] text-white focus:outline-none focus:border-blue-500/60"
                >
                  <option value="GENERAL">General Notice</option>
                  <option value="TRAINING">New Training Curriculum</option>
                  <option value="POLICY">Policy & Governance Update</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Content</label>
                <textarea
                  rows={4}
                  required
                  value={announceContent}
                  onChange={(e) => setAnnounceContent(e.target.value)}
                  placeholder="Announcement body text..."
                  className="w-full p-2.5 border border-white/10 bg-white/5 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 backdrop-blur-md"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAnnounceModal(false)}
                  className="px-4 py-2 rounded-xl text-white/70 hover:bg-white/10 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-semibold shadow-lg shadow-white/10 transition-colors"
                >
                  Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
