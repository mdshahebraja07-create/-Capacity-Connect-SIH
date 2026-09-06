import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  HelpCircle,
  Check,
  X,
  BookOpen,
  Award,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { assessmentsApi } from '../../lib/api.ts';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic?: string;
}

export interface QuizData {
  title: string;
  sourceType: 'pdf' | 'notes';
  sourceName?: string;
  summary: string;
  questions: QuizQuestion[];
  generatedBy: 'gemini_ai' | 'smart_extractor';
}

interface QuizGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCourseId?: string;
  defaultNotes?: string;
  onSaveAsAssessment?: (quiz: QuizData) => void;
}

const SAMPLE_NOTES = `Site Reliability Engineering (SRE) Core Principles:
1. Error Budgets: An Error Budget represents 100% minus the SLO (Service Level Objective). It defines the acceptable unreliability a system can tolerate. Product teams can spend this budget to ship new features faster.
2. Service Level Indicators (SLIs): Quantifiable metrics measuring service behavior in real-time, such as request latency, error rate, and system throughput.
3. Service Level Objectives (SLOs): Target reliability metrics agreed upon with stakeholders (e.g., 99.9% of HTTP requests respond in under 200ms).
4. Toil Reduction: Toil refers to repetitive, manual, non-creative operational work that scales linearly with service growth. SRE teams cap toil at a maximum of 50% of their engineering time, dedicating the remainder to engineering automation.
5. Blameless Postmortems: After an incident occurs, teams write blameless postmortems focusing on process and architectural improvements rather than individual punishment.`;

