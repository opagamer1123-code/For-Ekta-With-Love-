import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Film,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trash2,
  Save,
} from 'lucide-react';
import {
  TriundMediaData,
  fetchTriundMedia,
  captureVideoThumbnailBlob,
  uploadTriundVideoWithProgress,
  uploadTriundThumbnail,
  updateTriundCaption,
  deleteTriundVideo,
} from '../services/triundMedia';

interface TriundAdminUploadPanelProps {
  passcode?: string;
  onMediaUpdated?: (hasVideo: boolean, media: TriundMediaData) => void;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const TriundAdminUploadPanel: React.FC<TriundAdminUploadPanelProps> = ({
  passcode,
  onMediaUpdated,
}) => {
  const [hasVideo, setHasVideo] = useState(false);
  const [media, setMedia] = useState<TriundMediaData>({
    videoUrl: null,
    thumbnailUrl: null,
    caption: '',
    updatedAt: null,
  });
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);

  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [selectedThumbnail, setSelectedThumbnail] = useState<File | null>(null);
  const [captionDraft, setCaptionDraft] = useState('');

  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);
  const [isSavingCaption, setIsSavingCaption] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchTriundMedia().then((res) => {
      if (!mounted) return;
      setHasVideo(res.hasVideo);
      setMedia(res.media);
      setCaptionDraft(res.media.caption || '');
      setIsLoadingInitial(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleUploadVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVideo) {
      setFeedback({ type: 'error', message: 'Please choose your Triund video file first.' });
      return;
    }

    setFeedback(null);
    setIsUploadingVideo(true);
    setUploadProgress(2);

    try {
      // Use owner-chosen thumbnail or auto-extract a clean frame from the video
      let thumbToUpload: File | Blob | null = selectedThumbnail;
      if (!thumbToUpload) {
        thumbToUpload = await captureVideoThumbnailBlob(selectedVideo);
      }

      const result = await uploadTriundVideoWithProgress({
        videoFile: selectedVideo,
        thumbnailFile: thumbToUpload,
        caption: captionDraft.trim(),
        passcode,
        onProgress: (pct) => setUploadProgress(pct),
      });

      setHasVideo(result.hasVideo);
      setMedia(result.media);
      setCaptionDraft(result.media.caption || '');
      setSelectedVideo(null);
      setSelectedThumbnail(null);
      if (videoInputRef.current) videoInputRef.current.value = '';
      if (thumbInputRef.current) thumbInputRef.current.value = '';

      setFeedback({
        type: 'success',
        message: result.message || 'Triund video uploaded and saved persistently.',
      });
      onMediaUpdated?.(result.hasVideo, result.media);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Video upload failed. Please try again.',
      });
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleUploadStandaloneThumb = async (file: File) => {
    setFeedback(null);
    setIsUploadingThumb(true);
    try {
      const result = await uploadTriundThumbnail({ thumbnailFile: file, passcode });
      setHasVideo(result.hasVideo);
      setMedia(result.media);
      setFeedback({ type: 'success', message: 'Video thumbnail updated.' });
      onMediaUpdated?.(result.hasVideo, result.media);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Thumbnail upload failed.',
      });
    } finally {
      setIsUploadingThumb(false);
    }
  };

  const handleSaveCaption = async () => {
    setFeedback(null);
    setIsSavingCaption(true);
    try {
      const result = await updateTriundCaption({ caption: captionDraft.trim(), passcode });
      setHasVideo(result.hasVideo);
      setMedia(result.media);
      setCaptionDraft(result.media.caption || '');
      setFeedback({ type: 'success', message: 'Personal caption saved.' });
      onMediaUpdated?.(result.hasVideo, result.media);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not save caption.',
      });
    } finally {
      setIsSavingCaption(false);
    }
  };

  const handleDeleteVideo = async () => {
    setFeedback(null);
    setIsDeleting(true);
    try {
      const result = await deleteTriundVideo({ passcode });
      setHasVideo(false);
      setMedia(result.media);
      setConfirmRemove(false);
      setFeedback({
        type: 'success',
        message: result.message || 'Video removed. Page shows Video Coming Soon.',
      });
      onMediaUpdated?.(false, result.media);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not remove video.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoadingInitial) {
    return (
      <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#9A7866]">
        <Loader2 className="w-4 h-4 animate-spin text-[#A64D68]" />
        <span>Loading current Triund media status...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Current Status Card */}
      <div className="p-4 rounded-2xl bg-[#FFF8ED] border border-[#C7A66A]/35 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#693D50]">
            Triund Video Status
          </span>
          <span className="text-xs text-[#9A7866] font-medium">
            {hasVideo ? 'Published & Stored' : 'Showing “Video Coming Soon”'}
          </span>
        </div>

        {hasVideo && media.videoUrl ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3 min-w-0">
              {media.thumbnailUrl ? (
                <img
                  src={media.thumbnailUrl}
                  alt="Current Triund video thumbnail"
                  className="w-16 h-10 rounded-lg object-cover border border-[#C7A66A]/30 shrink-0"
                />
              ) : (
                <div className="w-16 h-10 rounded-lg bg-[#F8F0E5] border border-[#C7A66A]/35 text-[#A64D68] flex items-center justify-center shrink-0">
                  <Film className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0 text-xs">
                <p className="font-medium text-[#693D50] truncate">
                  {media.originalFilename || 'Triund Visit Video'}
                </p>
                <p className="text-[11px] text-[#9A7866] tabular-nums">
                  {formatFileSize(media.fileSize)}
                  {media.uploadedAt ? ` · Uploaded ${new Date(media.uploadedAt).toLocaleDateString()}` : ''}
                </p>
              </div>
            </div>

            {!confirmRemove ? (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Video</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDeleteVideo}
                  disabled={isDeleting}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? 'Removing...' : 'Confirm Remove'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#C7A66A]/30 text-xs text-[#693D50] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#9A7866] leading-relaxed">
            No video uploaded yet. Ekta currently sees the Himalayan “Video Coming Soon” placeholder above your original Hanuman Dada prayer PDF.
          </p>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Upload Video Form */}
      <form
        onSubmit={handleUploadVideo}
        className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F8DCE5] space-y-4"
      >
        <div>
          <h4 className="font-heading text-base font-semibold text-[#693D50]">
            {hasVideo ? 'Replace Triund Video' : 'Upload Your Triund Video'}
          </h4>
          <p className="text-xs text-[#9A7866] mt-0.5">
            Supports MP4, MOV, WebM, M4V, and OGG (up to 300 MB). A poster thumbnail is generated automatically if you don’t upload a custom one.
          </p>
        </div>

        {/* Video File Picker */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#693D50]">
            Video File
          </label>
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/ogg,.mp4,.mov,.webm,.m4v,.ogg"
            onChange={(e) => setSelectedVideo(e.target.files?.[0] || null)}
            disabled={isUploadingVideo}
            className="block w-full text-xs text-[#693D50] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#C7A66A]/40 file:text-xs file:font-medium file:bg-[#FFF8ED] file:text-[#693D50] hover:file:bg-[#F8F0E5] cursor-pointer"
          />
          {selectedVideo && (
            <p className="text-[11px] text-[#9A7866] tabular-nums">
              Selected: {selectedVideo.name} ({formatFileSize(selectedVideo.size)})
            </p>
          )}
        </div>

        {/* Optional Custom Thumbnail Picker */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#693D50]">
            Custom Video Thumbnail (Optional — JPG, PNG, or WebP)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={thumbInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setSelectedThumbnail(e.target.files?.[0] || null)}
              disabled={isUploadingVideo || isUploadingThumb}
              className="block flex-1 min-w-[200px] text-xs text-[#693D50] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#C7A66A]/40 file:text-xs file:font-medium file:bg-[#FFF8ED] file:text-[#693D50] hover:file:bg-[#F8F0E5] cursor-pointer"
            />
            {hasVideo && selectedThumbnail && !selectedVideo && (
              <button
                type="button"
                onClick={() => handleUploadStandaloneThumb(selectedThumbnail)}
                disabled={isUploadingThumb}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C7A66A]/50 bg-[#FFF8ED] hover:bg-[#F8F0E5] text-xs font-medium text-[#693D50] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isUploadingThumb ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-[#C7A66A]" />
                )}
                <span>Update Thumbnail Only</span>
              </button>
            )}
          </div>
        </div>

        {/* Upload Progress Bar */}
        {isUploadingVideo && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#693D50] tabular-nums">
              <span>Uploading video persistently...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F8F0E5] overflow-hidden">
              <div
                className="h-full bg-[#693D50] transition-all duration-200 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isUploadingVideo || !selectedVideo}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-xs font-medium transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
        >
          {isUploadingVideo ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Uploading ({uploadProgress}%)...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-[#E6C587]" />
              <span>{hasVideo ? 'Upload Replacement Video' : 'Upload Triund Video'}</span>
            </>
          )}
        </button>
      </form>

      {/* Personal Caption Editor */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F8DCE5] space-y-3">
        <div>
          <h4 className="font-heading text-base font-semibold text-[#693D50]">
            Personal Video Caption
          </h4>
          <p className="text-xs text-[#9A7866] mt-0.5">
            Displayed softly beneath your Triund video for Ekta (max 1000 characters).
          </p>
        </div>

        <textarea
          value={captionDraft}
          onChange={(e) => setCaptionDraft(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Example: Standing in the quiet mountain air at Triund, placing every silent prayer for you at Hanuman Dada's feet..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#C7A66A]/35 bg-[#FFFDF9] text-sm text-[#2B1D24] placeholder:text-[#9A7866]/65 focus:border-[#693D50] focus:outline-hidden resize-y"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#9A7866] tabular-nums">
            {captionDraft.length} / 1000
          </span>
          <button
            type="button"
            onClick={handleSaveCaption}
            disabled={isSavingCaption}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#F8F0E5] hover:bg-[#F4DDE1]/70 border border-[#C7A66A]/40 text-xs font-medium text-[#693D50] transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSavingCaption ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-[#C7A66A]" />
            )}
            <span>Save Caption</span>
          </button>
        </div>
      </div>
    </div>
  );
};
