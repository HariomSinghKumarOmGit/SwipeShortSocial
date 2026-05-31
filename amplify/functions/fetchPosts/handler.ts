import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../data/resource";

type WatchItem =
  | { platform: "twitter"; handle: string }
  | { platform: "instagram"; handle: string }
  | { platform: "youtube"; channelId: string };

type Platform = WatchItem["platform"];

type NormalizedPost = {
  platform: Platform;
  author: string;
  authorName: string;
  content: string;
  mediaUrl?: string | null;
  originalUrl: string;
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
  status: "pending";
};

const WATCH_LIST: WatchItem[] = [
  { platform: "twitter", handle: "shobhittt007" },
  { platform: "twitter", handle: "Byte_Nomadd" },
  { platform: "twitter", handle: "dharanshi_" },
  { platform: "twitter", handle: "KarthikNagpuri" },
  { platform: "twitter", handle: "khushiirl" },
  { platform: "twitter", handle: "PratikSinhatwt" },
  { platform: "twitter", handle: "nick_realm_01" },
  { platform: "twitter", handle: "_Chandan_17" },
  { platform: "twitter", handle: "levelsio" },
  { platform: "twitter", handle: "naval" },
  { platform: "youtube", channelId: "UCnUYZLuoy1rq1aVMwx4aTzw" },
  { platform: "instagram", handle: "apifytech" },
];

const APIFY_BASE_URL = "https://api.apify.com/v2/actors";

let dataClient: ReturnType<typeof generateClient<Schema>> | undefined;

async function getDataClient() {
  if (!dataClient) {
    const { resourceConfig, libraryOptions } =
      await getAmplifyDataClientConfig(process.env as never);
    Amplify.configure(resourceConfig, libraryOptions);
    dataClient = generateClient<Schema>();
  }

  return dataClient;
}

function toInt(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.round(value));
  }

  if (typeof value === "string") {
    const normalized = value.replace(/[,\s]/g, "").toLowerCase();
    const suffix = normalized.at(-1);
    const multiplier =
      suffix === "k" ? 1_000 : suffix === "m" ? 1_000_000 : suffix === "b" ? 1_000_000_000 : 1;
    const numeric = Number.parseFloat(multiplier === 1 ? normalized : normalized.slice(0, -1));

    if (Number.isFinite(numeric)) {
      return Math.max(0, Math.round(numeric * multiplier));
    }
  }

  return 0;
}

function firstString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

function firstUrl(...values: unknown[]) {
  const value = firstString(...values);
  return value.startsWith("http") ? value : null;
}

function computeEngagementScore(metrics: {
  likes: number;
  comments: number;
  shares: number;
  saves?: number | null;
  views?: number | null;
}) {
  const weighted =
    metrics.likes +
    metrics.comments * 2 +
    metrics.shares * 3 +
    (metrics.saves ?? 0) * 2;

  const score =
    metrics.views && metrics.views > 0
      ? (weighted / Math.max(metrics.views, 1)) * 100
      : weighted;

  return Math.min(100, Math.round(score * 10) / 10);
}

function actorPath(actorId: string) {
  return actorId.replace("/", "~");
}

