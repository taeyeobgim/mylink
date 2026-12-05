import {
  doc,
  getDoc,
  runTransaction,
} from 'firebase/firestore';
import { updateProfile, User } from 'firebase/auth';
import { db } from './firebase';
import { formatUrl } from './links';

export interface UserProfile {
  uid: string;
  displayName: string;
  displayNameLower: string;
  title: string;
  bio: string;
  photoURL: string;
  websiteUrl: string;
  email: string;
  updatedAt?: string;
}

export interface ProfileUpdateInput {
  displayName: string;
  title?: string;
  bio?: string;
  photoURL?: string;
  websiteUrl?: string;
}

export type DisplayNameStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'same'
  | 'taken'
  | 'invalid'
  | 'error';

export interface DisplayNameCheckResult {
  status: Exclude<DisplayNameStatus, 'idle' | 'checking'>;
  message: string;
}

/**
 * displayName 비교용 정규화 (앞뒤 공백 제거 + 소문자화)
 */
export function normalizeDisplayName(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Firestore 문서 ID로 안전하게 사용할 수 있는 키 생성
 * ('/' 등 문서 경로 구분자 충돌 방지)
 */
export function getDisplayNameDocId(raw: string): string {
  return encodeURIComponent(normalizeDisplayName(raw));
}

/**
 * displayName 형식 검증
 */
export function validateDisplayName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Display Name을 입력해주세요.';
  }
  if (trimmed.length < 2) {
    return 'Display Name은 최소 2자 이상이어야 합니다.';
  }
  if (trimmed.length > 20) {
    return 'Display Name은 최대 20자까지 입력할 수 있습니다.';
  }
  if (/[\/\\]/.test(trimmed)) {
    return '슬래시(/, \\) 문자는 사용할 수 없습니다.';
  }
  return null;
}

/**
 * Firestore users/{uid} 문서에서 사용자 프로필 조회
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userDocRef = doc(db, 'users', uid);
  const snap = await getDoc(userDocRef);
  if (!snap.exists()) {
    return null;
  }

  const data = snap.data();
  const displayName = typeof data.displayName === 'string' ? data.displayName : '';

  return {
    uid,
    displayName,
    displayNameLower:
      typeof data.displayNameLower === 'string'
        ? data.displayNameLower
        : normalizeDisplayName(displayName),
    title: typeof data.title === 'string' ? data.title : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : '',
    websiteUrl: typeof data.websiteUrl === 'string' ? data.websiteUrl : '',
    email: typeof data.email === 'string' ? data.email : '',
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
  };
}

/**
 * Firestore displayNames/{normalizedKey} 문서를 조회해 displayName 중복 여부 확인
 */
export async function checkDisplayNameAvailability(
  rawDisplayName: string,
  currentUid: string,
  currentDisplayName?: string
): Promise<DisplayNameCheckResult> {
  const validationError = validateDisplayName(rawDisplayName);
  if (validationError) {
    return {
      status: 'invalid',
      message: validationError,
    };
  }

  const normalized = normalizeDisplayName(rawDisplayName);
  const currentNormalized = currentDisplayName
    ? normalizeDisplayName(currentDisplayName)
    : '';

  if (currentNormalized && normalized === currentNormalized) {
    return {
      status: 'same',
      message: '현재 사용 중인 Display Name입니다.',
    };
  }

  try {
    const key = getDisplayNameDocId(rawDisplayName);
    const nameDocRef = doc(db, 'displayNames', key);
    const snap = await getDoc(nameDocRef);

    if (!snap.exists()) {
      return {
        status: 'available',
        message: '사용 가능한 Display Name입니다.',
      };
    }

    const ownerUid = snap.data()?.uid;
    if (ownerUid === currentUid) {
      return {
        status: 'same',
        message: '현재 본인이 등록한 Display Name입니다.',
      };
    }

    return {
      status: 'taken',
      message: '이미 다른 사용자가 사용 중인 Display Name입니다.',
    };
  } catch (error: any) {
    console.error('Display name availability check failed:', error);
    if (error?.code === 'permission-denied') {
      return {
        status: 'error',
        message: 'Firestore 권한 설정으로 중복 확인에 실패했습니다. (displayNames 읽기 권한 필요)',
      };
    }
    return {
      status: 'error',
      message: error?.message || '중복 확인 중 오류가 발생했습니다.',
    };
  }
}

/**
 * 프로필 수정 (Firestore 트랜잭션으로 displayName 중복 방지 + users/{uid} 저장 + Firebase Auth 동기화)
 */
