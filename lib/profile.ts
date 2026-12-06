import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  runTransaction,
  updateDoc,
  where,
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
  showStatusGauge: boolean;
  statusGaugeLabel: string;
  statusGaugeValue: number;
  showDDayBadge: boolean;
  dDayLabel: string;
  dDayDate: string;
  showCheerButton: boolean;
  cheerButtonLabel: string;
  cheerCount: number;
  updatedAt?: string;
}

export interface ProfileUpdateInput {
  displayName: string;
  title?: string;
  bio?: string;
  photoURL?: string;
  websiteUrl?: string;
  showStatusGauge?: boolean;
  statusGaugeLabel?: string;
  statusGaugeValue?: number;
  showDDayBadge?: boolean;
  dDayLabel?: string;
  dDayDate?: string;
  showCheerButton?: boolean;
  cheerButtonLabel?: string;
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

  return mapDocDataToUserProfile(uid, snap.data());
}

/**
 * YYYY-MM-DD 날짜 문자열을 기준으로 D-Day 표기 계산
 */
export function formatDDayBadgeText(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const target = new Date(year, month - 1, day);
  if (
    target.getFullYear() !== year ||
    target.getMonth() !== month - 1 ||
    target.getDate() !== day
  ) {
    return '';
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays > 0) return `D-${diffDays}`;
  if (diffDays === 0) return 'D-DAY';
  return `D+${Math.abs(diffDays)}`;
}

function createEmptyUserProfile(
  uid: string,
  displayName: string,
  photoURL = '',
  email = '',
  updatedAt?: string
): UserProfile {
  return {
    uid,
    displayName,
    displayNameLower: normalizeDisplayName(displayName),
    title: '',
    bio: '',
    photoURL,
    websiteUrl: '',
    email,
    showStatusGauge: false,
    statusGaugeLabel: '',
    statusGaugeValue: 0,
    showDDayBadge: false,
    dDayLabel: '',
    dDayDate: '',
    showCheerButton: false,
    cheerButtonLabel: '',
    cheerCount: 0,
    updatedAt,
  };
}

function mapDocDataToUserProfile(
  uid: string,
  data: Record<string, any>
): UserProfile {
  const displayName =
    typeof data.displayName === 'string' ? data.displayName : '';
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
    showStatusGauge: !!data.showStatusGauge,
    statusGaugeLabel:
      typeof data.statusGaugeLabel === 'string' ? data.statusGaugeLabel : '',
    statusGaugeValue:
      typeof data.statusGaugeValue === 'number' && !isNaN(data.statusGaugeValue)
        ? Math.round(Math.min(100, Math.max(0, data.statusGaugeValue)) * 10) / 10
        : 0,
    showDDayBadge: !!data.showDDayBadge,
    dDayLabel: typeof data.dDayLabel === 'string' ? data.dDayLabel : '',
    dDayDate: typeof data.dDayDate === 'string' ? data.dDayDate : '',
    showCheerButton: !!data.showCheerButton,
    cheerButtonLabel:
      typeof data.cheerButtonLabel === 'string' ? data.cheerButtonLabel : '',
    cheerCount:
      typeof data.cheerCount === 'number' && !isNaN(data.cheerCount)
        ? Math.max(0, Math.floor(data.cheerCount))
        : 0,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
  };
}

/**
 * displayName으로 사용자 프로필 조회 (displayNames 인덱스 우선 조회 후 users 컬렉션 폴백)
 */
