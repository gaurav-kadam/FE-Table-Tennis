import React from 'react';
import { View } from 'react-native';
import { Searchbar, Surface, useTheme } from 'react-native-paper';
import FilterPills from '@/components/ui/FilterPills';
import { DEFAULT_FILTER_TABS, UI_COPY } from '@/constants/ui';
import { commonStyles } from '@/theme/commonStyles';

export type FilterTab = 'all' | 'active' | 'inactive';

interface Props {
  filter: string;
  onFilterChange: (filter: any) => void;
  search: string;
  onSearchChange: (search: string) => void;
  searchPlaceholder?: string;
  tabs?: { label: string; value: string }[];
}

export default function FilterSearchBar({
  filter,
  onFilterChange,
  search,
  onSearchChange,
  searchPlaceholder = UI_COPY.searchPlaceholder,
  tabs = DEFAULT_FILTER_TABS,
}: Props) {
  const theme = useTheme();

  return (
    <Surface
      elevation={0}
      style={[
        commonStyles.filterSearchSurface,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <View style={commonStyles.noShrink}>
        <FilterPills value={filter} onChange={onFilterChange} options={tabs} compact />
      </View>
      <Searchbar
        value={search}
        onChangeText={onSearchChange}
        placeholder={searchPlaceholder}
        style={[commonStyles.filterSearchInput, { borderRadius: 999, borderWidth: 1, borderColor: theme.colors.outlineVariant, backgroundColor: theme.colors.surface }]}
        inputStyle={commonStyles.zeroMinHeight}
        elevation={0}
      />
    </Surface>
  );
}
