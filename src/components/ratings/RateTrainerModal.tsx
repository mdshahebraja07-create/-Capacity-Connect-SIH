import React, { useState } from 'react';
import { Star, X, CheckCircle2, MessageSquare, ShieldCheck, Award } from 'lucide-react';
import { ratingsApi } from '../../lib/api.ts';

interface RateTrainerModalProps {
  trainerId: string;
  trainerName: string;
  courseId?: string;
  courseTitle?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const RateTrainerModal: React.FC<RateTrainerModalProps> = ({
  trainerId,
  trainerName,
  courseId,
  courseTitle,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [communicationRating, setCommunicationRating] = useState<number>(5);
  const [knowledgeRating, setKnowledgeRating] = useState<number>(5);
  const [supportRating, setSupportRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      await ratingsApi.submitTrainerRating(trainerId, {
        rating,
        communicationRating,
        knowledgeRating,
        supportRating,
        comment: comment.trim() || undefined,
        courseId,
      });
      setSuccessMsg('Your feedback and rating have been recorded successfully!');
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit rating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0c0d12]/95 border border-white/15 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
              TRAINER EVALUATION
            </span>
            <h3 className="text-lg font-bold text-white mt-1">Rate Instructor: {trainerName}</h3>
            {courseTitle && (
              <p className="text-xs text-white/50">For course: {courseTitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMsg ? (
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
            <p className="font-bold text-sm">{successMsg}</p>
            <p className="text-xs text-emerald-300/70">Updating trainer performance score metrics...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            {/* Overall Rating (1 - 5 stars) */}
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-2">
                Overall Instructor Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1.5 focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-white/20'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono text-sm font-bold text-amber-300">
                  {rating} / 5
                </span>
              </div>
            </div>

            {/* Sub-criteria sliders */}
            <div className="space-y-3 pt-3 border-t border-white/10 text-xs">
              <div>
                <div className="flex justify-between text-white/70 mb-1">
                  <span>Communication & Clarity</span>
                  <span className="font-mono text-white font-bold">{communicationRating}/5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={communicationRating}
                  onChange={(e) => setCommunicationRating(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-white/70 mb-1">
                  <span>Subject Matter Depth & Expertise</span>
                  <span className="font-mono text-white font-bold">{knowledgeRating}/5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={knowledgeRating}
                  onChange={(e) => setKnowledgeRating(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-white/70 mb-1">
                  <span>Support & Doubt Responsiveness</span>
                  <span className="font-mono text-white font-bold">{supportRating}/5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={supportRating}
                  onChange={(e) => setSupportRating(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            {/* Written Review */}
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5">
                Detailed Feedback & Learning Experience (Optional)
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on the trainer's instructional quality, real-world case studies, and support..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-blue-400"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
