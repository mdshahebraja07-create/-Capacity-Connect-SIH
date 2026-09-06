import React from 'react';
import { X, Download, Play, FileText, Sparkles, Video, ExternalLink } from 'lucide-react';

interface ResourceViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: {
    id: string;
    title: string;
    description?: string;
    file_type?: string;
    file_name?: string;
    storage_path?: string;
    course_title?: string;
    trainer_name?: string;
    version?: number;
  } | null;
  onGenerateQuiz?: (resource: any) => void;
}

export const ResourceViewerModal: React.FC<ResourceViewerModalProps> = ({
  isOpen,
  onClose,
  resource,
  onGenerateQuiz,
}) => {
  if (!isOpen || !resource) return null;

  const fileType = (resource.file_type || '').toLowerCase();
  const isVideo = fileType === 'video' || (resource.file_name && /\.(mp4|webm|mov|mkv)$/i.test(resource.file_name));
  const isPdf = fileType === 'pdf' || (resource.file_name && /\.pdf$/i.test(resource.file_name));
  const fileUrl = resource.storage_path
    ? `/api/resources/file/${resource.storage_path.replace(/^\/uploads\//, '').replace(/^\/api\/resources\/file\//, '')}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${
              isVideo
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
            }`}>
              {isVideo ? <Video className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <span>{resource.title}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/70 font-mono uppercase">
                  {isVideo ? 'Video Lecture' : isPdf ? 'Notes PDF' : resource.file_type || 'Document'}
                </span>
              </h3>
              <p className="text-[11px] text-white/50">
                {resource.course_title ? `Course: ${resource.course_title} • ` : ''}
                {resource.trainer_name ? `Instructor: ${resource.trainer_name}` : ''}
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

        {/* Media Container */}
        <div className="p-6 overflow-y-auto space-y-4">
          {isVideo ? (
            <div className="w-full rounded-2xl overflow-hidden bg-black/60 border border-white/10 aspect-video flex items-center justify-center">
              <video
                controls
                className="w-full h-full max-h-[460px] object-contain"
                src={fileUrl}
              >
                Your browser does not support HTML5 video playback.
              </video>
            </div>
          ) : isPdf ? (
            <div className="space-y-3">
              <div className="w-full h-[460px] rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
                <iframe
                  src={`${fileUrl}#toolbar=0`}
                  title={resource.title}
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl border border-white/10 bg-white/5 text-center space-y-3">
              <FileText className="w-12 h-12 text-blue-400 mx-auto" />
              <div>
                <h4 className="font-bold text-white text-sm">{resource.file_name}</h4>
                <p className="text-xs text-white/60 mt-1">
                  Download this study resource or run the AI Quiz Generator.
                </p>
              </div>
            </div>
          )}

          {resource.description && (
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white/70 leading-relaxed">
              <span className="font-bold text-white block mb-1">Lecture Overview & Summary:</span>
              {resource.description}
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <a
              href={fileUrl}
              download={resource.file_name || resource.title}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download File
            </a>

            {onGenerateQuiz && (
              <button
                type="button"
                onClick={() => onGenerateQuiz(resource)}
                className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg shadow-blue-500/20"
              >
                <Sparkles className="w-3.5 h-3.5" /> Generate MCQ Quiz from this Material
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
