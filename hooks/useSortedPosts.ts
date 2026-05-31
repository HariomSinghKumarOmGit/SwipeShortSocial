import { useMemo } from "react";
import type { Post } from "@/types/post";

export type SortKey = "newest" | "oldest" | "engagement" | "likes" | "followers";

export const SORT_OPTIONS: Array<{ label: string; value: SortKey }> = [
  { label: "Newest first", value: "newest" },
  { label: "Highest engagement", value: "engagement" },
  { label: "Most likes", value: "likes" },
  { label: "Most followers", value: "followers" },
  { label: "Oldest first", value: "oldest" },
];

export function sortPosts(posts: Post[], sortKey: SortKey) {
  return [...posts].sort((a, b) => {
    if (sortKey === "followers") {
      return b.authorFollowers - a.authorFollowers;
    }

    if (sortKey === "engagement") {
      return b.engagementScore - a.engagementScore;
    }

    if (sortKey === "likes") {
      return b.likes - a.likes;
    }

    const aTime = new Date(a.postedAt).getTime();
    const bTime = new Date(b.postedAt).getTime();
    return sortKey === "oldest" ? aTime - bTime : bTime - aTime;
  });
}

export function useSortedPosts(posts: Post[] = [], sortKey: SortKey) {
  return useMemo(() => sortPosts(posts, sortKey), [posts, sortKey]);
}
