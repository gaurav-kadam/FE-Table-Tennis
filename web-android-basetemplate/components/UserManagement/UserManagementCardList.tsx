import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Card, IconButton, Text, useTheme } from 'react-native-paper';

import AppChip from '@/components/ui/AppChip';
import Pagination from '@/components/ui/Pagination';
import { USER_MANAGEMENT_COPY } from '@/constants/user';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';
import { filterUsers, isUserActive } from '@/utils/user';

export default function UserManagementCardList({
  users = [],
  filter = 'all',
  search = '',
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(
    tokens.layout.managementTable.defaultRowsPerPage,
  );

  useEffect(() => setPage(0), [filter, search]);

  const filteredUsers = useMemo(
    () => filterUsers(users, filter, search),
    [users, filter, search],
  );
  const cards = filteredUsers.slice(
    page * rowsPerPage,
    (page + 1) * rowsPerPage,
  );

  return (
    <ScrollView
      contentContainerStyle={[
        commonStyles.flexGrow1,
        {
          paddingHorizontal: tokens.spacing.md,
          paddingTop: tokens.spacing.md,
          gap: tokens.spacing.sm,
        },
      ]}
    >
      {cards.map((user: any) => {
        const active = isUserActive(user);
        return (
          <Card key={user.id} mode="elevated">
            <Card.Content style={commonStyles.cardContent}>
              <View className="flex-row items-start gap-2">
                <View style={commonStyles.flex1}>
                  <Text variant="titleMedium">
                    {user.name || USER_MANAGEMENT_COPY.unknown}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    {user.email || '—'}
                  </Text>
                </View>
                <AppChip
                  compact
                  style={{
                    backgroundColor: active
                      ? theme.colors.tertiaryContainer
                      : theme.colors.errorContainer,
                  }}
                  textStyle={{
                    color: active
                      ? theme.colors.onTertiaryContainer
                      : theme.colors.onErrorContainer,
                  }}
                >
                  {active ? USER_MANAGEMENT_COPY.active : USER_MANAGEMENT_COPY.inactive}
                </AppChip>
              </View>

              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                {USER_MANAGEMENT_COPY.role}: {user.role?.role_name || '—'}
              </Text>

              <View className="flex-row justify-end">
                <IconButton
                  icon="pencil-outline"
                  iconColor={theme.colors.primary}
                  onPress={() => onEdit(user)}
                  accessibilityLabel="Edit user"
                />
                <IconButton
                  icon="delete-outline"
                  iconColor={theme.colors.error}
                  onPress={() => onDelete(user)}
                  accessibilityLabel="Delete user"
                />
              </View>
            </Card.Content>
          </Card>
        );
      })}

      {filteredUsers.length === 0 ? (
        <Text
          variant="bodyLarge"
          className="mt-6 text-center"
          style={{ color: theme.colors.onSurfaceVariant }}
        >
          {USER_MANAGEMENT_COPY.empty}
        </Text>
      ) : null}

      <Pagination
        total={filteredUsers.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(value: number) => {
          setRowsPerPage(value);
          setPage(0);
        }}
      />
    </ScrollView>
  );
}
