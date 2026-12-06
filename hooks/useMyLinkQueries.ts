'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { User } from 'firebase/auth';
import { LinkItem } from '../data/links';
import {
  addLinkToFirestore,
  deleteLinkFromFirestore,
  getUserLinks,
  incrementLinkClicks,
  NewLinkInput,
  seedDummyLinksToFirestore,
  toggleLinkFavoriteInFirestore,
  updateLinkInFirestore,
} from '../lib/links';
import {
  checkDisplayNameAvailability,
  ensureUserProfileInitialized,
  findUserProfileByDisplayName,
  getUserProfile,
  normalizeAndValidateProfileInput,
  normalizeDisplayName,
  ProfileUpdateInput,
  updateProfileCheerCount,
  updateUserProfile,
  UserProfile,
} from '../lib/profile';

export const myLinkQueryKeys = {
  links: (uid: string | null) => ['links', uid] as const,
  profile: (uid: string | null) => ['profile', uid] as const,
  profileByDisplayName: (displayNameLower: string) =>
    ['profileByDisplayName', displayNameLower] as const,
};

export function useLinksQuery(uid: string | null) {
  return useQuery<LinkItem[], Error>({
    queryKey: myLinkQueryKeys.links(uid),
    queryFn: () => getUserLinks(uid),
    enabled: !!uid,
  });
}

export function useAddLinkMutation(uid: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: NewLinkInput) => addLinkToFirestore(input, uid),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: myLinkQueryKeys.links(uid),
      });
    },
  });
}

export function useUpdateLinkMutation(uid: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: NewLinkInput }) =>
      updateLinkInFirestore(id, input, uid),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: myLinkQueryKeys.links(uid),
      });
    },
  });
}

export function useDeleteLinkMutation(uid: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLinkFromFirestore(id, uid),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: myLinkQueryKeys.links(uid),
      });
    },
  });
}

export function useSeedLinksMutation(uid: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => seedDummyLinksToFirestore(uid),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: myLinkQueryKeys.links(uid),
      });
    },
  });
}

export function useToggleFavoriteMutation(uid: string | null) {
  const queryClient = useQueryClient();
  const key = myLinkQueryKeys.links(uid);

  return useMutation({
    mutationFn: ({
      id,
      currentFavorite,
    }: {
      id: string | number;
      currentFavorite: boolean;
    }) => toggleLinkFavoriteInFirestore(id, currentFavorite, uid),
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previousLinks = queryClient.getQueryData<LinkItem[]>(key);

      queryClient.setQueryData<LinkItem[]>(key, (old = []) =>
        old.map((item) =>
          item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
        )
      );

      return { previousLinks };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousLinks) {
        queryClient.setQueryData(key, context.previousLinks);
      }
    },
  });
}

