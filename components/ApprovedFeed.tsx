"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, ExternalLink, Loader2 } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatCompactNumber, formatDate, scoreClass } from "@/lib/format";
import { getApprovedPosts } from "@/lib/api";
import {
  SORT_OPTIONS,
  useSortedPosts,
  type SortKey,
} from "@/hooks/useSortedPosts";
import { useState } from "react";

export default function ApprovedFeed({ onBack }: { onBack: () => void }) {
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const { data = [], isLoading } = useQuery({
    queryKey: ["posts", "approved"],
    queryFn: getApprovedPosts,
  });
  const posts = useSortedPosts(data, sortKey);

  return (
    <section className="min-h-dvh">
      <header className="safe-top sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 px-3 pb-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-900 transition active:scale-95 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-50"
            title="Back"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <h1 className="min-w-0 flex-1 truncate text-lg font-black tracking-normal">
            Approved Posts
          </h1>

          <label className="relative h-11 w-[138px] shrink-0">
            <span className="sr-only">Sort approved posts</span>
            <select
              value={sortKey}
              onChange={(event) => setSortKey(event.target.value as SortKey)}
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
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-3 py-4">
        {isLoading ? (
          <div className="grid min-h-[45dvh] place-items-center">
            <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
          </div>
        ) : posts.length === 0 ? (
          <div className="grid min-h-[45dvh] place-items-center text-center">
            <div>
              <h2 className="text-xl font-black tracking-normal">Nothing approved yet</h2>
              <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                Approved posts will collect here
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Badge platform={post.platform} />
                    <span className={`text-sm font-black ${scoreClass(post.engagementScore)}`}>
                      {post.engagementScore.toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-3 min-w-0">
                    <div className="truncate text-sm font-bold text-neutral-950 dark:text-neutral-50">
                      {post.authorName}{" "}
                      <span className="font-semibold text-neutral-500">
                        {post.author}
                      </span>
                    </div>
                    <p className="line-clamp-2 mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                      {post.content}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-xs font-bold text-neutral-500">
                    <span>{formatCompactNumber(post.likes)} likes</span>
                    <span>{formatCompactNumber(post.authorFollowers)} followers</span>
                    <span>{formatDate(post.postedAt)}</span>
                    <a
                      href={post.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-neutral-900 dark:text-neutral-50"
                      aria-label="Open original"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="hidden overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-neutral-100 text-xs uppercase tracking-normal text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                  <tr>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Author</th>
                    <th className="px-4 py-3">Content</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Likes</th>
                    <th className="px-4 py-3">Followers</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr
                      key={post.id}
                      className="border-t border-neutral-100 dark:border-neutral-800"
                    >
                      <td className="px-4 py-3">
                        <Badge platform={post.platform} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-neutral-950 dark:text-neutral-50">
                          {post.authorName}
                        </div>
                        <div className="text-xs text-neutral-500">{post.author}</div>
                      </td>
                      <td className="max-w-md px-4 py-3 text-neutral-600 dark:text-neutral-300">
                        <p className="line-clamp-2">{post.content}</p>
                      </td>
                      <td className={`px-4 py-3 font-black ${scoreClass(post.engagementScore)}`}>
                        {post.engagementScore.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatCompactNumber(post.likes)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-neutral-500">
                        {formatCompactNumber(post.authorFollowers)}
                      </td>
                      <td className="px-4 py-3 text-neutral-500">
                        {formatDate(post.postedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={post.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-900 dark:border-neutral-700 dark:text-neutral-50"
                          aria-label="Open original"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
