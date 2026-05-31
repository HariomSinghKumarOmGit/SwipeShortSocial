"use client";

import { useQuery } from "@tanstack/react-query";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
import PostCard from "@/components/PostCard";
import { useToast } from "@/components/ToastProvider";
import { getPendingPosts } from "@/lib/api";
import { usePostActions } from "@/hooks/usePostActions";
import { useSortedPosts, type SortKey } from "@/hooks/useSortedPosts";

const SWIPE_THRESHOLD = 100;

export default function SwipeDeck({ sortKey }: { sortKey: SortKey }) {
  const { pushToast } = useToast();
  const [lock, setLock] = useState(false);
  const [sessionCounts, setSessionCounts] = useState({ approved: 0, rejected: 0 });
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-10, 0, 10]);

  const { data = [], isLoading, isError, error } = useQuery({
    queryKey: ["posts", "pending"],
    queryFn: getPendingPosts,
  });

  const posts = useSortedPosts(data, sortKey);
  const visiblePosts = posts.slice(0, 3);
  const activePost = visiblePosts[0];
  const { approvePost, rejectPost, isActing } = usePostActions();

  async function decide(direction: "approve" | "reject") {
    if (!activePost || lock || isActing) {
      return;
    }

    setLock(true);
    const endX =
      direction === "approve"
        ? window.innerWidth + 180
        : -window.innerWidth - 180;

    await animate(x, endX, { duration: 0.22, ease: "easeOut" }).finished;

    try {
      if (direction === "approve") {
        await approvePost(activePost.id);
        setSessionCounts((current) => ({
          ...current,
          approved: current.approved + 1,
        }));
      } else {
        await rejectPost(activePost.id);
        setSessionCounts((current) => ({
          ...current,
          rejected: current.rejected + 1,
        }));
      }
    } catch (mutationError) {
      pushToast(
        mutationError instanceof Error ? mutationError.message : "Action failed",
        "error",
      );
    } finally {
      x.set(0);
      setLock(false);
    }
  }

  async function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (lock || isActing) {
      await animate(x, 0, {
        type: "spring",
        stiffness: 300,
        damping: 20,
      }).finished;
      return;
    }

    if (info.offset.x >= SWIPE_THRESHOLD) {
      await decide("approve");
      return;
    }

    if (info.offset.x <= -SWIPE_THRESHOLD) {
      await decide("reject");
      return;
    }

    await animate(x, 0, {
      type: "spring",
      stiffness: 300,
      damping: 20,
    }).finished;
  }

  if (isLoading) {
    return (
      <section className="grid min-h-dvh place-items-center px-6 pt-[92px]">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="grid min-h-dvh place-items-center px-6 pt-[92px] text-center">
        <div>
          <h1 className="text-xl font-bold">Queue unavailable</h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {error instanceof Error ? error.message : "Could not load posts"}
          </p>
        </div>
      </section>
    );
  }

  if (!activePost) {
    return (
      <section className="flex min-h-dvh items-center justify-center px-6 pt-[92px]">
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-normal">Queue empty</h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            Fetch new posts to keep going
          </p>
          <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-bold dark:border-neutral-800 dark:bg-neutral-900">
            <span className="text-green-600">{sessionCounts.approved} approved</span>
            <span className="h-1 w-1 rounded-full bg-neutral-300" />
            <span className="text-red-500">{sessionCounts.rejected} rejected</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-h-dvh flex-col items-center justify-center px-4 pb-8 pt-[108px]">
      <div className="relative h-[min(68dvh,520px)] min-h-[480px] w-full max-w-[380px]">
        {visiblePosts
          .map((post, index) => {
            const isTop = index === 0;

            return (
              <motion.div
                key={post.id}
                className="absolute inset-0"
                style={
                  isTop
                    ? {
                        x,
                        rotate,
                        zIndex: 10,
                      }
                    : { zIndex: 10 - index }
                }
                animate={
                  isTop
                    ? undefined
                    : {
                        scale: index === 1 ? 0.96 : 0.92,
                        y: index === 1 ? 8 : 16,
                        opacity: index === 1 ? 0.8 : 0.6,
                      }
                }
                transition={{ duration: 0.2 }}
                drag={isTop && !lock && !isActing ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={isTop ? handleDragEnd : undefined}
              >
                <PostCard post={post} dragX={isTop ? x : undefined} />
              </motion.div>
            );
          })
          .reverse()}
      </div>

      <div className="safe-bottom mt-6 flex items-center justify-center gap-8">
        <button
          type="button"
          onClick={() => decide("reject")}
          disabled={lock || isActing}
          className="grid h-14 w-14 place-items-center rounded-full border border-red-200 bg-white text-red-600 shadow-md transition active:scale-95 disabled:opacity-40 dark:border-red-900/60 dark:bg-neutral-900"
          title="Reject"
          aria-label="Reject"
        >
          <X className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => decide("approve")}
          disabled={lock || isActing}
          className="grid h-14 w-14 place-items-center rounded-full border border-green-200 bg-white text-green-600 shadow-md transition active:scale-95 disabled:opacity-40 dark:border-green-900/60 dark:bg-neutral-900"
          title="Approve"
          aria-label="Approve"
        >
          <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
