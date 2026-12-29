import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { DataTable, IconButton, Surface, Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import { UI_COPY } from '@/constants/ui';
import { USER_MANAGEMENT_COPY } from '@/constants/user';
import { commonStyles } from '@/theme/commonStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';
import { filterUsers, isUserActive } from '@/utils/user';

export default function UserManagementTable({
  users = [],
  filter = 'all',
  search = '',
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();
  const tableStyles = useMemo(() => createTableStyles(theme), [theme]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(
    tokens.layout.managementTable.defaultRowsPerPage,
  );

  useEffect(() => setPage(0), [filter, search]);

  const filteredUsers = useMemo(
    () => filterUsers(users, filter, search),
    [users, filter, search],
  );
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));
  const rows = filteredUsers.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  return (
    <View style={tableStyles.page}>
      <Surface elevation={1} style={tableStyles.surface}>
        <View style={tableStyles.viewport}>
          <DataTable style={tableStyles.tableFull}>
            <DataTable.Header style={tableStyles.header}>
              <DataTable.Title style={commonStyles.flex12} textStyle={tableStyles.headerText}>
                Name
              </DataTable.Title>
              <DataTable.Title style={commonStyles.flex16} textStyle={tableStyles.headerText}>
                Email
              </DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>
                Role
              </DataTable.Title>
              <DataTable.Title style={commonStyles.flex1} textStyle={tableStyles.headerText}>
                Status
              </DataTable.Title>
              <View style={[tableStyles.userActionsColumn, tableStyles.actionsHeader]}>
                <Text style={tableStyles.headerText}>{USER_MANAGEMENT_COPY.actions}</Text>
              </View>
            </DataTable.Header>
          </DataTable>

          <ScrollView
            style={tableStyles.scroll}
            contentContainerStyle={rows.length === 0 ? tableStyles.scrollContent : undefined}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <DataTable style={tableStyles.tableFull}>
              {rows.map((user: any, index: number) => {
                const active = isUserActive(user);

                return (
                  <DataTable.Row style={[
                    tableStyles.row,
                    index % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd,
                  ]} key={user.id}>
                    <DataTable.Cell style={commonStyles.flex12}>
                      <Text style={tableStyles.primaryText} numberOfLines={1}>
                        {user.name || '—'}
                      </Text>
                    </DataTable.Cell>
                    <DataTable.Cell style={commonStyles.flex16}>
                      <Text style={tableStyles.bodyText} numberOfLines={1}>
                        {user.email || '—'}
                      </Text>
                    </DataTable.Cell>
                    <DataTable.Cell style={commonStyles.flex1}>
<Text style={tableStyles.bodyText} numberOfLines={1}>                  
        {user.role?.role_name || '—'}
                      </Text>
                    </DataTable.Cell>
                    <DataTable.Cell style={commonStyles.flex1}>
                      <AppChip
                        compact
                        style={active ? tableStyles.successChip : tableStyles.errorChip}
                        textStyle={active ? tableStyles.successChipText : tableStyles.errorChipText}
                      >
                        {active ? USER_MANAGEMENT_COPY.active : USER_MANAGEMENT_COPY.inactive}
                      </AppChip>
                    </DataTable.Cell>
                    <DataTable.Cell style={tableStyles.userActionsColumn}>
                      <View style={tableStyles.actionGroup}>
                        <IconButton
                          style={tableStyles.actionButton}
                          icon="pencil-outline"
                          size={tokens.typography.sizes.body}
                          iconColor={theme.colors.primary}
                          onPress={() => onEdit(user)}
                          accessibilityLabel="Edit user"
                        />
                        <IconButton
                          style={tableStyles.actionButton}
                          icon="delete-outline"
                          size={tokens.typography.sizes.body}
                          iconColor={theme.colors.error}
                          onPress={() => onDelete(user)}
                          accessibilityLabel="Delete user"
                        />
                      </View>
                    </DataTable.Cell>
                  </DataTable.Row>
                );
              })}
            </DataTable>

            {rows.length === 0 ? (
              <View style={tableStyles.empty}>
                <Text style={tableStyles.emptyText}>{USER_MANAGEMENT_COPY.empty}</Text>
              </View>
            ) : null}
          </ScrollView>
        </View>

        <DataTable.Pagination
          style={tableStyles.pagination}
          page={page}
          numberOfPages={pageCount}
          onPageChange={setPage}
          label={`${filteredUsers.length === 0 ? 0 : page * rowsPerPage + 1}–${Math.min(
            (page + 1) * rowsPerPage,
            filteredUsers.length,
          )} of ${filteredUsers.length}`}
          numberOfItemsPerPageList={tokens.layout.managementTable.pageSizeOptions}
          numberOfItemsPerPage={rowsPerPage}
          onItemsPerPageChange={(value) => {
            setRowsPerPage(value);
            setPage(0);
          }}
          showFastPaginationControls
          selectPageDropdownLabel={UI_COPY.rowsPerPage}
        />
      </Surface>
    </View>
  );
}
