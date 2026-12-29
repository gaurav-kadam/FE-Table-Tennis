import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { DataTable, IconButton, Surface, Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import { UI_COPY } from '@/constants/ui';
import { commonStyles } from '@/theme/commonStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';

export default function OfficialsTable({
  officials = [],
  filter = 'all',
  search = '',
  total = 0,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();
  const tableStyles = useMemo(() => createTableStyles(theme), [theme]);
  const filteredOfficials = useMemo(
    () =>
      officials.filter((official: any) => {
        if (filter === 'active' && official.is_active !== true) return false;
        if (filter === 'inactive' && official.is_active !== false) return false;
        if (!search) return true;
        const query = search.toLowerCase();
        return [
          official.official_name,
          official.email,
          official.mobile,
          official.state,
        ].some((value) => value?.toLowerCase().includes(query));
      }),
    [officials, filter, search],
  );

  const pageCount = Math.max(1, Math.ceil(total / rowsPerPage));
  const rows = filteredOfficials;

  return (
    <View style={tableStyles.page}>
      <Surface elevation={1} style={tableStyles.surface}>
        <View style={tableStyles.viewport}>
          <DataTable style={tableStyles.tableExpanded}>
            <DataTable.Header style={tableStyles.header}>
              <DataTable.Title style={commonStyles.flex12} textStyle={tableStyles.headerText}>Name</DataTable.Title>
              <DataTable.Title style={commonStyles.flex13} textStyle={tableStyles.headerText}>Email</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>Phone</DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>State</DataTable.Title>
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
              {rows.map((official: any, index: number) => (
                <DataTable.Row
                  key={official.id}
                  style={[
                    tableStyles.row,
                    {
                      backgroundColor:
                        index % 2 === 0
                          ? theme.colors.surface
                          : theme.colors.surfaceVariant,
                    },
                  ]}
                >
                  <DataTable.Cell style={commonStyles.flex12}>
                    <Text style={tableStyles.primaryText} numberOfLines={1}>
                      {official.official_name || '—'}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex13}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{official.email || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{official.mobile || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <Text style={tableStyles.bodyText} numberOfLines={1}>{official.state || '—'}</Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
<Text style={tableStyles.bodyText} numberOfLines={1}>                   
     {official.gender || '—'}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell style={commonStyles.flex1}>
                    <AppChip
                      compact
                      style={official.is_active ? tableStyles.successChip : tableStyles.errorChip}
                      textStyle={official.is_active ? tableStyles.successChipText : tableStyles.errorChipText}
                    >
                      {official.is_active ? 'Active' : 'Inactive'}
                    </AppChip>
                  </DataTable.Cell>
                  <DataTable.Cell style={tableStyles.actionsColumn}>
                    <View style={tableStyles.actionGroup}>
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="pencil-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.primary}
                        onPress={() => onEdit(official)}
                        accessibilityLabel="Edit official"
                      />
                      <IconButton
                        style={tableStyles.actionButton}
                        icon="delete-outline"
                        size={tokens.typography.sizes.body}
                        iconColor={theme.colors.error}
                        onPress={() => onDelete(official.id)}
                        accessibilityLabel="Delete official"
                      />
                    </View>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>

            {rows.length === 0 && (
              <View style={tableStyles.empty}>
                <Text style={tableStyles.emptyText}>No officials found</Text>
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
