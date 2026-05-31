"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { Post } from "@/types/post";

export function usePostActions() {
  const queryClient = useQueryClient();

  const approveMutation = useMutation({
    mutationFn: api.approvePost,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["posts", "pending"] });
      const previousPending = queryClient.getQueryData<Post[]>([
        "posts",
        "pending",
      ]);

      queryClient.setQueryData<Post[]>(["posts", "pending"], (current = []) =>
        current.filter((post) => post.id !== id),
      );

      return { previousPending };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(["posts", "pending"], context?.previousPending);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["posts", "pending"] });
      queryClient.invalidateQueries({ queryKey: ["posts", "approved"] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: api.rejectPost,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["posts", "pending"] });
      const previousPending = queryClient.getQueryData<Post[]>([
        "posts",
        "pending",
      ]);

      queryClient.setQueryData<Post[]>(["posts", "pending"], (current = []) =>
        current.filter((post) => post.id !== id),
      );

      return { previousPending };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(["posts", "pending"], context?.previousPending);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["posts", "pending"] });
    },
  });

  return {
    approvePost: approveMutation.mutateAsync,
    rejectPost: rejectMutation.mutateAsync,
    isActing: approveMutation.isPending || rejectMutation.isPending,
  };
}
