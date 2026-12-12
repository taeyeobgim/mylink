'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Gauge,
  Globe,
  Heart,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
  UserCog,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  compressAvatarImage,
  deleteUserAvatarIfOwned,
  uploadUserAvatar,
} from '../lib/avatar';
import {
  DisplayNameStatus,
  formatDDayBadgeText,
  normalizeAndValidateProfileInput,
  normalizeDisplayName,
  UserProfile,
  validateDisplayName,
} from '../lib/profile';
import { formatUrl } from '../lib/links';
import {
  useCheckDisplayNameMutation,
  useUpdateProfileMutation,
} from '../hooks/useMyLinkQueries';

export type ProfileEditFocusField =
  | 'displayName'
  | 'photoURL'
  | 'title'
  | 'bio'
  | 'websiteUrl'
  | 'statusGauge'
  | 'dDay'
  | 'cheer';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  currentProfile: UserProfile | null;
  fallbackDisplayName: string;
  defaultTitle?: string;
  defaultBio?: string;
  defaultWebsiteUrl?: string;
  initialFocusField?: ProfileEditFocusField;
  onProfileUpdated: (updatedDisplayName?: string) => void;
  onProfileUpdateError?: (message: string) => void;
}

export default function ProfileEditModal({
  isOpen,
  onClose,
  user,
  currentProfile,
  fallbackDisplayName,
  defaultTitle = '',
  defaultBio = '',
  defaultWebsiteUrl = '',
  initialFocusField = 'displayName',
  onProfileUpdated,
  onProfileUpdateError,
}: ProfileEditModalProps) {
  const initialDisplayName =
    currentProfile?.displayName?.trim() || fallbackDisplayName;
  const initialTitle = currentProfile ? currentProfile.title : defaultTitle;
  const initialBio = currentProfile ? currentProfile.bio : defaultBio;
  const initialPhotoURL = currentProfile
    ? currentProfile.photoURL
    : user.photoURL || '';
  const initialWebsiteUrl = currentProfile
    ? currentProfile.websiteUrl
    : defaultWebsiteUrl;
  const initialShowStatusGauge = currentProfile
    ? currentProfile.showStatusGauge
    : false;
  const initialStatusGaugeLabel = currentProfile
    ? currentProfile.statusGaugeLabel
    : '';
  const initialStatusGaugeValue = currentProfile
    ? currentProfile.statusGaugeValue
    : 80;
  const initialShowDDayBadge = currentProfile
    ? currentProfile.showDDayBadge
    : false;
  const initialDDayLabel = currentProfile ? currentProfile.dDayLabel : '';
  const initialDDayDate = currentProfile ? currentProfile.dDayDate : '';
  const initialShowCheerButton = currentProfile
    ? currentProfile.showCheerButton
    : false;
  const initialCheerButtonLabel = currentProfile
    ? currentProfile.cheerButtonLabel
    : '';

  const displayNameInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const bioInputRef = useRef<HTMLTextAreaElement>(null);
  const photoURLInputRef = useRef<HTMLInputElement>(null);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const websiteUrlInputRef = useRef<HTMLInputElement>(null);
  const statusGaugeLabelInputRef = useRef<HTMLInputElement>(null);
  const dDayLabelInputRef = useRef<HTMLInputElement>(null);
  const cheerLabelInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [title, setTitle] = useState(initialTitle);
  const [bio, setBio] = useState(initialBio);
  const [photoURL, setPhotoURL] = useState(initialPhotoURL);
  const [pendingAvatarBlob, setPendingAvatarBlob] = useState<Blob | null>(null);
  const [pendingAvatarPreviewUrl, setPendingAvatarPreviewUrl] = useState<
    string | null
  >(null);
  const [pendingAvatarSizeLabel, setPendingAvatarSizeLabel] = useState<
    string | null
  >(null);
  const [isCompressingAvatar, setIsCompressingAvatar] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState(initialWebsiteUrl);
  const [showStatusGauge, setShowStatusGauge] = useState(initialShowStatusGauge);
  const [statusGaugeLabel, setStatusGaugeLabel] = useState(
    initialStatusGaugeLabel
  );
  const [statusGaugeValue, setStatusGaugeValue] = useState<number>(
    initialStatusGaugeValue
  );
  const [showDDayBadge, setShowDDayBadge] = useState(initialShowDDayBadge);
  const [dDayLabel, setDDayLabel] = useState(initialDDayLabel);
  const [dDayDate, setDDayDate] = useState(initialDDayDate);
  const [showCheerButton, setShowCheerButton] = useState(initialShowCheerButton);
  const [cheerButtonLabel, setCheerButtonLabel] = useState(
    initialCheerButtonLabel
  );
  const [previewImgError, setPreviewImgError] = useState(false);

  const [nameStatus, setNameStatus] = useState<DisplayNameStatus>('same');
  const [nameMessage, setNameMessage] = useState<string>(
    '현재 사용 중인 Display Name입니다.'
  );
  const [checkedNormalizedName, setCheckedNormalizedName] = useState<string>(
    normalizeDisplayName(initialDisplayName)
  );

  const [submitError, setSubmitError] = useState<string | null>(null);

  const checkDisplayNameMutation = useCheckDisplayNameMutation();
  const updateProfileMutation = useUpdateProfileMutation();
  const isSaving =
    updateProfileMutation.isPending ||
    isUploadingAvatar ||
    isCompressingAvatar;

  const clearPendingAvatar = () => {
    setPendingAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPendingAvatarBlob(null);
    setPendingAvatarSizeLabel(null);
    if (avatarFileInputRef.current) {
      avatarFileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    return () => {
      if (pendingAvatarPreviewUrl) {
        URL.revokeObjectURL(pendingAvatarPreviewUrl);
      }
    };
  }, [pendingAvatarPreviewUrl]);

  // 모달이 열릴 때마다 현재 프로필 값으로 초기화 + 선택한 필드로 포커스 이동
  useEffect(() => {
    if (!isOpen) return;
    const initName = currentProfile?.displayName?.trim() || fallbackDisplayName;
    setDisplayName(initName);
    setTitle(currentProfile ? currentProfile.title : defaultTitle);
    setBio(currentProfile ? currentProfile.bio : defaultBio);
    setPhotoURL(
      currentProfile ? currentProfile.photoURL : user.photoURL || ''
    );
    clearPendingAvatar();
    setIsCompressingAvatar(false);
    setIsUploadingAvatar(false);
    setWebsiteUrl(
      currentProfile ? currentProfile.websiteUrl : defaultWebsiteUrl
    );
    setShowStatusGauge(
      currentProfile ? currentProfile.showStatusGauge : false
    );
    setStatusGaugeLabel(
      currentProfile ? currentProfile.statusGaugeLabel : ''
    );
    setStatusGaugeValue(
      currentProfile ? currentProfile.statusGaugeValue : 80
    );
    setShowDDayBadge(currentProfile ? currentProfile.showDDayBadge : false);
    setDDayLabel(currentProfile ? currentProfile.dDayLabel : '');
    setDDayDate(currentProfile ? currentProfile.dDayDate : '');
    setShowCheerButton(
      currentProfile ? currentProfile.showCheerButton : false
    );
    setCheerButtonLabel(
      currentProfile ? currentProfile.cheerButtonLabel : ''
    );
    setPreviewImgError(false);
    setSubmitError(null);
    setCheckedNormalizedName(normalizeDisplayName(initName));
    setNameStatus('same');
    setNameMessage('현재 사용 중인 Display Name입니다.');

    const focusTimer = setTimeout(() => {
      const targetMap: Record<
        ProfileEditFocusField,
        HTMLInputElement | HTMLTextAreaElement | null
      > = {
        displayName: displayNameInputRef.current,
        photoURL: photoURLInputRef.current,
        title: titleInputRef.current,
        bio: bioInputRef.current,
        websiteUrl: websiteUrlInputRef.current,
        statusGauge: statusGaugeLabelInputRef.current,
        dDay: dDayLabelInputRef.current,
        cheer: cheerLabelInputRef.current,
      };
      targetMap[initialFocusField]?.focus();
    }, 40);

    return () => clearTimeout(focusTimer);
  }, [
    isOpen,
    currentProfile,
    fallbackDisplayName,
    defaultTitle,
    defaultBio,
    defaultWebsiteUrl,
    initialFocusField,
    user.photoURL,
  ]);

  if (!isOpen) return null;

  const isSameAsInitial =
    normalizeDisplayName(displayName) ===
    normalizeDisplayName(initialDisplayName);

  const normalizedCurrentWebsite = websiteUrl.trim()
    ? formatUrl(websiteUrl)
    : '';
  const normalizedInitialWebsite = initialWebsiteUrl.trim()
    ? formatUrl(initialWebsiteUrl)
    : '';

  const normalizedCurrentGaugeValue =
    Math.round(Math.min(100, Math.max(0, statusGaugeValue || 0)) * 10) / 10;

  const googleAccountPhotoURL =
    user.providerData.find((provider) => provider.providerId === 'google.com')
      ?.photoURL || '';
  const activePreviewUrl = pendingAvatarPreviewUrl || photoURL.trim();

  const hasChanges =
    pendingAvatarBlob !== null ||
    displayName.trim() !== initialDisplayName.trim() ||
    title.trim() !== initialTitle.trim() ||
    bio.trim() !== initialBio.trim() ||
    photoURL.trim() !== initialPhotoURL.trim() ||
    normalizedCurrentWebsite !== normalizedInitialWebsite ||
    showStatusGauge !== initialShowStatusGauge ||
    statusGaugeLabel.trim() !== initialStatusGaugeLabel.trim() ||
    normalizedCurrentGaugeValue !== initialStatusGaugeValue ||
    showDDayBadge !== initialShowDDayBadge ||
    dDayLabel.trim() !== initialDDayLabel.trim() ||
    dDayDate.trim() !== initialDDayDate.trim() ||
    showCheerButton !== initialShowCheerButton ||
    cheerButtonLabel.trim() !== initialCheerButtonLabel.trim();

  const isNameVerified =
    isSameAsInitial ||
    ((nameStatus === 'available' || nameStatus === 'same') &&
      checkedNormalizedName === normalizeDisplayName(displayName));

  const handleDisplayNameChange = (value: string) => {
    setDisplayName(value);
    setSubmitError(null);

    const trimmedError = validateDisplayName(value);
    if (trimmedError) {
      setNameStatus('invalid');
      setNameMessage(trimmedError);
      return;
    }

    if (
      normalizeDisplayName(value) === normalizeDisplayName(initialDisplayName)
    ) {
      setNameStatus('same');
      setNameMessage('현재 사용 중인 Display Name입니다.');
      setCheckedNormalizedName(normalizeDisplayName(value));
      return;
    }

    setNameStatus('idle');
    setNameMessage('변경한 Display Name의 중복 확인을 진행해주세요.');
  };

  const handleCheckDuplicate = async () => {
    setSubmitError(null);
    const validationError = validateDisplayName(displayName);
    if (validationError) {
      setNameStatus('invalid');
      setNameMessage(validationError);
      return;
    }

    setNameStatus('checking');
    setNameMessage('중복 여부를 확인하는 중...');

    const result = await checkDisplayNameMutation.mutateAsync({
      displayName,
      currentUid: user.uid,
      currentDisplayName: initialDisplayName,
    });
    setNameStatus(result.status);
    setNameMessage(result.message);
    if (result.status === 'available' || result.status === 'same') {
      setCheckedNormalizedName(normalizeDisplayName(displayName));
    }
  };

  const handleAvatarFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubmitError(null);
    setPreviewImgError(false);
    setIsCompressingAvatar(true);

    try {
      const compressed = await compressAvatarImage(file);
      const sizeLabel =
        compressed.sizeBytes < 1024
          ? `${compressed.sizeBytes}B`
          : `${Math.round(compressed.sizeBytes / 1024)}KB`;
      const previewUrl = URL.createObjectURL(compressed.blob);

      setPendingAvatarPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return previewUrl;
      });
      setPendingAvatarBlob(compressed.blob);
      setPendingAvatarSizeLabel(sizeLabel);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : '이미지를 처리하는 중 오류가 발생했습니다.';
      setSubmitError(message);
    } finally {
      setIsCompressingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!hasChanges || isCompressingAvatar || isUploadingAvatar) {
      return;
    }

    if (!isNameVerified) {
      setSubmitError('Display Name 중복 확인을 먼저 완료해주세요.');
      return;
    }

    try {
      normalizeAndValidateProfileInput({
        displayName,
        title,
        bio,
        photoURL: pendingAvatarBlob ? '' : photoURL,
        websiteUrl,
        showStatusGauge,
        statusGaugeLabel,
        statusGaugeValue: normalizedCurrentGaugeValue,
        showDDayBadge,
        dDayLabel,
        dDayDate,
        showCheerButton,
        cheerButtonLabel,
      });
    } catch (validationError: any) {
      const msg = validationError?.message || '입력값을 확인해주세요.';
      if (validateDisplayName(displayName)) {
        setNameStatus('invalid');
        setNameMessage(msg);
      } else {
        setSubmitError(msg);
      }
      return;
    }

    let finalPhotoURL = photoURL.trim();
    if (pendingAvatarBlob) {
      setIsUploadingAvatar(true);
      try {
        finalPhotoURL = await uploadUserAvatar(user.uid, pendingAvatarBlob);
      } catch (uploadError: any) {
        const code = uploadError?.code;
        const message =
          code === 'storage/unauthorized'
            ? 'Firebase Storage 업로드 권한이 없습니다. (storage.rules 배포 여부 확인 필요)'
            : uploadError?.message ||
              '프로필 이미지 업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.';
        setSubmitError(message);
        setIsUploadingAvatar(false);
        return;
      } finally {
        setIsUploadingAvatar(false);
      }
    } else if (!finalPhotoURL && initialPhotoURL.trim()) {
      void deleteUserAvatarIfOwned(user.uid, initialPhotoURL.trim());
    }

    // 낙관적 업데이트: 캐시 및 상단 UI 즉시 반영 후 모달을 닫고 백그라운드에서 Firestore 동기화
    updateProfileMutation.mutate(
      {
        user,
        input: {
          displayName,
          title,
          bio,
          photoURL: finalPhotoURL,
          websiteUrl,
          showStatusGauge,
          statusGaugeLabel,
          statusGaugeValue: normalizedCurrentGaugeValue,
          showDDayBadge,
          dDayLabel,
          dDayDate,
          showCheerButton,
          cheerButtonLabel,
        },
      },
      {
        onError: (error: any) => {
          console.error('Failed to update profile:', error);
          const message =
            error?.code === 'permission-denied'
              ? 'Firestore 권한 설정으로 프로필을 저장하지 못했습니다. (users, displayNames 쓰기 권한 확인 필요)'
              : error?.message || '프로필 저장에 실패해 이전 정보로 복구되었습니다.';
          onProfileUpdateError?.(message);
        },
      }
    );

    clearPendingAvatar();
    onProfileUpdated(displayName.trim());
    onClose();
  };

  const previewInitial = (displayName.trim() || fallbackDisplayName || 'U')
    .slice(0, 1)
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-[2px]"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="relative w-full max-w-md bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-t-[20px] sm:rounded-[16px] p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모바일 바텀시트 핸들 */}
        <div className="w-10 h-1 rounded-full bg-[var(--vds-outline2)] mx-auto sm:hidden" />

        {/* 모달 헤더 */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--vds-outline1)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center">
              <UserCog className="w-4 h-4" />
            </div>
            <div className="text-left">
              <h3 className="text-[16px] font-bold text-[var(--vds-on-view1)]">
                프로필 수정
              </h3>
              <p className="text-[11px] text-[var(--vds-on-view3)]">
                프로필에 표시되는 내 정보를 수정합니다
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="닫기"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] rounded-[8px] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 아바타 미리보기 */}
        <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)]">
          {activePreviewUrl && !previewImgError ? (
            <img
              src={activePreviewUrl}
              alt="프로필 미리보기"
              referrerPolicy="no-referrer"
              onError={() => setPreviewImgError(true)}
              className="w-12 h-12 rounded-full object-cover border border-[var(--vds-outline2)] shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-outline1)] flex items-center justify-center text-[16px] font-extrabold shrink-0">
              {previewInitial}
            </div>
          )}
          <div className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-1.5">
              <p className="text-[14px] font-extrabold text-[var(--vds-on-view1)] truncate">
                {displayName.trim() || fallbackDisplayName}
              </p>
              {pendingAvatarSizeLabel && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] shrink-0">
                  새 사진 · {pendingAvatarSizeLabel}
                </span>
              )}
            </div>
            <p className="text-[12px] text-[var(--vds-on-view2)] truncate">
              {title.trim() || user.email || '직함/상태 미입력'}
            </p>
          </div>
        </div>

        {/* 에러 배너 */}
        {submitError && (
          <div className="bg-[var(--vds-error-container)] border border-[var(--vds-error)]/30 rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-left text-[12px] font-medium text-[var(--vds-error)]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* 입력 폼 */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-left text-[13px]">
          {/* Display Name + 중복 확인 */}
          <div>
            <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
              Display Name <span className="text-[var(--vds-primary)]">*</span>
            </label>
            <div className="flex gap-2">
              <input
                ref={displayNameInputRef}
                type="text"
                required
                maxLength={20}
                placeholder="2~20자 닉네임 입력"
                value={displayName}
                onChange={(e) => handleDisplayNameChange(e.target.value)}
                className="flex-1 min-w-0 min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
              />
              <button
                type="button"
                onClick={handleCheckDuplicate}
                disabled={
                  nameStatus === 'checking' ||
                  isSaving ||
                  !!validateDisplayName(displayName)
                }
                className="min-h-[44px] px-3.5 py-2 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface1)] hover:border-[var(--vds-primary)] text-[12px] font-bold text-[var(--vds-on-view1)] inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
              >
                {nameStatus === 'checking' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                )}
                <span>중복 확인</span>
              </button>
            </div>

            {/* 중복 확인 결과 Callout (VDS Callout 규격) */}
            {nameMessage && (
              <div
                className={`mt-2 rounded-[8px] px-3 py-2 text-[12px] font-medium flex items-center gap-1.5 border ${
                  nameStatus === 'available' || nameStatus === 'same'
                    ? 'bg-[var(--vds-success-container)] border-[var(--vds-success)]/30 text-[var(--vds-success)]'
                    : nameStatus === 'taken' ||
                        nameStatus === 'invalid' ||
                        nameStatus === 'error'
                      ? 'bg-[var(--vds-error-container)] border-[var(--vds-error)]/30 text-[var(--vds-error)]'
                      : 'bg-[var(--vds-surface1)] border-[var(--vds-outline1)] text-[var(--vds-on-view2)]'
                }`}
              >
                {(nameStatus === 'available' || nameStatus === 'same') && (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                )}
                {(nameStatus === 'taken' ||
                  nameStatus === 'invalid' ||
                  nameStatus === 'error') && (
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{nameMessage}</span>
              </div>
            )}
          </div>

          {/* 프로필 타이틀 (PRD 5.2: 최대 30자) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                프로필 타이틀 (선택)
              </label>
              <span className="text-[11px] text-[var(--vds-on-view3)]">
                {title.length}/30
              </span>
            </div>
            <input
              ref={titleInputRef}
              type="text"
              maxLength={30}
              placeholder="예: 프론트엔드 개발자, 대학생"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
            />
          </div>

          {/* 소개글 (PRD 5.2: 최대 120자) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                소개글 (선택)
              </label>
              <span className="text-[11px] text-[var(--vds-on-view3)]">
                {bio.length}/120
              </span>
            </div>
            <textarea
              ref={bioInputRef}
              rows={3}
              maxLength={120}
              placeholder="나를 소개하는 간단한 문구를 입력해보세요."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)] resize-none"
            />
          </div>

          {/* 프로필 이미지 업로드 & URL 입력 */}
          <div className="rounded-[12px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] p-3.5 space-y-2.5">
            <label className="flex items-center gap-1 text-[12px] text-[var(--vds-on-view1)] font-bold">
              <ImageIcon className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
              <span>프로필 사진 (선택)</span>
            </label>

            <input
              ref={avatarFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileSelect}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarFileInputRef.current?.click()}
                disabled={isSaving}
                className="min-h-[40px] px-3 py-2 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface2)] hover:border-[var(--vds-primary)] text-[12px] font-bold text-[var(--vds-on-view1)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
              >
                {isCompressingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--vds-primary)] shrink-0" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                )}
                <span>
                  {isCompressingAvatar
                    ? '이미지 압축 중...'
                    : '내 기기에서 이미지 선택'}
                </span>
              </button>

              {googleAccountPhotoURL &&
                (pendingAvatarBlob !== null ||
                  photoURL.trim() !== googleAccountPhotoURL) && (
                  <button
                    type="button"
                    onClick={() => {
                      clearPendingAvatar();
                      setPhotoURL(googleAccountPhotoURL);
                      setPreviewImgError(false);
                      setSubmitError(null);
                    }}
                    disabled={isSaving}
                    className="min-h-[40px] px-3 py-2 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface2)] hover:border-[var(--vds-primary)] text-[12px] font-medium text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Google 사진 사용</span>
                  </button>
                )}

              {(pendingAvatarBlob !== null || photoURL.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    clearPendingAvatar();
                    setPhotoURL('');
                    setPreviewImgError(false);
                    setSubmitError(null);
                  }}
                  disabled={isSaving}
                  className="min-h-[40px] px-3 py-2 rounded-[8px] border border-[var(--vds-error)]/25 bg-[var(--vds-error-container)] hover:border-[var(--vds-error)] text-[12px] font-medium text-[var(--vds-error)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>사진 제거</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-[var(--vds-on-view3)] leading-[1.4] break-keep">
              {pendingAvatarSizeLabel
                ? `선택한 이미지가 256×256 (${pendingAvatarSizeLabel})으로 압축되었습니다. 저장하기를 누르면 반영됩니다.`
                : '이미지를 선택하면 자동으로 256×256(200KB 이하) 정사각형으로 압축해 저장합니다.'}
            </p>

            <div>
              <label className="block text-[11px] text-[var(--vds-on-view2)] font-medium mb-1">
                또는 이미지 URL 직접 입력
              </label>
              <input
                ref={photoURLInputRef}
                type="text"
                placeholder="https://example.com/avatar.png"
                value={photoURL}
                onChange={(e) => {
                  clearPendingAvatar();
                  setPhotoURL(e.target.value);
                  setPreviewImgError(false);
                }}
                className="w-full min-h-[42px] px-3.5 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
              />
            </div>
          </div>

          {/* 웹사이트 / GitHub URL */}
          <div>
            <label className="flex items-center gap-1 text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
              <Globe className="w-3.5 h-3.5" />
              <span>웹사이트 / GitHub URL (선택)</span>
            </label>
            <input
              ref={websiteUrlInputRef}
              type="text"
              placeholder="예: https://github.com/username"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
            />
          </div>

          {/* 반응형 상태 지수 카드 (선택 사항) */}
          <div className="rounded-[12px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="profile-status-gauge-toggle"
                className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--vds-on-view1)] cursor-pointer"
              >
                <Gauge className="w-4 h-4 text-[var(--vds-primary)]" />
                <span>반응형 지수 카드</span>
              </label>
              <input
                id="profile-status-gauge-toggle"
                type="checkbox"
                checked={showStatusGauge}
                onChange={(e) => setShowStatusGauge(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--vds-primary)] cursor-pointer"
              />
            </div>

            {showStatusGauge && (
              <div className="space-y-3 pt-2 border-t border-[var(--vds-outline1)]">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                      지수 이름 <span className="text-[var(--vds-primary)]">*</span>
                    </label>
                    <span className="text-[11px] text-[var(--vds-on-view3)]">
                      {statusGaugeLabel.length}/30
                    </span>
                  </div>
                  <input
                    ref={statusGaugeLabelInputRef}
                    type="text"
                    maxLength={30}
                    placeholder="예: 프로젝트 진행률, 오늘의 집중도"
                    value={statusGaugeLabel}
                    onChange={(e) => setStatusGaugeLabel(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                      지수 수치 (%)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.1}
                        value={statusGaugeValue}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          setStatusGaugeValue(
                            isNaN(parsed)
                              ? 0
                              : Math.min(100, Math.max(0, parsed))
                          );
                        }}
                        className="w-20 min-h-[34px] px-2 text-right bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] text-[12px] font-bold focus:outline-none focus:border-[var(--vds-primary)]"
                      />
                      <span className="text-[12px] font-bold text-[var(--vds-on-view-primary)]">
                        %
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={normalizedCurrentGaugeValue}
                    onChange={(e) =>
                      setStatusGaugeValue(parseFloat(e.target.value))
                    }
                    className="w-full accent-[var(--vds-primary)] cursor-pointer"
                  />
                </div>

                {/* 미리보기 바 */}
                <div className="rounded-[8px] bg-[var(--vds-surface2)] border border-[var(--vds-outline1)] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-[var(--vds-on-view2)] font-medium truncate">
                      {statusGaugeLabel.trim() || '지수 이름 미리보기'}
                    </span>
                    <span className="text-[var(--vds-on-view-primary)] font-bold shrink-0">
                      {normalizedCurrentGaugeValue}%
                    </span>
                  </div>
                  <div className="w-full bg-[var(--vds-outline2)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-[var(--vds-primary)] h-1.5 rounded-full transition-all"
                      style={{ width: `${normalizedCurrentGaugeValue}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* D-Day 뱃지 (선택 사항) */}
          <div className="rounded-[12px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="profile-dday-toggle"
                className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--vds-on-view1)] cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[var(--vds-primary)]" />
                <span>D-Day 뱃지</span>
              </label>
              <input
                id="profile-dday-toggle"
                type="checkbox"
                checked={showDDayBadge}
                onChange={(e) => setShowDDayBadge(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--vds-primary)] cursor-pointer"
              />
            </div>

            {showDDayBadge && (
              <div className="space-y-3 pt-2 border-t border-[var(--vds-outline1)]">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                      뱃지 제목 <span className="text-[var(--vds-primary)]">*</span>
                    </label>
                    <span className="text-[11px] text-[var(--vds-on-view3)]">
                      {dDayLabel.length}/20
                    </span>
                  </div>
                  <input
                    ref={dDayLabelInputRef}
                    type="text"
                    maxLength={20}
                    placeholder="예: 프로젝트 런칭, 시험일"
                    value={dDayLabel}
                    onChange={(e) => setDDayLabel(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                    목표 날짜 <span className="text-[var(--vds-primary)]">*</span>
                  </label>
                  <input
                    type="date"
                    value={dDayDate}
                    onChange={(e) => setDDayDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)]"
                  />
                </div>

                {formatDDayBadgeText(dDayDate) && (
                  <div className="flex justify-center pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] rounded-full text-[12px] font-bold text-[var(--vds-on-view-primary)]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {dDayLabel.trim() || 'D-Day 제목'}{' '}
                        {formatDDayBadgeText(dDayDate)} (
                        {dDayDate.replace(/-/g, '.')})
                      </span>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 공감 버튼 (선택 사항) */}
          <div className="rounded-[12px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="profile-cheer-toggle"
                className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--vds-on-view1)] cursor-pointer"
              >
                <Heart className="w-4 h-4 text-[var(--vds-primary)]" />
                <span>공감 버튼</span>
              </label>
              <input
                id="profile-cheer-toggle"
                type="checkbox"
                checked={showCheerButton}
                onChange={(e) => setShowCheerButton(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--vds-primary)] cursor-pointer"
              />
            </div>

            {showCheerButton && (
              <div className="space-y-3 pt-2 border-t border-[var(--vds-outline1)]">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                      버튼 문구 <span className="text-[var(--vds-primary)]">*</span>
                    </label>
                    <span className="text-[11px] text-[var(--vds-on-view3)]">
                      {cheerButtonLabel.length}/20
                    </span>
                  </div>
                  <input
                    ref={cheerLabelInputRef}
                    type="text"
                    maxLength={20}
                    placeholder="예: 응원하기, 좋아요"
                    value={cheerButtonLabel}
                    onChange={(e) => setCheerButtonLabel(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                  />
                </div>

                <div className="flex justify-center pt-1">
                  <span className="min-h-[40px] inline-flex items-center gap-1.5 px-4 rounded-full bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[13px] font-bold text-[var(--vds-on-view1)]">
                    <Heart className="w-4 h-4 text-[var(--vds-primary)]" />
                    <span>
                      {cheerButtonLabel.trim() || '공감하기'}{' '}
                      {currentProfile?.cheerCount ?? 0}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 액션 버튼 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--vds-outline1)]">
            <span className="text-[11px] text-[var(--vds-on-view3)]">
              {!hasChanges ? '변경된 내용이 없습니다' : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="min-h-[44px] px-4 py-2 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isSaving || !isNameVerified || !hasChanges}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-[8px] bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] font-bold transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>
                      {isUploadingAvatar ? '이미지 업로드 중...' : '저장 중...'}
                    </span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>저장하기</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
