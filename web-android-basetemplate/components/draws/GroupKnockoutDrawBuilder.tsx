import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import FixturesSection from './group-knockout/FixturesSection';
import GroupDrawControls from './group-knockout/GroupDrawControls';
import GroupDrawHeader from './group-knockout/GroupDrawHeader';
import GroupsSection from './group-knockout/GroupsSection';
import KnockoutSection from './group-knockout/KnockoutSection';
import OverlaySelect from './group-knockout/OverlaySelect';
import type { GroupKnockoutDrawBuilderProps, KnockoutSide } from './group-knockout/types';
import {
  createGroups,
  createKnockoutRounds,
  createNumberOptions,
  createQualifierSlots,
  getRoundSlotCount,
} from './group-knockout/utils';

export default function GroupKnockoutDrawBuilder({
  isMobile = false,
  teams = [],
  tournament,
}: GroupKnockoutDrawBuilderProps) {
  const theme = useTheme();
  const [teamCount, setTeamCount] = useState('');
  const [groupCount, setGroupCount] = useState('');
  const [qualifyPerGroup, setQualifyPerGroup] = useState('');
  const [groupSlots, setGroupSlots] = useState<string[]>([]);
  const [knockoutSlots, setKnockoutSlots] = useState<string[]>([]);

  const tournamentTeams = useMemo(() => {
    const code = String(tournament?.tournament_code || '');
    const linkedTeams = teams.filter((team: any) =>
      String(team.tournament_code || team.tournamentCode || '') === code,
    );
    return linkedTeams.length ? linkedTeams : teams;
  }, [teams, tournament?.tournament_code]);

  const maxTeams = tournamentTeams.length;
  const selectedTeamCount = Number(teamCount) || 0;
  const selectedGroupCount = Number(groupCount) || 0;
  const selectedQualifyCount = Number(qualifyPerGroup) || 0;

  const groups = useMemo(
    () => createGroups(selectedTeamCount, selectedGroupCount),
    [selectedTeamCount, selectedGroupCount],
  );
  const qualifiers = useMemo(
    () => createQualifierSlots(groups, selectedQualifyCount),
    [groups, selectedQualifyCount],
  );
  const knockoutRounds = useMemo(
    () => createKnockoutRounds(qualifiers.length),
    [qualifiers.length],
  );

  const getTeamLabel = (team: any) =>
    team.team_name || team.teamName || team.short_name || team.shortName || team.team_code || team.id;

  const getTeamValue = (team: any) =>
    String(team.team_code || team.id || team.team_name || '');

  const getTeamNameByValue = (value: string) => {
    const team = tournamentTeams.find((item: any) => getTeamValue(item) === value);
    return team ? getTeamLabel(team) : value;
  };

  const resetGeneratedDraw = () => {
    setGroupSlots([]);
    setKnockoutSlots([]);
  };

  const createTeamOptions = (slotIndex: number) => {
    const selectedInOtherSlots = new Set(
      groupSlots.filter((value, index) => index !== slotIndex && value),
    );
    return tournamentTeams
      .map((team: any) => ({ label: getTeamLabel(team), value: getTeamValue(team) }))
      .filter((option: any) =>
        option.value && (!selectedInOtherSlots.has(option.value) || option.value === groupSlots[slotIndex]),
      );
  };

  const generateDraw = () => {
    const safeTeamCount = Math.min(Math.max(2, selectedTeamCount), Math.max(2, maxTeams));
    const safeGroupCount = Math.min(Math.max(1, selectedGroupCount), safeTeamCount);
    const maxQualifiersPerGroup = Math.max(1, Math.floor(safeTeamCount / safeGroupCount));
    const safeQualifyCount = Math.min(Math.max(1, selectedQualifyCount), maxQualifiersPerGroup);
    const nextGroups = createGroups(safeTeamCount, safeGroupCount);
    const nextQualifiers = createQualifierSlots(nextGroups, safeQualifyCount);
    const nextRounds = createKnockoutRounds(nextQualifiers.length);

    setTeamCount(String(safeTeamCount));
    setGroupCount(String(safeGroupCount));
    setQualifyPerGroup(String(safeQualifyCount));
    setGroupSlots(Array.from({ length: safeTeamCount }, () => ''));
    setKnockoutSlots(Array.from({ length: getRoundSlotCount(nextRounds) }, () => ''));
  };

  const updateSlot = (slotIndex: number, value: string) => {
    const previousValue = groupSlots[slotIndex];
    setGroupSlots((current) => current.map((slot, index) => index === slotIndex ? value : slot));
    if (previousValue && previousValue !== value) {
      setKnockoutSlots((current) => current.map((slot) => slot === previousValue ? '' : slot));
    }
  };

  const updateKnockoutSlot = (slotIndex: number, value: string) => {
    setKnockoutSlots((current) => current.map((slot, index) => index === slotIndex ? value : slot));
  };

  const renderTeam = (slotIndex: number) => (
    <OverlaySelect
      value={groupSlots[slotIndex] || ''}
      onChange={(nextValue: string) => updateSlot(slotIndex, nextValue)}
      options={createTeamOptions(slotIndex)}
      placeholder="Select team"
      reserveDropdownSpace
    />
  );

  const createGroupTeamOptions = (qualifierLabel: string, slotIndex: number) => {
    const group = groups.find((item) => qualifierLabel.startsWith(item.name));
    const selectedInOtherSlots = new Set(
      knockoutSlots.filter((value, index) => index !== slotIndex && index < qualifiers.length && value),
    );
    return (group?.slots ?? [])
      .map((groupSlotIndex) => groupSlots[groupSlotIndex])
      .filter(Boolean)
      .map((value) => ({ label: getTeamNameByValue(value), value }))
      .filter((option) =>
        !selectedInOtherSlots.has(option.value) || option.value === knockoutSlots[slotIndex],
      );
  };

  const createKnockoutOptions = (slotIndex: number, roundIndex: number, matchIndex: number, side: KnockoutSide) => {
    if (roundIndex === 0) {
      return createGroupTeamOptions(qualifiers[slotIndex] || '', slotIndex);
    }

    const previousMatches = knockoutRounds[roundIndex - 1]?.matches ?? [];
    const previousMatch = previousMatches[matchIndex * 2 + (side === 'A' ? 0 : 1)];
    if (!previousMatch) return [];

    return [knockoutSlots[previousMatch.slotA], knockoutSlots[previousMatch.slotB]]
      .filter(Boolean)
      .map((value) => ({ label: getTeamNameByValue(value), value }));
  };

  const renderKnockoutSelect = (
    slotIndex: number,
    roundIndex: number,
    matchIndex: number,
    side: KnockoutSide,
    placeholder: string,
  ) => (
    <OverlaySelect
      value={knockoutSlots[slotIndex] || ''}
      onChange={(value: string) => updateKnockoutSlot(slotIndex, value)}
      options={createKnockoutOptions(slotIndex, roundIndex, matchIndex, side)}
      placeholder={placeholder}
      reserveDropdownSpace
    />
  );

  return (
    <Surface elevation={0} style={{ width: '100%', backgroundColor: 'transparent' }}>
      <GroupDrawHeader
        groupsLength={groups.length}
        groupSlotsLength={groupSlots.length}
        isMobile={isMobile}
        maxTeams={maxTeams}
      />

      <View style={{ gap: tokens.spacing.md }}>
        <GroupDrawControls
          groupCount={groupCount}
          groupOptions={createNumberOptions(1, Math.max(1, selectedTeamCount || maxTeams))}
          isMobile={isMobile}
          maxTeams={maxTeams}
          onGenerate={generateDraw}
          onGroupCountChange={(value) => {
            setGroupCount(value);
            resetGeneratedDraw();
          }}
          onQualifyPerGroupChange={(value) => {
            setQualifyPerGroup(value);
            resetGeneratedDraw();
          }}
          onTeamCountChange={(value) => {
            setTeamCount(value);
            resetGeneratedDraw();
          }}
          qualifyOptions={createNumberOptions(1, Math.max(1, Math.floor((selectedTeamCount || maxTeams) / Math.max(1, selectedGroupCount || 1))))}
          qualifyPerGroup={qualifyPerGroup}
          teamCount={teamCount}
          teamOptions={createNumberOptions(2, maxTeams)}
        />

        {maxTeams < 2 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Add at least two teams to this tournament before creating a group knockout draw.
          </Text>
        ) : null}

        {groups.length && groupSlots.length ? (
          <>
            <GroupsSection groups={groups} isMobile={isMobile} renderTeam={renderTeam} />
            <FixturesSection groups={groups} groupSlots={groupSlots} getTeamName={getTeamNameByValue} isMobile={isMobile} />
            <KnockoutSection knockoutRounds={knockoutRounds} renderKnockoutSelect={renderKnockoutSelect} />
          </>
        ) : null}
      </View>
    </Surface>
  );
}
