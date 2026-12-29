import type { DrawGroup, KnockoutRound } from './types';

export function createNumberOptions(min: number, max: number) {
  if (max < min) return [];
  return Array.from({ length: max - min + 1 }, (_, index) => {
    const value = String(min + index);
    return { label: value, value };
  });
}

export function createGroups(teamCount: number, groupCount: number): DrawGroup[] {
  if (!teamCount || !groupCount) return [];

  let slotIndex = 0;
  return Array.from({ length: groupCount }, (_, index) => {
    const baseSize = Math.floor(teamCount / groupCount);
    const extraSlot = index < teamCount % groupCount ? 1 : 0;
    const size = baseSize + extraSlot;
    const slots = Array.from({ length: size }, () => slotIndex++);
    return { name: `Group ${String.fromCharCode(65 + index)}`, slots };
  });
}

export function createGroupFixtures(slots: number[], groupSlots: string[], getTeamName: (value: string) => string) {
  const teams = slots.map((slot) => groupSlots[slot]).filter(Boolean);
  if (teams.length < 2) return ['Select teams to generate fixtures'];

  const fixtures: string[] = [];
  for (let i = 0; i < teams.length; i += 1) {
    for (let j = i + 1; j < teams.length; j += 1) {
      fixtures.push(`${getTeamName(teams[i])} vs ${getTeamName(teams[j])}`);
    }
  }
  return fixtures;
}

export function createQualifierSlots(groups: DrawGroup[], qualifyPerGroup: number) {
  if (!groups.length || !qualifyPerGroup) return [];
  const qualifiers: string[] = [];
  for (let rank = 1; rank <= qualifyPerGroup; rank += 1) {
    groups.forEach((group) => {
      qualifiers.push(`${group.name} Rank ${rank}`);
    });
  }
  return seedQualifiers(qualifiers);
}

export function seedQualifiers(qualifiers: string[]) {
  if (qualifiers.length <= 2) return qualifiers;
  const seeded = [...qualifiers];
  for (let index = 1; index < seeded.length; index += 4) {
    const pairIndex = index + 1;
    if (pairIndex < seeded.length) {
      [seeded[index], seeded[pairIndex]] = [seeded[pairIndex], seeded[index]];
    }
  }
  return seeded;
}

export function createKnockoutRounds(qualifierCount: number): KnockoutRound[] {
  if (qualifierCount < 2) return [];
  const bracketSize = nextPowerOfTwo(qualifierCount);
  const rounds = [];
  let matchesInRound = bracketSize / 2;
  let slotIndex = 0;

  while (matchesInRound >= 1) {
    rounds.push({
      name: getRoundName(matchesInRound),
      matches: Array.from({ length: matchesInRound }, (_, matchIndex) => ({
        matchIndex,
        slotA: slotIndex++,
        slotB: slotIndex++,
      })),
    });
    matchesInRound /= 2;
  }

  rounds.push({
    name: 'Winner',
    matches: [{ matchIndex: 0, slotA: slotIndex, slotB: slotIndex + 1 }],
  });

  return rounds;
}

export function getRoundSlotCount(rounds: { matches: { slotA: number; slotB: number }[] }[]) {
  return rounds.reduce((count, round) => {
    const roundMax = round.matches.reduce(
      (maxSlot, match) => Math.max(maxSlot, match.slotA, match.slotB),
      -1,
    );
    return Math.max(count, roundMax + 1);
  }, 0);
}

function nextPowerOfTwo(value: number) {
  let size = 2;
  while (size < value) size *= 2;
  return size;
}

function getRoundName(matchesInRound: number) {
  if (matchesInRound === 1) return 'Final';
  if (matchesInRound === 2) return 'Semi Final';
  if (matchesInRound === 4) return 'Quarter Final';
  return `Round of ${matchesInRound * 2}`;
}
