import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  DataTable,
  Divider,
  IconButton,
  RadioButton,
  Surface,
  Text,
  TextInput,
  useTheme,
  Button
} from 'react-native-paper';

import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import {
  EMPTY_TEAM_FORM,
  TEAM_SECTION_OPTIONS,
  type TeamFormData,
} from '@/constants/team';
import teamService from '@/services/team/team.service';
import tournamentService from '@/services/tournament/tournamment.service';
import playerService from '@/services/player/player.service';
import type { Player } from '@/services/player/player.type';
import type { Team, TeamCreateRequest, TeamUpdateRequest } from '@/services/team/team.type';
import type { Tournament } from '@/services/tournament/tournament.type';
import { commonStyles } from '@/theme/commonStyles';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';

const PAGE_SIZE = 100;

type PagedResponse<T> = { items: T[]; total_pages: number };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readPage<T>(
  response: unknown,
  isItem: (value: unknown) => value is T,
): PagedResponse<T> {
  if (!isRecord(response) || response.success !== true || !isRecord(response.data) ||
      !Array.isArray(response.data.items) || typeof response.data.total_pages !== 'number') {
    throw new Error('The server returned an invalid list response.');
  }
  if (!response.data.items.every(isItem)) {
    throw new Error('The server returned invalid list items.');
  }
  return {
    items: response.data.items.filter(isItem),
    total_pages: response.data.total_pages,
  };
}

async function loadAllPages<T>(
  fetchPage: (page: number) => Promise<unknown>,
  isItem: (value: unknown) => value is T,
): Promise<T[]> {
  const firstPage = readPage(await fetchPage(1), isItem);
  const items = [...firstPage.items];
  for (let page = 2; page <= firstPage.total_pages; page += 1) {
    const nextPage = readPage(await fetchPage(page), isItem);
    items.push(...nextPage.items);
  }
  return items;
}

const isTournament = (value: unknown): value is Tournament =>
  isRecord(value) && typeof value.id === 'number' &&
  typeof value.tournament_name === 'string' && typeof value.tournament_code === 'string' &&
  typeof value.is_active === 'boolean';

const isPlayer = (value: unknown): value is Player =>
  isRecord(value) && typeof value.id === 'number' &&
  typeof value.player_name === 'string' && typeof value.player_code === 'string' &&
  typeof value.gender === 'string' && typeof value.city === 'string' &&
  typeof value.is_active === 'boolean';

const uniquePlayers = (players: Player[]) =>
  [...new Map(players.map((player) => [player.id, player])).values()];