export async function findUserProfileByDisplayName(
  rawDisplayName: string
): Promise<UserProfile | null> {
  const trimmed = rawDisplayName.trim();
  if (!trimmed) return null;

  const normalized = normalizeDisplayName(trimmed);
  const nameKey = getDisplayNameDocId(trimmed);

  // 1. displayNames/{key} 인덱스에서 uid 조회
  const nameDocRef = doc(db, 'displayNames', nameKey);
  const nameSnap = await getDoc(nameDocRef);

  if (nameSnap.exists()) {
    const ownerUid = nameSnap.data()?.uid;
    if (typeof ownerUid === 'string' && ownerUid.trim()) {
      const profile = await getUserProfile(ownerUid.trim());
      if (profile) {
        return profile;
      }

      const fallbackName =
        typeof nameSnap.data()?.displayName === 'string' &&
        nameSnap.data()?.displayName.trim()
          ? nameSnap.data().displayName.trim()
          : trimmed;

      return createEmptyUserProfile(
        ownerUid.trim(),
        fallbackName,
        '',
        '',
        typeof nameSnap.data()?.updatedAt === 'string'
          ? nameSnap.data().updatedAt
          : undefined
      );
    }
  }

  // 2. 폴백: users 컬렉션에서 displayNameLower 또는 displayName 일치 사용자 조회
  const usersRef = collection(db, 'users');
  const lowerQuery = query(
    usersRef,
    where('displayNameLower', '==', normalized),
    limit(1)
  );
  const lowerSnap = await getDocs(lowerQuery);
  if (!lowerSnap.empty) {
    const docSnap = lowerSnap.docs[0];
    return mapDocDataToUserProfile(docSnap.id, docSnap.data());
  }

  const exactQuery = query(
    usersRef,
    where('displayName', '==', trimmed),
    limit(1)
  );
  const exactSnap = await getDocs(exactQuery);
  if (!exactSnap.empty) {
    const docSnap = exactSnap.docs[0];
    return mapDocDataToUserProfile(docSnap.id, docSnap.data());
  }

  return null;
}

function buildSafeInitialDisplayName(user: User): string {
  const raw =
    user.displayName?.trim() || user.email?.split('@')[0] || 'user';
  const cleaned = raw.replace(/[\/\\]/g, '').trim();
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 20);
  }
  return `user_${user.uid.slice(0, 4).toLowerCase()}`;
}

/**
 * 최초 로그인 사용자의 users/{uid} 및 displayNames/{key} 기본 문서 초기화
 */
