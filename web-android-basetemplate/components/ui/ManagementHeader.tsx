import { useState } from 'react';
import { View } from 'react-native';
import { Button, IconButton, Searchbar, Surface, Text, useTheme } from 'react-native-paper';
import FilterPills from '@/components/ui/FilterPills';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { tokens } from '@/theme/token';

type ManagementHeaderProps = {
  title: string;
  isMobile: boolean;
  filter: FilterTab;
  onFilterChange: (value: FilterTab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  addLabel: string;
  onAdd?: () => void;
  activeLabel?: string;
  inactiveLabel?: string;
  selectedFilterBackground?: string;
  selectedFilterBorderColor?: string;
  searchBackground?: string;
  iconOnlySearch?: boolean;
  mobileCompactLayout?: boolean;
  mobileAddLabel?: string;
};

export default function ManagementHeader({
  title,
  isMobile,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  searchPlaceholder,
  addLabel,
  onAdd,
  activeLabel = 'Active',
  inactiveLabel = 'Inactive',
  searchBackground,
  iconOnlySearch = true,
  mobileCompactLayout = false,
  mobileAddLabel = 'New',
}: ManagementHeaderProps) {
  const theme = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchVisible = !iconOnlySearch || isSearchOpen || !!search;
  const pills = [
    { value: 'all', label: 'All' },
    { value: 'active', label: activeLabel },
    { value: 'inactive', label: inactiveLabel },
  ];

  const searchStyle = {
    height: 42,
    borderRadius: tokens.radius.round,
    backgroundColor: searchBackground ?? theme.colors.surface,
    borderColor: theme.colors.outlineVariant,
    borderWidth: 1,
  } as const;

  if (isMobile && mobileCompactLayout) {
    return (
      <View style={{ gap: 12, paddingVertical: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text variant="titleLarge" numberOfLines={1} style={{ flex: 1, fontWeight: '700' }}>{title}</Text>
          {onAdd ? <Button mode="contained" icon="plus" compact onPress={onAdd} style={{ borderRadius: tokens.radius.round }}>{mobileAddLabel}</Button> : null}
        </View>
        <Searchbar value={search} onChangeText={onSearchChange} placeholder={searchPlaceholder} elevation={0} style={searchStyle} inputStyle={{ minHeight: 0, fontSize: 13 }} />
        <FilterPills value={filter} onChange={(v) => onFilterChange(v as FilterTab)} options={pills} compact />
      </View>
    );
  }

  return (
    <Surface
      elevation={1}
      style={{
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.outlineVariant,
        borderWidth: 1,
        borderRadius: tokens.radius.lg,
        paddingHorizontal: isMobile ? 14 : 20,
        paddingVertical: isMobile ? 14 : 16,
      }}
    >
      <View style={{
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: 16,
      }}>
        <View style={{ flex: 1, minWidth: 0, gap: 12 }}>
          <Text variant={isMobile ? 'titleLarge' : 'headlineSmall'} style={{ fontWeight: '700' }}>{title}</Text>
          <FilterPills value={filter} onChange={(v) => onFilterChange(v as FilterTab)} options={pills} compact={isMobile} />
        </View>

        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: isMobile ? 'flex-start' : 'flex-end',
          gap: 10,
          minHeight: 42,
          flexShrink: 0,
        }}>
          {searchVisible ? (
            <Searchbar
              autoFocus={iconOnlySearch && isSearchOpen}
              value={search}
              onChangeText={onSearchChange}
              onBlur={() => { if (iconOnlySearch && !search) setIsSearchOpen(false); }}
              placeholder={searchPlaceholder}
              elevation={0}
              style={[searchStyle, { width: isMobile ? undefined : 286, flex: isMobile ? 1 : undefined }]}
              inputStyle={{ minHeight: 0, fontSize: 13 }}
            />
          ) : (
            <IconButton
              icon="magnify"
              size={21}
              onPress={() => setIsSearchOpen(true)}
              accessibilityLabel="Open search"
              style={{
                margin: 0,
                width: 42,
                height: 42,
                borderRadius: 21,
                borderWidth: 1,
                borderColor: theme.colors.outlineVariant,
                backgroundColor: theme.colors.surface,
              }}
            />
          )}
          {onAdd ? (
            <Button
              mode="contained"
              icon="plus"
              compact
              contentStyle={{ height: 42, paddingHorizontal: 4 }}
              style={{ borderRadius: tokens.radius.md }}
              onPress={onAdd}
            >
              {addLabel}
            </Button>
          ) : null}
        </View>
      </View>
    </Surface>
  );
}
