import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export const TRIUND_PDF_URL = '/assets/aistudio/A_Prayer_to_Hanuman_Dada__1__943e48a6.pdf';
export const TRIUND_PDF_TITLE = 'A Prayer to Hanuman Dada';

export interface TriundMediaData {
  videoUrl: string | null;
  thumbnailUrl: string | null;
  caption: string;
  mimeType?: string;
  fileSize?: number;
  originalFilename?: string;
  uploadedAt?: string;
  updatedAt: string | null;
}

export interface TriundMediaResponse {
  success: boolean;
  hasVideo: boolean;
  media: TriundMediaData;
  message?: string;
  error?: string;
}

const OWNER_EMAILS = new Set(['arforecovery07@gmail.com', 'opagamer1123@gmail.com']);

async function getAdminAuthHeaders(passcode?: string): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};

  try {
    const user = auth.currentUser;
    if (user && user.email && OWNER_EMAILS.has(user.email.toLowerCase())) {
      const idToken = await user.getIdToken();
      if (idToken) {
        headers['Authorization'] = `Bearer ${idToken}`;
      }
    }
  } catch {
    // Fallback to passcode header if Firebase ID token is unavailable
  }

  const resolvedPasscode =
    passcode?.trim() ||
    (typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem('owner_dashboard_passcode')?.trim() || ''
      : '');

  if (resolvedPasscode) {
    headers['x-owner-key'] = resolvedPasscode;
  }

  return headers;
}

/**
 * Optionally mirrors Triund media metadata into Firestore /triund_media/featured
 * when signed in as a verified owner admin. Fails gracefully without blocking server persistence.
 */
async function syncTriundMetadataToFirestore(media: TriundMediaData): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user || !user.emailVerified || !user.email || !OWNER_EMAILS.has(user.email.toLowerCase())) {
      return;
    }

    const payload: Record<string, string | number> = {
      updatedAt: media.updatedAt || new Date().toISOString(),
    };
    if (media.videoUrl) payload.videoUrl = media.videoUrl.slice(0, 512);
    if (media.thumbnailUrl) payload.thumbnailUrl = media.thumbnailUrl.slice(0, 512);
    if (media.caption) payload.caption = media.caption.slice(0, 1000);
    if (media.mimeType) payload.mimeType = media.mimeType.slice(0, 128);
    if (typeof media.fileSize === 'number') payload.fileSize = media.fileSize;
    if (media.originalFilename) payload.originalFilename = media.originalFilename.slice(0, 256);
    if (media.uploadedAt) payload.uploadedAt = media.uploadedAt.slice(0, 64);

    await setDoc(doc(db, 'triund_media', 'featured'), payload);
  } catch {
    // Server disk metadata remains authoritative if Firestore rules are pending deployment
  }
}

export async function fetchTriundMedia(): Promise<TriundMediaResponse> {
  try {
    const res = await fetch('/api/triund/media', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Could not load Triund media');
    }
    const data = (await res.json()) as TriundMediaResponse;
    return data;
  } catch {
    return {
      success: false,
      hasVideo: false,
      media: {
        videoUrl: null,
        thumbnailUrl: null,
        caption: '',
        updatedAt: null,
      },
    };
  }
}

/**
 * Extracts a crisp JPEG poster thumbnail frame directly from a local video File
 * before uploading, so every uploaded Triund video has a real thumbnail immediately.
 */
export function captureVideoThumbnailBlob(videoFile: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(videoFile);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = objectUrl;

    let settled = false;
    const finish = (blob: Blob | null) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      resolve(blob);
    };

    const timeout = window.setTimeout(() => finish(null), 7000);

    video.onloadedmetadata = () => {
      const targetTime =
        Number.isFinite(video.duration) && video.duration > 1.5
          ? Math.min(1.5, video.duration * 0.2)
          : 0.1;
      try {
        video.currentTime = targetTime;
      } catch {
        window.clearTimeout(timeout);
        finish(null);
      }
    };

    video.onseeked = () => {
      try {
        const vw = video.videoWidth || 1280;
        const vh = video.videoHeight || 720;
        const maxWidth = 1280;
        const scale = vw > maxWidth ? maxWidth / vw : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vw * scale);
        canvas.height = Math.round(vh * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          window.clearTimeout(timeout);
          finish(null);
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            window.clearTimeout(timeout);
            finish(blob);
          },
          'image/jpeg',
          0.86
        );
      } catch {
        window.clearTimeout(timeout);
        finish(null);
      }
    };

    video.onerror = () => {
      window.clearTimeout(timeout);
      finish(null);
    };
  });
}

export async function uploadTriundVideoWithProgress(params: {
  videoFile: File;
  thumbnailFile?: File | Blob | null;
  caption?: string;
  passcode?: string;
  onProgress?: (percent: number) => void;
}): Promise<TriundMediaResponse> {
  const headers = await getAdminAuthHeaders(params.passcode);
  const formData = new FormData();
  formData.append('video', params.videoFile, params.videoFile.name);

  if (params.thumbnailFile) {
    const thumbName =
      params.thumbnailFile instanceof File ? params.thumbnailFile.name : 'triund-poster.jpg';
    formData.append('thumbnail', params.thumbnailFile, thumbName);
  }

  if (typeof params.caption === 'string') {
    formData.append('caption', params.caption);
  }

  const response = await new Promise<TriundMediaResponse>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/triund/upload-video');

    Object.entries(headers).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && params.onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText) as TriundMediaResponse;
        if (xhr.status >= 200 && xhr.status < 300 && parsed.success) {
          if (params.onProgress) params.onProgress(100);
          resolve(parsed);
        } else {
          reject(new Error(parsed.error || 'Unable to upload video. Please verify admin access.'));
        }
      } catch {
        reject(new Error('Unexpected server response during video upload.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading video. Please try again.'));
    };

    xhr.send(formData);
  });

  if (response.success && response.media) {
    void syncTriundMetadataToFirestore(response.media);
  }

  return response;
}

export async function uploadTriundThumbnail(params: {
  thumbnailFile: File;
  passcode?: string;
}): Promise<TriundMediaResponse> {
  const headers = await getAdminAuthHeaders(params.passcode);
  const formData = new FormData();
  formData.append('thumbnail', params.thumbnailFile, params.thumbnailFile.name);

  const res = await fetch('/api/triund/upload-thumbnail', {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = (await res.json()) as TriundMediaResponse;
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Unable to upload thumbnail.');
  }
  if (data.media) {
    void syncTriundMetadataToFirestore(data.media);
  }
  return data;
}

export async function updateTriundCaption(params: {
  caption: string;
  passcode?: string;
}): Promise<TriundMediaResponse> {
  const headers = await getAdminAuthHeaders(params.passcode);
  const res = await fetch('/api/triund/caption', {
    method: 'PATCH',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ caption: params.caption }),
  });

  const data = (await res.json()) as TriundMediaResponse;
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Unable to save caption.');
  }
  if (data.media) {
    void syncTriundMetadataToFirestore(data.media);
  }
  return data;
}

export async function deleteTriundVideo(params: {
  passcode?: string;
}): Promise<TriundMediaResponse> {
  const headers = await getAdminAuthHeaders(params.passcode);
  const res = await fetch('/api/triund/video', {
    method: 'DELETE',
    headers,
  });

  const data = (await res.json()) as TriundMediaResponse;
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Unable to remove video.');
  }
  if (data.media) {
    void syncTriundMetadataToFirestore(data.media);
  }
  return data;
}