export const QuizGeneratorModal: React.FC<QuizGeneratorModalProps> = ({
  isOpen,
  onClose,
  defaultNotes = '',
  onSaveAsAssessment,
}) => {
  const [activeTab, setActiveTab] = useState<'pdf' | 'notes'>('pdf');
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState(defaultNotes);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [quizTitle, setQuizTitle] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizData | null>(null);

  // Active taking state
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!quizTitle) {
        setQuizTitle(`Quiz: ${selected.name.replace(/\.[^/.]+$/, '')}`);
      }
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      if (activeTab === 'pdf') {
        if (!file) {
          throw new Error('Please select a PDF or document file to upload.');
        }
        formData.append('file', file);
      } else {
        if (!notes.trim() || notes.trim().length < 20) {
          throw new Error('Please enter at least 20 characters of study notes or text.');
        }
        formData.append('notes', notes.trim());
      }

      formData.append('questionCount', questionCount.toString());
      formData.append('difficulty', difficulty);
      if (quizTitle.trim()) {
        formData.append('title', quizTitle.trim());
      }

      const res = await assessmentsApi.generateQuiz(formData);

      if (res.success && res.quiz) {
        setQuiz(res.quiz);
        setCurrentQuestionIdx(0);
        setUserAnswers({});
        setShowExplanation(false);
        setIsCompleted(false);
      } else {
        throw new Error('Could not generate quiz. Please check the document content.');
      }
    } catch (err: any) {
      setError(err.message || 'Quiz generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optIdx: number) => {
    if (showExplanation || isCompleted) return;
    setUserAnswers((prev) => ({ ...prev, [currentQuestionIdx]: optIdx }));
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (!quiz) return;
    if (currentQuestionIdx < quiz.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setShowExplanation(userAnswers[currentQuestionIdx + 1] !== undefined);
    } else {
      setIsCompleted(true);
      // Trigger celebratory confetti if score is >= 70%
      const correctCount = quiz.questions.reduce((acc, q, idx) => {
        return acc + (userAnswers[idx] === q.correctIndex ? 1 : 0);
      }, 0);
      const scorePct = Math.round((correctCount / quiz.questions.length) * 100);
      if (scorePct >= 70) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  };

  const handleResetQuiz = () => {
    setCurrentQuestionIdx(0);
    setUserAnswers({});
    setShowExplanation(false);
    setIsCompleted(false);
  };

  const handleStartNew = () => {
    setQuiz(null);
    setFile(null);
    setCurrentQuestionIdx(0);
    setUserAnswers({});
    setShowExplanation(false);
    setIsCompleted(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <span>AI MCQ Quiz Generator</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 font-mono">
                  PDF & Notes
                </span>
              </h3>
              <p className="text-[11px] text-white/50">
                Transform PDFs, study guides, and lecture transcripts into practice quizzes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/40 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* VIEW 1: Generator Form (when no quiz is active) */}
          {!quiz && (
            <form onSubmit={handleGenerate} className="space-y-5">
              {/* Tab Selector: Upload PDF vs Paste Notes */}
              <div className="flex p-1 bg-white/5 border border-white/10 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('pdf')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors ${
                    activeTab === 'pdf'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" /> Upload PDF Document
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('notes')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors ${
                    activeTab === 'notes'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Paste Notes / Transcript
                </button>
              </div>

              {/* Tab 1: PDF Upload */}
              {activeTab === 'pdf' ? (
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-white/70">
                    Upload Study Material (PDF or Text)
                  </label>
                  <div className="relative border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl p-6 text-center transition-colors bg-white/5">
                    <input
                      type="file"
                      accept=".pdf,.txt,.md"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                    />
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="p-3 rounded-full bg-white/10 text-blue-400">
                        <Upload className="w-6 h-6" />
                      </div>
                      {file ? (
                        <div className="text-center">
                          <p className="text-xs font-bold text-white">{file.name}</p>
                          <p className="text-[10px] text-white/40 font-mono">
                            {(file.size / 1024).toFixed(1)} KB • Ready for extraction
                          </p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <p className="text-xs text-white/80 font-medium">
                            Drag & drop your lecture notes or PDF here, or browse
                          </p>
                          <p className="text-[10px] text-white/40 mt-1">
                            Supports PDF, Markdown, and TXT files up to 25MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Tab 2: Paste Notes */
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-white/70">
                      Lecture Notes / Key Takeaways
                    </label>
                    <button
                      type="button"
                      onClick={() => setNotes(SAMPLE_NOTES)}
                      className="text-[11px] text-blue-400 hover:text-blue-300 underline font-medium flex items-center gap-1"
                    >
                      <Zap className="w-3 h-3" /> Load Sample SRE Notes
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Paste lecture notes, study summaries, bullet points, or transcript here..."
                    className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 font-mono leading-relaxed"
                  />
                  <div className="text-right text-[10px] text-white/40 font-mono">
                    {notes.length} characters
                  </div>
                </div>
              )}

              {/* Quiz Configuration Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-white/60 mb-1">
                    Quiz Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g., SRE Key Principles Quiz"
                    className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-white/60 mb-1">
                    Number of MCQ Questions
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value, 10))}
                    className="w-full p-2.5 bg-slate-800 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500/50"
                  >
                    <option value={3}>3 Questions (Quick check)</option>
                    <option value={5}>5 Questions (Standard)</option>
                    <option value={8}>8 Questions (Comprehensive)</option>
                    <option value={10}>10 Questions (Deep Evaluation)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-white/60 mb-1">
                    Target Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-800 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500/50"
                  >
                    <option value="EASY">Easy (Core Definitions)</option>
                    <option value="MEDIUM">Medium (Conceptual)</option>
                    <option value="HARD">Hard (Scenario Application)</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || (activeTab === 'pdf' ? !file : !notes.trim())}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing Material & Synthesizing MCQs...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Practice MCQ Quiz</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* VIEW 2: Active Taking Mode */}
          {quiz && !isCompleted && (
            <div className="space-y-5">
              {/* Header Info */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">{quiz.title}</h4>
                  <p className="text-[11px] text-white/50">
                    Question {currentQuestionIdx + 1} of {quiz.questions.length} •{' '}
                    <span className="font-mono text-blue-400">
                      {quiz.generatedBy === 'gemini_ai' ? 'Gemini AI Verified' : 'Synthesized Quiz'}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/10 text-white font-mono">
                    Score:{' '}
                    {
                      Object.entries(userAnswers).filter(
                        ([qIdx, ans]) => quiz.questions[parseInt(qIdx, 10)]?.correctIndex === ans
                      ).length
                    }{' '}
                    / {Object.keys(userAnswers).length}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{
                    width: `${((currentQuestionIdx + 1) / quiz.questions.length) * 100}%`,
                  }}
                />
              </div>

              {/* Current Question */}
              {(() => {
                const q = quiz.questions[currentQuestionIdx];
                const selectedOpt = userAnswers[currentQuestionIdx];
                const isAnswered = selectedOpt !== undefined;

                return (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="text-[10px] uppercase tracking-wider font-mono text-blue-400 font-bold mb-1">
                        Question {currentQuestionIdx + 1}
                      </div>
                      <p className="text-sm font-semibold text-white leading-relaxed">
                        {q.question}
                      </p>
                    </div>

                    {/* 4 Options */}
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = selectedOpt === optIdx;
                        const isCorrect = optIdx === q.correctIndex;

                        let btnStyle = 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10';

                        if (isAnswered) {
                          if (isCorrect) {
                            btnStyle = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300';
                          } else if (isChosen && !isCorrect) {
                            btnStyle = 'bg-rose-500/20 border-rose-500/50 text-rose-300';
                          } else {
                            btnStyle = 'bg-white/5 border-white/5 text-white/40 opacity-60';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectOption(optIdx)}
                            disabled={isAnswered}
                            className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold font-mono border border-white/20 bg-white/5 shrink-0">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span>{opt}</span>
                            </div>

                            {isAnswered && (
                              <div className="shrink-0">
                                {isCorrect ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                ) : isChosen ? (
                                  <XCircle className="w-4 h-4 text-rose-400" />
                                ) : null}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation Box */}
                    {isAnswered && (
                      <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs space-y-1 animate-in fade-in">
                        <div className="font-bold text-blue-300 flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5" /> Explanation
                        </div>
                        <p className="text-white/70 text-[11px] leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    )}

                    {/* Bottom Navigation */}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={handleStartNew}
                        className="text-xs text-white/50 hover:text-white flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Start Over
                      </button>

                      {isAnswered && (
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="py-2 px-4 bg-white text-slate-900 hover:bg-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md"
                        >
                          <span>
                            {currentQuestionIdx < quiz.questions.length - 1
                              ? 'Next Question'
                              : 'Finish Quiz'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* VIEW 3: Results Summary */}
          {quiz && isCompleted && (
            <div className="text-center space-y-5 py-2">
              {(() => {
                const total = quiz.questions.length;
                const correctCount = quiz.questions.reduce((acc, q, idx) => {
                  return acc + (userAnswers[idx] === q.correctIndex ? 1 : 0);
                }, 0);
                const scorePct = Math.round((correctCount / total) * 100);
                const passed = scorePct >= 70;

                return (
                  <div className="space-y-5">
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <div
                        className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center ${
                          passed
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        }`}
                      >
                        {passed ? <Award className="w-7 h-7" /> : <BookOpen className="w-7 h-7" />}
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-white">
                          {passed ? 'Great Job!' : 'Keep Practicing!'}
                        </h4>
                        <p className="text-xs text-white/60 mt-0.5">
                          You scored <span className="font-bold text-white font-mono">{scorePct}%</span> (
                          {correctCount} of {total} correct)
                        </p>
                      </div>

                      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden max-w-xs mx-auto">
                        <div
                          className={`h-full ${passed ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${scorePct}%` }}
                        />
                      </div>
                    </div>

                    {/* Review missed questions */}
                    <div className="text-left space-y-3 max-h-56 overflow-y-auto pr-1">
                      <div className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        Question Breakdown
                      </div>
                      {quiz.questions.map((q, idx) => {
                        const userAns = userAnswers[idx];
                        const isRight = userAns === q.correctIndex;

                        return (
                          <div
                            key={q.id}
                            className={`p-3 rounded-xl border text-xs ${
                              isRight
                                ? 'bg-emerald-500/5 border-emerald-500/20'
                                : 'bg-rose-500/5 border-rose-500/20'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-white">
                                {idx + 1}. {q.question}
                              </p>
                              {isRight ? (
                                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              ) : (
                                <X className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                              )}
                            </div>
                            <div className="mt-1.5 text-[11px] text-white/60">
                              Correct answer: <span className="text-white font-medium">{q.options[q.correctIndex]}</span>
                            </div>
                            <div className="text-[10px] text-white/40 mt-1 italic">
                              {q.explanation}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="w-full sm:flex-1 py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Retake This Quiz
                      </button>

                      <button
                        type="button"
                        onClick={handleStartNew}
                        className="w-full sm:flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-blue-500/20"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Generate Another Quiz
                      </button>

                      {onSaveAsAssessment && (
                        <button
                          type="button"
                          onClick={() => onSaveAsAssessment(quiz)}
                          className="w-full sm:flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-500/20"
                        >
                          <Award className="w-3.5 h-3.5" /> Save as Assessment
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
