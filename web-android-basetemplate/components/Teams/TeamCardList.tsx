import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import {
  Card,
  Divider,
  Text,
  useTheme,
} from 'react-native-paper';

import TeamActions from './TeamActions';
import AppChip from '@/components/ui/AppChip';
import Pagination from '@/components/ui/Pagination';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';

export default function TeamCardList({
  teams = [],
  filter = 'all',
  search = '',
  total = 0,
  page = 0,
  rowsPerPage = 10,
  tournamentNames = {},
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();
  const filteredTeams = useMemo(() => teams.filter((team: any) => {
    if (filter === 'active' && team.is_active !== true) return false;
    if (filter === 'inactive' && team.is_active !== false) return false;
    if (!search) return true;
    const query = search.toLowerCase();
    return [team.team_name, team.city, team.state, team.section]
      .some((value) => value?.toLowerCase().includes(query));
  }), [teams, filter, search]);

  const rows = filteredTeams;

  return (
    <ScrollView
      contentContainerStyle={[
        {
          flexGrow: 1,
          paddingHorizontal: tokens.spacing.md,
          paddingTop: tokens.spacing.md,
          paddingBottom: tokens.spacing.md,
          gap: tokens.spacing.sm,
        },
      ]}
    >
      {rows.map((team: any) => (
        <Card
          key={team.id}
          mode="outlined"
          style={{ backgroundColor: theme.colors.surface }}
        >
          <Card.Content style={commonStyles.cardContent}>
            <View className="flex-row items-start justify-between">
              <View style={commonStyles.flexWithRightSpacing}>
                <Text variant="titleMedium" numberOfLines={2}>
                  {team.team_name || 'Unknown Team'}
                </Text>
                <Text
                  variant="bodySmall"
                  numberOfLines={1}
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    marginTop: tokens.spacing.xs,
                  }}
                >
                  {[team.city, team.state].filter(Boolean).join(', ') ||
                    'Location not specified'}
                </Text>
              </View>
              <AppChip
                compact
                icon={team.is_active ? 'check-circle' : 'close-circle'}
                style={{
                  backgroundColor: team.is_active
                    ? theme.colors.tertiaryContainer
                    : theme.colors.errorContainer,
                }}
                textStyle={{
                  color: team.is_active
                    ? theme.colors.onTertiaryContainer
                    : theme.colors.onErrorContainer,
                }}
              >
                {team.is_active ? 'Active' : 'Inactive'}
              </AppChip>
            </View>

            <Divider />

            <View className="flex-row flex-wrap">
              <DetailText label="Head Coach" value={team.head_coach} />
              <DetailText label="Coach" value={team.coach} />
              <DetailText label="Manager" value={team.manager} />
              <DetailText label="Section" value={team.section} />
              <DetailText label="Gender" value={team.gender} />
              <DetailText
                label="Tournament"
                value={team.tournament_id === null
                  ? 'No tournament linked'
                  : tournamentNames[team.tournament_id] || `Tournament #${team.tournament_id}`}
              />
            </View>

            <Divider />

            <TeamActions team={team} onEdit={onEdit} onDelete={onDelete} />
          </Card.Content>
        </Card>
      ))}

      {filteredTeams.length === 0 && (
        <Text
          variant="bodyLarge"
          style={[
            commonStyles.centeredText,
            {
              color: theme.colors.onSurfaceVariant,
              marginTop: tokens.spacing.lg,
            },
          ]}
        >
          No teams found
        </Text>
      )}

      <Pagination
        total={total}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(value: number) => {
          onRowsPerPageChange(value);
        }}
      />
    </ScrollView>
  );
}

function DetailText({ label, value }: { label: string; value?: string | null }) {
  const theme = useTheme();
  return (
    <View style={commonStyles.halfWidthDetail}>
      <Text
        variant="labelSmall"
        style={{ color: theme.colors.onSurfaceVariant }}
      >
        {label.toUpperCase()}
      </Text>
      <Text variant="bodyMedium" numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  );
}
