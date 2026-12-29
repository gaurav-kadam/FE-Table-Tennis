import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { DataTable, IconButton, Surface, Text, Tooltip, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import { commonStyles } from '@/theme/commonStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';
import { formatDateToDDMMYYYY } from '@/utils/date';

export default function TournamentTable({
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
  const tableStyles = useMemo(() => createTableStyles(theme), [theme]);
  const filteredTournaments = useMemo(
    () =>
      tournaments.filter((tournament: any) => {
        if (filter === 'active' && tournament.is_active !== true) return false;
        if (filter === 'inactive' && tournament.is_active !== false) return false;
        if (!search) return true;

        const query = search.toLowerCase();
        return (
          tournament.tournament_name?.toLowerCase().includes(query) ||
          tournament.city?.toLowerCase().includes(query) ||
          tournament.state?.toLowerCase().includes(query) ||
          tournament.section?.toLowerCase().includes(query) ||
          tournament.gender?.toLowerCase().includes(query)
        );
      }),
    [tournaments, filter, search],
  );

  const pageCount = Math.max(1, Math.ceil(total / rowsPerPage));
  const paginatedRows = filteredTournaments;

  return (
    <View style={tableStyles.page}>
      <Surface elevation={1} style={tableStyles.surface}>
        <View style={tableStyles.viewport}>
          <DataTable style={tableStyles.tableFull}>
            <DataTable.Header style={tableStyles.header}>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Tournament</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Start</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>End</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Section</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>State</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>City</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Gender</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Active</DataTable.Title>
              <View style={[tableStyles.actionsColumn, tableStyles.actionsHeader]}>
                <Text style={tableStyles.headerText}>Actions</Text>
              </View>
            </DataTable.Header>
          </DataTable>

          <ScrollView
            style={tableStyles.scroll}
            contentContainerStyle={paginatedRows.length === 0 ? tableStyles.scrollContent : undefined}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <DataTable style={tableStyles.tableFull}>
              {paginatedRows.map((tournament: any, index: number) => (
                <DataTable.Row style={[
                  tableStyles.row,
                  index % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd,
                ]} key={tournament.id}>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Tooltip title={tournament.tournament_name} theme={{
                      colors: {
                        onSurface: theme.colors.primary, // tooltip background
                        surface: theme.colors.surface,   // tooltip text
                      },
                    }}>

                      <Text
                        style={tableStyles.primaryText}
                        numberOfLines={1}
                      >
                        {tournament.tournament_name?.length > 5
                          ? `${tournament.tournament_name.slice(0, 5)}...`
                          : tournament.tournament_name}

                      </Text>
                    </Tooltip>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText}>{formatDateToDDMMYYYY(tournament.start_date)}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText}>{formatDateToDDMMYYYY(tournament.end_date)}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>
                      {tournament.section || '—'}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{tournament.state || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{tournament.city || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>
                      {tournament.gender || '—'}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <AppChip
                      compact
                      style={tournament.is_active ? tableStyles.successChip : tableStyles.errorChip}
                      textStyle={tournament.is_active ? tableStyles.successChipText : tableStyles.errorChipText}
                    >
                      {tournament.is_active ? 'Active' : 'Inactive'}
                    </AppChip>
                  </DataTable.Cell>
                  <DataTable.Cell style={tableStyles.actionsColumn}>
                    <View style={tableStyles.actionGroup}>
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="eye-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.onSurfaceVariant}
                        onPress={() => onView(tournament)}
                        accessibilityLabel="View tournament"
                      />
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="link-variant"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.secondary}
                        onPress={() => onAttach(tournament)}
                        accessibilityLabel="Open tournament matches"
                      />
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="pencil-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.primary}
                        onPress={() => onEdit(tournament)}
                        accessibilityLabel="Edit tournament"
                      />
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="delete-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.error}
onPress={() => onDelete(tournament.id)}
                        accessibilityLabel="Delete tournament"
                      />
                    </View>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>

            {paginatedRows.length === 0 && (
              <View style={tableStyles.empty}>
                <Text style={tableStyles.emptyText}>No tournaments found</Text>
              </View>
            )}
          </ScrollView>
        </View>

        <DataTable.Pagination
          style={tableStyles.pagination}
          page={page}
          numberOfPages={pageCount}
          onPageChange={onPageChange}
          label={`${total === 0 ? 0 : page * rowsPerPage + 1}–${Math.min(
            (page + 1) * rowsPerPage,
            total,
          )} of ${total}`}
          numberOfItemsPerPageList={tokens.layout.managementTable.pageSizeOptions}
          numberOfItemsPerPage={rowsPerPage}
          onItemsPerPageChange={(value) => {
            onRowsPerPageChange(value);
          }}
          showFastPaginationControls
          selectPageDropdownLabel="Rows per page"
        />
      </Surface>
    </View>
  );
}
