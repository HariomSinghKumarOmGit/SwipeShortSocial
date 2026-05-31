"use client";

import { useState } from "react";
import ApprovedFeed from "@/components/ApprovedFeed";
import ControlsBar from "@/components/ControlsBar";
import SwipeDeck from "@/components/SwipeDeck";
import type { SortKey } from "@/hooks/useSortedPosts";

type ViewState = "deck" | "approved";

export default function Home() {
  const [view, setView] = useState<ViewState>("deck");
  const [sortKey, setSortKey] = useState<SortKey>("newest");

  return (
    <main className="min-h-dvh bg-[#f6f7f4] text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      {view === "deck" ? (
        <>
          <ControlsBar
            sortKey={sortKey}
            onSortChange={setSortKey}
            onShowApproved={() => setView("approved")}
          />
          <SwipeDeck sortKey={sortKey} />
        </>
      ) : (
        <ApprovedFeed onBack={() => setView("deck")} />
      )}
    </main>
  );
}
