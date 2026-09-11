import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  Clock,
  Award,
  Layers,
  HelpCircle,
  X,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { Course, SmartQuestionReviewItem, SmartQuestionType, AssessmentType } from '../../types.ts';
import { assessmentsApi } from '../../lib/api.ts';

interface AiQuestionGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  onSuccess?: () => void;
}

export const AiQuestionGeneratorModal: React.FC<AiQuestionGeneratorModalProps> = ({
  isOpen,
  onClose,
  courses,
  onSuccess,
}) => {
  const [step, setStep] = useState<'CONFIG' | 'REVIEW'>('CONFIG');
  const [topic, setTopic] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [difficulty, setDifficulty] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('INTERMEDIATE');
  const [questionCount, setQuestionCount] = useState(5);
  const [includeMcq, setIncludeMcq] = useState(true);
  const [includeTrueFalse, setIncludeTrueFalse] = useState(true);
  const [includeFillBlank, setIncludeFillBlank] = useState(true);
  const [contextNotes, setContextNotes] = useState('');

  // Assessment Settings
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [assessmentType, setAssessmentType] = useState<AssessmentType>('STANDALONE');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [passPercentage, setPassPercentage] = useState(70);
  const [maxAttempts, setMaxAttempts] = useState(3);

  // Questions state for review & edit
  const [questions, setQuestions] = useState<SmartQuestionReviewItem[]>([]);
  const [activeEditingIndex, setActiveEditingIndex] = useState<number | null>(null);

  // Async states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCourseChange = (courseId: string) => {
    setSelectedCourseId(courseId);
    const found = courses.find((c) => c.id === courseId);
    if (found) {
      if (!topic) setTopic(found.title);
      if (!assessmentTitle) setAssessmentTitle(`${found.title} - Mastery Assessment`);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please provide a topic or select a course.');
      return;
    }

    const types: SmartQuestionType[] = [];
    if (includeMcq) types.push('MCQ');
    if (includeTrueFalse) types.push('TRUE_FALSE');
    if (includeFillBlank) types.push('FILL_BLANK');

    if (types.length === 0) {
      setError('Please select at least one question type.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const courseMatch = courses.find((c) => c.id === selectedCourseId);
      const res = await assessmentsApi.aiGenerateQuestions({
        topic: topic.trim(),
        courseTitle: courseMatch?.title,
        difficulty,
        questionCount,
        types,
        contextNotes: contextNotes.trim() || undefined,
      });

      if (res.questions && res.questions.length > 0) {
        setQuestions(res.questions);
        if (!assessmentTitle) {
          setAssessmentTitle(`${topic.trim()} Comprehensive Evaluation`);
        }
        setStep('REVIEW');
      } else {
        setError('No questions generated. Please try again with a more specific topic.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate questions.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuestionTextChange = (index: number, text: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], questionText: text };
      return updated;
    });
  };

  const handleOptionChange = (qIndex: number, optIndex: number, val: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const newOpts = [...updated[qIndex].options];
      newOpts[optIndex] = val;
      updated[qIndex] = { ...updated[qIndex], options: newOpts };
      return updated;
    });
  };

  const handleCorrectChoiceChange = (qIndex: number, optIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[qIndex] = { ...updated[qIndex], correctIndex: optIndex };
      return updated;
    });
  };

  const handleFillBlankAnswerChange = (qIndex: number, val: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[qIndex] = { ...updated[qIndex], fillBlankAnswer: val };
      return updated;
    });
  };

  const handleExplanationChange = (qIndex: number, val: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[qIndex] = { ...updated[qIndex], explanation: val };
      return updated;
    });
  };

  const handleRemoveQuestion = (qIndex: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== qIndex));
  };

  const handleAddNewQuestion = () => {
    const newQ: SmartQuestionReviewItem = {
      id: `manual_${Date.now()}`,
      type: 'MCQ',
      questionText: 'Enter your question text here...',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      explanation: 'Explanation of correct answer.',
      points: 10,
      topic: topic || 'General',
    };
    setQuestions((prev) => [...prev, newQ]);
    setActiveEditingIndex(questions.length);
  };

  const handlePublish = async () => {
    if (!assessmentTitle.trim()) {
      setError('Please provide an assessment title.');
      return;
    }

    if (questions.length === 0) {
      setError('You need at least one question to publish.');
      return;
    }

    setIsPublishing(true);
    setError(null);

    try {
      await assessmentsApi.publishReviewed({
        courseId: selectedCourseId || (courses[0]?.id ?? ''),
        title: assessmentTitle.trim(),
        description: `Curated AI assessment focusing on ${topic} (${difficulty.toLowerCase()} difficulty).`,
        type: assessmentType,
        timeLimitMinutes,
        passPercentage,
        maxAttempts,
        questions,
      });

      setSuccessMessage('Assessment published successfully! Trainees can now access this test.');
      if (onSuccess) onSuccess();
      setTimeout(() => {
        onClose();
      }, 1400);
    } catch (err: any) {
      setError(err.message || 'Failed to publish assessment.');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div id="ai-question-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div
        id="ai-question-modal-card"
        className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                AI Question Generator & Smart Review
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                  Trainer Studio
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Generate tailored question banks (MCQ, True/False, Fill in Blanks), review and edit, then publish.
              </p>
            </div>
          </div>
          <button
            id="btn-close-ai-modal"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setStep('CONFIG')}
              className={`flex items-center gap-2 font-medium ${
                step === 'CONFIG'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                step === 'CONFIG' ? 'bg-amber-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
              }`}>1</span>
              Configure & Prompt AI
            </button>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <button
              onClick={() => questions.length > 0 && setStep('REVIEW')}
              disabled={questions.length === 0}
              className={`flex items-center gap-2 font-medium ${
                step === 'REVIEW'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                  : 'text-slate-400 cursor-not-allowed'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                step === 'REVIEW' ? 'bg-amber-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
              }`}>2</span>
              Review, Edit & Publish ({questions.length} questions)
            </button>
          </div>
          {questions.length > 0 && (
            <span className="text-slate-500 font-medium">
              Total Points: {questions.reduce((acc, q) => acc + (q.points || 10), 0)} pts
            </span>
          )}
        </div>

        {/* Error / Success Notifications */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {step === 'CONFIG' ? (
            <div className="space-y-5">
              {/* Linked Course */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Course (Optional)
                </label>
                <select
                  id="select-course-target"
                  value={selectedCourseId}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="">-- Standalone Assessment (No specific course) --</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title} ({course.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Topic & Syllabus */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Core Topic / Concept to Evaluate *
                </label>
                <input
                  id="input-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Distributed Consensus, Kubernetes Ingress, OAuth2 Flow"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              {/* Question Types checkboxes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Allowed Question Formats
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    includeMcq
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850'
                  }`}>
                    <input
                      type="checkbox"
                      checked={includeMcq}
                      onChange={(e) => setIncludeMcq(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Multiple Choice (MCQ)</p>
                      <p className="text-[11px] text-slate-500">4 options with 1 verified answer</p>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    includeTrueFalse
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850'
                  }`}>
                    <input
                      type="checkbox"
                      checked={includeTrueFalse}
                      onChange={(e) => setIncludeTrueFalse(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">True / False</p>
                      <p className="text-[11px] text-slate-500">Fast diagnostic checks</p>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    includeFillBlank
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850'
                  }`}>
                    <input
                      type="checkbox"
                      checked={includeFillBlank}
                      onChange={(e) => setIncludeFillBlank(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Fill in the Blanks</p>
                      <p className="text-[11px] text-slate-500">Exact term precision recall</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Difficulty & Count */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Target Difficulty
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficulty(diff)}
                        className={`py-2 text-xs font-medium rounded-xl border transition ${
                          difficulty === diff
                            ? 'border-amber-500 bg-amber-500 text-white font-semibold shadow-sm'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {diff.charAt(0) + diff.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Question Count: <span className="text-amber-600 dark:text-amber-400 font-bold">{questionCount}</span>
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 mt-2"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>2 (Micro)</span>
                    <span>5 (Standard)</span>
                    <span>10 (Comprehensive)</span>
                  </div>
                </div>
              </div>

              {/* Context Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Instructor Guidance / Specific Reference Text (Optional)
                </label>
                <textarea
                  rows={3}
                  value={contextNotes}
                  onChange={(e) => setContextNotes(e.target.value)}
                  placeholder="Paste specific lecture points, code snippets, or architectural constraints you want the AI to formulate questions from..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>
            </div>
          ) : (
            /* REVIEW & EDIT STEP */
            <div className="space-y-6">
              {/* Assessment Settings Bar */}
              <div className="p-4 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Assessment Title
                    </label>
                    <input
                      type="text"
                      value={assessmentTitle}
                      onChange={(e) => setAssessmentTitle(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Assessment Role
                    </label>
                    <select
                      value={assessmentType}
                      onChange={(e) => setAssessmentType(e.target.value as AssessmentType)}
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none"
                    >
                      <option value="STANDALONE">Standalone Smart Test</option>
                      <option value="PRE_TEST">Pre-Course Diagnostic</option>
                      <option value="POST_TEST">Post-Course Verification</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1 border-t border-slate-200 dark:border-slate-750">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <div>
                      <p className="text-[10px] text-slate-500">Time Limit</p>
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={timeLimitMinutes}
                        onChange={(e) => setTimeLimitMinutes(parseInt(e.target.value, 10) || 15)}
                        className="w-16 px-1.5 py-0.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded"
                      />{' '}
                      <span className="text-[10px] text-slate-500">mins</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-500" />
                    <div>
                      <p className="text-[10px] text-slate-500">Passing Score</p>
                      <input
                        type="number"
                        min={40}
                        max={100}
                        value={passPercentage}
                        onChange={(e) => setPassPercentage(parseInt(e.target.value, 10) || 70)}
                        className="w-14 px-1.5 py-0.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded"
                      />{' '}
                      <span className="text-[10px] text-slate-500">%</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-500" />
                    <div>
                      <p className="text-[10px] text-slate-500">Max Attempts</p>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={maxAttempts}
                        onChange={(e) => setMaxAttempts(parseInt(e.target.value, 10) || 3)}
                        className="w-12 px-1.5 py-0.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Questions List for Review & Edit */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    Generated Questions ({questions.length})
                  </h3>
                  <button
                    onClick={handleAddNewQuestion}
                    className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Question Manually
                  </button>
                </div>

                {questions.map((q, qIndex) => {
                  const isEditing = activeEditingIndex === qIndex;

                  return (
                    <div
                      key={q.id || qIndex}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 shadow-sm transition hover:border-slate-300 dark:hover:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs font-bold">
                            {qIndex + 1}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            q.type === 'MCQ'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                              : q.type === 'TRUE_FALSE'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          }`}>
                            {q.type === 'MCQ' ? 'Multiple Choice' : q.type === 'TRUE_FALSE' ? 'True / False' : 'Fill in Blank'}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {q.points || 10} pts
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setActiveEditingIndex(isEditing ? null : qIndex)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Toggle edit mode"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleRemoveQuestion(qIndex)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/20"
                            title="Delete question"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Question Text */}
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={q.questionText}
                          onChange={(e) => handleQuestionTextChange(qIndex, e.target.value)}
                          className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none mb-3 font-medium"
                        />
                      ) : (
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                          {q.questionText}
                        </p>
                      )}

                      {/* Options / Answer Review */}
                      {q.type === 'FILL_BLANK' ? (
                        <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-lg border border-emerald-100 dark:border-emerald-900/50 mb-2">
                          <label className="block text-[10px] font-bold text-emerald-800 dark:text-emerald-300 mb-1 uppercase tracking-wider">
                            Correct Expected Answer:
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={q.fillBlankAnswer || ''}
                              onChange={(e) => handleFillBlankAnswerChange(qIndex, e.target.value)}
                              className="w-full px-2 py-1 text-xs bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 rounded outline-none font-bold text-emerald-900 dark:text-emerald-200"
                            />
                          ) : (
                            <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                              "{q.fillBlankAnswer || q.options?.[0] || 'Answer'}"
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5 mb-3">
                          {q.options.map((opt, optIndex) => {
                            const isCorrect = (q.correctIndex || 0) === optIndex;
                            return (
                              <div
                                key={optIndex}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs transition ${
                                  isCorrect
                                    ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-medium'
                                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`correct_choice_${qIndex}`}
                                  checked={isCorrect}
                                  onChange={() => handleCorrectChoiceChange(qIndex, optIndex)}
                                  className="accent-emerald-600"
                                />
                                {isEditing ? (
                                  <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => handleOptionChange(qIndex, optIndex, e.target.value)}
                                    className="flex-1 px-2 py-0.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none"
                                  />
                                ) : (
                                  <span className="flex-1">{opt}</span>
                                )}
                                {isCorrect && (
                                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                    CORRECT CHOICE
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Explanation */}
                      {isEditing ? (
                        <div className="mt-2">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Explanation:
                          </label>
                          <input
                            type="text"
                            value={q.explanation || ''}
                            onChange={(e) => handleExplanationChange(qIndex, e.target.value)}
                            className="w-full px-2 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none text-slate-600 dark:text-slate-300"
                          />
                        </div>
                      ) : (
                        q.explanation && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic flex items-center gap-1.5">
                            <HelpCircle className="w-3 h-3 text-slate-400 flex-shrink-0" />
                            {q.explanation}
                          </p>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
          {step === 'CONFIG' ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 transition"
              >
                Cancel
              </button>

              <button
                id="btn-generate-ai-questions"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-md hover:shadow-lg transition disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {isGenerating ? 'Generating with Gemini AI...' : 'Generate Questions for Review'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep('CONFIG')}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 transition"
              >
                Back to Settings
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddNewQuestion}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  + Add Question
                </button>

                <button
                  id="btn-publish-assessment"
                  onClick={handlePublish}
                  disabled={isPublishing || questions.length === 0}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  {isPublishing ? 'Publishing Assessment...' : 'Publish Assessment'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
