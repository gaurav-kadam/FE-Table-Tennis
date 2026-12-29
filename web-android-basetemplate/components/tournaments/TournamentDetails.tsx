import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { fromByteArray } from 'base64-js';
import { router, useLocalSearchParams } from 'expo-router';
import { DataTable, Divider, SegmentedButtons, Surface, Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import AppLoader from '@/components/ui/AppLoader';
import MatchCardList from '@/components/Matches listing/MatchCardList';
import {Button} from 'react-native-paper';
import NotificationModal from '@/components/ui/NotificationModal';
import GroupKnockoutDrawBuilder from '@/components/draws/GroupKnockoutDrawBuilder';
import KnockoutDrawBuilder from '@/components/draws/KnockoutDrawBuilder';
import LeagueDrawBuilder from '@/components/draws/LeagueDrawBuilder';
import { TOURNAMENT_DETAILS_COPY } from '@/constants/tournament';
import { useOfficials } from '@/hooks/useofficials';
import { useTeams } from '@/hooks/useteams';
import matchService from '@/services/match/match.service';
import statService from '@/services/stat/stat.service';
import tournamentService from '@/services/tournament/tournamment.service';
import { createFormStyles } from '@/theme/formStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';
import { formatDateToDDMMYYYY } from '@/utils/date';

type Tab = 'details' | 'matches' | 'draws';
type DrawTab = 'knockout' | 'group-knockout' | 'league';
type Tournament = {
  id?: number; tournament_name?: string; name?: string; tournament_code?: string;
  start_date?: string; end_date?: string; section?: string; state?: string;
  city?: string; venue?: string; gender?: string; is_active?: boolean;
};

export default function TournamentDetailsScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const styles = createFormStyles(theme, isMobile);
const { tournamentId } = useLocalSearchParams<{ tournamentId?: string }>();
  const [tab, setTab] = useState<Tab>('details');
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState('');
  const [reportError, setReportError] = useState(false);
  const { teams } = useTeams({ rowsPerPage: 500 });
  const { officials } = useOfficials({ rowsPerPage: 500 });

  useEffect(() => {
    let active = true;
    const load = async () => {
    if (!tournamentId || !Number.isInteger(Number(tournamentId)) || Number(tournamentId) <= 0) {
  setError(TOURNAMENT_DETAILS_COPY.invalid);
  setLoading(false);
  return;
}
      try {
        setLoading(true);
const response = await tournamentService.getTournamentById(Number(tournamentId));
        const data = response?.data?.data ?? response?.data ?? response;
        if (!active) return;
        setTournament(data);
        if (data?.tournament_code) {
          try {
            const matchResponse = await matchService.getMatchesByTournament(data.tournament_code, { limit: 500 });
            const rows = matchResponse.data;
            if (active) setMatches(Array.isArray(rows) ? rows : []);
          } catch {
            // Match data is supplementary. Keep tournament details visible even
            // when the tournament's match endpoint is unavailable or empty.
            if (active) setMatches([]);
          }
        }
      } catch {
        if (active) setError(TOURNAMENT_DETAILS_COPY.loadError);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [tournamentId]);

  const name = tournament?.tournament_name || tournament?.name || TOURNAMENT_DETAILS_COPY.fallbackName;

  const generateReport = async () => {
    if (!tournament?.tournament_code) return;
    try {
      setReporting(true);
      const report = await statService.downloadPlayerGoalReport(tournament.tournament_code);
      const fileName = `player_goals_${tournament.tournament_code}.xlsx`;

      if (Platform.OS === 'web') {
        const blob = new Blob([report], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = fileName;
        anchor.click();
        URL.revokeObjectURL(url);
      } else {
        const base64 = fromByteArray(new Uint8Array(report));
        const uri = `${FileSystem.cacheDirectory}${fileName}`;
        await FileSystem.writeAsStringAsync(uri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await Sharing.shareAsync(uri, {
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          dialogTitle: 'Tournament Report',
        });
      }
    } catch {
      setReportError(true);
    } finally {
      setReporting(false);
    }
  };

  if (loading) return <AppLoader label={TOURNAMENT_DETAILS_COPY.loading} />;

  return (
    <Surface elevation={0} style={styles.page}>
      <View
        style={[
          styles.header,
          {
            maxWidth: '100%',
            paddingHorizontal: isMobile ? tokens.spacing.sm : tokens.spacing.lg,
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: tokens.spacing.md,
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm }}>
          <Button mode="text" icon="arrow-left" compact onPress={() => router.replace('/tournaments')}>
            Back
          </Button>
          <Button icon="download" 
          mode="contained" loading={reporting} disabled={!tournament || reporting} onPress={generateReport}        
             style={{
                    borderRadius: tokens.radius.md,
              }}>
            Generate Report
          </Button>
        </View>
        <View style={{ width: '100%', maxWidth: isMobile ? undefined : 920, alignSelf: 'flex-start' }}>
          <SegmentedButtons
            value={tab}
            onValueChange={(value) => setTab(value as Tab)}
            buttons={[
              { value: 'details', label: 'Tournament Details', icon: 'trophy-outline' },
              { value: 'matches', label: 'Match Details', icon: 'table-tennis' },
              { value: 'draws', label: 'Draws', icon: 'tournament' },
            ]}
          />
        </View>
      </View>
      <Divider style={styles.pageDivider} />

      {tab === 'matches' || tab === 'draws' ? (
        <View
          style={[
            styles.scroll,
            styles.content,
            {
              maxWidth: '100%',
              minHeight: 0,
              paddingHorizontal: isMobile ? tokens.spacing.sm : tokens.spacing.lg,
            },
          ]}
        >
          {error || !tournament ? (
            <Section title={TOURNAMENT_DETAILS_COPY.title} isMobile={isMobile}>
              <Text variant="bodyLarge" style={{ color: theme.colors.error }}>{error || TOURNAMENT_DETAILS_COPY.notFound}</Text>
            </Section>
          ) : tab === 'matches' ? (
            <MatchDetailsTab matches={matches} teams={teams} officials={officials} isMobile={isMobile} />
          ) : (
            <DrawsTab teams={teams} tournament={tournament} isMobile={isMobile} />
          )}
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            {
              maxWidth: '100%',
              paddingHorizontal: isMobile ? tokens.spacing.sm : tokens.spacing.lg,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {error || !tournament ? (
            <Section title={TOURNAMENT_DETAILS_COPY.title} isMobile={isMobile}>
              <Text variant="bodyLarge" style={{ color: theme.colors.error }}>{error || TOURNAMENT_DETAILS_COPY.notFound}</Text>
            </Section>
          ) : (
            <TournamentTab tournament={tournament} name={name} isMobile={isMobile} />
          )}
        </ScrollView>
      )}

      <NotificationModal visible={reportError} type="error" title="Report Error" message="Failed to generate tournament report." onClose={() => setReportError(false)} />
    </Surface>
  );
}

function TournamentTab({ tournament, name, isMobile }: { tournament: Tournament; name: string; isMobile: boolean }) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
  return <View style={styles.sections}>
    <Section
      title="Tournament Details"
      isMobile={isMobile}
      headerAction={
        <AppChip
          compact
          icon={tournament.is_active ? 'check-circle' : 'close-circle'}
          style={{ backgroundColor: tournament.is_active ? theme.colors.tertiaryContainer : theme.colors.errorContainer }}
        >
          {tournament.is_active ? TOURNAMENT_DETAILS_COPY.active : TOURNAMENT_DETAILS_COPY.inactive}
        </AppChip>
      }
    >
      <Grid isMobile={isMobile} columns={3}>
        <Item label="Tournament Name" value={name} />
        <Item label="Tournament Code" value={tournament.tournament_code} />
        <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: tokens.spacing.lg }}>
          <View style={{ flex: 1 }}><Item label="Age Category" value={tournament.section} /></View>
          <View style={{ flex: 1 }}><Item label="Gender" value={tournament.gender} /></View>
        </View>
      </Grid>
    </Section>
    <Divider />
    <Section title="Schedule" description="Tournament start and end dates." isMobile={isMobile}>
      <Grid isMobile={isMobile}>
        <Item label="Start Date" value={formatDateToDDMMYYYY(tournament.start_date)} />
        <Item label="End Date" value={formatDateToDDMMYYYY(tournament.end_date)} />
      </Grid>
    </Section>
    <Divider />
    <Section title="Location" description="Tournament venue and location details." isMobile={isMobile}>
      <Grid isMobile={isMobile} columns={3}>
        <Item label="State" value={tournament.state} />
        <Item label="City" value={tournament.city} />
        <Item label="Venue" value={tournament.venue} />
      </Grid>
    </Section>
  </View>;
}

function MatchDetailsTab({ matches, teams, officials, isMobile }: { matches: any[]; teams: any[]; officials: any[]; isMobile: boolean }) {
  if (isMobile) {
    return <ReadOnlyMatchCards matches={matches} teams={teams} officials={officials} />;
  }

  return <View style={{ flex: 1, width: '100%' }}>
    <ReadOnlyMatchTable matches={matches} teams={teams} officials={officials} />
  </View>;
}

function ReadOnlyMatchCards({ matches, teams, officials }: { matches: any[]; teams: any[]; officials: any[] }) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const pageCount = Math.max(1, Math.ceil(matches.length / rowsPerPage));
  const safePage = Math.min(page, pageCount - 1);
  const rows = matches.slice(safePage * rowsPerPage, (safePage + 1) * rowsPerPage);

  return (
    <View style={{ width: '100%' }}>
      <MatchCardList
        matches={rows}
        teams={teams}
        officials={officials}
        total={matches.length}
        page={safePage}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(value: number) => {
          setRowsPerPage(value);
          setPage(0);
        }}
        scrollEnabled={false}
      />
    </View>
  );
}

function ReadOnlyMatchTable({ matches, teams, officials }: { matches: any[]; teams: any[]; officials: any[] }) {
  const theme = useTheme();
  const tableStyles = createTableStyles(theme);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const pageCount = Math.max(1, Math.ceil(matches.length / rowsPerPage));
  const safePage = Math.min(page, pageCount - 1);
  const rows = matches.slice(safePage * rowsPerPage, (safePage + 1) * rowsPerPage);
  const teamName = (value: any) => {
const team = teams.find(
  (item: any) =>
    String(item.team_code) === String(value) ||
    String(item.team_name) === String(value),
);
    return team?.team_name || team?.teamName || value || '—';
  };
  const officialName = (value: any) => {
    const official = officials.find((item: any) => String(item.official_code) === String(value));
    return official?.official_name || official?.name || value || '—';
  };

  return <Surface
    elevation={1}
    style={[tableStyles.surface, { flex: 1, width: '100%', minHeight: 0 }]}
  >
    <ScrollView horizontal showsHorizontalScrollIndicator style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ minWidth: 1050, width: '100%', flex: 1, minHeight: 0 }}>
      <DataTable style={{ width: '100%' }}>
        <DataTable.Header style={tableStyles.header}>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>Date</DataTable.Title>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>White Team</DataTable.Title>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>Blue Team</DataTable.Title>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>Category</DataTable.Title>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>Gender</DataTable.Title>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>Scorer</DataTable.Title>
          <DataTable.Title style={{ flex: 1 }} textStyle={tableStyles.headerText}>Status</DataTable.Title>
        </DataTable.Header>
      </DataTable>
      <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={rows.length === 0 ? { flexGrow: 1 } : undefined} showsVerticalScrollIndicator>
      <DataTable style={{ width: '100%' }}>
        {rows.map((match, index) => <DataTable.Row key={match.id || match.match_code} style={[tableStyles.row, index % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd]}>
          <DataTable.Cell style={{ flex: 1 }}><Text style={tableStyles.bodyText}>{formatDateToDDMMYYYY(match.match_date)}</Text></DataTable.Cell>
          <DataTable.Cell style={{ flex: 1 }}><Text style={tableStyles.primaryText}>{teamName(match.white_team_name  || match.white_team)}</Text></DataTable.Cell>
          <DataTable.Cell style={{ flex: 1 }}><Text style={tableStyles.primaryText}>{teamName(match.blue_team_name || match.blue_team)}</Text></DataTable.Cell>
          <DataTable.Cell style={{ flex: 1 }}><Text style={tableStyles.bodyText}>{match.age_category || '—'}</Text></DataTable.Cell>
          <DataTable.Cell style={{ flex: 1 }}><AppChip compact style={tableStyles.primaryChip} textStyle={tableStyles.primaryChipText}>{match.gender || '—'}</AppChip></DataTable.Cell>
          <DataTable.Cell style={{ flex: 1 }}><Text style={tableStyles.bodyText}>{officialName(match.digital_scorer_code)}</Text></DataTable.Cell>
          <DataTable.Cell style={{ flex: 1 }}><AppChip compact style={match.is_complete ? tableStyles.successChip : tableStyles.errorChip} textStyle={match.is_complete ? tableStyles.successChipText : tableStyles.errorChipText}>{match.is_complete ? 'Complete' : 'Incomplete'}</AppChip></DataTable.Cell>
        </DataTable.Row>)}
        {!rows.length ? <View style={tableStyles.empty}><Text style={tableStyles.emptyText}>No matches found</Text></View> : null}
      </DataTable>
      </ScrollView>
      </View>
    </ScrollView>
    <DataTable.Pagination
      style={tableStyles.pagination}
      page={safePage}
      numberOfPages={pageCount}
      onPageChange={setPage}
      label={`${matches.length === 0 ? 0 : safePage * rowsPerPage + 1}-${Math.min((safePage + 1) * rowsPerPage, matches.length)} of ${matches.length}`}
      numberOfItemsPerPageList={tokens.layout.managementTable.pageSizeOptions}
      numberOfItemsPerPage={rowsPerPage}
      onItemsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }}
      showFastPaginationControls
    />
  </Surface>;
}

