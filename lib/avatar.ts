import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';
import { storage } from './firebase';

export const AVATAR_DIMENSION = 256;
export const AVATAR_MAX_INPUT_BYTES = 15 * 1024 * 1024;
export const AVATAR_MAX_UPLOAD_BYTES = 200 * 1024;

export interface CompressedAvatarResult {
  blob: Blob;
  sizeBytes: number;
  contentType: string;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('이미지 파일을 읽을 수 없습니다. 다른 이미지를 선택해 주세요.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * 선택한 이미지 파일을 256x256 정사각형으로 중앙 크롭·리사이즈하고
 * WebP(미지원 시 JPEG)로 200KB 이하가 되도록 압축합니다.
 */
export async function compressAvatarImage(
  file: File
): Promise<CompressedAvatarResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('이미지 파일(JPG, PNG, WebP 등)만 업로드할 수 있습니다.');
  }

  if (file.size > AVATAR_MAX_INPUT_BYTES) {
    throw new Error('원본 파일 크기가 너무 큽니다. 15MB 이하의 이미지를 선택해 주세요.');
  }

  const img = await loadImageFromFile(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('유효한 이미지 해상도를 확인할 수 없습니다.');
  }

  const cropSize = Math.min(srcWidth, srcHeight);
  const sx = Math.floor((srcWidth - cropSize) / 2);
  const sy = Math.floor((srcHeight - cropSize) / 2);

  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_DIMENSION;
  canvas.height = AVATAR_DIMENSION;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('이미지 처리를 위한 Canvas 컨텍스트를 생성할 수 없습니다.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    sx,
    sy,
    cropSize,
    cropSize,
    0,
    0,
    AVATAR_DIMENSION,
    AVATAR_DIMENSION
  );

  const qualities = [0.84, 0.72, 0.58, 0.45];

  for (const quality of qualities) {
    const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
    if (
      webpBlob &&
      webpBlob.type === 'image/webp' &&
      webpBlob.size <= AVATAR_MAX_UPLOAD_BYTES
    ) {
      return {
        blob: webpBlob,
        sizeBytes: webpBlob.size,
        contentType: webpBlob.type,
      };
    }
  }

  // WebP 미지원 또는 크기 초과 시 흰 배경을 채운 JPEG 폴백
  const jpegCanvas = document.createElement('canvas');
  jpegCanvas.width = AVATAR_DIMENSION;
  jpegCanvas.height = AVATAR_DIMENSION;
  const jpegCtx = jpegCanvas.getContext('2d');
  if (jpegCtx) {
    jpegCtx.fillStyle = '#ffffff';
    jpegCtx.fillRect(0, 0, AVATAR_DIMENSION, AVATAR_DIMENSION);
    jpegCtx.drawImage(canvas, 0, 0);

    for (const quality of qualities) {
      const jpegBlob = await canvasToBlob(jpegCanvas, 'image/jpeg', quality);
      if (jpegBlob && jpegBlob.size <= AVATAR_MAX_UPLOAD_BYTES) {
        return {
          blob: jpegBlob,
          sizeBytes: jpegBlob.size,
          contentType: jpegBlob.type,
        };
      }
    }
  }

  throw new Error('이미지를 200KB 이하로 압축하지 못했습니다. 다른 이미지를 시도해 주세요.');
}

function getAvatarStoragePath(uid: string): string {
  return `avatars/${uid}`;
}

/**
 * 압축된 아바타 이미지를 Firebase Storage 고정 경로(avatars/{uid})에 덮어쓰기 업로드
 */
export async function uploadUserAvatar(
  uid: string,
  blob: Blob
): Promise<string> {
  if (!storage) {
    throw new Error(
      'Firebase Storage가 설정되지 않았습니다. (.env.local의 NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET 및 콘솔 버킷 활성화 여부를 확인해 주세요.)'
    );
  }

  const avatarRef = ref(storage, getAvatarStoragePath(uid));
  await uploadBytes(avatarRef, blob, {
    contentType: blob.type || 'image/webp',
    cacheControl: 'public, max-age=86400',
  });

  return getDownloadURL(avatarRef);
}

/**
 * 본인의 Firebase Storage 아바타를 사용하다가 제거한 경우 버킷에서 정리 (실패해도 무시)
 */
export async function deleteUserAvatarIfOwned(
  uid: string,
  previousPhotoURL: string
): Promise<void> {
  if (!storage || !previousPhotoURL) return;
  const expectedPath = getAvatarStoragePath(uid);
  const encodedPath = encodeURIComponent(expectedPath);

  if (
    !previousPhotoURL.includes(expectedPath) &&
    !previousPhotoURL.includes(encodedPath)
  ) {
    return;
  }

  try {
    await deleteObject(ref(storage, expectedPath));
  } catch {
    // object-not-found 등 정리 실패는 프로필 저장 흐름을 막지 않음
  }
}
