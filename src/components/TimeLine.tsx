import React from "react";
import { useFeatureFlags } from "../lib/remoteConfig";
import { filterVisibleTimelineItems } from "../lib/timeline";

export interface TimelineItem {
  id?: string;
  date: string;
  title: string;
  description: string;
}

interface TimelineProps {
  items: TimelineItem[];
}

export const Timeline: React.FC<TimelineProps> = ({ items }) => {
  const { flags } = useFeatureFlags();

  const visibleItems = filterVisibleTimelineItems(items, flags);

  return (
    <div className="text-gray-800 dark:text-gray-100">
      <div className="relative">
        <div className="absolute left-[7px] top-3 bottom-3 w-0.5 bg-gray-900 dark:bg-gray-200" />

        <div className="space-y-8">
          {visibleItems.map((item, index) => (
            <div key={item.id ?? index} className="relative pl-10">
              <span className="absolute left-0 top-2 w-4 h-4 rounded-full border-2 border-gray-900 dark:border-gray-200 bg-amber-300" />

              <div className="rounded-2xl border-2 border-gray-900 dark:border-gray-200 bg-white dark:bg-gray-900 p-6">
                <span className="inline-block text-xs font-mono uppercase tracking-wider text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full mb-3">
                  {item.date}
                </span>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Timeline;
