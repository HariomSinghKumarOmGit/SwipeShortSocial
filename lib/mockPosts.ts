import type { Post } from "@/types/post";

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

export const MOCK_POSTS: Post[] = [
  {
    id: "mock-1",
    platform: "twitter",
    author: "@levelsio",
    authorName: "Pieter Levels",
    content:
      "Tiny product loops win when they feel good on a phone. Keep the review flow quick, visible, and slightly fun.",
    mediaUrl: null,
    originalUrl: "https://x.com/levelsio",
    status: "pending",
    likes: 1280,
    comments: 94,
    shares: 210,
    views: 82000,
    saves: 0,
    engagementScore: 2.6,
    authorFollowers: 1200000,
    fetchedAt: new Date(now - 20 * 60 * 1000).toISOString(),
    postedAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    ttl: Math.floor((now + 7 * day) / 1000),
  },
  {
    id: "mock-2",
    platform: "instagram",
    author: "@socialself",
    authorName: "Social Self",
    content:
      "Swipe review queue prototype: fast approve/reject, native-feeling gestures, and a clean approved feed for follow-up.",
    mediaUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
    originalUrl: "https://www.instagram.com/",
    status: "pending",
    likes: 8920,
    comments: 312,
    shares: 118,
    views: null,
    saves: 506,
    engagementScore: 100,
    authorFollowers: 45000,
    fetchedAt: new Date(now - 45 * 60 * 1000).toISOString(),
    postedAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    ttl: Math.floor((now + 7 * day) / 1000),
  },
  {
    id: "mock-3",
    platform: "youtube",
    author: "@buildfast",
    authorName: "Build Fast",
    content:
      "Designing a moderation deck for creators: motion thresholds, mobile ergonomics, and why empty states need real feedback.",
    mediaUrl:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
    originalUrl: "https://www.youtube.com/",
    status: "pending",
    likes: 24100,
    comments: 720,
    shares: 950,
    views: 481000,
    saves: 0,
    engagementScore: 5.9,
    authorFollowers: 850000,
    fetchedAt: new Date(now - 70 * 60 * 1000).toISOString(),
    postedAt: new Date(now - day).toISOString(),
    ttl: Math.floor((now + 7 * day) / 1000),
  },
  {
    id: "mock-4",
    platform: "twitter",
    author: "@naval",
    authorName: "Naval",
    content:
      "A clear queue is a calm mind. Sort by freshness, decide once, and move on.",
    mediaUrl: null,
    originalUrl: "https://x.com/naval",
    status: "pending",
    likes: 34200,
    comments: 1180,
    shares: 5400,
    views: 1900000,
    saves: 0,
    engagementScore: 2.8,
    authorFollowers: 2400000,
    fetchedAt: new Date(now - 90 * 60 * 1000).toISOString(),
    postedAt: new Date(now - 2 * day).toISOString(),
    ttl: Math.floor((now + 7 * day) / 1000),
  },
];

export function createFetchedMockPosts(): Post[] {
  const fetchedAt = new Date().toISOString();
  const ttl = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;

  return [
    {
      ...MOCK_POSTS[0],
      id: `mock-fetch-${Date.now()}-1`,
      fetchedAt,
      postedAt: new Date().toISOString(),
      ttl,
      status: "pending",
    },
    {
      ...MOCK_POSTS[1],
      id: `mock-fetch-${Date.now()}-2`,
      fetchedAt,
      postedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
      ttl,
      status: "pending",
    },
  ];
}
