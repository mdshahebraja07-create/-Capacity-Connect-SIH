import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  RefreshCw,
  BookOpen,
  Award,
  Sparkles,
  PlusCircle,
  Clock,
  LogIn,
  UserCheck,
} from 'lucide-react';
import { notificationsApi } from '../../lib/api.ts';
import { NotificationItem } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface NotificationBellProps {
  onNavigate?: (view: string) => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onNavigate, onOpenAuth }) => {
  const { unreadCount, refreshNotifications, isAuthenticated, switchPersona } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasNewPulse, setHasNewPulse] = useState(false);
  const [filterType, setFilterType] = useState<'ALL' | 'COURSES' | 'COMPETENCIES'>('ALL');
  const [showSimulateMenu, setShowSimulateMenu] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const prevUnreadCountRef = useRef(unreadCount);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 1. Fetch notifications from /api/notifications
  const fetchNotifications = async (silent = false) => {
    if (!isAuthenticated) return;
    if (!silent) setLoading(true);
    else setIsRefreshing(true);

    try {
      const res = await notificationsApi.list();
      const list = res.notifications || [];
      const newUnread = res.unreadCount ?? 0;

      // If unread count increased, trigger a pulse alert effect
      if (newUnread > prevUnreadCountRef.current) {
        setHasNewPulse(true);
        setTimeout(() => setHasNewPulse(false), 3000);
      }
      prevUnreadCountRef.current = newUnread;

      setNotifications(list);
      await refreshNotifications();
    } catch (err) {
      console.warn('Failed to fetch real-time notifications:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // 2. Real-time Polling: Sync with /api/notifications every 10 seconds
  useEffect(() => {
    if (!isAuthenticated) return;

    // Initial fetch on mount
    fetchNotifications(true);

    // Polling interval (10 seconds)
    const intervalId = setInterval(() => {
      fetchNotifications(true);
    }, 10000);

    // Re-fetch immediately when window gains focus or document becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchNotifications(true);
      }
    };
    const handleFocus = () => {
      fetchNotifications(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated]);

  // Fetch whenever dropdown opens
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchNotifications();
    }
  }, [isOpen, isAuthenticated]);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowSimulateMenu(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setShowSimulateMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Mark single as read
  const handleMarkRead = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      await refreshNotifications();
    } catch (err) {
      console.warn('Failed to mark notification read:', err);
    }
  };

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      await refreshNotifications();
    } catch (err) {
      console.warn('Failed to mark all read:', err);
    }
  };

  // Simulate alert (Course Assignment or Competency Update)
  const handleSimulateAlert = async (type: 'COURSE_ASSIGNMENT' | 'COMPETENCY_UPDATE') => {
    setSimulating(true);
    try {
      await notificationsApi.simulate(type);
      setShowSimulateMenu(false);
      await fetchNotifications(true);
      setHasNewPulse(true);
      setTimeout(() => setHasNewPulse(false), 3000);
    } catch (err) {
      console.warn('Failed to simulate notification:', err);
    } finally {
      setSimulating(false);
    }
  };

  // Navigation handler
  const handleNotificationClick = (notif: NotificationItem) => {
    if (!notif.is_read) {
      handleMarkRead(notif.id);
    }
    if (notif.link_url && onNavigate) {
      if (notif.link_url.includes('courses') || notif.link_url.includes('learn')) {
        onNavigate('courses');
        setIsOpen(false);
      } else if (notif.link_url.includes('competenc')) {
        onNavigate('competencies');
        setIsOpen(false);
      } else if (notif.link_url.includes('dashboard') || notif.link_url.includes('trainer')) {
        onNavigate('dashboard');
        setIsOpen(false);
      } else if (notif.link_url.includes('profile')) {
        onNavigate('profile');
        setIsOpen(false);
      }
    }
  };

  // Helper to categorize alerts
  const isCourseAlert = (n: NotificationItem) =>
    n.type === 'COURSE_ASSIGNMENT' ||
    n.type === 'COURSE' ||
    n.title.toLowerCase().includes('course') ||
    n.title.toLowerCase().includes('enrollment') ||
    n.title.toLowerCase().includes('module');

  const isCompetencyAlert = (n: NotificationItem) =>
    n.type === 'COMPETENCY_UPDATE' ||
    n.type === 'COMPETENCY' ||
    n.title.toLowerCase().includes('competency') ||
    n.title.toLowerCase().includes('skill') ||
    n.title.toLowerCase().includes('milestone');

  // Filtered list
  const filteredNotifications = notifications.filter((n) => {
    if (filterType === 'COURSES') return isCourseAlert(n);
    if (filterType === 'COMPETENCIES') return isCompetencyAlert(n);
    return true;
  });

  const courseAlertsCount = notifications.filter(isCourseAlert).filter((n) => !n.is_read).length;
  const competencyAlertsCount = notifications.filter(isCompetencyAlert).filter((n) => !n.is_read).length;

  // Format relative timestamp
  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffSec = Math.floor(diffMs / 1000);
      if (diffSec < 60) return 'Just now';
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHours = Math.floor(diffMin / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="relative shrink-0" id="notification-bell-container" ref={dropdownRef}>
      {/* Bell Trigger Button - Always visible on Navbar */}
      <button
        id="notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-xl text-xs font-semibold transition-all border focus:outline-none shrink-0 flex items-center justify-center ${
          isOpen
            ? isLight
              ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-xs'
              : 'bg-white/15 text-white border-blue-500/50 shadow-xs'
            : isLight
            ? 'bg-slate-100 hover:bg-slate-200/90 text-slate-800 hover:text-slate-950 border-slate-200 shadow-xs'
            : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
        }`}
        title={isAuthenticated ? (unreadCount > 0 ? `${unreadCount} unread alerts` : 'Notifications & Alerts') : 'Notifications & Alerts (Sign in to view)'}
        aria-label="View notifications and alerts"
        aria-expanded={isOpen}
      >
        <Bell className={`w-4 h-4 transition-transform ${hasNewPulse ? 'animate-bounce text-amber-500' : ''}`} />

        {/* Unread Badge Counter with Real-time Ping */}
        {isAuthenticated && unreadCount > 0 && (
          <span
            id="notification-badge-count"
            className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-[10px] font-bold text-white shadow-md border border-white/40"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
            <span className="absolute inset-0 rounded-full bg-blue-400 opacity-75 animate-ping pointer-events-none" />
          </span>
        )}
      </button>

      {/* Dropdown Notification Panel */}
      {isOpen && (
        <div
          id="notification-dropdown-panel"
          className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl shadow-2xl border z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
            isLight
              ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-900/15 backdrop-blur-2xl'
              : 'bg-[#0c0d12]/95 border-white/15 text-white shadow-black/60 backdrop-blur-2xl'
          }`}
          role="dialog"
          aria-label="Real-time Notifications"
        >
          {/* Header */}
          <div
            className={`p-3 sm:p-3.5 border-b flex items-center justify-between ${
              isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-blue-500" />
                <span>Notifications & Alerts</span>
              </span>
              {isAuthenticated && unreadCount > 0 && (
                <span className="text-[11px] bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-bold">
                  {unreadCount} new
                </span>
              )}
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {/* Refresh Button */}
                <button
                  id="notification-refresh-btn"
                  onClick={() => fetchNotifications(true)}
                  disabled={isRefreshing}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isLight
                      ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/70'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                  title="Refresh notifications in real-time"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
                </button>

                {/* Mark All Read */}
                {unreadCount > 0 && (
                  <button
                    id="notification-mark-all-read-btn"
                    onClick={handleMarkAllRead}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark read</span>
                  </button>
                )}
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 dark:text-white/40 font-mono">
                Live Feed
              </span>
            )}
          </div>

          {/* Unauthenticated State: Sign In Prompt with 1-click Persona Access */}
          {!isAuthenticated ? (
            <div className="p-5 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 flex items-center justify-center mx-auto shadow-inner">
                <Bell className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Track Course & Competency Updates
                </h4>
                <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed max-w-xs mx-auto">
                  Sign in to receive real-time alerts whenever instructors assign new modules, verify competencies, or publish course updates.
                </p>
              </div>

              <div className="pt-1 flex flex-col gap-2">
                <button
                  id="notif-signin-cta-btn"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAuth?.('login');
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In to View Alerts</span>
                </button>

                <div className="pt-2 border-t border-slate-200 dark:border-white/10">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                    Or Quick Explore with Demo Persona
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      id="notif-persona-trainee-btn"
                      onClick={async () => {
                        await switchPersona('TRAINEE');
                        setIsOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1 transition-all ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                          : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                      }`}
                    >
                      <UserCheck className="w-3 h-3 text-blue-500" />
                      <span>Trainee</span>
                    </button>
                    <button
                      id="notif-persona-trainer-btn"
                      onClick={async () => {
                        await switchPersona('TRAINER');
                        setIsOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1 transition-all ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                          : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                      }`}
                    >
                      <Award className="w-3 h-3 text-amber-500" />
                      <span>Trainer</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Filter Categories: All, Courses, Competencies */}
              <div
                className={`px-3 py-2 border-b flex items-center gap-1.5 text-xs ${
                  isLight ? 'bg-slate-100/50 border-slate-200' : 'bg-white/[0.02] border-white/5'
                }`}
              >
                <button
                  id="filter-notif-all-btn"
                  onClick={() => setFilterType('ALL')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    filterType === 'ALL'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  All ({notifications.length})
                </button>
                <button
                  id="filter-notif-courses-btn"
                  onClick={() => setFilterType('COURSES')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                    filterType === 'COURSES'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <BookOpen className="w-3 h-3" />
                  <span>Courses</span>
                  {courseAlertsCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  )}
                </button>
                <button
                  id="filter-notif-competencies-btn"
                  onClick={() => setFilterType('COMPETENCIES')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                    filterType === 'COMPETENCIES'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Award className="w-3 h-3" />
                  <span>Competencies</span>
                  {competencyAlertsCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  )}
                </button>
              </div>

              {/* Notifications Scroll List */}
              <div className="max-h-80 sm:max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                {loading ? (
                  <div className="p-8 text-center text-xs text-slate-400 dark:text-white/40 flex flex-col items-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
                    <span>Checking real-time alerts...</span>
                  </div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 dark:text-white/50 flex flex-col items-center gap-2">
                    <Sparkles className="w-6 h-6 text-slate-400 dark:text-white/30" />
                    <span className="font-semibold text-slate-700 dark:text-white/80">All caught up!</span>
                    <span>No {filterType !== 'ALL' ? filterType.toLowerCase() : ''} alerts at this moment.</span>
                  </div>
                ) : (
                  filteredNotifications.map((notif) => {
                    const isCourse = isCourseAlert(notif);
                    const isComp = isCompetencyAlert(notif);

                    return (
                      <div
                        key={notif.id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`p-3.5 sm:p-4 transition-all cursor-pointer group ${
                          notif.is_read
                            ? isLight
                              ? 'bg-transparent hover:bg-slate-50 opacity-80'
                              : 'bg-transparent hover:bg-white/5 opacity-75'
                            : isLight
                            ? isCourse
                              ? 'bg-blue-50/60 hover:bg-blue-50/90'
                              : isComp
                              ? 'bg-amber-50/60 hover:bg-amber-50/90'
                              : 'bg-slate-50 hover:bg-slate-100'
                            : isCourse
                            ? 'bg-blue-500/10 hover:bg-blue-500/15'
                            : isComp
                            ? 'bg-amber-500/10 hover:bg-amber-500/15'
                            : 'bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Category Icon Badge */}
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
                              isCourse
                                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/25'
                                : isComp
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                                : 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/25'
                            }`}
                          >
                            {isCourse ? (
                              <BookOpen className="w-4 h-4" />
                            ) : isComp ? (
                              <Award className="w-4 h-4" />
                            ) : (
                              <Bell className="w-4 h-4" />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider ${
                                  isCourse
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : isComp
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-purple-600 dark:text-purple-400'
                                }`}
                              >
                                {isCourse ? 'Course Assignment' : isComp ? 'Competency Update' : 'Notice'}
                              </span>
                              {!notif.is_read && (
                                <button
                                  onClick={(e) => handleMarkRead(notif.id, e)}
                                  className={`p-1 rounded-lg text-xs opacity-60 hover:opacity-100 transition-opacity ${
                                    isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-white/15 text-white'
                                  }`}
                                  title="Mark as read"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <h4
                              className={`text-xs font-bold leading-snug mt-0.5 ${
                                notif.is_read
                                  ? isLight ? 'text-slate-700' : 'text-white/80'
                                  : isLight ? 'text-slate-950 font-extrabold' : 'text-white font-extrabold'
                              }`}
                            >
                              {notif.title}
                            </h4>

                            <p
                              className={`text-xs mt-1 leading-relaxed ${
                                isLight ? 'text-slate-600' : 'text-white/70'
                              }`}
                            >
                              {notif.message}
                            </p>

                            <div className="flex items-center justify-between mt-2 pt-1">
                              <span className={`text-[10px] flex items-center gap-1 ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                                <Clock className="w-3 h-3" />
                                {formatTimeAgo(notif.created_at)}
                              </span>

                              {/* Quick action jump */}
                              <span
                                className={`text-[11px] font-semibold flex items-center gap-1 group-hover:underline ${
                                  isCourse
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : isComp
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-purple-600 dark:text-purple-400'
                                }`}
                              >
                                {isCourse ? 'Go to Courses' : isComp ? 'View Competencies' : 'View Details'}
                                <ExternalLink className="w-2.5 h-2.5" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer with Real-Time Simulator / Test Trigger */}
              <div
                className={`p-2.5 sm:p-3 border-t flex items-center justify-between text-xs ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="relative">
                  <button
                    id="simulate-notification-toggle-btn"
                    onClick={() => setShowSimulateMenu(!showSimulateMenu)}
                    disabled={simulating}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all border ${
                      isLight
                        ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-xs'
                        : 'bg-white/10 hover:bg-white/15 text-white/90 border-white/10'
                    }`}
                    title="Test real-time alerts"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-blue-500" />
                    <span>{simulating ? 'Simulating...' : 'Test Alert'}</span>
                  </button>

                  {/* Simulation Dropdown */}
                  {showSimulateMenu && (
                    <div
                      className={`absolute bottom-full left-0 mb-1 w-56 rounded-xl p-1.5 shadow-xl border z-50 text-xs animate-in fade-in zoom-in-95 ${
                        isLight
                          ? 'bg-white border-slate-200 text-slate-800'
                          : 'bg-[#131722] border-white/20 text-white'
                      }`}
                    >
                      <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                        Simulate Live Event
                      </div>
                      <button
                        id="simulate-course-alert-btn"
                        onClick={() => handleSimulateAlert('COURSE_ASSIGNMENT')}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                          isLight ? 'hover:bg-blue-50 text-blue-700' : 'hover:bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span>Course Assignment</span>
                      </button>
                      <button
                        id="simulate-competency-alert-btn"
                        onClick={() => handleSimulateAlert('COMPETENCY_UPDATE')}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                          isLight ? 'hover:bg-amber-50 text-amber-700' : 'hover:bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Competency Milestone</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-[10px] text-slate-400 dark:text-white/40 flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Real-time Sync</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
