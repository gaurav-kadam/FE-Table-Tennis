import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Divider, Menu, Surface, Text, useTheme } from 'react-native-paper';
import AppChip from '@/components/ui/AppChip';
import AppLoader from '@/components/ui/AppLoader';
import { useTeams } from '@/hooks/useteams';
import tournamentService from '@/services/tournament/tournamment.service';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';

type Tournament = {
  id?: number;
  tournament_name?: string;
  name?: string;
  tournament_code?: string;
};

type KnockoutDrawBuilderProps = {
  embedded?: boolean;
  teams?: any[];
  tournament?: Tournament;
  isMobile?: boolean;
};

export default function KnockoutDrawBuilder({
  embedded = false,
  teams: teamsProp,
  tournament: tournamentProp,
  isMobile = false,
}: KnockoutDrawBuilderProps = {}) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
 const { tournamentCode } = useLocalSearchParams<{
  tournamentCode?: string;
}>();
  const { teams: loadedTeams } = useTeams({ rowsPerPage: 500, lazy: !!teamsProp });
  const [tournament, setTournament] = useState<Tournament | null>(tournamentProp ?? null);
  const [loading, setLoading] = useState(!embedded && !tournamentProp);
  const [teamCount, setTeamCount] = useState('');
  const [bracketSlots, setBracketSlots] = useState<string[]>([]);
  const [teamCountMenuVisible, setTeamCountMenuVisible] = useState(false);
  useEffect(() => {
    let active = true;
    const loadTournament = async () => {
      if (tournamentProp) {
        setTournament(tournamentProp);
        setLoading(false);
        return;
      }

     if (!tournamentCode) {
  setTournament(null);
  setLoading(false);
  return;
}

      try {
        setLoading(true);
        const data = await tournamentService.getTournamentByCode(String(tournamentCode));
        if (active) setTournament(data ?? { tournament_code: tournamentCode });
      } catch {
        if (active) setTournament({ tournament_code: tournamentCode });
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTournament();
    return () => { active = false; };
  }, [tournamentCode, tournamentProp]);

  const tournamentTeams = useMemo(() => {
    const teams = teamsProp ?? loadedTeams;
    const code = String(tournament?.tournament_code || tournamentCode || '');
    const linkedTeams = teams.filter((team: any) =>
      String(team.tournament_code || team.tournamentCode || '') === code,
    );
    return linkedTeams.length ? linkedTeams : teams;
  }, [teamsProp, loadedTeams, tournament?.tournament_code, tournamentCode]);

  const maxTeams = tournamentTeams.length;
  const selectedCount = Math.max(0, Number(teamCount) || 0);
  const rounds = useMemo(() => createKnockoutRounds(selectedCount), [selectedCount]);
  const bracketSize = bracketSlots.length;
  const tournamentName = tournament?.tournament_name || tournament?.name || tournament?.tournament_code || 'Tournament';

  const generateBracket = () => {
    const safeCount = Math.min(Math.max(2, selectedCount), Math.max(2, maxTeams));
    const size = nextPowerOfTwo(safeCount);
    setTeamCount(String(safeCount));

    const totalSlotsNeeded = (size * 2 - 2) + 2;
    setBracketSlots(
      Array.from({ length: totalSlotsNeeded }, (_, index) =>
        index < safeCount ? '' : (index < size ? 'BYE' : '')
      )
    );
  };

  const updateSlot = (slotIndex: number, value: string) => {
    setBracketSlots((current) => current.map((slot, index) => index === slotIndex ? value : slot));
  };

  const getTeamLabel = (team: any) =>
    team.team_name || team.teamName || team.short_name || team.shortName || team.team_code || team.id;

  const getTeamValue = (team: any) =>
    String(team.team_code || team.id || team.team_name || '');

  const optionsForSlot = (slotIndex: number, roundIndex: number, matchIndex: number) => {
    if (roundIndex === 0) {
      const selectedInOtherSlots = new Set(
        bracketSlots.filter((value, index) => index !== slotIndex && value && value !== 'BYE'),
      );
      return tournamentTeams
        .map((team: any) => ({ label: getTeamLabel(team), value: getTeamValue(team) }))
        .filter((option: any) =>
          option.value && (!selectedInOtherSlots.has(option.value) || option.value === bracketSlots[slotIndex])
        );
    }

    const prevRoundMatches = rounds[roundIndex - 1]?.matches;
    if (!prevRoundMatches) return [];

    const prevMatch = prevRoundMatches[matchIndex];
    if (!prevMatch) return [];

    const teamASlotValue = bracketSlots[prevMatch.slotA];
    const teamBSlotValue = bracketSlots[prevMatch.slotB];

    const availableTeamValues = [teamASlotValue, teamBSlotValue].filter(Boolean);

    return availableTeamValues.map((val) => {
      if (val === 'BYE') return { label: 'BYE', value: 'BYE' };
      const foundTeam = tournamentTeams.find((t: any) => getTeamValue(t) === val);
      return {
        label: foundTeam ? getTeamLabel(foundTeam) : val,
        value: val,
      };
    });
  };

  if (loading) return <AppLoader label="Loading draw builder..." />;

  const renderBracket = () => (
    bracketSize ? (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.lg, paddingVertical: tokens.spacing.md }}>
          {rounds.map((round, rIndex) => (
            <View key={round.name} style={{ minWidth: 260, gap: tokens.spacing.md, justifyContent: 'center' }}>
              <Text variant="titleSmall" style={{ textAlign: 'center', fontWeight: 'bold' }}>{round.name.toUpperCase()}</Text>
              <View style={{ gap: tokens.spacing.md }}>
                {round.matches.map((match) => {
                  const isWinnerRound = round.name === 'Winner';
                  return (
                    <Surface
                      key={`${round.name}-${match.matchIndex}`}
                      elevation={1}
                      style={{
                        borderWidth: 1,
                        borderColor: theme.colors.outlineVariant,
                        borderRadius: tokens.radius.md,
                        backgroundColor: theme.colors.surface,
                        padding: tokens.spacing.sm,
                        gap: tokens.spacing.xs,
                        position: 'relative',
                        alignSelf: 'flex-start',
                        minWidth: 240,
                      }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                          {isWinnerRound ? 'CHAMPION' : `Match ${match.matchIndex + 1}`}
                        </Text>
                      </View>

                      <BracketTeamSlot
                        slotValue={bracketSlots[match.slotA] || ''}
                        options={optionsForSlot(match.slotA, rIndex, match.matchIndex * 2)}
                        onChange={(value) => updateSlot(match.slotA, value)}
                        placeholder="Select Team 1"
                      />

                      {!isWinnerRound && (
                        <>
                          <View style={{ alignItems: 'center', marginVertical: 2 }}>
                            <Text variant="labelSmall" style={{ color: '#000000', fontWeight: 'bold', fontSize: 11 }}>VS</Text>
                          </View>
                          <BracketTeamSlot
                            slotValue={bracketSlots[match.slotB] || ''}
                            options={optionsForSlot(match.slotB, rIndex, match.matchIndex * 2 + 1)}
                            onChange={(value) => updateSlot(match.slotB, value)}
                            placeholder="Select Team 2"
                          />
                        </>
                      )}
                    </Surface>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    ) : null
  );

  const renderContent = (isEmbeddedView: boolean) => (
    <Surface
      elevation={0}
      style={isEmbeddedView ? { width: '100%', backgroundColor: 'transparent' } : styles.page}
    >
      {!isEmbeddedView && (
        <>
          <View style={[styles.header, { maxWidth: '100%', paddingHorizontal: tokens.spacing.lg }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm }}>
              <Button mode="text" icon="arrow-left" compact onPress={() => router.back()}>
                Back
              </Button>
              <AppChip compact icon="account-group-outline">
                {maxTeams} Teams
              </AppChip>
            </View>
            <Text variant="headlineSmall">{tournamentName}</Text>
          </View>
          <Divider style={styles.pageDivider} />
        </>
      )}

      <ScrollView
        style={isEmbeddedView ? undefined : styles.scroll}
        contentContainerStyle={[
          isEmbeddedView ? {} : styles.content,
          { maxWidth: '100%', paddingHorizontal: isEmbeddedView ? 0 : tokens.spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Surface
          elevation={0}
          style={isEmbeddedView ? { width: '100%', backgroundColor: 'transparent' } : styles.section}
        >
          <View
            style={isEmbeddedView
              ? {
                minHeight: 0,
                paddingHorizontal: tokens.spacing.lg,
                paddingVertical: tokens.spacing.md,
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: theme.colors.outlineVariant,
                borderRadius: tokens.radius.md,
                marginBottom: tokens.spacing.md,
              }
              : styles.sectionHeader}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium">Knockout Draw Builder</Text>
                <Text variant="bodySmall" style={styles.sectionDescription}>
                  Select team count and setup tournament brackets.
                </Text>
              </View>
              {isEmbeddedView && (
                <AppChip compact icon="account-group-outline">
                  {maxTeams} Teams
                </AppChip>
              )}
            </View>
          </View>

          <View style={[isEmbeddedView ? { padding: 0 } : styles.sectionBody, { gap: tokens.spacing.md }]}>
            <View style={{
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: isMobile ? 'stretch' : 'flex-start',
              gap: tokens.spacing.md,
              zIndex: 1000,
              elevation: 5
            }}>
              <View style={{ width: isMobile ? '100%' : 280, maxWidth: '100%', zIndex: 9999, position: 'relative' }}>
                <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: tokens.spacing.xs }}>
                  Number of Teams
                </Text>
                <Menu
                  visible={teamCountMenuVisible}
                  onDismiss={() => setTeamCountMenuVisible(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setTeamCountMenuVisible(true)}
                      style={{ borderRadius: tokens.radius.md }}
                    >
                      {teamCount || 'Select option'}
                    </Button>
                  }
                >
                  {createTeamCountOptions(maxTeams).map((option) => (
                    <Menu.Item
                      key={option.value}
                      title={option.label}
                      onPress={() => {
                        setTeamCount(option.value);
                        setBracketSlots([]);
                        setTeamCountMenuVisible(false);
                      }}
                    />
                  ))}
                </Menu>
              </View>

              <View style={{ zIndex: 1, marginTop: isMobile ? 0 : 24 }}>
                <Button
                  mode="contained"
                  icon="source-branch"
                  disabled={!teamCount || maxTeams < 2}
                  onPress={generateBracket}
                  contentStyle={{
                    paddingHorizontal: tokens.spacing.lg,
                  }}
                  style={{
                    borderRadius: tokens.radius.md,
                  }}
                >
                  Generate Draw
                </Button>

              </View>
            </View>

            {maxTeams < 2 ? (
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Add at least two teams to this tournament before creating a knockout draw.
              </Text>
            ) : null}

            {renderBracket()}
          </View>
        </Surface>
      </ScrollView>
    </Surface>
  );

  return renderContent(embedded);
}

function BracketTeamSlot({ slotValue, options, onChange, placeholder }: { slotValue: string; options: any[]; onChange: (value: string) => void; placeholder: string }) {
  const [visible, setVisible] = useState(false);

  if (slotValue === 'BYE') {
    return (
      <View style={{ paddingVertical: 4 }}>
        <AppChip compact icon="skip-next-outline" style={{ alignSelf: 'flex-start' }}>BYE</AppChip>
      </View>
    );
  }

  const selected = options.find((option) => option.value === slotValue);

  return (
    <View>
      <Menu
        visible={visible}
        onDismiss={() => setVisible(false)}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setVisible(true)}
            style={{ borderRadius: tokens.radius.md }}
          >
            {selected ? selected.label : placeholder}
          </Button>
        }
      >
        {options.map((option) => (
          <Menu.Item
            key={option.value}
            title={option.label}
            onPress={() => {
              onChange(option.value);
              setVisible(false);
            }}
          />
        ))}
      </Menu>
    </View>
  );
}

function createTeamCountOptions(maxTeams: number) {
  const limit = Math.max(0, maxTeams);
  return Array.from({ length: Math.max(0, limit - 1) }, (_, index) => {
    const count = index + 2;
    return { label: String(count), value: String(count) };
  });
}

function nextPowerOfTwo(value: number) {
  let size = 2;
  while (size < value) size *= 2;
  return size;
}

function createKnockoutRounds(safeCount: number) {
  if (!safeCount) return [];
  const size = nextPowerOfTwo(safeCount);
  const rounds = [];
  let matchesInRound = size / 2;
  let roundIndex = 0;
  let currentSlotIndex = 0;

  while (matchesInRound >= 1) {
    const matchArray = [];
    for (let i = 0; i < matchesInRound; i++) {
      matchArray.push({
        matchIndex: i,
        slotA: currentSlotIndex++,
        slotB: currentSlotIndex++,
      });
    }
    rounds.push({
      name: getRoundName(matchesInRound),
      isFirstRound: roundIndex === 0,
      matches: matchArray,
    });
    matchesInRound /= 2;
    roundIndex += 1;
  }

  const lastMatch = rounds[rounds.length - 1]?.matches[0];
  if (lastMatch) {
    rounds.push({
      name: 'Winner',
      matches: [
        {
          matchIndex: 0,
          slotA: currentSlotIndex++,
          slotB: currentSlotIndex++,
        },
      ],
    });
  }

  return rounds;
}

function getRoundName(matchesInRound: number) {
  if (matchesInRound === 1) return 'Final';
  if (matchesInRound === 2) return 'Semi Final';
  if (matchesInRound === 4) return 'Quarter Final';
  return `Round of ${matchesInRound * 2}`;
}
