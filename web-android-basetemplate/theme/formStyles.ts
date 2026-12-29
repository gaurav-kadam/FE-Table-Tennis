import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import type { MD3Theme } from 'react-native-paper';

import { tokens } from './token';

type FormStyleSheet = {
  page: ViewStyle;
  header: ViewStyle;
  headerCopy: ViewStyle;
  headerDescription: TextStyle;
  headerAction: ViewStyle;
  pageDivider: ViewStyle;
  scroll: ViewStyle;
  content: ViewStyle;
  sections: ViewStyle;
  section: ViewStyle;
  sectionHeader: ViewStyle;
  sectionDescription: TextStyle;
  sectionBody: ViewStyle;
  grid: ViewStyle;
  field: ViewStyle;
  fieldHalf: ViewStyle;
  fieldThird: ViewStyle;
  fieldQuarter: ViewStyle;
  dobGenderRow: ViewStyle;
  compactDateField: ViewStyle;
  fullWidth: ViewStyle;
  input: TextStyle;
  helperText: TextStyle;
  fieldLabel: TextStyle;
  fieldHint: TextStyle;
  radioGroup: ViewStyle;
  radioRow: ViewStyle;
  radioItem: ViewStyle;
  uploadArea: ViewStyle;
  actionsShell: ViewStyle;
  actions: ViewStyle;
  actionButton: ViewStyle;
  dialogFields: ViewStyle;
  genderField: ViewStyle;
genderLabel: TextStyle;
};

/**
 * Shared Material-style form system.
 *
 * Keep structural form presentation here so create/edit screens remain
 * visually consistent without duplicating spacing, surface, border or
 * responsive layout decisions in every component.
 */
export const createFormStyles = (theme: MD3Theme, isMobile = false) => {
  const horizontalPadding = isMobile
    ? tokens.layout.form.pagePaddingMobile
    : tokens.layout.form.pagePaddingDesktop;
  const sectionPadding = isMobile
    ? tokens.layout.form.sectionPaddingMobile
    : tokens.layout.form.sectionPaddingDesktop;

  return StyleSheet.create<FormStyleSheet>({
    page: {
      flex: 1,
      minHeight: 0,
      backgroundColor: theme.colors.surface,
    },
    header: {
      width: '100%',
      maxWidth: tokens.layout.form.maxContentWidth,
      alignSelf: 'center',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'stretch' : 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
      paddingHorizontal: horizontalPadding,
      paddingVertical: tokens.layout.form.headerPaddingVertical,
    },
    headerCopy: {
      flex: 1,
      minWidth: 0,
      gap: tokens.spacing.xs,
    },
    headerDescription: {
      color: theme.colors.onSurfaceVariant,
    },
    headerAction: {
      alignSelf: isMobile ? 'flex-start' : 'center',
    },
    pageDivider: {
      backgroundColor: theme.colors.outlineVariant,
    },
    scroll: {
      flex: 1,
      minHeight: 0,
    },
    content: {
      width: '100%',
      maxWidth: tokens.layout.form.maxContentWidth,
      alignSelf: 'center',
      paddingHorizontal: horizontalPadding,
      paddingVertical: tokens.spacing.md,
      paddingBottom: tokens.spacing.lg,
    },
    sections: {
      width: '100%',
      gap: tokens.spacing.md,
    },
    section: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.outlineVariant,
      borderRadius: tokens.layout.form.sectionRadius,
      backgroundColor: theme.colors.surface,
    },
    sectionHeader: {
      minHeight: tokens.layout.form.sectionHeaderMinHeight,
      justifyContent: 'center',
      gap: tokens.spacing.xs,
      paddingHorizontal: sectionPadding,
      paddingVertical: tokens.spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surfaceVariant,
    },
    sectionDescription: {
      color: theme.colors.onSurfaceVariant,
    },
    sectionBody: {
      padding: sectionPadding,
      gap: tokens.spacing.md,
    },
    grid: {
      flexDirection: isMobile ? 'column' : 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: tokens.spacing.md,
    },
    field: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: isMobile ? '100%' : tokens.layout.form.minFieldWidth,
      minWidth: isMobile ? '100%' : tokens.layout.form.minFieldWidth,
      width: isMobile ? '100%' : undefined,
    },
    fieldHalf: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: isMobile ? '100%' : '47%',
      minWidth: isMobile ? '100%' : tokens.layout.form.minFieldWidth,
      width: isMobile ? '100%' : undefined,
    },
    fieldThird: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: isMobile ? '100%' : '30%',
      minWidth: isMobile ? '100%' : tokens.layout.form.minFieldWidth,
      width: isMobile ? '100%' : undefined,
    },
    fieldQuarter: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: isMobile ? '100%' : '22%',
      minWidth: isMobile ? '100%' : tokens.layout.form.minFieldWidth,
      width: isMobile ? '100%' : undefined,
    },
    dobGenderRow: {
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'stretch' : 'flex-start',
      gap: tokens.spacing.lg,
      width: '100%',
    },
    compactDateField: {
      width: isMobile ? '100%' : 350,
      maxWidth: '100%',
    },
    fullWidth: {
      width: '100%',
    },
    input: {
      minHeight: tokens.layout.form.controlMinHeight,
      backgroundColor: theme.colors.surface,
    },
    helperText: {
      minHeight: tokens.layout.form.helperMinHeight,
      marginTop: tokens.spacing.xs,
      marginHorizontal: tokens.spacing.sm,
      color: theme.colors.error,
    },
    fieldLabel: {
      color: theme.colors.onSurface,
    },
    fieldHint: {
      color: theme.colors.onSurfaceVariant,
    },
    radioGroup: {
      minHeight: tokens.layout.form.controlMinHeight,
      justifyContent: 'center',
      paddingHorizontal: tokens.spacing.xs,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.outlineVariant,
      borderRadius: tokens.radius.md,
      backgroundColor: theme.colors.surface,
    },
    genderField: {
  position: 'relative',
  minHeight: tokens.layout.form.controlMinHeight,
  justifyContent: 'center',
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: theme.colors.outline,
  borderRadius: tokens.radius.sm,
  backgroundColor: theme.colors.surface,
  paddingTop: tokens.spacing.xs,
},

genderLabel: {
  position: 'absolute',
  top: -9,
  left: 12,
  paddingHorizontal: 4,
  backgroundColor: theme.colors.surface,
  color: theme.colors.onSurfaceVariant,
    fontSize: 12,
},
    radioRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
    },
    radioItem: {
      paddingVertical: 0,
      paddingHorizontal: tokens.spacing.xs,
    },
    uploadArea: {
      minHeight: tokens.layout.form.uploadMinHeight,
      justifyContent: 'center',
      gap: tokens.spacing.sm,
      padding: sectionPadding,
      borderWidth: StyleSheet.hairlineWidth,
      borderStyle: 'dashed',
      borderColor: theme.colors.outline,
      borderRadius: tokens.radius.md,
      backgroundColor: theme.colors.surfaceVariant,
    },
    actionsShell: {
      flexShrink: 0,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surface,
    },
    actions: {
      width: '100%',
      maxWidth: tokens.layout.form.maxContentWidth,
      alignSelf: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: tokens.spacing.sm,
      paddingHorizontal: horizontalPadding,
      paddingVertical: tokens.layout.form.footerPaddingVertical,
    },
    actionButton: {
      minWidth: isMobile ? undefined : 112,
      flexGrow: isMobile ? 1 : 0,
    },
    dialogFields: {
      gap: tokens.spacing.md,
      paddingVertical: tokens.spacing.md,
    },
  });
};
