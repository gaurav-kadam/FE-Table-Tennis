import type { LeagueFixture } from './types';

export function createNumberOptions(min: number, max: number) {
  if (max < min) return [];
  return Array.from({ length: max - min + 1 }, (_, index) => {
    const value = String(min + index);
    return { label: value, value };
  });
}

export function createLeagueFixtures(teamSlots: string[]): LeagueFixture[] {
  const selectedTeams = teamSlots.filter(Boolean);
  if (selectedTeams.length < 2) return [];

  const fixtures: LeagueFixture[] = [];
  for (let i = 0; i < selectedTeams.length; i += 1) {
    for (let j = i + 1; j < selectedTeams.length; j += 1) {
      fixtures.push({
        matchNo: fixtures.length + 1,
        whiteTeam: selectedTeams[i],
        blueTeam: selectedTeams[j],
      });
    }
  }

  return fixtures;
}
