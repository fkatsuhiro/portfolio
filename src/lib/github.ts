import type { ContributionCalendar } from "../components/ContributionGraph";
import type { GitHubItem } from "./works";

// GitHub App installation tokens have no `viewer`, so the user is named explicitly.
export const GITHUB_LOGIN = "fkatsuhiro";

export const OSS_REPOS = [
  { name: "Astro", repo: "withastro/astro" },
  { name: "Astro-Docs", repo: "withastro/docs" },
  { name: "Qwik", repo: "QwikDev/qwik" },
  { name: "Yamada UI", repo: "yamada-ui/yamada-ui" },
  { name: "Dioxus", repo: "DioxusLabs/dioxus" },
  { name: "Dioxus-Docs", repo: "DioxusLabs/docsite" },
  { name: "Valibot", repo: "open-circle/valibot" },
  { name: "WXT", repo: "wxt-dev/wxt" },
];

export interface Contributions {
  prs: GitHubItem[];
  issues: GitHubItem[];
  reviews: GitHubItem[];
}

async function graphql(
  token: string,
  query: string,
  variables: Record<string, string | null>,
): Promise<any> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = (await res.json()) as any;
  if (!res.ok || json.errors || !json.data) {
    throw new Error(`GitHub API error: ${JSON.stringify(json.errors ?? json)}`);
  }
  return json.data;
}

const searchQuery = `
query($q: String!, $login: String!, $after: String) {
  search(type: ISSUE, query: $q, first: 100, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      ... on PullRequest {
        title
        url
        createdAt
        state
        isDraft
        repository { name nameWithOwner }
        reviews(author: $login, first: 1) { nodes { submittedAt } }
      }
      ... on Issue {
        title
        url
        createdAt
        repository { name nameWithOwner }
      }
    }
  }
}
`;

// Searching per repository (instead of taking the latest N items across all of
// GitHub) keeps older OSS work from being pushed out by activity elsewhere.
async function searchAll(token: string, filter: string): Promise<any[]> {
  const repos = OSS_REPOS.map(({ repo }) => `repo:${repo}`).join(" ");
  const q = `${filter} ${repos} sort:created-desc`;
  const nodes: any[] = [];
  let after: string | null = null;
  do {
    const { search }: any = await graphql(token, searchQuery, {
      q,
      login: GITHUB_LOGIN,
      after,
    });
    nodes.push(...search.nodes);
    after = search.pageInfo.hasNextPage ? search.pageInfo.endCursor : null;
  } while (after);
  return nodes;
}

export async function fetchContributions(
  token: string,
): Promise<Contributions> {
  const [prs, issues, reviewed] = await Promise.all([
    searchAll(token, `is:pr author:${GITHUB_LOGIN}`),
    searchAll(token, `is:issue author:${GITHUB_LOGIN}`),
    searchAll(
      token,
      `is:pr reviewed-by:${GITHUB_LOGIN} -author:${GITHUB_LOGIN}`,
    ),
  ]);

  // A review is dated by when it was submitted, not when the PR was opened.
  const reviews = reviewed
    .map(({ reviews, ...pr }) => ({
      ...pr,
      createdAt: reviews.nodes[0]?.submittedAt ?? pr.createdAt,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    prs: prs.map(({ reviews: _, ...pr }) => pr),
    issues,
    reviews,
  };
}

export async function fetchContributionCalendar(
  token: string,
): Promise<ContributionCalendar | null> {
  const data = await graphql(
    token,
    `
      query ($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  contributionCount
                  date
                }
              }
            }
          }
        }
      }
    `,
    { login: GITHUB_LOGIN },
  );
  return data.user?.contributionsCollection?.contributionCalendar ?? null;
}

const cache = new Map<string, Promise<unknown>>();

/** Each locale renders its own page; fetch once per build and share the result. */
export function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  // The dev server is long-lived, so always refetch there.
  if (import.meta.env.DEV) return load();
  if (!cache.has(key)) cache.set(key, load());
  return cache.get(key) as Promise<T>;
}
