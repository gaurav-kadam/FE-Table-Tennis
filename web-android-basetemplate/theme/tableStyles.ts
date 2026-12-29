import { StyleSheet } from 'react-native';
import type { MD3Theme } from 'react-native-paper';

import { tokens } from './token';

/**
 * Shared management-table styles.
 *
 * Keep table presentation here so Users, Teams, Officials, Tournaments and
 * Matches stay visually identical. Colors and typography are resolved from
 * the active React Native Paper theme; sizing comes from the project tokens.
 */
export const createTableStyles = (theme: MD3Theme) =>
  StyleSheet.create({
    page: {
      flex: 1,
      paddingHorizontal: tokens.layout.managementTable.outerPaddingHorizontal,
      paddingTop: tokens.layout.managementTable.outerPaddingTop,
    },
    surface: {
      flex: 1,
      overflow: 'hidden',
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.outlineVariant,
      borderWidth: tokens.layout.borderWidth,
      borderRadius: tokens.layout.managementTable.containerRadius,
    },
    viewport: {
      flex: 1,
      width: '100%',
      minHeight: 0,
      overflow: 'hidden',
    },
    scroll: {
      flex: 1,
      minHeight: 0,
    },
    scrollContent: {
      flexGrow: 1,
    },
    tableFull: {
      width: '100%',
    },
    tableExpanded: {
      width: tokens.layout.managementTable.expandedWidth,
    },
    tableMatch: {
      width: tokens.layout.managementTable.matchWidth,
    },
    header: {
      minHeight: tokens.layout.managementTable.headerMinHeight,
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceVariant,
      borderBottomColor: theme.colors.outlineVariant,
      borderBottomWidth: tokens.layout.dividerHeight,
    },
    headerText: {
      ...theme.fonts.labelMedium,
      color: theme.colors.onSurfaceVariant,
      fontWeight: tokens.typography.weightBold,
      letterSpacing: tokens.typography.letterSpacing.hairline,
    },
    row: {
      minHeight: tokens.layout.managementTable.rowMinHeight,
      borderBottomColor: theme.colors.outlineVariant,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    rowEven: {
      backgroundColor: theme.colors.surface,
    },
    rowOdd: {
      backgroundColor: theme.colors.surfaceVariant,
    },
    primaryText: {
      ...theme.fonts.labelLarge,
      color: theme.colors.onSurface,
    },
    bodyText: {
      ...theme.fonts.bodyMedium,
      color: theme.colors.onSurface,
    },
    mutedText: {
      ...theme.fonts.bodyMedium,
      color: theme.colors.onSurfaceVariant,
    },
    compactColumn: {
      paddingHorizontal: tokens.spacing.xs,
    },
    actionsColumn: {
      width: tokens.layout.managementTable.actionsColumnWidth,
      minWidth: tokens.layout.managementTable.actionsColumnWidth,
      maxWidth: tokens.layout.managementTable.actionsColumnWidth,
      flex: 0,
      flexGrow: 0,
      flexShrink: 0,
    },
    userActionsColumn: {
      width: tokens.layout.managementTable.userActionsColumnWidth,
      minWidth: tokens.layout.managementTable.userActionsColumnWidth,
      maxWidth: tokens.layout.managementTable.userActionsColumnWidth,
      flex: 0,
      flexGrow: 0,
      flexShrink: 0,
    },
    actionsHeader: {
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingHorizontal: tokens.spacing.xs,
    },
    actionGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.xs,
    },
    actionButton: {
      margin: 0,
    },
    neutralChip: {
      alignSelf: 'center',
      backgroundColor: theme.colors.secondaryContainer,
    },
    neutralChipText: {
      ...theme.fonts.labelMedium,
      color: theme.colors.onSecondaryContainer,
    },
    primaryChip: {
      alignSelf: 'center',
      backgroundColor: theme.colors.primaryContainer,
    },
    primaryChipText: {
      ...theme.fonts.labelMedium,
      color: theme.colors.onPrimaryContainer,
    },
    successChip: {
      alignSelf: 'center',
      backgroundColor: theme.colors.tertiaryContainer,
    },
    successChipText: {
      ...theme.fonts.labelMedium,
      color: theme.colors.onTertiaryContainer,
    },
    errorChip: {
      alignSelf: 'center',
      backgroundColor: theme.colors.errorContainer,
    },
    errorChipText: {
      ...theme.fonts.labelMedium,
      color: theme.colors.onErrorContainer,
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: tokens.layout.managementTable.emptyStatePadding,
    },
    emptyText: {
      ...theme.fonts.bodyMedium,
      color: theme.colors.onSurfaceVariant,
    },
    pagination: {
      borderTopColor: theme.colors.outlineVariant,
      borderTopWidth: tokens.layout.dividerHeight,
      backgroundColor: theme.colors.surface,
    },
  });
