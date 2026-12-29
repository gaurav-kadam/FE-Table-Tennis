import React, { useEffect, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { DataTable, Dialog, IconButton, Portal, Surface, Text, TextInput, Button, useTheme } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import ManagementHeader from '@/components/ui/ManagementHeader';
import AppLoader from '@/components/ui/AppLoader';
import NotificationModal from '@/components/ui/NotificationModal';
import { commonStyles } from '@/theme/commonStyles';
import { createTableStyles } from '@/theme/tableStyles';
import { tokens } from '@/theme/token';
import { usePlayers } from '@/hooks/useplayers';
import playerService from '@/services/player/player.service';
import type { Player, PlayerPayload } from '@/services/player/player.type';
import type { FilterTab } from '@/components/ui/FilterSearchBar';

type PlayerForm = Record<keyof PlayerPayload, string>;
const EMPTY_FORM: PlayerForm = { player_name: '', gender: '', state: '', city: '', age: '', weight: '', category: '', mobile: '', ranking: '' };
const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;

export default function PlayersScreen() {
  const theme = useTheme();
  const styles = createTableStyles(theme);
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(tokens.layout.managementTable.defaultRowsPerPage);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PlayerForm>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmPlayer, setConfirmPlayer] = useState<Player | null>(null);
  const [notice, setNotice] = useState<{ visible: boolean; type: 'success' | 'error'; title: string; message: string }>({ visible: false, type: 'success', title: '', message: '' });
  const { created, updated } = useLocalSearchParams<{ created?: string; updated?: string }>();
  const isActive = filter === 'all' ? undefined : filter === 'active';
  const { players, total, loading, error, reload } = usePlayers(isActive, page, rowsPerPage);

  useEffect(() => { setPage(0); }, [filter, search]);
  useEffect(() => {
    if (created !== '1' && updated !== '1') return;
    void reload();
    setNotice({ visible: true, type: 'success', title: 'Success', message: updated === '1' ? 'Player updated successfully.' : 'Player created successfully.' });
    router.setParams({ created: undefined, updated: undefined });
  }, [created, updated, reload]);

  const beginCreate = () => { setEditingId(null); setForm(EMPTY_FORM); setFormError(''); setDialogOpen(true); };
  const beginEdit = async (player: Player) => {
    try {
      const details = unwrap(await playerService.getPlayerById(player.id));
      setEditingId(details.id);
      setForm({ player_name: details.player_name, gender: details.gender, state: details.state, city: details.city, age: details.age == null ? '' : String(details.age), weight: details.weight == null ? '' : String(details.weight), category: details.category ?? '', mobile: details.mobile ?? '', ranking: details.ranking == null ? '' : String(details.ranking) });
      setFormError('');
      setDialogOpen(true);
    } catch (err: any) {
      setNotice({ visible: true, type: 'error', title: 'Error', message: err?.response?.data?.message || 'Failed to load player details.' });
    }
  };
  const save = async () => {
    const name = form.player_name.trim();
    const gender = form.gender.trim();
    const state = form.state.trim();
    const city = form.city.trim();
    const age = form.age.trim() ? Number(form.age) : null;
    const weight = form.weight.trim() ? Number(form.weight) : null;
    const ranking = form.ranking.trim() ? Number(form.ranking) : null;
    if (!name || !gender || !state || !city) { setFormError('Player name, gender, state and city are required.'); return; }
    if (age != null && (!Number.isInteger(age) || age < 5 || age > 100)) { setFormError('Age must be a whole number from 5 to 100.'); return; }
    if (weight != null && (!Number.isFinite(weight) || weight <= 0)) { setFormError('Weight must be greater than zero.'); return; }
    if (ranking != null && (!Number.isInteger(ranking) || ranking < 1)) { setFormError('Ranking must be a positive whole number.'); return; }
    if (form.mobile.trim() && !/^\d{10}$/.test(form.mobile.trim())) { setFormError('Mobile must contain exactly 10 digits.'); return; }
    const payload: PlayerPayload = { player_name: name, gender, state, city, age, weight, ranking, category: form.category.trim() || null, mobile: form.mobile.trim() || null };
    try {
      setSaving(true); setFormError('');
      if (editingId == null) await playerService.createPlayer(payload);
      else await playerService.updatePlayer(editingId, payload);
      setDialogOpen(false);
      await reload();
      setNotice({ visible: true, type: 'success', title: 'Success', message: editingId == null ? 'Player created successfully.' : 'Player updated successfully.' });
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      const message = err?.response?.data?.message || (Array.isArray(detail) ? detail.map((item: any) => item.msg).join('\n') : detail) || 'Failed to save player.';
      setFormError(String(message));
    } finally { setSaving(false); }
  };
  const deletePlayer = async () => {
    if (!confirmPlayer) return;
    try {
      await playerService.deletePlayer(confirmPlayer.id);
      setConfirmPlayer(null);
      await reload();
      setNotice({ visible: true, type: 'success', title: 'Deleted', message: 'Player deleted successfully.' });
    } catch (err: any) {
      setConfirmPlayer(null);
      setNotice({ visible: true, type: 'error', title: 'Error', message: err?.response?.data?.message || 'Failed to delete player.' });
    }
  };
  const shownPlayers = players.filter((p) => !search || `${p.player_name} ${p.player_code} ${p.city} ${p.state}`.toLowerCase().includes(search.toLowerCase()));

  return <Surface elevation={0} style={[commonStyles.screen, { backgroundColor: theme.colors.background }]}>
    <View style={{ paddingHorizontal: isMobile ? tokens.spacing.md : tokens.spacing.lg }}>
      <ManagementHeader title="Player Management" isMobile={isMobile} filter={filter} onFilterChange={setFilter} search={search} onSearchChange={setSearch} searchPlaceholder="Search player" addLabel="New Player" onAdd={beginCreate} />
    </View>
    {loading ? <AppLoader label="Loading players…" /> : error ? <View style={styles.empty}><Text style={{ color: theme.colors.error }}>{error}</Text></View> : isMobile ? <ScrollView contentContainerStyle={{ padding: tokens.spacing.md, gap: tokens.spacing.sm }}>
      {shownPlayers.map((p) => <Surface key={p.id} elevation={1} style={{ borderRadius: tokens.radius.md, padding: tokens.spacing.md, backgroundColor: theme.colors.surface }}>
        <Text variant="titleMedium">{p.player_name}</Text><Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{p.player_code} · {p.gender}</Text><Text variant="bodyMedium">{[p.city, p.state].filter(Boolean).join(', ')}</Text><Text variant="bodySmall">Age {p.age ?? '—'} · Rank {p.ranking ?? '—'} · {p.category || 'No category'}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}><IconButton icon="pencil-outline" onPress={() => beginEdit(p)} accessibilityLabel="Edit player" /><IconButton icon="delete-outline" iconColor={theme.colors.error} onPress={() => setConfirmPlayer(p)} accessibilityLabel="Delete player" /></View>
      </Surface>)}
      {!shownPlayers.length && <Text style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant }}>No players found</Text>}
      <DataTable.Pagination page={page} numberOfPages={Math.max(1, Math.ceil(total / rowsPerPage))} onPageChange={setPage} label={`${total ? page * rowsPerPage + 1 : 0}–${Math.min((page + 1) * rowsPerPage, total)} of ${total}`} numberOfItemsPerPage={rowsPerPage} numberOfItemsPerPageList={tokens.layout.managementTable.pageSizeOptions} onItemsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} showFastPaginationControls />
    </ScrollView> : <View style={styles.page}><Surface elevation={1} style={styles.surface}><View style={styles.viewport}><DataTable><DataTable.Header style={styles.header}>{['Name','Code','Gender','Age','Ranking','City','Status'].map((label) => <DataTable.Title key={label} textStyle={styles.headerText}>{label}</DataTable.Title>)}<DataTable.Title>Actions</DataTable.Title></DataTable.Header></DataTable><ScrollView style={styles.scroll}><DataTable>{shownPlayers.map((p, index) => <DataTable.Row key={p.id} style={[styles.row, index % 2 ? styles.rowOdd : styles.rowEven]}><DataTable.Cell><Text style={styles.primaryText}>{p.player_name}</Text></DataTable.Cell><DataTable.Cell><Text style={styles.bodyText}>{p.player_code}</Text></DataTable.Cell><DataTable.Cell><Text style={styles.bodyText}>{p.gender}</Text></DataTable.Cell><DataTable.Cell><Text style={styles.bodyText}>{p.age ?? '—'}</Text></DataTable.Cell><DataTable.Cell><Text style={styles.bodyText}>{p.ranking ?? '—'}</Text></DataTable.Cell><DataTable.Cell><Text style={styles.bodyText}>{p.city}</Text></DataTable.Cell><DataTable.Cell><Text style={styles.bodyText}>{p.is_active ? 'Active' : 'Inactive'}</Text></DataTable.Cell><DataTable.Cell><View style={{ flexDirection: 'row' }}><IconButton icon="pencil-outline" onPress={() => beginEdit(p)} accessibilityLabel="Edit player" /><IconButton icon="delete-outline" iconColor={theme.colors.error} onPress={() => setConfirmPlayer(p)} accessibilityLabel="Delete player" /></View></DataTable.Cell></DataTable.Row>)}</DataTable>{!shownPlayers.length && <View style={styles.empty}><Text style={styles.emptyText}>No players found</Text></View>}</ScrollView></View><DataTable.Pagination style={styles.pagination} page={page} numberOfPages={Math.max(1, Math.ceil(total / rowsPerPage))} onPageChange={setPage} label={`${total ? page * rowsPerPage + 1 : 0}–${Math.min((page + 1) * rowsPerPage, total)} of ${total}`} numberOfItemsPerPageList={tokens.layout.managementTable.pageSizeOptions} numberOfItemsPerPage={rowsPerPage} onItemsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} showFastPaginationControls /></Surface></View>}
    <Portal><Dialog visible={dialogOpen} onDismiss={() => setDialogOpen(false)}><Dialog.Title>{editingId == null ? 'Create Player' : 'Update Player'}</Dialog.Title><Dialog.ScrollArea><ScrollView contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
      {([['player_name','Player name'],['gender','Gender'],['state','State'],['city','City'],['age','Age'],['weight','Weight'],['category','Category'],['mobile','Mobile'],['ranking','Ranking']] as const).map(([key,label]) => <TextInput key={key} mode="outlined" label={label} value={form[key]} keyboardType={['age','weight','mobile','ranking'].includes(key) ? 'numeric' : 'default'} onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))} />)}
      {formError ? <Text style={{ color: theme.colors.error }}>{formError}</Text> : null}
    </ScrollView></Dialog.ScrollArea><Dialog.Actions><Button onPress={() => setDialogOpen(false)}>Cancel</Button><Button loading={saving} disabled={saving} onPress={save}>{editingId == null ? 'Create' : 'Update'}</Button></Dialog.Actions></Dialog></Portal>
    <NotificationModal visible={!!confirmPlayer} type="confirm" title="Delete Player" message={`Delete ${confirmPlayer?.player_name || 'this player'}?`} confirmLabel="Delete" onClose={() => setConfirmPlayer(null)} onConfirm={deletePlayer} />
    <NotificationModal visible={notice.visible} type={notice.type} title={notice.title} message={notice.message} onClose={() => setNotice((n) => ({ ...n, visible: false }))} />
  </Surface>;
}
