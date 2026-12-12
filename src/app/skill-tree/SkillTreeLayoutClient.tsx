"use client";

import { HydrationBoundary, dehydrate, useQueryClient } from "@tanstack/react-query";

import { useEffect } from "react";

import { Text } from "~/components/ui/Text";

import { TreeDataPrefetcher } from "./components/TreeDataPrefetcher";

export function SkillTreeLayoutClient({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  // Handle mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      // Update viewport height for mobile browsers
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty("--vh", `${vh}px`);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Text as="h1" className="sr-only">
        POE2 Passive Skill Tree Planner
      </Text>
      <TreeDataPrefetcher />
      <div
        className="flex flex-col w-full overflow-hidden bg-background"
        style={{
          height: "calc((var(--vh, 0vh) * 100) - 4rem)",
        }}
      >
        <div className="flex-1 relative">{children}</div>
      </div>
    </HydrationBoundary>
  );
}
