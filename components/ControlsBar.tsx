"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Archive, ChevronDown, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchNewPosts } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";
import { SORT_OPTIONS, type SortKey } from "@/hooks/useSortedPosts";

type ControlsBarProps = {
  sortKey: SortKey;
  onSortChange: (sortKey: SortKey) => void;
  onShowApproved: () => void;
};

export default function ControlsBar({
  sortKey,
  onSortChange,
  onShowApproved,
}: ControlsBarProps) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) {
      return;
    }

    const timer = window.setInterval(() => {
      setCooldown((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const fetchMutation = useMutation({
    mutationFn: fetchNewPosts,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["posts", "pending"] });
      pushToast(`Fetched ${result.inserted} posts (${result.skipped} skipped)`);

      if (result.errors.length) {
        pushToast(result.errors[0], "error");
      }
    },
    onError: (error) => {
      pushToast(error instanceof Error ? error.message : "Fetch failed", "error");
    },
  });

  const isFetchDisabled = fetchMutation.isPending || cooldown > 0;

  return (
    <div className="fixed inset-x-0 top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="safe-top mx-auto flex h-[76px] max-w-5xl items-center gap-2 px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            if (!isFetchDisabled) {
              setCooldown(60);
              fetchMutation.mutate();
            }
          }}
          disabled={isFetchDisabled}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-neutral-400 dark:bg-neutral-50 dark:text-neutral-950 dark:disabled:bg-neutral-700 dark:disabled:text-neutral-400"
        >
          <RefreshCw
            className={`h-4 w-4 shrink-0 ${fetchMutation.isPending ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span className="truncate">
            {cooldown > 0 ? `${cooldown}s` : "Fetch New Posts"}
          </span>
        </button>

        <label className="relative h-11 w-[112px] shrink-0">
          <span className="sr-only">Sort posts</span>
          <select
            value={sortKey}
            onChange={(event) => onSortChange(event.target.value as SortKey)}
            className="h-full w-full appearance-none rounded-lg border border-neutral-200 bg-white px-3 pr-8 text-sm font-bold text-neutral-900 outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-50"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
        </label>

        <button
          type="button"
          onClick={onShowApproved}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-900 transition active:scale-95 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-50"
          title="Approved posts"
          aria-label="Approved posts"
        >
          <Archive className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
