import { describe, expect, it } from "vitest";
import {
  filterByRepo,
  getActivityLevel,
  getPrStatusKey,
  type GitHubItem,
} from "./works";

function item(overrides: Partial<GitHubItem> = {}): GitHubItem {
  return {
    title: "t",
    url: "https://example.com",
    createdAt: "2026-01-01",
    repository: { name: "astro", nameWithOwner: "withastro/astro" },
    ...overrides,
  };
}

describe("filterByRepo", () => {
  const repo = (nameWithOwner: string) =>
    item({ repository: { name: nameWithOwner.split("/")[1], nameWithOwner } });

  it("matches the full repository name case-insensitively", () => {
    const items = [repo("withastro/Astro"), repo("QwikDev/qwik")];
    expect(filterByRepo(items, "withastro/astro")).toHaveLength(1);
  });

  it("does not match other repositories with a similar name", () => {
    const items = [repo("someone/astro"), repo("withastro/astro-docs")];
    expect(filterByRepo(items, "withastro/astro")).toEqual([]);
  });
});

describe("getPrStatusKey", () => {
  it("returns null for non-PR items (no state)", () => {
    expect(getPrStatusKey(item({ state: undefined }))).toBeNull();
  });

  it("returns 'draft' for draft PRs regardless of state", () => {
    expect(getPrStatusKey(item({ state: "OPEN", isDraft: true }))).toBe(
      "draft",
    );
  });

  it("returns 'merged', 'closed', or 'open' based on state", () => {
    expect(getPrStatusKey(item({ state: "MERGED" }))).toBe("merged");
    expect(getPrStatusKey(item({ state: "CLOSED" }))).toBe("closed");
    expect(getPrStatusKey(item({ state: "OPEN" }))).toBe("open");
  });
});

describe("getActivityLevel", () => {
  it("maps contribution counts to the expected bucket", () => {
    expect(getActivityLevel(0)).toBe(0);
    expect(getActivityLevel(1)).toBe(1);
    expect(getActivityLevel(2)).toBe(2);
    expect(getActivityLevel(3)).toBe(3);
    expect(getActivityLevel(10)).toBe(4);
  });
});