function DrawsTab({ teams, tournament, isMobile }: { teams: any[]; tournament: Tournament; isMobile: boolean }) {
  const [drawTab, setDrawTab] = useState<DrawTab>('knockout');

  return <View style={{ flex: 1, minHeight: 0, gap: tokens.spacing.md, width: '100%' }}>
    <SegmentedButtons
      value={drawTab}
      onValueChange={(value) => setDrawTab(value as DrawTab)}
      buttons={[
        { value: 'knockout', label: 'Knockout', icon: 'tournament' },
        { value: 'group-knockout', label: 'Group + Knockout', icon: 'account-group-outline' },
        { value: 'league', label: 'League', icon: 'table' },
      ]}
    />

    <ScrollView
      style={{ flex: 1, minHeight: 0 }}
      contentContainerStyle={{ paddingBottom: tokens.spacing.lg }}
      showsVerticalScrollIndicator={false}
    >
      {drawTab === 'knockout' ? (
        <KnockoutDrawBuilder embedded teams={teams} tournament={tournament} isMobile={isMobile} />
      ) : drawTab === 'group-knockout' ? (
        <GroupKnockoutDrawBuilder teams={teams} tournament={tournament} isMobile={isMobile} />
      ) : (
        <LeagueDrawBuilder teams={teams} tournament={tournament} isMobile={isMobile} />
      )}
    </ScrollView>
  </View>;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function MatchRows({ matches, showStatus = false }: { matches: any[]; showStatus?: boolean }) {
  const theme = useTheme();
  if (!matches.length) return <Text style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', padding: tokens.spacing.lg }}>No matches found for this tournament.</Text>;
  return <ScrollView horizontal showsHorizontalScrollIndicator>
    <DataTable style={{ minWidth: showStatus ? 900 : 760 }}>
      <DataTable.Header>
        <DataTable.Title>Match No.</DataTable.Title><DataTable.Title>Date</DataTable.Title>
        <DataTable.Title>Time</DataTable.Title><DataTable.Title>White Team</DataTable.Title>
        <DataTable.Title>Blue Team</DataTable.Title><DataTable.Title>Court</DataTable.Title>
        {showStatus ? <DataTable.Title>Status</DataTable.Title> : null}
      </DataTable.Header>
      {matches.map((match) => <DataTable.Row key={match.id || match.match_code}>
        <DataTable.Cell>{match.match_no || '—'}</DataTable.Cell>
        <DataTable.Cell>{formatDateToDDMMYYYY(match.match_date)}</DataTable.Cell>
        <DataTable.Cell>{match.match_time || '—'}</DataTable.Cell>
        <DataTable.Cell>{match.white_team_name || match.white_team || '—'}</DataTable.Cell>
        <DataTable.Cell>{match.blue_team_name || match.blue_team || '—'}</DataTable.Cell>
        <DataTable.Cell>{match.court_no || '—'}</DataTable.Cell>
        {showStatus ? <DataTable.Cell>{match.is_complete ? 'Complete' : 'Scheduled'}</DataTable.Cell> : null}
      </DataTable.Row>)}
    </DataTable>
  </ScrollView>;
}

function Section({ title, description, headerAction, isMobile, children }: { title: string; description?: string; headerAction?: React.ReactNode; isMobile: boolean; children: React.ReactNode }) {
  const styles = createFormStyles(useTheme(), isMobile);
  return <Surface elevation={0} style={styles.section}>
    <View style={[
      styles.sectionHeader,
      headerAction ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } : null,
    ]}>
      <View style={{ flex: 1 }}>
        <Text variant="titleMedium">{title}</Text>
        {description ? <Text variant="bodySmall" style={styles.sectionDescription}>{description}</Text> : null}
      </View>
      {headerAction}
    </View>
    <View style={styles.sectionBody}>{children}</View>
  </Surface>;
}

function Grid({ isMobile, columns = 2, children }: { isMobile: boolean; columns?: 2 | 3; children: React.ReactNode }) {
  const styles = createFormStyles(useTheme(), isMobile);
  return <View style={styles.grid}>{React.Children.map(children, child => <View style={columns === 3 ? styles.fieldThird : styles.fieldHalf}>{child}</View>)}</View>;
}

function Item({ label, value }: { label: string; value?: string | number | null }) {
  const styles = createFormStyles(useTheme());
  return <View><Text variant="labelMedium" style={styles.fieldHint}>{label}</Text><Text variant="bodyLarge" style={{ marginTop: tokens.spacing.xs }}>{value || '—'}</Text></View>;
}
