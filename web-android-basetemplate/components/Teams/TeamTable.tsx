import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import {  DataTable, IconButton, Surface, Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import { UI_COPY } from '@/constants/ui';
import { commonStyles } from '@/theme/commonStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';

export default function TeamTable({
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
  const tableStyles = useMemo(() => createTableStyles(theme), [theme]);
  const filteredTeams = useMemo(
    () =>
      teams.filter((team: any) => {
        if (filter === 'active' && team.is_active !== true) return false;
        if (filter === 'inactive' && team.is_active !== false) return false;
        if (!search) return true;
        const query = search.toLowerCase();
        return [team.team_name, team.city, team.state, team.section].some((value) =>
          value?.toLowerCase().includes(query),
        );
      }),
    [teams, filter, search],
  );

  const pageCount = Math.max(1, Math.ceil(total / rowsPerPage));
  const rows = filteredTeams;

  return (
    <View style={tableStyles.page}>
      <Surface elevation={1} style={tableStyles.surface}>
        <View style={tableStyles.viewport}>
          <DataTable style={tableStyles.tableExpanded}>
            <DataTable.Header style={tableStyles.header}>
              <DataTable.Title style={[commonStyles.flex1, tableStyles.compactColumn]} textStyle={tableStyles.headerText}>
                Team Name
              </DataTable.Title>
              <DataTable.Title style={[commonStyles.flex1, tableStyles.compactColumn]} textStyle={tableStyles.headerText}>
                Head Coach
              </DataTable.Title>
              <DataTable.Title style={[commonStyles.flex1, tableStyles.compactColumn]} textStyle={tableStyles.headerText}>
                Coach
              </DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Manager</DataTable.Title>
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
            contentContainerStyle={rows.length === 0 ? tableStyles.scrollContent : undefined}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <DataTable style={tableStyles.tableExpanded}>
              {rows.map((team: any, index: number) => (
                <DataTable.Row style={[
                    tableStyles.row,
                    index % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd,
                  ]} key={team.id}>
                  <DataTable.Cell style={[commonStyles.flex1, tableStyles.compactColumn]}>
                    <Text style={tableStyles.primaryText} numberOfLines={1}>
                      {team.team_name || '—'}
                    </Text>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>
                      {team.tournament_id === null
                        ? 'No tournament linked'
                        : tournamentNames[team.tournament_id] || `Tournament #${team.tournament_id}`}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={[commonStyles.flex1, tableStyles.compactColumn]}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{team.head_coach || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={[commonStyles.flex1, tableStyles.compactColumn]}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{team.coach || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{team.manager || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
<Text style={tableStyles.bodyText} numberOfLines={1}>              
          {team.section || '—'}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{team.state || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{team.city || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
<Text style={tableStyles.bodyText} numberOfLines={1}>                 
       {team.gender || '—'}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <AppChip
                      compact
                      style={team.is_active ? tableStyles.successChip : tableStyles.errorChip}
                      textStyle={team.is_active ? tableStyles.successChipText : tableStyles.errorChipText}
                    >
                      {team.is_active ? 'Active' : 'Inactive'}
                    </AppChip>
                  </DataTable.Cell>
                  <DataTable.Cell style={tableStyles.actionsColumn}>
                    <View style={tableStyles.actionGroup}>
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="pencil-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.primary}
                        onPress={() => onEdit(team)}
                        accessibilityLabel="Edit team"
                      />
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="delete-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.error}
                        onPress={() => onDelete(team.id)}
                        accessibilityLabel="Delete team"
                      />
                    </View>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>

            {rows.length === 0 && (
              <View style={tableStyles.empty}>
                <Text style={tableStyles.emptyText}>No teams found</Text>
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
          selectPageDropdownLabel={UI_COPY.rowsPerPage}
        />
      </Surface>
    </View>
  );
}
