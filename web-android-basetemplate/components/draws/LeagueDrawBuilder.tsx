import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';
import OverlaySelect from './group-knockout/OverlaySelect';
import LeagueDrawControls from './league-round-robin/LeagueDrawControls';
import LeagueFixturesSection from './league-round-robin/LeagueFixturesSection';
import LeagueTeamsSection from './league-round-robin/LeagueTeamsSection';
import type { LeagueDrawBuilderProps } from './league-round-robin/types';
import { createLeagueFixtures, createNumberOptions } from './league-round-robin/utils';

export default function LeagueDrawBuilder({
  isMobile = false,
  teams = [],
  tournament,
}: LeagueDrawBuilderProps) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
  const [teamCount, setTeamCount] = useState('');
  const [teamSlots, setTeamSlots] = useState<string[]>([]);

  const tournamentTeams = useMemo(() => {
    const code = String(tournament?.tournament_code || '');
    const linkedTeams = teams.filter((team: any) =>
      String(team.tournament_code || team.tournamentCode || '') === code,
    );
    return linkedTeams.length ? linkedTeams : teams;
  }, [teams, tournament?.tournament_code]);

  const maxTeams = tournamentTeams.length;
  const selectedTeamCount = Number(teamCount) || 0;
  const fixtures = useMemo(() => createLeagueFixtures(teamSlots), [teamSlots]);

  const getTeamLabel = (team: any) =>
    team.team_name || team.teamName || team.short_name || team.shortName || team.team_code || team.id;

  const getTeamValue = (team: any) =>
    String(team.team_code || team.id || team.team_name || '');

  const getTeamNameByValue = (value: string) => {
    const team = tournamentTeams.find((item: any) => getTeamValue(item) === value);
    return team ? getTeamLabel(team) : value;
  };

  const createTeamOptions = (slotIndex: number) => {
    const selectedInOtherSlots = new Set(
      teamSlots.filter((value, index) => index !== slotIndex && value),
    );
    return tournamentTeams
      .map((team: any) => ({ label: getTeamLabel(team), value: getTeamValue(team) }))
      .filter((option: any) =>
        option.value && (!selectedInOtherSlots.has(option.value) || option.value === teamSlots[slotIndex]),
      );
  };

  const generateDraw = () => {
    const safeTeamCount = Math.min(Math.max(2, selectedTeamCount), Math.max(2, maxTeams));
    setTeamCount(String(safeTeamCount));
    setTeamSlots(Array.from({ length: safeTeamCount }, () => ''));
  };

  const updateSlot = (slotIndex: number, value: string) => {
    setTeamSlots((current) => current.map((slot, index) => index === slotIndex ? value : slot));
  };

  const renderTeam = (slotIndex: number) => (
    <OverlaySelect
      value={teamSlots[slotIndex] || ''}
      onChange={(nextValue: string) => updateSlot(slotIndex, nextValue)}
      options={createTeamOptions(slotIndex)}
      placeholder="Select team"
      reserveDropdownSpace
    />
  );

  return (
    <Surface elevation={0} style={{ width: '100%', backgroundColor: 'transparent' }}>
      <View
        style={{
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
          borderRadius: tokens.radius.md,
          paddingHorizontal: tokens.spacing.lg,
          paddingVertical: tokens.spacing.md,
          marginBottom: tokens.spacing.md,
          backgroundColor: 'transparent',
        }}
      >
        <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: tokens.spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium">League Draw Builder</Text>
            <Text variant="bodySmall" style={styles.sectionDescription}>
              Create single round-robin fixtures where every selected team plays every other selected team once.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm }}>
            <AppChip compact icon="account-group-outline">{maxTeams} Teams</AppChip>
            {fixtures.length ? <AppChip compact icon="calendar-sync">{fixtures.length} Matches</AppChip> : null}
          </View>
        </View>
      </View>

      <View style={{ gap: tokens.spacing.md }}>
        <LeagueDrawControls
          isMobile={isMobile}
          maxTeams={maxTeams}
          onGenerate={generateDraw}
          onTeamCountChange={(value) => {
            setTeamCount(value);
            setTeamSlots([]);
          }}
          teamCount={teamCount}
          teamOptions={createNumberOptions(2, maxTeams)}
        />

        {maxTeams < 2 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Add at least two teams to this tournament before creating a league draw.
          </Text>
        ) : null}

        {teamSlots.length ? (
          <>
            <LeagueTeamsSection isMobile={isMobile} renderTeam={renderTeam} teamSlots={teamSlots} />
            <LeagueFixturesSection fixtures={fixtures} getTeamName={getTeamNameByValue} />
          </>
        ) : null}
      </View>
    </Surface>
  );
}
