import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { Card, Divider, Text, useTheme } from 'react-native-paper';

import OfficialsActions from './OfficialsActions';
import AppChip from '@/components/ui/AppChip';
import Pagination from '@/components/ui/Pagination';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';

export default function OfficialsCardList({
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
  const filteredOfficials = useMemo(() => officials.filter((official: any) => {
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
  }), [officials, filter, search]);

  const cards = filteredOfficials;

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
      {cards.map((official: any) => (
        <Card key={official.id} mode="outlined" style={{ backgroundColor: theme.colors.surface }}>
          <Card.Content style={commonStyles.cardContent}>
            <View className="flex-row items-start justify-between">
              <View style={commonStyles.flexWithRightSpacing}>
                <Text variant="titleMedium" numberOfLines={2}>
                  {official.official_name || 'Unknown Official'}
                </Text>
                <Text variant="bodySmall" numberOfLines={1} style={{ color: theme.colors.onSurfaceVariant, marginTop: tokens.spacing.xs }}>
                  {[official.city, official.state].filter(Boolean).join(', ') || 'Location not specified'}
                </Text>
              </View>
              <AppChip
                compact
                icon={official.is_active ? 'check-circle' : 'close-circle'}
                style={{ backgroundColor: official.is_active ? theme.colors.tertiaryContainer : theme.colors.errorContainer }}
                textStyle={{ color: official.is_active ? theme.colors.onTertiaryContainer : theme.colors.onErrorContainer }}
              >
                {official.is_active ? 'Active' : 'Inactive'}
              </AppChip>
            </View>
            <Divider />
            <View className="flex-row flex-wrap">
              <DetailText label="Email" value={official.email} fullWidth />
              <DetailText label="Phone" value={official.mobile} />
              <DetailText label="Gender" value={official.gender} />
            </View>
            <Divider />
            <OfficialsActions official={official} onEdit={onEdit} onDelete={onDelete} />
          </Card.Content>
        </Card>
      ))}

      {filteredOfficials.length === 0 && (
        <Text
          variant="bodyLarge"
          style={{
            color: theme.colors.onSurfaceVariant,
            marginTop: tokens.spacing.lg,
            textAlign: 'center',
          }}
        >
          No officials found
        </Text>
      )}

      <Pagination
        total={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
        onRowsPerPageChange={(value: number) => {
          onRowsPerPageChange(value);
        }}
      />
    </ScrollView>
  );
}

function DetailText({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value?: string | null;
  fullWidth?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={
        fullWidth ? commonStyles.fullWidthDetail : commonStyles.halfWidthDetail
      }
    >
      <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {label.toUpperCase()}
      </Text>
      <Text variant="bodyMedium" numberOfLines={1}>{value || '—'}</Text>
    </View>
  );
}
