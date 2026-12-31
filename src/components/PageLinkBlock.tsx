import { ArrowRight } from "lucide-react";

interface PageLinkBlockProps {
  href: string;
  title: string;
  desc1: string;
  desc2: string;
}

export default function PageLinkBlock({
  href,
  title,
  desc1,
  desc2,
}: PageLinkBlockProps) {
  return (
    <a href={href} className="group ink-card ink-lift block h-full p-7">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white">
          {title}
        </h2>
        <ArrowRight
          size={22}
          aria-hidden="true"
          className="mt-1 flex-shrink-0 text-gray-900 transition-transform group-hover:translate-x-1 dark:text-white"
        />
      </div>
      <p className="mb-2 inline-block rounded-md bg-amber-300 px-2 py-0.5 text-sm font-bold text-gray-900">
        {desc1}
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-400">{desc2}</p>
    </a>
  );
}
