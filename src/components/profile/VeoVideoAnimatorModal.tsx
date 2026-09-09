import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Video,
  Upload,
  Sparkles,
  Play,
  Download,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Film,
  Camera,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';
import { DigitalBadge, VeoGeneratedVideoItem } from '../../types.ts';
import { veoApi } from '../../lib/api.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

interface VeoVideoAnimatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  preloadedBadge?: DigitalBadge | null;
  onVideoCreated?: (video: VeoGeneratedVideoItem) => void;
}

export const VeoVideoAnimatorModal: React.FC<VeoVideoAnimatorModalProps> = ({
  isOpen,
  onClose,
  preloadedBadge,
  onVideoCreated,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [prompt, setPrompt] = useState<string>(
    'Animate this achievement emblem with smooth golden particle trails, dynamic lighting highlights, and celebratory cinematic depth.'
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [progressStage, setProgressStage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [generatedBlob, setGeneratedBlob] = useState<Blob | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // If a badge was passed in, render an SVG badge graphic as base64 or fallback
  useEffect(() => {
    if (preloadedBadge) {
      setImageFileName(`${preloadedBadge.title} Badge Art`);
      setPrompt(
        `Cinematic golden animation of the ${preloadedBadge.title} milestone badge with glowing particles, shimmering light reflections, and victory flares.`
      );
      // Generate an image representation of the badge
      createBadgeDataUrl(preloadedBadge).then((dataUrl) => {
        setSelectedImage(dataUrl);
      });
    }
  }, [preloadedBadge]);

  // Helper to convert badge into a canvas data URL
  const createBadgeDataUrl = async (badge: DigitalBadge): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve('');
        return;
      }

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 720, 720);
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(0.5, '#1e1b4b');
      bgGrad.addColorStop(1, '#020617');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 720, 720);

      // Outer radial glow
      const radialGrad = ctx.createRadialGradient(360, 360, 50, 360, 360, 300);
      radialGrad.addColorStop(0, 'rgba(234, 179, 8, 0.4)');
      radialGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radialGrad;
      ctx.fillRect(0, 0, 720, 720);

      // Golden Medallion Base
      ctx.save();
      ctx.beginPath();
      ctx.arc(360, 360, 180, 0, Math.PI * 2);
      const goldGrad = ctx.createLinearGradient(180, 180, 540, 540);
      goldGrad.addColorStop(0, '#fef08a');
      goldGrad.addColorStop(0.3, '#eab308');
      goldGrad.addColorStop(0.7, '#ca8a04');
      goldGrad.addColorStop(1, '#854d0e');
      ctx.fillStyle = goldGrad;
      ctx.shadowColor = 'rgba(234, 179, 8, 0.6)';
      ctx.shadowBlur = 30;
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#fef9c3';
      ctx.stroke();
      ctx.restore();

      // Inner Dark Shield
      ctx.beginPath();
      ctx.arc(360, 360, 150, 0, Math.PI * 2);
      ctx.fillStyle = '#090d16';
      ctx.fill();

      // Star emblem
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 110px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 360, 340);

      // Badge Title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(badge.title.slice(0, 24), 360, 440);

      // Tier label
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`CAPACITY CONNECT • ${badge.tier}`, 360, 475);

      resolve(canvas.toDataURL('image/png'));
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setError('Image file is too large. Please select an image under 15MB.');
      return;
    }

    setImageFileName(file.name);
    setError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setSelectedImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImageFileName(file.name);
      setError(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage) {
      setError('Please select or upload an image first.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setGeneratedBlob(null);

    try {
      // Step 1: Start operation
      setProgressStage('Connecting to Veo video generation engine (veo-3.1-fast-generate-preview)...');
      const startRes = await veoApi.generateVideo({
        imageBase64: selectedImage,
        prompt: prompt.trim(),
        aspectRatio,
      });

      const opName = startRes.operationName;
      if (!opName) {
        throw new Error('No operation identifier returned by Veo service.');
      }

      // Step 2: Poll operation status
      setProgressStage('Synthesizing motion frames & cinematic physics in Veo 3.1...');
      let isDone = false;
      let attempts = 0;
      const maxAttempts = 60; // 3 minutes maximum

      while (!isDone && attempts < maxAttempts) {
        attempts++;
        await new Promise((resolve) => setTimeout(resolve, 3000));

        if (attempts % 2 === 0) {
          setProgressStage(`Rendering video frames (${attempts * 4}% completed)...`);
        }

        const pollRes = await veoApi.checkStatus(opName);
        if (pollRes.error) {
          throw new Error(pollRes.error.message || 'Video generation failed in Veo.');
        }

        if (pollRes.done) {
          isDone = true;
          break;
        }
      }

      if (!isDone) {
        throw new Error('Video generation timed out. Please try again.');
      }

      // Step 3: Stream and download the video
      setProgressStage('Assembling final MP4 stream...');
      const videoBlob = await veoApi.downloadVideo(opName);
      setGeneratedBlob(videoBlob);

      const objectUrl = URL.createObjectURL(videoBlob);
      setGeneratedVideoUrl(objectUrl);
      setProgressStage('');

      const newVideoItem: VeoGeneratedVideoItem = {
        id: 'vid_' + Date.now(),
        videoUrl: objectUrl,
        prompt,
        aspectRatio,
        thumbnailUrl: selectedImage,
        badgeId: preloadedBadge?.id,
        badgeTitle: preloadedBadge?.title,
        createdAt: new Date().toISOString(),
      };

      if (onVideoCreated) {
        onVideoCreated(newVideoItem);
      }
    } catch (err: any) {
      console.error('Veo video generation error:', err);
      setError(err.message || 'Failed to generate video.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadMp4 = () => {
    if (!generatedVideoUrl) return;
    const a = document.createElement('a');
    a.href = generatedVideoUrl;
    a.download = `capacity_connect_veo_${Date.now()}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!isOpen) return null;

  return (
    <div
      id="veo-animator-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="veo-animator-modal-container"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
            : 'bg-[#0f1118] border-white/15 text-white shadow-black/70'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
                <Video className="w-4 h-4" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold">Animate Images into Video</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono">
                veo-3.1-fast-generate-preview
              </span>
            </div>
            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
              Transform achievement badges, milestone photos, or study snapshots into high-fidelity cinematic videos.
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isLight ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-700' : 'hover:bg-white/10 text-white/50 hover:text-white'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mt-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        <div className="mt-6 space-y-6">
          {/* Output Video Display (if generated) */}
          {generatedVideoUrl ? (
            <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-blue-950/40 to-slate-900/60 border border-blue-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-white">Veo Video Generated Successfully!</span>
                </div>
                <button
                  onClick={handleDownloadMp4}
                  className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1.5 shadow-md shadow-emerald-500/25 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download MP4</span>
                </button>
              </div>

              <div
                className={`relative rounded-xl overflow-hidden bg-black flex items-center justify-center mx-auto ${
                  aspectRatio === '9:16' ? 'max-w-xs aspect-[9/16]' : 'w-full aspect-[16/9]'
                }`}
              >
                <video
                  ref={videoRef}
                  src={generatedVideoUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-white/60">
                <span>Model: veo-3.1-fast-generate-preview</span>
                <span>Aspect Ratio: {aspectRatio}</span>
              </div>
            </div>
          ) : null}

          {/* Photo Upload & Preview Section */}
          <div className="space-y-2">
            <label className={`block text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-white/70'}`}>
              1. Select or Upload Image to Animate
            </label>

            {selectedImage ? (
              <div className="relative rounded-2xl border p-4 flex flex-col sm:flex-row items-center gap-4 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10">
                <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-black shrink-0 border border-white/20">
                  <img src={selectedImage} alt="Upload preview" className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 space-y-1 text-center sm:text-left">
                  <div className="text-xs font-bold truncate max-w-xs">{imageFileName || 'Selected Milestone Image'}</div>
                  <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                    Ready for motion animation. You can change the image or adjust the prompt below.
                  </p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className={`mt-2 px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                      isLight ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200' : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
                    }`}
                  >
                    Change Image
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
                  isLight
                    ? 'border-slate-300 hover:border-blue-500 hover:bg-blue-50/40 bg-slate-50'
                    : 'border-white/20 hover:border-blue-400 hover:bg-white/5 bg-white/[0.02]'
                }`}
              >
                <Upload className="w-8 h-8 mx-auto text-blue-500 mb-2" />
                <div className="text-xs font-bold">Click to upload photo or drag & drop</div>
                <p className={`text-[11px] mt-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                  PNG, JPG, WEBP up to 15MB. Badge art, completion selfies, certificates, or project mockups.
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>

          {/* Aspect Ratio Constraint: 16:9 or 9:16 */}
          <div className="space-y-2">
            <label className={`block text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-white/70'}`}>
              2. Aspect Ratio (Veo Specification)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAspectRatio('16:9')}
                className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  aspectRatio === '16:9'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-300 font-bold ring-2 ring-blue-500/30'
                    : isLight
                    ? 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    : 'border-white/10 hover:bg-white/5 text-white/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-4 border-2 border-current rounded-sm shrink-0" />
                  <div>
                    <div className="text-xs font-bold">16:9 Landscape</div>
                    <div className="text-[10px] opacity-70">Desktop, TV, Presentation</div>
                  </div>
                </div>
                {aspectRatio === '16:9' && <CheckCircle2 className="w-4 h-4 text-blue-500" />}
              </button>

              <button
                type="button"
                onClick={() => setAspectRatio('9:16')}
                className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  aspectRatio === '9:16'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-300 font-bold ring-2 ring-blue-500/30'
                    : isLight
                    ? 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    : 'border-white/10 hover:bg-white/5 text-white/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-6 border-2 border-current rounded-sm shrink-0" />
                  <div>
                    <div className="text-xs font-bold">9:16 Portrait</div>
                    <div className="text-[10px] opacity-70">Mobile Reel, Stories, Shorts</div>
                  </div>
                </div>
                {aspectRatio === '9:16' && <CheckCircle2 className="w-4 h-4 text-blue-500" />}
              </button>
            </div>
          </div>

          {/* Animation Motion Prompt */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className={`block text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-white/70'}`}>
                3. Motion & Cinematic Prompt
              </label>
              <span className={`text-[11px] ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                {prompt.length} chars
              </span>
            </div>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the desired camera movement, lighting flare, floating particles, or celebration..."
              className={`w-full px-4 py-3 rounded-2xl text-xs border focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  : 'bg-white/5 border-white/10 text-white placeholder:text-white/30'
              }`}
            />

            {/* Quick Prompt Presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  setPrompt(
                    'Animate with slow-motion golden particles, volumetric light rays, and celebratory fireworks reflection.'
                  )
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' : 'bg-white/5 hover:bg-white/10 text-white/70 border-white/10'
                }`}
              >
                ✨ Golden Confetti & Light
              </button>
              <button
                type="button"
                onClick={() =>
                  setPrompt(
                    'A majestic 3D slow camera rotation around the emblem with neon cyberpunk rims and floating cyber particles.'
                  )
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' : 'bg-white/5 hover:bg-white/10 text-white/70 border-white/10'
                }`}
              >
                🪐 3D Holographic Orbit
              </button>
              <button
                type="button"
                onClick={() =>
                  setPrompt(
                    'Dramatic cinematic zoom with golden energy flares and pulsating aura celebrating achievement victory.'
                  )
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' : 'bg-white/5 hover:bg-white/10 text-white/70 border-white/10'
                }`}
              >
                ⚡ Victory Zoom Flare
              </button>
            </div>
          </div>

          {/* Progress / Status Indicator */}
          {isGenerating && (
            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-300 text-xs space-y-2 animate-pulse">
              <div className="flex items-center gap-2 font-bold">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Veo Generation in Progress...</span>
              </div>
              <p className="text-[11px] opacity-80">{progressStage || 'Initializing generation...'}</p>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                isLight ? 'hover:bg-slate-100 text-slate-600 border-slate-200' : 'hover:bg-white/10 text-white/60 border-white/10'
              }`}
            >
              Cancel
            </button>

            <button
              id="start-veo-generate-btn"
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating || !selectedImage}
              className="px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating Video...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  <span>Generate Video (Veo)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
