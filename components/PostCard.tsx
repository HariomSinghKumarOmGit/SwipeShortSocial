"use client";

import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Check, ExternalLink, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import EngagementRow from "@/components/ui/EngagementRow";
import { formatCompactNumber, relativeTime, scoreClass } from "@/lib/format";
import type { Post } from "@/types/post";

type PostCardProps = {
  post: Post;
  dragX?: MotionValue<number>;
};

export default function PostCard({ post, dragX }: PostCardProps) {
  const fallbackX = useMotionValue(0);
  const x = dragX ?? fallbackX;
  const approveOpacity = useTransform(x, [0, 100], [0, 1]);
  const rejectOpacity = useTransform(x, [-100, 0], [1, 0]);

  return (
    <article className="relative flex h-[min(68dvh,520px)] min-h-[480px] w-full max-w-[380px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
      <motion.div
        style={{ opacity: approveOpacity }}
        className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-green-500/40"
        aria-hidden="true"
      >
        <Check className="h-20 w-20 text-white" strokeWidth={3} />
      </motion.div>
      <motion.div
        style={{ opacity: rejectOpacity }}
        className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-red-500/40"
        aria-hidden="true"
      >
        <X className="h-20 w-20 text-white" strokeWidth={3} />
      </motion.div>

      <header className="border-b border-neutral-100 p-4 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-3">
          <Badge platform={post.platform} />
          <span className="truncate text-sm font-semibold text-neutral-950 dark:text-neutral-50">
            {post.authorName}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <span className="truncate">
            {post.author} · {relativeTime(post.postedAt)}
          </span>
          {post.authorFollowers !== undefined && post.authorFollowers !== null && (
            <span className="shrink-0 font-medium">
              {formatCompactNumber(post.authorFollowers)} followers
            </span>
          )}
        </div>
      </header>

      {post.mediaUrl ? (
        <div className="h-[190px] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.mediaUrl}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
      ) : (
        <div className="flex h-[150px] items-center justify-center bg-[#eef3f1] px-8 text-center text-sm font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
          Text post
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <p className="line-clamp-4 text-[15px] leading-6 text-neutral-800 dark:text-neutral-100">
          {post.content}
        </p>

        <div className="mt-auto space-y-4">
          <EngagementRow post={post} />

          <div className="flex items-center justify-between gap-3 border-t border-neutral-100 pt-3 dark:border-neutral-800">
            <span className={`text-sm font-bold ${scoreClass(post.engagementScore)}`}>
              Score: {post.engagementScore.toFixed(1)}
            </span>
            <a
              href={post.originalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-bold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800"
            >
              Open original
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