export async function ensureUserProfileInitialized(
  user: User
): Promise<UserProfile> {
  const existing = await getUserProfile(user.uid);
  if (existing) {
    return existing;
  }

  const baseName = buildSafeInitialDisplayName(user);
  const suffix = `_${user.uid.slice(0, 4).toLowerCase()}`;
  const fallbackUniqueName = `${baseName.slice(0, Math.max(2, 20 - suffix.length))}${suffix}`;
  const nowIso = new Date().toISOString();

  const userDocRef = doc(db, 'users', user.uid);
  const primaryKey = getDisplayNameDocId(baseName);
  const primaryNameDocRef = doc(db, 'displayNames', primaryKey);
  const fallbackKey = getDisplayNameDocId(fallbackUniqueName);
  const fallbackNameDocRef = doc(db, 'displayNames', fallbackKey);

  let resolvedProfile: UserProfile | null = null;

  await runTransaction(db, async (transaction) => {
    const [userSnap, primaryNameSnap, fallbackNameSnap] = await Promise.all([
      transaction.get(userDocRef),
      transaction.get(primaryNameDocRef),
      transaction.get(fallbackNameDocRef),
    ]);

    if (userSnap.exists()) {
      resolvedProfile = mapDocDataToUserProfile(user.uid, userSnap.data());
      return;
    }

    const canUsePrimary =
      !primaryNameSnap.exists() || primaryNameSnap.data()?.uid === user.uid;
    const chosenName = canUsePrimary
      ? baseName
      : !fallbackNameSnap.exists() || fallbackNameSnap.data()?.uid === user.uid
        ? fallbackUniqueName
        : `${baseName.slice(0, 10)}_${user.uid.slice(0, 8).toLowerCase()}`;

    const chosenLower = normalizeDisplayName(chosenName);
    const chosenNameDocRef = canUsePrimary
      ? primaryNameDocRef
      : !fallbackNameSnap.exists() || fallbackNameSnap.data()?.uid === user.uid
        ? fallbackNameDocRef
        : doc(db, 'displayNames', getDisplayNameDocId(chosenName));

    transaction.set(chosenNameDocRef, {
      uid: user.uid,
      displayName: chosenName,
      displayNameLower: chosenLower,
      updatedAt: nowIso,
    });

    const newProfile = createEmptyUserProfile(
      user.uid,
      chosenName,
      user.photoURL || '',
      user.email || '',
      nowIso
    );

    transaction.set(userDocRef, newProfile, { merge: true });
    resolvedProfile = newProfile;
  });

  if (resolvedProfile) {
    return resolvedProfile;
  }

  return (
    (await getUserProfile(user.uid)) ??
    createEmptyUserProfile(
      user.uid,
      baseName,
      user.photoURL || '',
      user.email || '',
      nowIso
    )
  );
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

export interface NormalizedProfileInput {
  displayName: string;
  displayNameLower: string;
  title: string;
  bio: string;
  photoURL: string;
  websiteUrl: string;
  showStatusGauge: boolean;
  statusGaugeLabel: string;
  statusGaugeValue: number;
  showDDayBadge: boolean;
  dDayLabel: string;
  dDayDate: string;
  showCheerButton: boolean;
  cheerButtonLabel: string;
}

/**
 * 프로필 입력값 정규화 및 유효성 검증
 */
export function normalizeAndValidateProfileInput(
  input: ProfileUpdateInput
): NormalizedProfileInput {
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
  const showStatusGauge = !!input.showStatusGauge;
  const trimmedGaugeLabel = input.statusGaugeLabel?.trim() || '';
  const rawGaugeValue =
    typeof input.statusGaugeValue === 'number' && !isNaN(input.statusGaugeValue)
      ? input.statusGaugeValue
      : 0;
  const clampedGaugeValue =
    Math.round(Math.min(100, Math.max(0, rawGaugeValue)) * 10) / 10;

  const showDDayBadge = !!input.showDDayBadge;
  const trimmedDDayLabel = input.dDayLabel?.trim() || '';
  const trimmedDDayDate = input.dDayDate?.trim() || '';

  const showCheerButton = !!input.showCheerButton;
  const trimmedCheerLabel = input.cheerButtonLabel?.trim() || '';

  if (trimmedTitle.length > 30) {
    throw new Error('프로필 타이틀은 최대 30자까지 입력할 수 있습니다.');
  }
  if (trimmedBio.length > 120) {
    throw new Error('소개글은 최대 120자까지 입력할 수 있습니다.');
  }
  if (trimmedPhotoURL && !/^https?:\/\//i.test(trimmedPhotoURL)) {
    throw new Error('프로필 이미지 URL은 http:// 또는 https://로 시작해야 합니다.');
  }
  if (showStatusGauge && !trimmedGaugeLabel) {
    throw new Error('상태 지수 항목 이름을 입력해주세요.');
  }
  if (trimmedGaugeLabel.length > 30) {
    throw new Error('상태 지수 항목 이름은 최대 30자까지 입력할 수 있습니다.');
  }
  if (showDDayBadge && !trimmedDDayLabel) {
    throw new Error('D-Day 뱃지 제목을 입력해주세요.');
  }
  if (trimmedDDayLabel.length > 20) {
    throw new Error('D-Day 뱃지 제목은 최대 20자까지 입력할 수 있습니다.');
  }
  if (showDDayBadge && !formatDDayBadgeText(trimmedDDayDate)) {
    throw new Error('올바른 D-Day 목표 날짜(YYYY-MM-DD)를 선택해주세요.');
  }
  if (showCheerButton && !trimmedCheerLabel) {
    throw new Error('공감 버튼 문구를 입력해주세요.');
  }
  if (trimmedCheerLabel.length > 20) {
    throw new Error('공감 버튼 문구는 최대 20자까지 입력할 수 있습니다.');
  }

  return {
    displayName: trimmedName,
    displayNameLower: normalizeDisplayName(trimmedName),
    title: trimmedTitle,
    bio: trimmedBio,
    photoURL: trimmedPhotoURL,
    websiteUrl: formattedWebsiteUrl,
    showStatusGauge,
    statusGaugeLabel: trimmedGaugeLabel,
    statusGaugeValue: clampedGaugeValue,
    showDDayBadge,
    dDayLabel: trimmedDDayLabel,
    dDayDate: trimmedDDayDate,
    showCheerButton,
    cheerButtonLabel: trimmedCheerLabel,
  };
}

/**
 * 프로필 수정 (Firestore 트랜잭션으로 displayName 중복 방지 + users/{uid} 저장 + Firebase Auth 동기화)
 */
export async function updateUserProfile(
  user: User,
  input: ProfileUpdateInput
): Promise<UserProfile> {
  const {
    displayName: trimmedName,
    displayNameLower: newNormalized,
    title: trimmedTitle,
    bio: trimmedBio,
    photoURL: trimmedPhotoURL,
    websiteUrl: formattedWebsiteUrl,
    showStatusGauge,
    statusGaugeLabel: trimmedGaugeLabel,
    statusGaugeValue: clampedGaugeValue,
    showDDayBadge,
    dDayLabel: trimmedDDayLabel,
    dDayDate: trimmedDDayDate,
    showCheerButton,
    cheerButtonLabel: trimmedCheerLabel,
  } = normalizeAndValidateProfileInput(input);

  const newNameKey = getDisplayNameDocId(trimmedName);
  const nowIso = new Date().toISOString();

  const userDocRef = doc(db, 'users', user.uid);
  const newNameDocRef = doc(db, 'displayNames', newNameKey);

  let didUpdate = true;
  let preservedUpdatedAt: string | undefined;
  let preservedCheerCount = 0;

  await runTransaction(db, async (transaction) => {
    const [userSnap, newNameSnap] = await Promise.all([
      transaction.get(userDocRef),
      transaction.get(newNameDocRef),
    ]);

    if (newNameSnap.exists() && newNameSnap.data()?.uid !== user.uid) {
      throw new Error('이미 다른 사용자가 사용 중인 Display Name입니다.');
    }

    const prevData = userSnap.exists() ? userSnap.data() : null;
    const prevGaugeValue =
      prevData && typeof prevData.statusGaugeValue === 'number'
        ? Math.round(Math.min(100, Math.max(0, prevData.statusGaugeValue)) * 10) /
          10
        : 0;
    preservedCheerCount =
      prevData &&
      typeof prevData.cheerCount === 'number' &&
      !isNaN(prevData.cheerCount)
        ? Math.max(0, Math.floor(prevData.cheerCount))
        : 0;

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
      (prevData.email || '') === (user.email || '') &&
      !!prevData.showStatusGauge === showStatusGauge &&
      (prevData.statusGaugeLabel || '') === trimmedGaugeLabel &&
      prevGaugeValue === clampedGaugeValue &&
      !!prevData.showDDayBadge === showDDayBadge &&
      (prevData.dDayLabel || '') === trimmedDDayLabel &&
      (prevData.dDayDate || '') === trimmedDDayDate &&
      !!prevData.showCheerButton === showCheerButton &&
      (prevData.cheerButtonLabel || '') === trimmedCheerLabel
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
        showStatusGauge,
        statusGaugeLabel: trimmedGaugeLabel,
        statusGaugeValue: clampedGaugeValue,
        showDDayBadge,
        dDayLabel: trimmedDDayLabel,
        dDayDate: trimmedDDayDate,
        showCheerButton,
        cheerButtonLabel: trimmedCheerLabel,
        cheerCount: preservedCheerCount,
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
    showStatusGauge,
    statusGaugeLabel: trimmedGaugeLabel,
    statusGaugeValue: clampedGaugeValue,
    showDDayBadge,
    dDayLabel: trimmedDDayLabel,
    dDayDate: trimmedDDayDate,
    showCheerButton,
    cheerButtonLabel: trimmedCheerLabel,
    cheerCount: preservedCheerCount,
    updatedAt: didUpdate ? nowIso : preservedUpdatedAt,
  };
}

/**
 * 프로필 공감 버튼 카운트 증감 (Firestore users/{uid}.cheerCount)
 */
export async function updateProfileCheerCount(
  uid: string,
  delta: 1 | -1
): Promise<void> {
  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, {
    cheerCount: increment(delta),
  });
}
