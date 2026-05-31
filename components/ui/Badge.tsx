import type { Platform } from "@/types/post";

const styles: Record<Platform, string> = {
  instagram: "bg-pink-500 text-white",
  twitter: "bg-neutral-950 text-white dark:bg-sky-500",
  youtube: "bg-red-600 text-white",
};

const labels: Record<Platform, string> = {
  instagram: "Instagram",
  twitter: "X",
  youtube: "YouTube",
};

export default function Badge({ platform }: { platform: Platform }) {
  return (
    <span
      className={`inline-flex h-7 items-center rounded-full px-3 text-[11px] font-bold uppercase tracking-normal ${styles[platform]}`}
    >
      {labels[platform]}
    </span>
  );
}
