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
  getUserProfile,
  normalizeAndValidateProfileInput,
  ProfileUpdateInput,
  updateUserProfile,
  UserProfile,
} from '../lib/profile';

export const myLinkQueryKeys = {
  links: (uid: string | null) => ['links', uid] as const,
  profile: (uid: string | null) => ['profile', uid] as const,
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
    mutationFn: (id: string | number) => incrementLinkClicks(id, uid),
    onMutate: async (id) => {
      queryClient.setQueryData<LinkItem[]>(key, (old = []) =>
        old.map((item) =>
          item.id === id ? { ...item, clicks: (item.clicks || 0) + 1 } : item
        )
      );
    },
  });
}

export function useProfileQuery(uid: string | null) {
  return useQuery<UserProfile | null, Error>({
    queryKey: myLinkQueryKeys.profile(uid),
    queryFn: () => getUserProfile(uid!),
    enabled: !!uid,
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
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData<UserProfile | null>(key, optimisticProfile);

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
