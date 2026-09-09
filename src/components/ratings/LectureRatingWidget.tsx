import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { ratingsApi } from '../../lib/api.ts';
import { LectureRating } from '../../types.ts';

interface LectureRatingWidgetProps {
  moduleId: string;
  courseId: string;
  moduleTitle: string;
}

export const LectureRatingWidget: React.FC<LectureRatingWidgetProps> = ({
  moduleId,
  courseId,
  moduleTitle,
}) => {
  const [data, setData] = useState<LectureRating | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showReviews, setShowReviews] = useState(false);

  // Form states
  const [rating, setRating] = useState<number>(5);
  const [clarityRating, setClarityRating] = useState<number>(5);
  const [paceRating, setPaceRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const loadLectureStats = async () => {
    try {
      const res = await ratingsApi.getLectureRating(moduleId);
      setData(res);
      if (res.userRating) {
        setRating(res.userRating.rating);
        setClarityRating(res.userRating.clarity_rating || 5);
        setPaceRating(res.userRating.pace_rating || 5);
        setComment(res.userRating.comment || '');
      }
    } catch (err) {
      console.warn('Failed to fetch lecture ratings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLectureStats();
  }, [moduleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await ratingsApi.submitLectureRating(moduleId, {
        courseId,
        rating,
        clarityRating,
        paceRating,
        comment: comment.trim() || undefined,
      });
      setFeedbackMsg('Thank you! Lecture feedback saved.');
      setShowForm(false);
      loadLectureStats();
      setTimeout(() => setFeedbackMsg(''), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to submit lecture rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const avg = data?.avgRating || '4.8';
  const total = data?.totalReviews || 0;
  const clarity = data?.avgClarity || '4.8';
  const pace = data?.avgPace || '4.7';

  return (
    <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 font-bold font-mono">
            ★ {avg}
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <span>Lecture Rating & Feedback</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-mono">
                {total} {total === 1 ? 'review' : 'reviews'}
              </span>
            </div>
            <div className="text-[11px] text-white/50 mt-0.5">
              Clarity: <span className="text-white font-medium">{clarity}/5</span> • Pace:{' '}
              <span className="text-white font-medium">{pace}/5</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {data?.reviews && data.reviews.length > 0 && (
            <button
              type="button"
              onClick={() => setShowReviews(!showReviews)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <MessageSquare className="w-3 h-3" />
              <span>Reviews</span>
              {showReviews ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
          >
            <Star className="w-3.5 h-3.5 fill-amber-300" />
            <span>{data?.userRating ? 'Update Lecture Rating' : 'Rate this Lecture'}</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Review Form Drawer */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t border-white/10 space-y-4 animate-in fade-in">
          <div className="text-xs font-bold text-white">Your Evaluation for: {moduleTitle}</div>

          <div>
            <label className="block text-[11px] font-semibold text-white/70 mb-1.5">
              Overall Lecture Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-white/20'
                    }`}
                  />
                </button>
              ))}
              <span className="font-mono text-xs font-bold text-amber-300 ml-1">{rating}/5</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex justify-between text-white/70 mb-1 text-[11px]">
                <span>Clarity of Explanation</span>
                <span className="font-mono text-white font-bold">{clarityRating}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={clarityRating}
                onChange={(e) => setClarityRating(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-white/70 mb-1 text-[11px]">
                <span>Pace & Delivery</span>
                <span className="font-mono text-white font-bold">{paceRating}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={paceRating}
                onChange={(e) => setPaceRating(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-white/70 mb-1">
              Lecture Feedback / Comments (Optional)
            </label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What worked well in this lecture? Was any concept difficult to grasp?"
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-xl text-xs text-white/60 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      )}

      {/* Trainee Reviews List */}
      {showReviews && data?.reviews && data.reviews.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-2.5 animate-in fade-in">
          <div className="text-[11px] font-bold text-white/70 uppercase font-mono">
            Trainee Reviews for this Lesson ({data.reviews.length})
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {data.reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{rev.author_name}</span>
                  <div className="flex items-center gap-1 text-amber-400 text-[11px] font-mono">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{rev.rating}/5</span>
                  </div>
                </div>
                {rev.comment && <p className="text-[11px] text-white/70">{rev.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
