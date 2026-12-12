"use client";

import { Clock } from "lucide-react";

import { useEffect, useState } from "react";

import { timeAgo } from "~/utils/date";

interface TimeAgoProps {
  date: string;
}

export function TimeAgo({ date }: TimeAgoProps) {
  // Format date in a stable way for initial SSR render
  const formatStableDate = (date: string) => {
    const d = new Date(date);
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  };

  const [timeAgoText, setTimeAgoText] = useState(formatStableDate(date));

  useEffect(() => {
    // Switch to relative time after hydration
    const updateTime = () => setTimeAgoText(timeAgo(date));
    updateTime();

    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, [date]);

  return (
    <div className="flex items-center gap-1.5 text-sm text-foreground/60">
      <Clock className="w-3.5 h-3.5" />
      {timeAgoText}
    </div>
  );
}
