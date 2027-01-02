import { shuffle } from "./shuffle";

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 6;

/** Splits members into random teams whose sizes differ by at most one. */
export function splitIntoTeams(
  members: readonly string[],
  teamCount: number,
  random = Math.random,
): string[][] {
  const teams = Array.from({ length: teamCount }, () => [] as string[]);
  shuffle(members, random).forEach((member, i) => {
    teams[i % teamCount].push(member);
  });
  return teams;
}
