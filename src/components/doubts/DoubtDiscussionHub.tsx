import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Send,
  User,
  ShieldCheck,
  Award,
  BookOpen,
  ArrowRight,
  X,
  Sparkles,
} from 'lucide-react';
import { doubtsApi, guidanceApi, coursesApi } from '../../lib/api.ts';
import { Doubt, DoubtReply, GuidanceProvider, Course } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface DoubtDiscussionHubProps {
  initialCourseId?: string;
  initialModuleId?: string;
  initialTrainerId?: string;
  prefillQuestion?: string;
}

export const DoubtDiscussionHub: React.FC<DoubtDiscussionHubProps> = ({
  initialCourseId,
  initialModuleId,
  initialTrainerId,
  prefillQuestion,
}) => {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [targetFilter, setTargetFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Doubt Thread
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const [threadReplies, setThreadReplies] = useState<DoubtReply[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [newReplyContent, setNewReplyContent] = useState('');
  const [postingReply, setPostingReply] = useState(false);

  // New Doubt Modal
  const [showNewDoubtModal, setShowNewDoubtModal] = useState(!!prefillQuestion);
  const [targetType, setTargetType] = useState<'TRAINER' | 'GUIDANCE_PROVIDER'>('TRAINER');
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>(initialTrainerId || '');
  const [selectedGuidanceProviderId, setSelectedGuidanceProviderId] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseId || '');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(initialModuleId || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState(prefillQuestion || '');
  const [priority, setPriority] = useState<'LOW' | 'NORMAL' | 'URGENT'>('NORMAL');
  const [submittingDoubt, setSubmittingDoubt] = useState(false);
  const [modalFeedback, setModalFeedback] = useState('');

  // Available guidance providers and courses
  const [guidanceProviders, setGuidanceProviders] = useState<GuidanceProvider[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const loadDoubts = async () => {
    setLoading(true);
    try {
      const res = await doubtsApi.list({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        targetType: targetFilter !== 'ALL' ? targetFilter : undefined,
      });
      setDoubts(res.doubts || []);
    } catch (err) {
      console.warn('Failed to load doubts:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMetadata = async () => {
    try {
      const [gpRes, coursesRes] = await Promise.all([
        guidanceApi.list('ACTIVE').catch(() => ({ guidanceProviders: [] })),
        coursesApi.list({ status: 'PUBLISHED' }).catch(() => ({ courses: [] })),
      ]);
      setGuidanceProviders(gpRes.guidanceProviders || []);
      setCourses(coursesRes.courses || []);

      if (gpRes.guidanceProviders?.length > 0 && !selectedGuidanceProviderId) {
        setSelectedGuidanceProviderId(gpRes.guidanceProviders[0].id);
      }
    } catch (e) {
      console.warn('Failed to load guidance providers or courses:', e);
    }
  };

  useEffect(() => {
    loadDoubts();
    loadMetadata();
  }, [statusFilter, targetFilter]);

  const handleOpenThread = async (doubt: Doubt) => {
    setSelectedDoubt(doubt);
    setLoadingThread(true);
    try {
      const res = await doubtsApi.getById(doubt.id);
      setSelectedDoubt(res.doubt);
      setThreadReplies(res.replies || []);
    } catch (err: any) {
      alert(err.message || 'Failed to open discussion thread.');
    } finally {
      setLoadingThread(false);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoubt || !newReplyContent.trim()) return;
    setPostingReply(true);
    try {
      const res = await doubtsApi.postReply(selectedDoubt.id, newReplyContent.trim());
      setNewReplyContent('');
      // Reload thread
      const updated = await doubtsApi.getById(selectedDoubt.id);
      setSelectedDoubt(updated.doubt);
      setThreadReplies(updated.replies || []);
      loadDoubts();
    } catch (err: any) {
      alert(err.message || 'Failed to post reply.');
    } finally {
      setPostingReply(false);
    }
  };

  const handleUpdateStatus = async (status: string, solutionReplyId?: string) => {
    if (!selectedDoubt) return;
    try {
      await doubtsApi.updateStatus(selectedDoubt.id, status, solutionReplyId);
      const updated = await doubtsApi.getById(selectedDoubt.id);
      setSelectedDoubt(updated.doubt);
      setThreadReplies(updated.replies || []);
      loadDoubts();
    } catch (err: any) {
      alert(err.message || 'Failed to update status.');
    }
  };

  const handleCreateDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setModalFeedback('Please enter both title and description for your doubt.');
      return;
    }
    setSubmittingDoubt(true);
    try {
      await doubtsApi.create({
        targetType,
        trainerId: targetType === 'TRAINER' ? selectedTrainerId || null : null,
        guidanceProviderId:
          targetType === 'GUIDANCE_PROVIDER' ? selectedGuidanceProviderId || null : null,
        courseId: selectedCourseId || null,
        moduleId: selectedModuleId || null,
        title: title.trim(),
        description: description.trim(),
        priority,
      });
      setShowNewDoubtModal(false);
      setTitle('');
      setDescription('');
      loadDoubts();
    } catch (err: any) {
      setModalFeedback(err.message || 'Failed to create doubt discussion.');
    } finally {
      setSubmittingDoubt(false);
    }
  };

  const filteredDoubts = doubts.filter((d) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.title.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.course_title?.toLowerCase().includes(q) ||
      d.trainer_name?.toLowerCase().includes(q) ||
      d.guidance_provider_name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Academic & Technical Mentorship</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-2">
            Trainee Doubt Discussions & Guidance Portal
          </h2>
          <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
            Directly ask questions and clear doubts with your course <strong>Trainer</strong> or any
            particular <strong>Guidance Provider</strong> designated by the institution.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setModalFeedback('');
            setShowNewDoubtModal(true);
          }}
          className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ask a Doubt</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search doubts by keyword, course, trainer, or guidance counselor..."
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none"
          >
            <option value="ALL" className="bg-[#12141c]">All Statuses</option>
            <option value="OPEN" className="bg-[#12141c]">Open</option>
            <option value="ANSWERED" className="bg-[#12141c]">Answered</option>
            <option value="RESOLVED" className="bg-[#12141c]">Resolved</option>
          </select>

          <select
            value={targetFilter}
            onChange={(e) => setTargetFilter(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none"
          >
            <option value="ALL" className="bg-[#12141c]">All Mentors</option>
            <option value="TRAINER" className="bg-[#12141c]">Course Trainers</option>
            <option value="GUIDANCE_PROVIDER" className="bg-[#12141c]">Guidance Providers</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Doubts List + Active Discussion Thread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className={`${selectedDoubt ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-3`}>
          {loading ? (
            <div className="p-8 text-center rounded-3xl bg-white/5 border border-white/10 animate-pulse text-xs text-white/40">
              Loading doubt discussions...
            </div>
          ) : filteredDoubts.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl text-white">
              <MessageSquare className="w-10 h-10 text-white/30 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white">No doubts found</h3>
              <p className="text-xs text-white/50 mt-1 max-w-sm mx-auto">
                {searchQuery || statusFilter !== 'ALL'
                  ? 'No discussions match your filter criteria.'
                  : 'You have not raised any doubts yet. Click "Ask a Doubt" to discuss with a trainer or guidance counselor.'}
              </p>
            </div>
          ) : (
            filteredDoubts.map((d) => {
              const isSelected = selectedDoubt?.id === d.id;
              const isResolved = d.status === 'RESOLVED';
              const isAnswered = d.status === 'ANSWERED';

              return (
                <div
                  key={d.id}
                  onClick={() => handleOpenThread(d)}
                  className={`p-5 rounded-2xl border backdrop-blur-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-600/15 border-blue-500/50 shadow-lg shadow-blue-500/10'
                      : 'bg-white/5 border-white/10 hover:bg-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                          isResolved
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : isAnswered
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {d.status}
                      </span>

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-white/10 text-white/70">
                        {d.target_type === 'TRAINER' ? 'Trainer Doubt' : 'Guidance Provider'}
                      </span>

                      {d.priority === 'URGENT' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          Urgent
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] text-white/40 font-mono">
                      {new Date(d.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1 mb-1">
                    {d.title}
                  </h4>
                  <p className="text-[11px] text-white/60 line-clamp-2 leading-relaxed mb-3">
                    {d.description}
                  </p>

                  <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-[11px] text-white/50">
                    <div className="truncate flex items-center gap-1.5">
                      <span className="text-white/40">Directed to:</span>
                      <span className="text-white font-semibold truncate">
                        {d.target_type === 'TRAINER'
                          ? d.trainer_name || 'Course Instructor'
                          : d.guidance_provider_name || 'Designated Guidance Provider'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-blue-300 shrink-0 font-mono">
                      <MessageSquare className="w-3 h-3" />
                      <span>{d.repliesCount || 0} replies</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Discussion Stage (When a Doubt is selected) */}
        {selectedDoubt && (
          <div className="lg:col-span-7 p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-2xl shadow-2xl flex flex-col justify-between max-h-[85vh] overflow-hidden text-white">
            <div className="overflow-y-auto pr-1 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                        selectedDoubt.status === 'RESOLVED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : selectedDoubt.status === 'ANSWERED'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {selectedDoubt.status}
                    </span>
                    <span className="text-xs text-white/40 font-mono">
                      Started on {new Date(selectedDoubt.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{selectedDoubt.title}</h3>
                  {selectedDoubt.course_title && (
                    <div className="text-xs text-blue-300 mt-0.5 flex items-center gap-1.5">
                      <BookOpen className="w-3 h-3" />
                      <span>Course: {selectedDoubt.course_title}</span>
                      {selectedDoubt.module_title && (
                        <span>• Lecture: {selectedDoubt.module_title}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {selectedDoubt.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus('RESOLVED')}
                      className="px-3 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedDoubt(null)}
                    className="p-1 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mentor Box */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 text-xs">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center shrink-0">
                  {selectedDoubt.target_type === 'TRAINER'
                    ? selectedDoubt.trainer_name?.[0] || 'T'
                    : selectedDoubt.guidance_provider_name?.[0] || 'G'}
                </div>
                <div>
                  <div className="text-[10px] text-white/40 font-mono uppercase">
                    {selectedDoubt.target_type === 'TRAINER'
                      ? 'Assigned Course Trainer'
                      : 'Assigned Guidance Provider'}
                  </div>
                  <div className="font-bold text-white">
                    {selectedDoubt.target_type === 'TRAINER'
                      ? selectedDoubt.trainer_name || 'Course Instructor'
                      : selectedDoubt.guidance_provider_name || 'Guidance Provider'}
                  </div>
                  {selectedDoubt.guidance_provider_title && (
                    <div className="text-[11px] text-blue-300">
                      {selectedDoubt.guidance_provider_title}
                    </div>
                  )}
                </div>
              </div>

              {/* Original Question Post */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-white/50">
                  <span className="font-semibold text-white">
                    {selectedDoubt.trainee_name || 'Trainee'} (Question)
                  </span>
                  <span>{new Date(selectedDoubt.created_at).toLocaleTimeString()}</span>
                </div>
                <p className="text-xs text-white/80 whitespace-pre-wrap leading-relaxed">
                  {selectedDoubt.description}
                </p>
              </div>

              {/* Thread Replies */}
              <div className="space-y-3 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/50 font-mono">
                  Discussion Thread ({threadReplies.length} replies)
                </div>

                {loadingThread ? (
                  <div className="text-xs text-white/40 py-4 text-center">Loading discussion...</div>
                ) : threadReplies.length === 0 ? (
                  <div className="p-5 rounded-2xl bg-white/5 border border-dashed border-white/10 text-center text-xs text-white/50">
                    Awaiting response from mentor. You may add follow-up notes below.
                  </div>
                ) : (
                  threadReplies.map((reply) => {
                    const isMentor =
                      reply.author_role === 'TRAINER' ||
                      reply.author_role === 'ADMIN' ||
                      reply.author_role === 'GUIDANCE_PROVIDER';

                    return (
                      <div
                        key={reply.id}
                        className={`p-4 rounded-2xl border text-xs space-y-2 ${
                          reply.is_solution
                            ? 'bg-emerald-500/15 border-emerald-500/40 shadow-lg shadow-emerald-500/10'
                            : isMentor
                            ? 'bg-blue-500/10 border-blue-500/20'
                            : 'bg-white/5 border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{reply.author_name}</span>
                            <span
                              className={`px-2 py-0.2 rounded-md text-[9px] font-mono font-bold ${
                                isMentor
                                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                  : 'bg-white/10 text-white/60'
                              }`}
                            >
                              {reply.author_role}
                            </span>
                            {reply.is_solution && (
                              <span className="px-2 py-0.2 rounded-md text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Solution
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-white/40 font-mono">
                            {new Date(reply.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <p className="text-white/80 whitespace-pre-wrap leading-relaxed">
                          {reply.content}
                        </p>

                        {!reply.is_solution && (user?.role === 'TRAINEE' || user?.role === 'ADMIN') && (
                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus('RESOLVED', reply.id)}
                              className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Mark this reply as helpful solution
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Reply Input Box */}
            <form onSubmit={handlePostReply} className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <textarea
                  rows={2}
                  value={newReplyContent}
                  onChange={(e) => setNewReplyContent(e.target.value)}
                  placeholder="Type your response or follow-up question..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-blue-400"
                />
                <button
                  type="submit"
                  disabled={postingReply || !newReplyContent.trim()}
                  className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* NEW DOUBT MODAL */}
      {showNewDoubtModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-3xl bg-[#0c0d12]/95 border border-white/15 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                  NEW DISCUSSION
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  Ask a Doubt to Trainer or Guidance Provider
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewDoubtModal(false)}
                className="p-1 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalFeedback && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {modalFeedback}
              </div>
            )}

            <form onSubmit={handleCreateDoubt} className="space-y-4 text-xs">
              {/* Target Type Selector */}
              <div>
                <label className="block text-white/70 font-semibold mb-1.5">
                  Who do you want to ask?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTargetType('TRAINER')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      targetType === 'TRAINER'
                        ? 'bg-blue-600/20 border-blue-400 text-white font-bold ring-1 ring-blue-400'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      <span>Course Trainer</span>
                    </div>
                    <div className="text-[10px] text-white/50 mt-1">
                      Ask instructor questions about course lectures, code, and exercises.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTargetType('GUIDANCE_PROVIDER')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      targetType === 'GUIDANCE_PROVIDER'
                        ? 'bg-blue-600/20 border-blue-400 text-white font-bold ring-1 ring-blue-400'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <Award className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Guidance Provider</span>
                    </div>
                    <div className="text-[10px] text-white/50 mt-1">
                      Connect with admin-appointed advisors for career, skills, & domain mentorship.
                    </div>
                  </button>
                </div>
              </div>

              {/* Guidance Provider Picker (if target is GUIDANCE_PROVIDER) */}
              {targetType === 'GUIDANCE_PROVIDER' && (
                <div>
                  <label className="block text-white/70 font-semibold mb-1.5">
                    Select Guidance Provider (Added by Admin)
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {guidanceProviders.map((gp) => (
                      <div
                        key={gp.id}
                        onClick={() => setSelectedGuidanceProviderId(gp.id)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          selectedGuidanceProviderId === gp.id
                            ? 'bg-indigo-600/20 border-indigo-400 text-white ring-1 ring-indigo-400'
                            : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs">{gp.name}</div>
                          <div className="text-[10px] text-indigo-300 font-mono">{gp.title}</div>
                          <div className="text-[10px] text-white/40 mt-0.5">
                            Office hours: {gp.availability || 'Available daily'}
                          </div>
                        </div>
                        {selectedGuidanceProviderId === gp.id && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Course context (optional) */}
              <div>
                <label className="block text-white/70 font-semibold mb-1">
                  Attach Course Context (Optional)
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-blue-400"
                >
                  <option value="" className="bg-[#12141c]">General / Platform-Wide Question</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#12141c]">
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-white/70 font-semibold mb-1">
                  Doubt Title / Subject Summary
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Query on zero-downtime database replication or career roadmap"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/15 rounded-xl text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-blue-400"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-white/70 font-semibold mb-1">
                  Detailed Explanation / Specific Question
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide complete details, error logs, or specific conceptual blockers..."
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/15 rounded-xl text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-blue-400"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-white/70 font-semibold mb-1">Priority</label>
                <div className="flex gap-2">
                  {(['LOW', 'NORMAL', 'URGENT'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border transition-all ${
                        priority === p
                          ? p === 'URGENT'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500'
                            : 'bg-blue-500/20 text-blue-300 border-blue-400'
                          : 'bg-white/5 text-white/50 border-white/10'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowNewDoubtModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingDoubt}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"
                >
                  {submittingDoubt ? 'Submitting...' : 'Post Doubt Discussion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
