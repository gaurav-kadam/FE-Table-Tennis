import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { DataTable, Surface, Text, useTheme } from 'react-native-paper';
import AppChip from '@/components/ui/AppChip';
import { UI_COPY } from '@/constants/ui';
import MatchActions from './MatchActions';
import { commonStyles } from '@/theme/commonStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';

const sideName = (match: any, side: 1 | 2) => side === 1
  ? [match.player1_name, match.player2_name].filter(Boolean).join(' / ')
  : [match.player3_name, match.player4_name].filter(Boolean).join(' / ');
const statusLabel = (status: string) => status === 'SCHEDULED' ? 'Scheduled' : status === 'LIVE' ? 'Live' : 'Completed';

export default function MatchTable({ matches = [], filter = 'all', search = '', total = 0, page = 0, rowsPerPage = 10, onPageChange, onRowsPerPageChange, onDelete, onStartMatch, onOpenLive, onViewDetails }: any) {
  const theme = useTheme();
  const tableStyles = useMemo(() => createTableStyles(theme), [theme]);
  const rows = useMemo(() => matches.filter((match: any) => {
    if (filter === 'inactive' && match.status !== 'COMPLETED') return false;
    if (filter === 'active' && match.status === 'COMPLETED') return false;
    if (!search) return true;
    const query = search.toLowerCase();
    return [match.match_no, match.match_date, match.match_type, sideName(match, 1), sideName(match, 2), match.status].some((value) => String(value ?? '').toLowerCase().includes(query));
  }), [matches, filter, search]);
  const pages = Math.max(1, Math.ceil(total / rowsPerPage));

  return <View style={tableStyles.page}><Surface elevation={1} style={tableStyles.surface}><View style={tableStyles.viewport}>
    <DataTable style={tableStyles.tableFull}><DataTable.Header style={tableStyles.header}>
      {['Match', 'Side 1', 'Side 2', 'Type', 'Best of', 'Status / Result'].map((heading) => <DataTable.Title key={heading} style={commonStyles.flex1} textStyle={tableStyles.headerText}>{heading}</DataTable.Title>)}
      <View style={[tableStyles.actionsColumn, tableStyles.actionsHeader]}><Text style={tableStyles.headerText}>Actions</Text></View>
    </DataTable.Header></DataTable>
    <ScrollView style={tableStyles.scroll} contentContainerStyle={rows.length === 0 ? tableStyles.scrollContent : undefined} showsVerticalScrollIndicator={false} nestedScrollEnabled>
      <DataTable style={tableStyles.tableFull}>{rows.map((match: any, index: number) => <DataTable.Row key={match.id} style={[tableStyles.row, index % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd]}>
        <DataTable.Cell style={commonStyles.flex1}><Text style={tableStyles.primaryText} numberOfLines={1}>{match.match_no ? `#${match.match_no}` : `Match ${match.id}`}</Text></DataTable.Cell>
        <DataTable.Cell style={commonStyles.flex1}><Text style={tableStyles.bodyText} numberOfLines={2}>{sideName(match, 1)}</Text></DataTable.Cell>
        <DataTable.Cell style={commonStyles.flex1}><Text style={tableStyles.bodyText} numberOfLines={2}>{sideName(match, 2)}</Text></DataTable.Cell>
        <DataTable.Cell style={commonStyles.flex1}><Text style={tableStyles.bodyText}>{match.match_type}</Text></DataTable.Cell>
        <DataTable.Cell style={commonStyles.flex1}><Text style={tableStyles.bodyText}>Best of {match.best_of}</Text></DataTable.Cell>
        <DataTable.Cell style={commonStyles.flex1}><View><AppChip compact>{statusLabel(match.status)}</AppChip>{match.status === 'COMPLETED' && <Text style={tableStyles.bodyText}>{`${match.side1_games_won}-${match.side2_games_won}${match.match_winner ? ` · ${match.match_winner.replace('_', ' ')}` : ''}`}</Text>}</View></DataTable.Cell>
        <DataTable.Cell style={tableStyles.actionsColumn}><MatchActions match={match} onDelete={onDelete} onStartMatch={onStartMatch} onOpenLive={onOpenLive} onViewDetails={onViewDetails} /></DataTable.Cell>
      </DataTable.Row>)}</DataTable>
      {rows.length === 0 && <View style={tableStyles.empty}><Text style={tableStyles.emptyText}>No matches found</Text></View>}
    </ScrollView>
  </View><DataTable.Pagination style={tableStyles.pagination} page={page} numberOfPages={pages} onPageChange={onPageChange} label={`${total === 0 ? 0 : page * rowsPerPage + 1}–${Math.min((page + 1) * rowsPerPage, total)} of ${total}`} numberOfItemsPerPageList={tokens.layout.managementTable.pageSizeOptions} numberOfItemsPerPage={rowsPerPage} onItemsPerPageChange={onRowsPerPageChange} showFastPaginationControls selectPageDropdownLabel={UI_COPY.rowsPerPage} /></Surface></View>;
}
