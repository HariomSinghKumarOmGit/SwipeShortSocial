export type Platform = "instagram" | "twitter" | "youtube";

export type PostStatus = "pending" | "approved" | "rejected";

export interface Post {
  id: string;
  platform: Platform;
  author: string;
  authorName: string;
  content: string;
  mediaUrl?: string | null;
  originalUrl: string;
  status: PostStatus;
  likes: number;
  comments: number;
  shares: number;
  views?: number | null;
  saves?: number | null;
  engagementScore: number;
  authorFollowers: number;
  fetchedAt: string;
  postedAt: string;
  ttl: number;
}

export interface FetchPostsResult {
  inserted: number;
  skipped: number;
  errors: string[];
}