export default function CreateTeamScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const formStyles = createFormStyles(theme, isMobile);
  const { team_id, team_code } = useLocalSearchParams<{
    team_id?: string | string[];
    team_code?: string | string[];
  }>();
  const teamIdParam = Array.isArray(team_id) ? team_id[0] : team_id;
  const teamCodeParam = Array.isArray(team_code) ? team_code[0] : team_code;
  const isEditing = Boolean(teamIdParam || teamCodeParam);
  const [formData, setFormData] = useState<TeamFormData>(EMPTY_TEAM_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tournamentMenuVisible, setTournamentMenuVisible] = useState(false);
  const [sectionMenuVisible, setSectionMenuVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loadingTournaments, setLoadingTournaments] = useState(false);
  const [tournamentError, setTournamentError] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [playerError, setPlayerError] = useState('');
  const [playerSearch, setPlayerSearch] = useState('');
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([]);
  const [initialPlayerIds, setInitialPlayerIds] = useState<number[]>([]);
  const [initialTournamentId, setInitialTournamentId] = useState<number | null>(null);
  const [resolvedTeamId, setResolvedTeamId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [saveErrorMessage, setSaveErrorMessage] = useState('');
  const [loadingTeam, setLoadingTeam] = useState(false);
  const selectedTournamentId = formData.tournamentId ?? null;
  const tournamentOptions = tournaments.map((tournament) => ({
    label: tournament.tournament_name,
    value: tournament.id,
  }));
  const selectedTournamentLabel = selectedTournamentId === null
    ? (isEditing ? 'No tournament linked' : '')
    : tournamentOptions.find((option) => option.value === selectedTournamentId)?.label ||
      `Tournament ID ${selectedTournamentId}`;
  const selectedPlayerIds = useMemo(
    () => new Set(selectedPlayers.map((player) => player.id)),
    [selectedPlayers],
  );
  const availablePlayers = useMemo(() => {
    const query = playerSearch.trim().toLocaleLowerCase();
    return players.filter((player) =>
      !selectedPlayerIds.has(player.id) &&
      (!query || [player.player_name, player.player_code, player.gender, player.city]
        .some((value) => value.toLocaleLowerCase().includes(query))),
    );
  }, [players, playerSearch, selectedPlayerIds]);

  useEffect(() => {
    let active = true;
    setLoadingTournaments(true);
    setTournamentError('');
    void loadAllPages(
      (page) => tournamentService.getTournaments({ page, page_size: PAGE_SIZE, is_active: true }),
      isTournament,
    ).then((items) => {
      if (active) setTournaments(items);
    }).catch((error: unknown) => {
      if (active) setTournamentError(error instanceof Error ? error.message : 'Could not load tournaments.');
    }).finally(() => {
      if (active) setLoadingTournaments(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isEditing || selectedTournamentId === null ||
        tournaments.some((tournament) => tournament.id === selectedTournamentId)) {
      return;
    }

    let active = true;
    void loadAllPages(
      (page) => tournamentService.getTournaments({ page, page_size: PAGE_SIZE }),
      isTournament,
    ).then((allTournaments) => {
      const linkedTournament = allTournaments.find(
        (tournament) => tournament.id === selectedTournamentId,
      );
      if (active && linkedTournament) {
        setTournaments((current) => current.some((tournament) => tournament.id === linkedTournament.id)
          ? current
          : [...current, linkedTournament]);
      }
    }).catch(() => {
      // Keep the stored numeric tournament ID if its name cannot be resolved.
    });
    return () => { active = false; };
  }, [isEditing, selectedTournamentId, tournaments]);

  useEffect(() => {
    let active = true;
    setLoadingPlayers(true);
    setPlayerError('');
    void loadAllPages(
      (page) => playerService.getPlayers({ page, page_size: PAGE_SIZE }),
      isPlayer,
    ).then((items) => {
      if (active) setPlayers(items);
    }).catch((error: unknown) => {
      if (active) setPlayerError(error instanceof Error ? error.message : 'Could not load players.');
    }).finally(() => {
      if (active) setLoadingPlayers(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setSelectedPlayers([]);
    setInitialPlayerIds([]);
    setInitialTournamentId(null);
    setResolvedTeamId(null);
    if (!isEditing) {
      setFormData(EMPTY_TEAM_FORM);
      setLoadingTeam(false);
      return;
    }

    let active = true;
    const loadTeam = async () => {
      try {
        setLoadingTeam(true);
        let teamId = Number(teamIdParam);
        if (!teamIdParam || !Number.isSafeInteger(teamId) || teamId <= 0) {
          if (!teamCodeParam) throw new Error('A valid numeric team ID is required.');
          const firstPage = await teamService.getTeams({ page: 1, page_size: PAGE_SIZE });
          const totalPages = firstPage.data.total_pages;
          let matchingTeam = firstPage.data.items.find((team) => team.team_code === teamCodeParam);
          for (let page = 2; !matchingTeam && page <= totalPages; page += 1) {
            const response = await teamService.getTeams({ page, page_size: PAGE_SIZE });
            matchingTeam = response.data.items.find((team) => team.team_code === teamCodeParam);
          }
          if (!matchingTeam) throw new Error('Could not find the requested team.');
          teamId = matchingTeam.id;
        }

        const response = await teamService.getTeamById(teamId);
        const team: Team = response.data;
        if (!active) return;
        const selected = uniquePlayers(team.players ?? []);
        setResolvedTeamId(team.id);
        setInitialPlayerIds(selected.map((player) => player.id));
        setSelectedPlayers(selected);
        setInitialTournamentId(team.tournament_id ?? null);
        setFormData({
          ...EMPTY_TEAM_FORM,
          tournamentId: team.tournament_id ?? undefined,
          teamName: team.team_name,
          shortName: team.short_name,
          state: team.state,
          city: team.city,
          gender: team.gender || EMPTY_TEAM_FORM.gender,
          section: team.section,
          headCoach: team.head_coach,
          coach: team.coach,
          manager: team.manager,
        });
      } catch (error) {
        if (active) {
          setSaveErrorMessage(error instanceof Error ? error.message : 'Failed to load team details.');
          setSaveError(true);
        }
      } finally {
        if (active) setLoadingTeam(false);
      }
    };

    void loadTeam();
    return () => {
      active = false;
    };
  }, [isEditing, teamCodeParam, teamIdParam]);

  const update = (field: keyof TeamFormData, value: any) => {
    setFormData((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const alphaSpaceRegex = /^[a-zA-Z\s]+$/;
    const validateName = (field: keyof TeamFormData, label: string) => {
      const value = String(formData[field] || '');
      if (!value.trim()) nextErrors[field] = 'Required';
      else if (!alphaSpaceRegex.test(value)) {
        nextErrors[field] = `${label} can contain only letters and spaces.`;
      }
    };

    validateName('teamName', 'Team name');
    if (!isEditing && selectedTournamentId === null) nextErrors.tournamentId = 'Required';
    if (!formData.shortName.trim()) nextErrors.shortName = 'Required';
    else if (!/^[a-zA-Z]+$/.test(formData.shortName)) {
      nextErrors.shortName = 'Short name can contain only letters.';
    }
    if (!formData.gender) nextErrors.gender = 'Required';
    if (!formData.section) nextErrors.section = 'Required';
    validateName('state', 'State');
    validateName('city', 'City');
    validateName('headCoach', 'Head coach');
    validateName('coach', 'Assistant coach');
    validateName('manager', 'Team manager');
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      if (isEditing) {
        if (resolvedTeamId === null) throw new Error('A numeric team ID is required to update this team.');
        const payload: TeamUpdateRequest = {
          team_name: formData.teamName,
          short_name: formData.shortName,
          gender: formData.gender,
          state: formData.state,
          city: formData.city,
          section: formData.section,
          head_coach: formData.headCoach,
          coach: formData.coach,
          manager: formData.manager,
        };
        if (selectedTournamentId !== initialTournamentId && selectedTournamentId !== null) {
          payload.tournament_id = selectedTournamentId;
        }
        const currentIds = selectedPlayers.map((player) => player.id).sort((a, b) => a - b);
        const originalIds = [...initialPlayerIds].sort((a, b) => a - b);
        if (currentIds.length !== originalIds.length ||
            currentIds.some((id, index) => id !== originalIds[index])) {
          payload.player_ids = currentIds;
        }
        await teamService.updateTeam(resolvedTeamId, payload);
        router.replace({ pathname: '/teams', params: { updated: '1' } });
      } else {
        if (selectedTournamentId === null) throw new Error('Select a tournament before creating the team.');
        const payload: TeamCreateRequest = {
          team_name: formData.teamName,
          short_name: formData.shortName,
          gender: formData.gender,
          state: formData.state,
          city: formData.city,
          section: formData.section,
          head_coach: formData.headCoach,
          coach: formData.coach,
          manager: formData.manager,
          tournament_id: selectedTournamentId,
          player_ids: selectedPlayers.map((player) => player.id),
        };
        await teamService.createTeam(payload);
        router.replace({ pathname: '/teams', params: { created: '1' } });
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        error?.message ||
        '';
      setSaveErrorMessage(String(message));
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const addPlayer = (player: Player) => {
    setSelectedPlayers((current) => current.some((item) => item.id === player.id)
      ? current
      : [...current, player]);
  };

  const removePlayer = (playerId: number) => {
    setSelectedPlayers((current) => current.filter((player) => player.id !== playerId));
  };

  return (
    <Surface
      elevation={0}
      style={formStyles.page}
    >
      {loadingTeam ? (
        <AppLoader label="Loading team…" />
      ) : (
      <>
          <View style={formStyles.header}>
            <View style={formStyles.headerCopy}>
              <Text variant="headlineSmall">
                {isEditing ? 'Update Team' : 'Create New Team'}
              </Text>
              <Text variant="bodyMedium" style={formStyles.headerDescription}>
                {isEditing
                  ? 'Review and update the team details below.'
                  : 'Enter the team details below.'}
              </Text>
            </View>
            <Button style={formStyles.headerAction} mode="text" icon="arrow-left" onPress={() => router.replace('/teams')}>
              Back
            </Button>
          </View>
          <Divider style={formStyles.pageDivider} />

          <ScrollView
            style={formStyles.scroll}
            contentContainerStyle={formStyles.content}
            showsVerticalScrollIndicator={false}
          >
          <View style={formStyles.sections}>
            <FormSection title="Team Details">
              <FormGrid isMobile={isMobile} columns={3}>
                <View>
                  <Pressable onPress={() => setTournamentMenuVisible((current) => !current)}>
                    <TextInput
                      mode="outlined"
                      pointerEvents="none"
                      style={formStyles.input}
                      label="Tournament"
                      value={selectedTournamentLabel}
                      editable={false}
                      error={Boolean(errors.tournamentId)}
                      right={<TextInput.Icon icon="menu-down" />}
                    />
                  </Pressable>

                  {tournamentMenuVisible && (
                    <View
                      style={{
                        marginTop: 4,
                        borderWidth: 1,
                        borderColor: theme.colors.outlineVariant,
                        borderRadius: 6,
                        backgroundColor: theme.colors.surface,
                        overflow: 'hidden',
                      }}
                    >
                    {loadingTournaments ? (
                      <Text style={{ padding: 12, color: theme.colors.onSurfaceVariant }}>
                        Loading tournaments…
                      </Text>
                    ) : tournamentOptions.length === 0 ? (
                      <Text style={{ padding: 12, color: theme.colors.onSurfaceVariant }}>
                        No tournaments available.
                      </Text>
                    ) : tournamentOptions.map((option) => (
                      <Pressable
                        key={option.value}
                        onPress={() => {
                          update('tournamentId', option.value);
                          setTournamentMenuVisible(false);
                        }}
                        style={{
                          paddingVertical: 12,
                          paddingHorizontal: 16,
                          backgroundColor:
                            selectedTournamentId === option.value ? theme.colors.primaryContainer : theme.colors.surface,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 16,
                            color: '#111827',
                          }}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    ))}
                    </View>
                  )}
                  <HelperError message={tournamentError || errors.tournamentId} />
                </View>
                <PaperField
                  label="Team Full Name"
                  placeholder="e.g. Maharashtra Warriors"
                  value={formData.teamName}
                  error={errors.teamName}
                  onChangeText={(value: string) => update('teamName', value)}
                />
                <PaperField
                  label="Short Name (Code)"
                  placeholder="e.g. MAH"
                  value={formData.shortName}
                  error={errors.shortName}
                  onChangeText={(value: string) => update('shortName', value)}
                />
                <View style={commonStyles.genderField}>
                  <Text variant="labelMedium">Gender</Text>
                  <RadioButton.Group
                    value={formData.gender}
                    onValueChange={(value) => update('gender', value)}
                  >
                    <View style={commonStyles.row}>
                      <RadioButton.Item label="Men" value="Men" position="leading" style={commonStyles.radioItem} />
                      <RadioButton.Item label="Women" value="Women" position="leading" style={commonStyles.radioItem} />
                    </View>
                  </RadioButton.Group>
                  <HelperError message={errors.gender} />
                </View>
              </FormGrid>
            </FormSection>

            <FormSection title="Location and Category">
              <FormGrid isMobile={isMobile} columns={3}>
                <PaperField
                  label="State"
                  placeholder="e.g. Maharashtra"
                  value={formData.state}
                  error={errors.state}
                  onChangeText={(value: string) => update('state', value)}
                />
                <PaperField
                  label="City"
                  placeholder="e.g. Pune"
                  value={formData.city}
                  error={errors.city}
                  onChangeText={(value: string) => update('city', value)}
                />
                <View>
                  <Pressable onPress={() => setSectionMenuVisible((current) => !current)}>
                    <TextInput
                      mode="outlined"
                      pointerEvents="none"
                      style={formStyles.input}
                      label="Section"
                      value={
                        TEAM_SECTION_OPTIONS.find(
                          (option) => option.value === formData.section,
                        )?.label || ''
                      }
                      editable={false}
                      error={Boolean(errors.section)}
                      right={<TextInput.Icon icon="menu-down" />}
                    />
                  </Pressable>

                  {sectionMenuVisible && (
                    <View
                      style={{
                        marginTop: 4,
                        borderWidth: 1,
                        borderColor: theme.colors.outlineVariant,
                        borderRadius: 6,
                        backgroundColor: theme.colors.surface,
                        overflow: 'hidden',
                      }}
                    >
                    {TEAM_SECTION_OPTIONS.map((option) => (
                      <Pressable
                        key={option.value}
                        onPress={() => {
                          update('section', option.value);
                          setSectionMenuVisible(false);
                        }}
                        style={{
                          paddingVertical: 12,
                          paddingHorizontal: 16,
                          backgroundColor:
                            formData.section === option.value ? theme.colors.primaryContainer : theme.colors.surface,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 16,
                            color: '#111827',
                          }}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    ))}
                    </View>
                  )}
                  <HelperError message={errors.section} />
                </View>
              </FormGrid>
            </FormSection>

            <FormSection title="Team Staff">
              <FormGrid isMobile={isMobile} columns={3}>
                <PaperField
                  label="Head Coach"
                  placeholder="Enter head coach name"
                  value={formData.headCoach}
                  error={errors.headCoach}
                  onChangeText={(value: string) => update('headCoach', value)}
                />
                <PaperField
                  label="Assistant Coach"
                  placeholder="Enter assistant coach name"
                  value={formData.coach}
                  error={errors.coach}
                  onChangeText={(value: string) => update('coach', value)}
                />
                <PaperField
                  label="Team Manager"
                  placeholder="Enter manager name"
                  value={formData.manager}
                  error={errors.manager}
                  onChangeText={(value: string) => update('manager', value)}
                />
              </FormGrid>
            </FormSection>

            <FormSection title="Player Details">
              <TextInput
                mode="outlined"
                style={formStyles.input}
                label="Search registered players"
                value={playerSearch}
                onChangeText={setPlayerSearch}
                disabled={loadingPlayers || saving}
                right={<TextInput.Icon icon="magnify" />}
              />
              <HelperError message={playerError} />

              <View>
                <Text variant="titleSmall">Selected players ({selectedPlayers.length})</Text>
                {selectedPlayers.length === 0 ? (
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 6 }}>
                    No players selected.
                  </Text>
                ) : (
                  <DataTable>
                    <DataTable.Header>
                      <DataTable.Title>Player</DataTable.Title>
                      <DataTable.Title>Code / Gender / City</DataTable.Title>
                      <DataTable.Title numeric>Remove</DataTable.Title>
                    </DataTable.Header>
                    {selectedPlayers.map((player) => (
                      <DataTable.Row key={player.id}>
                        <DataTable.Cell><Text numberOfLines={1}>{player.player_name}</Text></DataTable.Cell>
                        <DataTable.Cell>
                          <Text numberOfLines={1}>
                            {[player.player_code, player.gender, player.city].filter(Boolean).join(' / ')}
                          </Text>
                        </DataTable.Cell>
                        <DataTable.Cell numeric>
                          <IconButton
                            icon="close"
                            size={tokens.typography.sizes.body}
                            onPress={() => removePlayer(player.id)}
                            disabled={saving}
                            accessibilityLabel={`Remove ${player.player_name}`}
                          />
                        </DataTable.Cell>
                      </DataTable.Row>
                    ))}
                  </DataTable>
                )}
              </View>

              <View>
                <Text variant="titleSmall">Registered players</Text>
                {loadingPlayers ? (
                  <AppLoader label="Loading players..." variant="inline" />
                ) : availablePlayers.length === 0 ? (
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 6 }}>
                    {players.length === 0 ? 'No registered players available.' : 'No matching players found.'}
                  </Text>
                ) : (
                  <DataTable>
                    <DataTable.Header>
                      <DataTable.Title>Player</DataTable.Title>
                      <DataTable.Title>Code / Gender / City</DataTable.Title>
                      <DataTable.Title numeric>Add</DataTable.Title>
                    </DataTable.Header>
                    {availablePlayers.map((player) => (
                      <DataTable.Row key={player.id}>
                        <DataTable.Cell><Text numberOfLines={1}>{player.player_name}</Text></DataTable.Cell>
                        <DataTable.Cell>
                          <Text numberOfLines={1}>
                            {[player.player_code, player.gender, player.city].filter(Boolean).join(' / ')}
                          </Text>
                        </DataTable.Cell>
                        <DataTable.Cell numeric>
                          <Button mode="outlined" compact icon="plus" onPress={() => addPlayer(player)} disabled={saving}>
                            Add
                          </Button>
                        </DataTable.Cell>
                      </DataTable.Row>
                    ))}
                  </DataTable>
                )}
              </View>
            </FormSection>
          </View>
          </ScrollView>

          <View style={formStyles.actionsShell}>
          <View style={formStyles.actions}>
              <Button
              mode="outlined"
              disabled={saving}
              onPress={() => router.replace('/teams')}
              style={[
                formStyles.actionButton,
                {
                  borderRadius: tokens.radius.md,
                },
              ]}
            >
              Cancel
            </Button>
                       <Button
              mode="contained"
              loading={saving}
              disabled={saving || loadingPlayers || loadingTournaments}
              onPress={handleSave}
              style={[
                formStyles.actionButton,
                {
                  borderRadius: tokens.radius.md,
                },
              ]}
            >
              {isEditing ? 'Update' : 'Create'}
            </Button>
          </View>
          </View>
      </>
      )}

      <NotificationModal
        visible={saveError}
        type="error"
        title="Error"
        message={
          saveErrorMessage ||
          (isEditing
            ? 'Failed to load or update team data.'
            : 'Failed to save team data and process player spreadsheet.')
        }
        onClose={() => {
          setSaveError(false);
          setSaveErrorMessage('');
        }}
      />
    </Surface>
  );
}

function FormGrid({
  isMobile,
  columns = 2,
  children,
}: {
  isMobile: boolean;
  columns?: 2 | 3;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
  return (
    <View style={styles.grid}>
      {React.Children.map(children, (child) => (
        <View style={columns === 3 ? styles.fieldThird : styles.fieldHalf}>
          {child}
        </View>
      ))}
    </View>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const styles = createFormStyles(theme, width < tokens.layout.breakpoints.tablet);
  return (
    <Surface elevation={0} style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium">{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </Surface>
  );
}

function PaperField({ label, placeholder, value, error, onChangeText }: any) {
  const theme = useTheme();
  const styles = createFormStyles(theme, false);
  return (
    <View>
      <TextInput
        mode="outlined"
        style={styles.input}
        label={label}
        placeholder={placeholder}
        value={value}
        error={Boolean(error)}
        onChangeText={onChangeText}
      />
      <HelperError message={error} />
    </View>
  );
}

function HelperError({ message }: { message?: string }) {
  const theme = useTheme();
  if (!message) return null;
  return (
    <Text variant="bodySmall" style={createFormStyles(theme, false).helperText}>
      {message}
    </Text>
  );
}
