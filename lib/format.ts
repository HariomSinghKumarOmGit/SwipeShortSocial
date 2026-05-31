export function formatCompactNumber(value?: number | null) {
  if (!value) {
    return "0";
  }

  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export function relativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function scoreClass(score: number) {
  if (score >= 8) {
    return "text-green-600 dark:text-green-400";
  }

  if (score >= 6) {
    return "text-blue-600 dark:text-blue-400";
  }

  if (score >= 3) {
    return "text-amber-500 dark:text-amber-400";
  }

  return "text-neutral-400 dark:text-neutral-500";
}
