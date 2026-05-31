import { Bookmark, Eye, Heart, MessageCircle, Repeat2 } from "lucide-react";
import { formatCompactNumber } from "@/lib/format";
import type { Post } from "@/types/post";

export default function EngagementRow({ post }: { post: Post }) {
  const stats = [
    { label: "Likes", icon: Heart, value: post.likes },
    { label: "Comments", icon: MessageCircle, value: post.comments },
    { label: "Shares", icon: Repeat2, value: post.shares },
    { label: "Views", icon: Eye, value: post.views },
    { label: "Saves", icon: Bookmark, value: post.saves },
  ].filter((item) => item.value !== null && item.value !== undefined);

  return (
    <div className="grid grid-cols-5 gap-1 text-xs font-semibold text-neutral-600 dark:text-neutral-300">
      {stats.map(({ label, icon: Icon, value }) => (
        <div
          key={label}
          className="flex min-w-0 items-center justify-center gap-1 rounded-md bg-neutral-100 px-1.5 py-2 dark:bg-neutral-800"
          title={label}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{formatCompactNumber(value)}</span>
        </div>
      ))}
    </div>
  );
}