async function runApifyActor(actorId: string, input: Record<string, unknown>) {
  const token = process.env.APIFY_API_TOKEN;

  if (!token) {
    throw new Error("APIFY_API_TOKEN is not configured.");
  }

  const url = new URL(
    `${APIFY_BASE_URL}/${actorPath(actorId)}/run-sync-get-dataset-items`,
  );
  url.searchParams.set("format", "json");
  url.searchParams.set("clean", "true");
  url.searchParams.set("limit", process.env.APIFY_MAX_ITEMS_PER_ACCOUNT ?? "10");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Apify ${actorId} failed: ${response.status} ${body}`);
  }

  const payload = (await response.json()) as unknown;

  if (Array.isArray(payload)) {
    return payload as Record<string, unknown>[];
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data?: { items?: unknown[] } }).data?.items)
  ) {
    return (payload as { data: { items: Record<string, unknown>[] } }).data.items;
  }

  return [];
}

function inputForWatchItem(item: WatchItem) {
  const maxItems = toInt(process.env.APIFY_MAX_ITEMS_PER_ACCOUNT) || 10;

  if (item.platform === "twitter") {
    return {
      actorId: process.env.APIFY_TWITTER_ACTOR_ID ?? "apidojo/tweet-scraper",
      input: {
        twitterHandles: [item.handle],
        author: item.handle,
        sort: "Latest",
        maxItems,
      },
    };
  }

  if (item.platform === "instagram") {
    return {
      actorId:
        process.env.APIFY_INSTAGRAM_ACTOR_ID ?? "apify/instagram-api-scraper",
      input: {
        directUrls: [`https://www.instagram.com/${item.handle}/`],
        resultsType: "posts",
        resultsLimit: maxItems,
        onlyPostsNewerThan: "7 days",
        addParentData: true,
      },
    };
  }

  return {
    actorId: process.env.APIFY_YOUTUBE_ACTOR_ID ?? "streamers/youtube-scraper",
    input: {
      startUrls: [
        {
          url: `https://www.youtube.com/channel/${item.channelId}/videos`,
        },
      ],
      maxResults: maxItems,
      maxResultsShorts: 0,
      maxResultStreams: 0,
      sortVideosBy: "NEWEST",
      downloadSubtitles: false,
    },
  };
}

