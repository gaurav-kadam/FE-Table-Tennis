import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import {
  Card,
  Divider,
  Text,
  useTheme,
} from 'react-native-paper';

import TournamentActions from './TournamentActions';
import AppChip from '@/components/ui/AppChip';
import Pagination from '@/components/ui/Pagination';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';
import { formatDateToDDMMYYYY } from '@/utils/date';

export default function TournamentCardList({
  tournaments = [],
  filter = 'all',
  search = '',
  total = 0,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onDelete,
  onView,
  onAttach,
}: any) {
  const theme = useTheme();
  const filteredTournaments = useMemo(
    () =>
      tournaments.filter((tournament: any) => {
        if (filter === 'active' && tournament.is_active !== true) return false;
        if (filter === 'inactive' && tournament.is_active !== false) {
          return false;
        }
        if (!search) return true;

        const query = search.toLowerCase();
        return [
          tournament.tournament_name,
          tournament.city,
          tournament.state,
          tournament.section,
          tournament.gender,
        ].some((value) => value?.toLowerCase().includes(query));
      }),
    [tournaments, filter, search],
  );

  const paginatedCards = filteredTournaments;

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
      showsVerticalScrollIndicator={false}
    >
      {paginatedCards.map((tournament: any) => (
        <Card
          key={tournament.id}
          mode="outlined"
          style={{ backgroundColor: theme.colors.surface }}
        >
          <Card.Content style={commonStyles.cardContent}>
            <View className="flex-row items-start justify-between">
              <View style={commonStyles.flexWithRightSpacing}>
                <Text variant="titleMedium" numberOfLines={2}>
                  {tournament.tournament_name || 'Unnamed Tournament'}
                </Text>
                <Text
                  variant="bodySmall"
                  numberOfLines={1}
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    marginTop: tokens.spacing.xs,
                  }}
                >
                  {[tournament.city, tournament.state]
                    .filter(Boolean)
                    .join(', ') || 'Location not specified'}
                </Text>
              </View>

              <AppChip
                compact
                icon={tournament.is_active ? 'check-circle' : 'close-circle'}
                style={{
                  backgroundColor: tournament.is_active
                    ? theme.colors.tertiaryContainer
                    : theme.colors.errorContainer,
                }}
                textStyle={{
                  color: tournament.is_active
                    ? theme.colors.onTertiaryContainer
                    : theme.colors.onErrorContainer,
                }}
              >
                {tournament.is_active ? 'Active' : 'Inactive'}
              </AppChip>
            </View>

            <Divider />

            <View className="flex-row flex-wrap">
              <DetailItem
                label="Start Date"
                value={formatDateToDDMMYYYY(tournament.start_date)}
              />
              <DetailItem
                label="End Date"
                value={formatDateToDDMMYYYY(tournament.end_date)}
              />
              <DetailItem label="Section" value={tournament.section} />
              <DetailItem label="Gender" value={tournament.gender} />
            </View>

            <Divider />

            <TournamentActions
              tournament={tournament}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
              onAttach={onAttach}
            />
          </Card.Content>
        </Card>
      ))}

      {filteredTournaments.length === 0 && (
        <Text
          variant="bodyLarge"
          style={[
            {
              textAlign: 'center',
              color: theme.colors.onSurfaceVariant,
              marginTop: tokens.spacing.lg,
            },
          ]}
        >
          No tournaments found
        </Text>
      )}

      <Pagination
        total={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
        onRowsPerPageChange={(nextRowsPerPage: number) => {
          onRowsPerPageChange(nextRowsPerPage);
        }}
      />
    </ScrollView>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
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