export async function updateUserProfile(
  user: User,
  input: ProfileUpdateInput
): Promise<UserProfile> {
  const trimmedName = input.displayName.trim();
  const validationError = validateDisplayName(trimmedName);
  if (validationError) {
    throw new Error(validationError);
  }

  const trimmedTitle = input.title?.trim() || '';
  const trimmedBio = input.bio?.trim() || '';
  const trimmedPhotoURL = input.photoURL?.trim() || '';
  const formattedWebsiteUrl = input.websiteUrl?.trim()
    ? formatUrl(input.websiteUrl)
    : '';

  if (trimmedTitle.length > 30) {
    throw new Error('프로필 타이틀은 최대 30자까지 입력할 수 있습니다.');
  }
  if (trimmedBio.length > 120) {
    throw new Error('소개글은 최대 120자까지 입력할 수 있습니다.');
  }
  if (trimmedPhotoURL && !/^https?:\/\//i.test(trimmedPhotoURL)) {
    throw new Error('프로필 이미지 URL은 http:// 또는 https://로 시작해야 합니다.');
  }

  const newNormalized = normalizeDisplayName(trimmedName);
  const newNameKey = getDisplayNameDocId(trimmedName);
  const nowIso = new Date().toISOString();

  const userDocRef = doc(db, 'users', user.uid);
  const newNameDocRef = doc(db, 'displayNames', newNameKey);

  let didUpdate = true;
  let preservedUpdatedAt: string | undefined;

  await runTransaction(db, async (transaction) => {
    const [userSnap, newNameSnap] = await Promise.all([
      transaction.get(userDocRef),
      transaction.get(newNameDocRef),
    ]);

    if (newNameSnap.exists() && newNameSnap.data()?.uid !== user.uid) {
      throw new Error('이미 다른 사용자가 사용 중인 Display Name입니다.');
    }

    const prevData = userSnap.exists() ? userSnap.data() : null;
    if (
      prevData &&
      newNameSnap.exists() &&
      newNameSnap.data()?.uid === user.uid &&
      (prevData.displayName || '') === trimmedName &&
      (prevData.displayNameLower || '') === newNormalized &&
      (prevData.title || '') === trimmedTitle &&
      (prevData.bio || '') === trimmedBio &&
      (prevData.photoURL || '') === trimmedPhotoURL &&
      (prevData.websiteUrl || '') === formattedWebsiteUrl &&
      (prevData.email || '') === (user.email || '')
    ) {
      didUpdate = false;
      preservedUpdatedAt =
        typeof prevData.updatedAt === 'string' ? prevData.updatedAt : undefined;
      return;
    }

    const prevNameLower =
      prevData && typeof prevData.displayNameLower === 'string'
        ? prevData.displayNameLower
        : '';

    // 이전 displayName 예약 문서가 있고 새 이름과 다르면 정리
    if (prevNameLower && prevNameLower !== newNormalized) {
      const oldNameDocRef = doc(
        db,
        'displayNames',
        encodeURIComponent(prevNameLower)
      );
      const oldNameSnap = await transaction.get(oldNameDocRef);
      if (oldNameSnap.exists() && oldNameSnap.data()?.uid === user.uid) {
        transaction.delete(oldNameDocRef);
      }
    }

    transaction.set(newNameDocRef, {
      uid: user.uid,
      displayName: trimmedName,
      displayNameLower: newNormalized,
      updatedAt: nowIso,
    });

    transaction.set(
      userDocRef,
      {
        uid: user.uid,
        displayName: trimmedName,
        displayNameLower: newNormalized,
        title: trimmedTitle,
        bio: trimmedBio,
        photoURL: trimmedPhotoURL,
        websiteUrl: formattedWebsiteUrl,
        email: user.email || '',
        updatedAt: nowIso,
      },
      { merge: true }
    );
  });

  // Firebase Auth 프로필(displayName, photoURL) 변경 시에만 동기화
  if (
    didUpdate &&
    ((user.displayName || '') !== trimmedName ||
      (user.photoURL || '') !== trimmedPhotoURL)
  ) {
    try {
      await updateProfile(user, {
        displayName: trimmedName,
        photoURL: trimmedPhotoURL || null,
      });
    } catch (authError) {
      console.warn('Firebase Auth updateProfile sync warning:', authError);
    }
  }

  return {
    uid: user.uid,
    displayName: trimmedName,
    displayNameLower: newNormalized,
    title: trimmedTitle,
    bio: trimmedBio,
    photoURL: trimmedPhotoURL,
    websiteUrl: formattedWebsiteUrl,
    email: user.email || '',
    updatedAt: didUpdate ? nowIso : preservedUpdatedAt,
  };
}