function normalizeApifyItem(
  watchItem: WatchItem,
  item: Record<string, unknown>,
): NormalizedPost | null {
  const fetchedAt = new Date().toISOString();
  const ttl = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;

  if (watchItem.platform === "instagram") {
    const originalUrl = firstString(item.url, item.postUrl, item.shortCode);
    const likes = toInt(item.likesCount ?? item.likes);
    const comments = toInt(item.commentsCount ?? item.comments);
    const shares = toInt(item.sharesCount ?? item.shares);
    const saves = toInt(item.savesCount ?? item.saves);
    const views = toInt(item.videoViewCount ?? item.videoPlayCount ?? item.views);
    const mediaUrl =
      firstUrl(item.displayUrl, item.imageUrl, item.videoUrl) ??
      (Array.isArray(item.images) ? firstUrl(item.images[0]) : null);
    const content = firstString(item.caption, item.text, item.title);

    if (!originalUrl || !content) {
      return null;
    }

    const ownerObject =
      item.owner && typeof item.owner === "object"
        ? (item.owner as Record<string, unknown>)
        : {};

    const authorFollowers = toInt(
      item.followersCount ??
        item.followers ??
        ownerObject.followersCount ??
        ownerObject.followers,
    );

    return {
      platform: "instagram",
      author: `@${firstString(item.ownerUsername, item.profileUsername, watchItem.handle)}`,
      authorName: firstString(item.ownerFullName, item.fullName, watchItem.handle),
      content,
      mediaUrl,
      originalUrl: originalUrl.startsWith("http")
        ? originalUrl
        : `https://www.instagram.com/p/${originalUrl}/`,
      likes,
      comments,
      shares,
      views: views || null,
      saves,
      engagementScore: computeEngagementScore({
        likes,
        comments,
        shares,
        saves,
        views,
      }),
      authorFollowers,
      fetchedAt,
      postedAt: firstString(item.timestamp, item.createdAt, fetchedAt),
      ttl,
      status: "pending",
    };
  }

  if (watchItem.platform === "youtube") {
    const likes = toInt(item.likes ?? item.likeCount);
    const comments = toInt(item.commentsCount ?? item.commentCount);
    const shares = toInt(item.shares);
    const views = toInt(item.viewCount ?? item.views);
    const originalUrl = firstString(item.url, item.videoUrl);
    const content = firstString(item.text, item.description, item.title);

    if (!originalUrl || !content) {
      return null;
    }

    const authorFollowers = toInt(
      item.channelSubscriberCount ??
        item.subscriberCount ??
        item.subscribers ??
        (item.channelInfo && typeof item.channelInfo === "object"
          ? (item.channelInfo as Record<string, unknown>).subscriberCount
          : 0),
    );

    return {
      platform: "youtube",
      author: firstString(item.channelUrl, watchItem.channelId),
      authorName: firstString(item.channelName, "YouTube"),
      content,
      mediaUrl: firstUrl(item.thumbnailUrl, item.thumbnail),
      originalUrl,
      likes,
      comments,
      shares,
      views: views || null,
      saves: null,
      engagementScore: computeEngagementScore({
        likes,
        comments,
        shares,
        views,
      }),
      authorFollowers,
      fetchedAt,
      postedAt: firstString(item.date, item.uploadDate, fetchedAt),
      ttl,
      status: "pending",
    };
  }

  const authorObject =
    item.author && typeof item.author === "object"
      ? (item.author as Record<string, unknown>)
      : {};
  const likes = toInt(item.likeCount ?? item.favoriteCount ?? item.likes);
  const comments = toInt(item.replyCount ?? item.commentsCount ?? item.replies);
  const shares = toInt(item.retweetCount ?? item.quoteCount ?? item.shares);
  const views = toInt(item.viewCount ?? item.views);
  const saves = toInt(item.bookmarkCount ?? item.saves);
  const originalUrl = firstString(item.url, item.twitterUrl);
  const content = firstString(item.text, item.fullText, item.content);

  if (!originalUrl || !content) {
    return null;
  }

  const authorFollowers = toInt(
    authorObject.followersCount ??
      authorObject.followers ??
      item.followersCount ??
      item.followers,
  );

  return {
    platform: "twitter",
    author: `@${firstString(
      item.userName,
      authorObject.userName,
      authorObject.username,
      watchItem.handle,
    )}`,
    authorName: firstString(
      item.name,
      authorObject.name,
      authorObject.displayName,
      watchItem.handle,
    ),
    content,
    mediaUrl:
      firstUrl(item.mediaUrl, item.image, item.thumbnail) ??
      (Array.isArray(item.media) && item.media[0]
        ? firstUrl((item.media[0] as Record<string, unknown>).url)
        : null),
    originalUrl,
    likes,
    comments,
    shares,
    views: views || null,
    saves,
    engagementScore: computeEngagementScore({
      likes,
      comments,
      shares,
      saves,
      views,
    }),
    authorFollowers,
    fetchedAt,
    postedAt: firstString(item.createdAt, item.created_at, fetchedAt),
    ttl,
    status: "pending",
  };
}

export const handler: Schema["fetchNewPosts"]["functionHandler"] = async () => {
  const client = await getDataClient();
  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const watchItem of WATCH_LIST) {
    try {
      const { actorId, input } = inputForWatchItem(watchItem);
      const items = await runApifyActor(actorId, input);

      for (const item of items) {
        const normalized = normalizeApifyItem(watchItem, item);

        if (!normalized) {
          skipped += 1;
          continue;
        }

        const existing = await client.models.Post.list({
          filter: { originalUrl: { eq: normalized.originalUrl } },
          limit: 1,
        });

        if (existing.data.length) {
          skipped += 1;
          continue;
        }

        const created = await client.models.Post.create(normalized);

        if (created.errors?.length) {
          errors.push(
            `Create failed for ${normalized.originalUrl}: ${created.errors
              .map((error) => error.message)
              .join(", ")}`,
          );
          continue;
        }

        inserted += 1;
      }
    } catch (error) {
      errors.push(
        `${watchItem.platform}: ${
          error instanceof Error ? error.message : "Unknown fetch error"
        }`,
      );
    }
  }

  return { inserted, skipped, errors };
};
