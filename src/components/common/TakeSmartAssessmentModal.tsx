import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Assessment, AssessmentQuestion } from '../../types.ts';
import { assessmentsApi } from '../../lib/api.ts';

interface TakeSmartAssessmentModalProps {
  assessment: Assessment;
  isOpen: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

export const TakeSmartAssessmentModal: React.FC<TakeSmartAssessmentModalProps> = ({
  assessment,
  isOpen,
  onClose,
  onSubmitted,
}) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [startedAt] = useState<string>(new Date().toISOString());
  const [secondsRemaining, setSecondsRemaining] = useState<number>(
    (assessment.time_limit_minutes || 15) * 60
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const questions: AssessmentQuestion[] = assessment.questions || [];
  const currentQ = questions[currentQuestionIdx];

  // Live Countdown Timer for Timed Test
  useEffect(() => {
    if (!isOpen || result) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true); // Auto-submit on time expired
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, result]);

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  const isLowTime = secondsRemaining < 120; // less than 2 minutes

  // Determine question format
  const detectQuestionType = (q: AssessmentQuestion): 'MCQ' | 'TRUE_FALSE' | 'FILL_BLANK' => {
    if (!q.options || q.options.length === 0) return 'FILL_BLANK';
    if (
      q.options.length === 2 &&
      q.options.some((o) => o.option_text.toLowerCase() === 'true') &&
      q.options.some((o) => o.option_text.toLowerCase() === 'false')
    ) {
      return 'TRUE_FALSE';
    }
    if (q.questionText.includes('_____') && q.options.length <= 2) {
      return 'FILL_BLANK';
    }
    return 'MCQ';
  };

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleTextAnswer = (questionId: string, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }));
  };

  const handleSubmit = async (isAutoExpire = false) => {
    if (isSubmitting || result) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await assessmentsApi.submit(assessment.id, answers, startedAt);
      setResult(res.result);
      if (onSubmitted) onSubmitted();
    } catch (err: any) {
      setError(err.message || 'Failed to grade assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).filter((k) => answers[k] && answers[k].trim() !== '').length;

  return (
    <div id="smart-assessment-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div
        id="smart-assessment-dialog"
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header with Title and Live Timer */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                {assessment.title}
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                  {assessment.type.replace('_', ' ')}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Passing threshold: {assessment.pass_percentage}% • {questions.length} Questions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!result && (
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold font-mono transition ${
                isLowTime
                  ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}>
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Question Progress Bar */}
        {!result && questions.length > 0 && (
          <div className="px-6 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-400">
              Question {currentQuestionIdx + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-[11px]">
                {answeredCount} of {questions.length} answered
              </span>
              <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all"
                  style={{ width: `${(answeredCount / questions.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            /* SCORE & FEEDBACK SUMMARY VIEW */
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className={`p-6 rounded-2xl border text-center ${
                result.isPassed
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              }`}>
                <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-3 bg-white/80 dark:bg-slate-900/80 shadow-md">
                  {result.isPassed ? (
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="w-10 h-10 text-amber-600 dark:text-amber-400" />
                  )}
                </div>

                <h3 className="text-2xl font-black mb-1">
                  {result.isPassed ? 'Assessment Passed!' : 'Requires Review'}
                </h3>
                <p className="text-sm opacity-90 max-w-md mx-auto mb-4">
                  {result.isPassed
                    ? `Congratulations! You scored ${result.scorePercentage}% which surpasses the passing standard (${result.passPercentage}%).`
                    : `You scored ${result.scorePercentage}%. The passing threshold is ${result.passPercentage}%. You have attempts remaining.`}
                </p>

                <div className="inline-flex items-center gap-4 bg-white/60 dark:bg-slate-900/60 px-5 py-2.5 rounded-xl border border-current/20 text-xs font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500" />
                    +{result.isPassed ? '100' : '25'} XP Earned
                  </span>
                  <span>•</span>
                  <span>
                    {result.correctCount} / {result.totalQuestions} Correct
                  </span>
                </div>
              </div>

              {/* Question Feedback Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Detailed Answer Review
                </h4>

                {result.feedbackDetails?.map((fb: any, idx: number) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-xs ${
                      fb.isCorrect
                        ? 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-950/10'
                        : 'border-rose-200 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        Q{idx + 1}: {fb.questionText}
                      </p>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex-shrink-0 ${
                        fb.isCorrect
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                      }`}>
                        {fb.isCorrect ? 'CORRECT' : 'INCORRECT'}
                      </span>
                    </div>

                    {!fb.isCorrect && fb.correctOptionText && (
                      <p className="text-slate-600 dark:text-slate-400 mb-1">
                        Expected Answer:{' '}
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {fb.correctOptionText}
                        </span>
                      </p>
                    )}

                    {fb.explanation && (
                      <p className="text-slate-500 dark:text-slate-400 italic text-[11px] pt-1 border-t border-slate-200/40 dark:border-slate-800/40">
                        {fb.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : currentQ ? (
            /* ACTIVE QUESTION VIEW */
            <div className="space-y-5">
              {/* Question Banner */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-750 text-slate-700 dark:text-slate-300">
                    {detectQuestionType(currentQ) === 'MCQ'
                      ? 'Multiple Choice'
                      : detectQuestionType(currentQ) === 'TRUE_FALSE'
                      ? 'True or False'
                      : 'Fill in the Blank'}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {currentQ.points || 10} Points
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {currentQ.questionText}
                </h3>
              </div>

              {/* Render based on Question Type */}
              {detectQuestionType(currentQ) === 'FILL_BLANK' ? (
                /* Fill in the Blank Input */
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 space-y-3">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Type your answer below:
                  </label>
                  <input
                    type="text"
                    value={answers[currentQ.id] || ''}
                    onChange={(e) => handleTextAnswer(currentQ.id, e.target.value)}
                    placeholder="Enter the exact technical keyword or phrase..."
                    className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none font-medium"
                    autoFocus
                  />
                  <p className="text-[11px] text-slate-500">
                    Case-insensitive string evaluation. Ensure correct spelling.
                  </p>
                </div>
              ) : detectQuestionType(currentQ) === 'TRUE_FALSE' ? (
                /* True / False Dual Pill Buttons */
                <div className="grid grid-cols-2 gap-4">
                  {currentQ.options?.map((opt) => {
                    const isSelected = answers[currentQ.id] === opt.id;
                    const isTrue = opt.option_text.toLowerCase() === 'true';

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(currentQ.id, opt.id)}
                        className={`p-5 rounded-2xl border-2 font-bold text-base transition flex flex-col items-center justify-center gap-2 ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 shadow-md'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="text-xl">{isTrue ? '✓' : '✗'}</span>
                        <span>{opt.option_text}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* MCQ Radio Options */
                <div className="space-y-3">
                  {currentQ.options?.map((opt, optIdx) => {
                    const isSelected = answers[currentQ.id] === opt.id;
                    const letters = ['A', 'B', 'C', 'D', 'E'];

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(currentQ.id, opt.id)}
                        className={`w-full text-left p-4 rounded-xl border text-xs font-medium transition flex items-start gap-3 ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] flex-shrink-0 ${
                          isSelected
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {letters[optIdx] || optIdx + 1}
                        </span>
                        <span className="flex-1 mt-0.5">{opt.option_text}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-xs">
              No questions found for this assessment.
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
          {result ? (
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 text-white dark:text-slate-900 text-xs font-bold transition shadow-sm"
            >
              Close & Return to Dashboard
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setCurrentQuestionIdx((prev) => Math.max(prev - 1, 0))}
                disabled={currentQuestionIdx === 0}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="flex items-center gap-2">
                {currentQuestionIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentQuestionIdx((prev) => prev + 1)}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 text-white dark:text-slate-900 text-xs font-bold transition shadow-sm"
                  >
                    Next Question
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSubmit(false)}
                    disabled={isSubmitting}
                    className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isSubmitting ? 'Grading Answers...' : 'Submit Assessment'}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
