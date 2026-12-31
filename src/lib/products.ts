import type { Lang } from "../i18n/types";

export interface Product {
  title: string;
  description: string;
  url: string;
  tech: string[];
}

export const productsByLang: Record<Lang, Product[]> = {
  ja: [
    {
      title: "OSS Contribute Search",
      description:
        "登録したリポジトリごとに、GitHub上の自分のIssue作成・PR作成・PRレビュー件数を横断で確認できるツールです。",
      url: "https://oss-contribution-search.oss-lab.workers.dev/",
      tech: ["React", "TypeScript", "Tailwind CSS", "Cloudflare Workers"],
    },
  ],
  en: [
    {
      title: "OSS Contribute Search",
      description:
        "See your issues, PRs, and reviews across every repository you contribute to on GitHub.",
      url: "https://oss-contribution-search.oss-lab.workers.dev/",
      tech: ["React", "TypeScript", "Tailwind CSS", "Cloudflare Workers"],
    },
  ],
  ko: [
    {
      title: "OSS Contribute Search",
      description:
        "등록한 저장소별로 GitHub에서의 Issue, PR, 리뷰 건수를 한눈에 확인할 수 있는 도구입니다.",
      url: "https://oss-contribution-search.oss-lab.workers.dev/",
      tech: ["React", "TypeScript", "Tailwind CSS", "Cloudflare Workers"],
    },
  ],
};