export function useIncrementClicksMutation(uid: string | null) {
  const queryClient = useQueryClient();
  const key = myLinkQueryKeys.links(uid);

  return useMutation({
    mutationFn: (id: string | number) => {
      if (!uid) {
        return Promise.reject(new Error('클릭 수를 저장할 사용자 ID가 없습니다.'));
      }
      return incrementLinkClicks(id, uid);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previousLinks = queryClient.getQueryData<LinkItem[]>(key);

      queryClient.setQueryData<LinkItem[]>(key, (old) => {
        if (!old) return old;
        return old.map((item) =>
          item.id === id ? { ...item, clicks: (item.clicks ?? 0) + 1 } : item
        );
      });

      return { previousLinks };
    },
    onError: (_err, _id, context) => {
      if (context?.previousLinks !== undefined) {
        queryClient.setQueryData(key, context.previousLinks);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

export function useProfileQuery(uid: string | null, user?: User | null) {
  return useQuery<UserProfile | null, Error>({
    queryKey: myLinkQueryKeys.profile(uid),
    queryFn: async () => {
      const existing = await getUserProfile(uid!);
      if (existing) return existing;
      if (user) {
        try {
          return await ensureUserProfileInitialized(user);
        } catch (err) {
          console.warn('Initial profile setup skipped:', err);
          return null;
        }
      }
      return null;
    },
    enabled: !!uid,
  });
}

export function useProfileByDisplayNameQuery(
  displayName: string,
  enabled = true
) {
  const normalized = normalizeDisplayName(displayName);
  return useQuery<UserProfile | null, Error>({
    queryKey: myLinkQueryKeys.profileByDisplayName(normalized),
    queryFn: () => findUserProfileByDisplayName(displayName),
    enabled: enabled && !!normalized,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      user,
      input,
    }: {
      user: User;
      input: ProfileUpdateInput;
    }) => updateUserProfile(user, input),
    onMutate: async ({ user, input }) => {
      const key = myLinkQueryKeys.profile(user.uid);
      await queryClient.cancelQueries({ queryKey: key });
      const previousProfile = queryClient.getQueryData<UserProfile | null>(key);

      const normalized = normalizeAndValidateProfileInput(input);
      const optimisticProfile: UserProfile = {
        uid: user.uid,
        displayName: normalized.displayName,
        displayNameLower: normalized.displayNameLower,
        title: normalized.title,
        bio: normalized.bio,
        photoURL: normalized.photoURL,
        websiteUrl: normalized.websiteUrl,
        email: user.email || '',
        showStatusGauge: normalized.showStatusGauge,
        statusGaugeLabel: normalized.statusGaugeLabel,
        statusGaugeValue: normalized.statusGaugeValue,
        showDDayBadge: normalized.showDDayBadge,
        dDayLabel: normalized.dDayLabel,
        dDayDate: normalized.dDayDate,
        showCheerButton: normalized.showCheerButton,
        cheerButtonLabel: normalized.cheerButtonLabel,
        cheerCount: previousProfile?.cheerCount ?? 0,
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData<UserProfile | null>(key, optimisticProfile);
      queryClient.setQueryData<UserProfile | null>(
        myLinkQueryKeys.profileByDisplayName(optimisticProfile.displayNameLower),
        optimisticProfile
      );

      return { previousProfile, key };
    },
    onError: (_error, _variables, context) => {
      if (context) {
        queryClient.setQueryData(context.key, context.previousProfile ?? null);
      }
    },
    onSuccess: (updated, variables) => {
      queryClient.setQueryData(
        myLinkQueryKeys.profile(variables.user.uid),
        updated
      );
      queryClient.setQueryData(
        myLinkQueryKeys.profileByDisplayName(updated.displayNameLower),
        updated
      );
      queryClient.invalidateQueries({
        queryKey: ['profileByDisplayName'],
      });
    },
  });
}

export function useToggleCheerMutation(
  uid: string | null,
  displayName?: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (delta: 1 | -1) => {
      if (!uid) {
        return Promise.resolve();
      }
      return updateProfileCheerCount(uid, delta);
    },
    onMutate: async (delta) => {
      const uidKey = myLinkQueryKeys.profile(uid);
      const nameKey = displayName
        ? myLinkQueryKeys.profileByDisplayName(normalizeDisplayName(displayName))
        : null;

      await queryClient.cancelQueries({ queryKey: uidKey });
      if (nameKey) {
        await queryClient.cancelQueries({ queryKey: nameKey });
      }

      const prevUidProfile = queryClient.getQueryData<UserProfile | null>(uidKey);
      const prevNameProfile = nameKey
        ? queryClient.getQueryData<UserProfile | null>(nameKey)
        : undefined;

      const patchCount = (prev: UserProfile | null | undefined) => {
        if (!prev) return prev;
        return {
          ...prev,
          cheerCount: Math.max(0, (prev.cheerCount || 0) + delta),
        };
      };

      if (uid) {
        queryClient.setQueryData<UserProfile | null>(uidKey, patchCount);
      }
      if (nameKey) {
        queryClient.setQueryData<UserProfile | null>(nameKey, patchCount);
      }

      return { uidKey, nameKey, prevUidProfile, prevNameProfile };
    },
    onError: (_err, _delta, context) => {
      if (!context) return;
      if (context.prevUidProfile !== undefined) {
        queryClient.setQueryData(context.uidKey, context.prevUidProfile);
      }
      if (context.nameKey && context.prevNameProfile !== undefined) {
        queryClient.setQueryData(context.nameKey, context.prevNameProfile);
      }
    },
  });
}

export function useCheckDisplayNameMutation() {
  return useMutation({
    mutationFn: ({
      displayName,
      currentUid,
      currentDisplayName,
    }: {
      displayName: string;
      currentUid: string;
      currentDisplayName?: string;
    }) =>
      checkDisplayNameAvailability(displayName, currentUid, currentDisplayName),
  });
}
