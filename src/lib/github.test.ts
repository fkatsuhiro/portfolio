import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchContributionCalendar,
  fetchContributions,
  OSS_REPOS,
} from "./github";

const respond = (data: unknown) => new Response(JSON.stringify({ data }));

const page = (nodes: unknown[], endCursor: string | null = null) =>
  respond({
    search: { pageInfo: { hasNextPage: endCursor !== null, endCursor }, nodes },
  });

const stubFetch = (handler: (variables: any) => Response) => {
  const mock = vi.fn(async (_url: string, init: RequestInit) =>
    handler(JSON.parse(init.body as string).variables),
  );
  vi.stubGlobal("fetch", mock);
  return mock;
};

const pr = (url: string, createdAt: string, submittedAt?: string) => ({
  url,
  createdAt,
  reviews: { nodes: submittedAt ? [{ submittedAt }] : [] },
});

afterEach(() => vi.unstubAllGlobals());

describe("fetchContributions", () => {
  it("searches every listed repository and follows all pages", async () => {
    const mock = stubFetch(({ q, after }) => {
      if (!q.startsWith("is:pr author:")) return page([]);
      return after
        ? page([pr("b", "2025-01-01T00:00:00Z")])
        : page([pr("a", "2026-01-01T00:00:00Z")], "next");
    });

    const { prs } = await fetchContributions("token");

    expect(prs.map((item) => item.url)).toEqual(["a", "b"]);
    const { q } = JSON.parse(mock.mock.calls[0][1].body as string).variables;
    for (const { repo } of OSS_REPOS) expect(q).toContain(`repo:${repo}`);
  });

  it("dates and sorts reviews by submission time", async () => {
    stubFetch(({ q }) =>
      q.includes("reviewed-by:")
        ? page([
            pr("new-pr", "2026-05-01T00:00:00Z", "2026-05-02T00:00:00Z"),
            pr("old-pr", "2025-01-01T00:00:00Z", "2026-06-01T00:00:00Z"),
          ])
        : page([]),
    );

    const { reviews } = await fetchContributions("token");

    expect(reviews.map((item) => [item.url, item.createdAt])).toEqual([
      ["old-pr", "2026-06-01T00:00:00Z"],
      ["new-pr", "2026-05-02T00:00:00Z"],
    ]);
  });

  it("throws on GraphQL errors", async () => {
    stubFetch(
      () => new Response(JSON.stringify({ errors: [{ message: "bad" }] })),
    );
    await expect(fetchContributions("token")).rejects.toThrow("bad");
  });
});

describe("fetchContributionCalendar", () => {
  it("returns the named user's calendar", async () => {
    const calendar = { totalContributions: 3, weeks: [] };
    stubFetch(() =>
      respond({
        user: { contributionsCollection: { contributionCalendar: calendar } },
      }),
    );
    await expect(fetchContributionCalendar("token")).resolves.toEqual(calendar);
  });
});
