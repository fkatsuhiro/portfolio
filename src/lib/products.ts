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
    {
      title: "日本の天気ダッシュボード",
      description:
        "各都市の最新の天気を日本地図で確認し、2021年以降の日次履歴・月別サマリー・統計を見られるダッシュボードです。データは毎日自動で更新されます。",
      url: "https://weather-statistics.pages.dev/",
      tech: ["React", "TypeScript", "Vite", "Cloudflare Pages"],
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
    {
      title: "Japan Weather Dashboard",
      description:
        "See the latest weather across Japanese cities on a map, plus daily history since 2021, monthly summaries and statistics. Data updates automatically every day.",
      url: "https://weather-statistics.pages.dev/",
      tech: ["React", "TypeScript", "Vite", "Cloudflare Pages"],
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
    {
      title: "일본 날씨 대시보드",
      description:
        "일본 각 도시의 최신 날씨를 지도에서 확인하고, 2021년 이후의 일별 기록, 월별 요약, 통계를 볼 수 있는 대시보드입니다. 데이터는 매일 자동으로 업데이트됩니다.",
      url: "https://weather-statistics.pages.dev/",
      tech: ["React", "TypeScript", "Vite", "Cloudflare Pages"],
    },
  ],
};
