import type { Lang } from "../i18n/types";

export interface Talk {
  id: string;
  link: string;
  slideLink: string;
  title: string;
  time: string;
  description: string;
}

export const talksByLang: Record<Lang, Talk[]> = {
  ja: [
    {
      id: "tskaigi-hokuriku-2025",
      link: "https://hokuriku.tskaigi.org/talks/27",
      slideLink:
        "https://docs.google.com/presentation/d/e/2PACX-1vRly5O8x6P9GXrExPxZlbsg203HxjFbEIcviYryzMkMoivRSaR8xs9xADKngYdOScSr0lLVlswkfSmn/pubembed?start=false&loop=false&delayms=3000",
      title: "TSKaigi Hokuriku 2025",
      time: "2025/11/23(Sat) 14:30 ~",
      description:
        "「Zod × Web Worker を用いた型安全かつUIファーストなIPアドレス一括登録」",
    },
    {
      id: "reacttokyo-fes-2026",
      link: "https://react-tokyo.vercel.app/fes2026",
      slideLink:
        "https://docs.google.com/presentation/d/e/2PACX-1vQsbEJTJpsvlexQ8qKkAjQpNd2xNBaBH5Y8sDSTuhixbrbdyjQzYLu5TzI6SWyXgKBG6X2jvJo3t3N1/pubembed?start=false&loop=false&delayms=3000",
      title: "React Tokyo Fes 2026",
      time: "2026/2/28(Sat)",
      description: "Zod v4リリースによる新機能活用法を考える",
    },
    {
      id: "tskaigi-sendai-2026",
      link: "https://sendai.tskaigi.org/talks/12",
      slideLink: "https://www.docswell.com/slide/K6N21X/embed",
      title: "TSKaigi Sendai 2026",
      time: "2026/11/1(Sun) 14:40 ~",
      description: "「JSON in JSONの型推論を探る」",
    },
  ],
  en: [
    {
      id: "tskaigi-hokuriku-2025",
      link: "https://hokuriku.tskaigi.org/talks/27",
      slideLink:
        "https://docs.google.com/presentation/d/e/2PACX-1vRly5O8x6P9GXrExPxZlbsg203HxjFbEIcviYryzMkMoivRSaR8xs9xADKngYdOScSr0lLVlswkfSmn/pubembed?start=false&loop=false&delayms=3000",
      title: "TSKaigi Hokuriku 2025",
      time: "2025/11/23(Sat) 14:30 ~",
      description: "型安全かつUIファーストなIPアドレス一括登録",
    },
    {
      id: "reacttokyo-fes-2026",
      link: "https://react-tokyo.vercel.app/fes2026",
      slideLink:
        "https://docs.google.com/presentation/d/e/2PACX-1vQsbEJTJpsvlexQ8qKkAjQpNd2xNBaBH5Y8sDSTuhixbrbdyjQzYLu5TzI6SWyXgKBG6X2jvJo3t3N1/pubembed?start=false&loop=false&delayms=3000",
      title: "React Tokyo Fes 2026",
      time: "2026/2/28(Sat)",
      description: "Zod v4リリースによる新機能活用法を考える",
    },
    {
      id: "tskaigi-sendai-2026",
      link: "https://sendai.tskaigi.org/talks/12",
      slideLink: "https://www.docswell.com/slide/K6N21X/embed",
      title: "TSKaigi Sendai 2026",
      time: "2026/11/1(Sun) 14:40 ~",
      description: "Exploring type inference for JSON in JSON",
    },
  ],
  ko: [
    {
      id: "tskaigi-hokuriku-2025",
      link: "https://hokuriku.tskaigi.org/talks/27",
      slideLink:
        "https://docs.google.com/presentation/d/e/2PACX-1vRly5O8x6P9GXrExPxZlbsg203HxjFbEIcviYryzMkMoivRSaR8xs9xADKngYdOScSr0lLVlswkfSmn/pubembed?start=false&loop=false&delayms=3000",
      title: "TSKaigi Hokuriku 2025",
      time: "2025/11/23(Sat) 14:30 ~",
      description:
        "Zod × Web Worker를 이용한 타입 안전하고 UI 중심적인 IP 주소 일괄 등록",
    },
    {
      id: "reacttokyo-fes-2026",
      link: "https://react-tokyo.vercel.app/fes2026",
      slideLink:
        "https://docs.google.com/presentation/d/e/2PACX-1vQsbEJTJpsvlexQ8qKkAjQpNd2xNBaBH5Y8sDSTuhixbrbdyjQzYLu5TzI6SWyXgKBG6X2jvJo3t3N1/pubembed?start=false&loop=false&delayms=3000",
      title: "React Tokyo Fes 2026",
      time: "2026/2/28(Sat)",
      description: "Zod v4 릴리스에 따른 신기능 활용법 고찰",
    },
    {
      id: "tskaigi-sendai-2026",
      link: "https://sendai.tskaigi.org/talks/12",
      slideLink: "https://www.docswell.com/slide/K6N21X/embed",
      title: "TSKaigi Sendai 2026",
      time: "2026/11/1(Sun) 14:40 ~",
      description: "JSON in JSON의 타입 추론 탐구",
    },
  ],
};
