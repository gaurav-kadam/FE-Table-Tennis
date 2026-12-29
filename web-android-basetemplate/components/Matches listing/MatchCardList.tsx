import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { Card, Divider, Text, useTheme } from 'react-native-paper';
import MatchActions from './MatchActions';
import AppChip from '@/components/ui/AppChip';
import Pagination from '@/components/ui/Pagination';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';

const sideName = (match: any, side: 1 | 2) => side === 1
  ? [match.player1_name, match.player2_name].filter(Boolean).join(' / ')
  : [match.player3_name, match.player4_name].filter(Boolean).join(' / ');

export default function MatchCardList({ matches = [], filter = 'all', search = '', total = 0, page = 0, rowsPerPage = 10, onPageChange, onRowsPerPageChange, onDelete, onStartMatch, onOpenLive, onViewDetails }: any) {
  const theme = useTheme();
  const cards = useMemo(() => matches.filter((match: any) => {
    if (filter === 'inactive' && match.status !== 'COMPLETED') return false;
    if (filter === 'active' && match.status === 'COMPLETED') return false;
    if (!search) return true;
    const query = search.toLowerCase();
    return [match.match_no, match.match_date, match.match_type, sideName(match, 1), sideName(match, 2), match.status].some((value) => String(value ?? '').toLowerCase().includes(query));
  }), [matches, filter, search]);
  return <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: tokens.spacing.md, paddingTop: tokens.spacing.md, paddingBottom: tokens.spacing.md, gap: tokens.spacing.sm }}>
    {cards.map((match: any) => <Card key={match.id} mode="outlined" style={{ backgroundColor: theme.colors.surface }}><Card.Content style={commonStyles.cardContent}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}><View><Text variant="titleMedium">{match.match_no ? `Match No. ${match.match_no}` : `Match ${match.id}`}</Text><Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{match.match_type} · Best of {match.best_of}</Text></View><AppChip compact>{match.status}</AppChip></View>
      <Divider /><Detail label="Side 1" value={sideName(match, 1)} /><Detail label="Side 2" value={sideName(match, 2)} /><Detail label="Date / Time" value={[match.match_date, match.match_time].filter(Boolean).join(' · ')} />
      {match.status === 'COMPLETED' && <Detail label="Result" value={`${match.side1_games_won}-${match.side2_games_won}${match.match_winner ? ` · ${match.match_winner.replace('_', ' ')}` : ''}`} />}
      <Divider /><MatchActions match={match} onDelete={onDelete} onStartMatch={onStartMatch} onOpenLive={onOpenLive} onViewDetails={onViewDetails} />
    </Card.Content></Card>)}
    {cards.length === 0 && <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant, marginTop: tokens.spacing.lg, textAlign: 'center' }}>No matches found</Text>}
    <Pagination total={total} page={page} rowsPerPage={rowsPerPage} onPageChange={onPageChange} onRowsPerPageChange={onRowsPerPageChange} />
  </ScrollView>;
}

function Detail({ label, value }: { label: string; value?: string | null }) { const theme = useTheme(); return <View style={commonStyles.halfWidthDetail}><Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>{label.toUpperCase()}</Text><Text variant="bodyMedium" numberOfLines={2}>{value || '—'}</Text></View>; }
