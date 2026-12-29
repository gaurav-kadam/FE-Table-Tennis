import { StyleSheet } from 'react-native';
import { tokens } from './token';

export const commonStyles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  flex12: {
    flex: 1.2,
  },
  flex13: {
    flex: 1.3,
  },
  flex16: {
    flex: 1.6,
  },
  noShrink: {
    flexShrink: 0,
  },
  alignCenter: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gapSm: {
    gap: tokens.spacing.sm,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  cardContent: {
    gap: tokens.spacing.md,
  },
  flexWithRightSpacing: {
    flex: 1,
    marginRight: tokens.spacing.sm + tokens.spacing.xs,
  },
  halfWidthDetail: {
    width: '50%',
    gap: tokens.spacing.xs,
    paddingVertical: tokens.spacing.xs,
    paddingRight: tokens.spacing.sm,
  },
  fullWidthDetail: {
    width: '100%',
    gap: tokens.spacing.xs,
    paddingVertical: tokens.spacing.xs,
    paddingRight: tokens.spacing.sm,
  },
  managementTableSurface: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: tokens.layout.borderWidth,
    borderRadius: tokens.layout.managementTable.containerRadius,
  },
  managementTableContainer: {
    flex: 1,
    paddingHorizontal: tokens.layout.managementTable.outerPaddingHorizontal,
    paddingTop: tokens.layout.managementTable.outerPaddingTop,
  },
  managementTableHeader: {
    minHeight: tokens.layout.managementTable.headerMinHeight,
    alignItems: 'center',
  },
  managementTableRow: {
    minHeight: tokens.layout.managementTable.rowMinHeight,
  },
  managementTablePagination: {
    borderTopWidth: tokens.layout.dividerHeight,
  },
  managementTableHeaderText: {
    fontSize: tokens.typography.sizes.tableText,
    fontWeight: tokens.typography.weightBold,
  },
  managementTableViewport: {
    flex: 1,
    width: '100%',
    minHeight: 0,
  },
  flexGrow1: {
    flexGrow: 1,
  },
  managementTableActionsColumn: {
    width: tokens.layout.managementTable.actionsColumnWidth,
    minWidth: tokens.layout.managementTable.actionsColumnWidth,
    maxWidth: tokens.layout.managementTable.actionsColumnWidth,
    flex: 0,
    flexGrow: 0,
    flexShrink: 0,
  },
  managementTableActionsHeader: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: tokens.layout.dividerHeight * 2,
  },
  managementTableEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  responsiveDialog: {
    alignSelf: 'center',
    maxWidth: tokens.layout.tournamentDialog.maxWidth,
  },
  formHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dialogScrollArea: {
    maxHeight: tokens.layout.tournamentDialog.scrollHeight,
  },
  formFields: {
    paddingVertical: tokens.spacing.md,
  },
  formFieldRow: {
    alignItems: 'flex-start',
  },
  flexFullWidth: {
    flex: 1,
    width: '100%',
  },
  errorShrink: {
    flexShrink: 1,
  },
  tournamentDetailsModal: {
    width: tokens.layout.tournamentDetailsModal.width,
    maxWidth: tokens.layout.tournamentDetailsModal.maxWidth,
  },
  tournamentDetailsScrollArea: {
    maxHeight: tokens.layout.tournamentDetailsModal.scrollHeight,
  },
  tournamentDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tournamentDetailItem: {
    width: tokens.layout.tournamentDetailsModal.detailWidth,
    marginBottom: tokens.spacing.md,
  },
  chipStart: {
    alignSelf: 'flex-start',
  },
  modalFooterEnd: {
    alignItems: 'flex-end',
  },
  modalDivider: {
    marginVertical: tokens.spacing.md,
  },
  wrappedActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: tokens.spacing.xs,
  },
  paginationContainer: {
    borderTopWidth: tokens.layout.dividerHeight,
  },
  filterSearchSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    borderBottomWidth: tokens.layout.dividerHeight,
    gap: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
  filterSearchInput: {
    flexGrow: 1,
    flexBasis: tokens.layout.filterSearch.searchBasis,
    maxWidth: tokens.layout.filterSearch.searchMaxWidth,
  },
  zeroMinHeight: {
    minHeight: 0,
  },
  notificationDialog: {
    alignSelf: 'center',
    width: tokens.layout.notificationModal.width,
    maxWidth: tokens.layout.notificationModal.maxWidth,
  },
  centeredText: {
    textAlign: 'center',
  },
  notificationActions: {
    justifyContent: 'center',
  },
  notificationIconSpacing: {
    marginBottom: tokens.spacing.md,
  },
  formPageContent: {
    paddingHorizontal: tokens.spacing.sm,
    paddingBottom: tokens.spacing.md,
  },
  formPageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
  formHeaderCopy: {
    flex: 1,
    gap: tokens.spacing.xs,
  },
  fullWidth: {
    width: '100%',
  },
  formSection: {
    gap: tokens.spacing.xs,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.sm,
  },
  formGrid: {
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  formField: {
    flexGrow: 1,
    flexBasis: '48%',
    minWidth: 0,
  },
  mobileFormField: {
    flexBasis: 'auto',
    width: '100%',
  },
  threeColumnFormField: {
    flexBasis: '31%',
  },
  genderField: {
    minHeight: 48,
    justifyContent: 'center',
  },
  radioItem: {
    paddingVertical: 0,
    paddingHorizontal: tokens.spacing.xs,
  },
  fileUpload: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: tokens.radius.md,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
  },
  compactColumn: {
    paddingHorizontal: tokens.spacing.xs,
  },
  paddedPage: {
    flex: 1,
    padding: tokens.spacing.sm,
  },
  columnGapMd: {
    gap: tokens.spacing.md,
  },
});
