import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, useWindowDimensions, View, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '../../../theme/themeContext';
import { type LogItem, useMatch } from '../layout/MatchContext';

interface ViewLogModalProps { isVisible: boolean; onClose: () => void; }

type EditableLog = Omit<Partial<LogItem>, 'player' | 'assist'> & { player?: string; assist?: string };

export default function ViewLogModal({ isVisible, onClose }: ViewLogModalProps) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const { logs, updateLog, deleteLog } = useMatch();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EditableLog>({});
  const displayedLogs = useMemo(() => [...(logs ?? [])].reverse(), [logs]);

  const startEdit = (log: LogItem) => {
    setEditingId(log.id);
    setForm({ ...log, player: log.player?.toString() ?? '', assist: log.assist?.toString() ?? '' });
  };

  const saveEdit = (id: string) => {
    updateLog(id, {
      quarter: Number(form.quarter) || 1,
      time: form.time ?? '00:00',
      team: form.team ?? 'White',
      type: form.type ?? '',
      player: form.player?.trim() ? Number(form.player) : null,
      assist: form.assist?.trim() ? Number(form.assist) : null,
      score: form.score ?? '0-0',
    });
    setEditingId(null);
  };

  const columns: Array<{ key: string; label: string; width: `${number}%` }> = [
    { key: 'quarter', label: 'Period', width: '11%' }, { key: 'time', label: 'Time', width: '11%' },
    { key: 'team', label: 'Team', width: '11%' }, { key: 'type', label: 'Type', width: '16%' },
    { key: 'player', label: 'Player', width: '11%' }, { key: 'assist', label: 'Assist', width: '11%' },
    { key: 'score', label: 'Score', width: '9%' }, { key: 'actions', label: 'Actions', width: '20%' },
  ];
  const modalHeight = Math.min(theme.layout.logModal.containerHeight, Math.max(280, height - 32));
  const headerText: TextStyle = { color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center' };
  const input: TextStyle = { width: '90%', height: 34, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 9, color: theme.colors.textPrimary, backgroundColor: theme.colors.secondary, paddingHorizontal: 7, textAlign: 'center', fontSize: 12 };
  const bodyText: TextStyle = { color: theme.colors.textPrimary, fontSize: 12, fontWeight: '600', textAlign: 'center' };
  const cell = (width: `${number}%`): ViewStyle => ({ width, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2 });

  return (
    <Modal animationType="fade" transparent visible={isVisible} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'center', alignItems: 'center', padding: 12 }}>
        <View style={{ width: '96%', maxWidth: theme.layout.logModal.containerMaxWidth, height: modalHeight, overflow: 'hidden', borderRadius: 20, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, shadowColor: theme.colors.shadow, shadowOpacity: 0.2, shadowRadius: 28, elevation: 10 }}>
          <View style={{ height: 58, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.colors.matchScreen.headerColor }}>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Back to match" style={{ width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.10)' }}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}><Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>Game Log</Text><Text style={{ color: 'rgba(255,255,255,0.62)', fontSize: 10 }}>{displayedLogs.length} events</Text></View>
            <View style={{ width: 38 }} />
          </View>

          <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, backgroundColor: theme.colors.primary }}>
            {columns.map((column) => <View key={column.key} style={cell(column.width)}><Text style={headerText}>{column.label}</Text></View>)}
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 12 }}>
            {displayedLogs.map((log) => {
              const editing = editingId === log.id;
              const field = (key: keyof EditableLog, value: string, keyboardType?: 'numeric') => editing
                ? <TextInput style={input} keyboardType={keyboardType} value={String(form[key] ?? '')} onChangeText={(text) => setForm((prev) => ({ ...prev, [key]: text }))} />
                : <Text style={bodyText}>{value}</Text>;
              return (
                <View key={log.id} style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                  <View style={cell('11%')}>{editing ? field('quarter', '', 'numeric') : <Text style={bodyText}>{log.quarter === 5 ? 'Penalty' : `Q${log.quarter}`}</Text>}</View>
                  <View style={cell('11%')}>{field('time', log.time)}</View>
                  <View style={cell('11%')}>{editing ? <TouchableOpacity onPress={() => setForm((prev) => ({ ...prev, team: prev.team === 'White' ? 'Blue' : 'White' }))} style={[input as ViewStyle, { justifyContent: 'center' }]}><Text style={[bodyText, { color: theme.colors.primary }]}>{form.team}</Text></TouchableOpacity> : <Text style={bodyText}>{log.team}</Text>}</View>
                  <View style={cell('16%')}>{field('type', log.type)}</View>
                  <View style={cell('11%')}>{field('player', log.player == null ? '—' : `Cap ${log.player}`, 'numeric')}</View>
                  <View style={cell('11%')}>{field('assist', log.assist == null ? '—' : `Cap ${log.assist}`, 'numeric')}</View>
                  <View style={cell('9%')}>{field('score', log.score || '0-0')}</View>
                  <View style={[cell('20%'), { flexDirection: 'row', gap: 6 }]}>
                    {editing ? <><Action icon="checkmark" label="Save" tone="success" onPress={() => saveEdit(log.id)} /><Action icon="close" label="Cancel" onPress={() => setEditingId(null)} /></> : <><Action icon="create-outline" label="Edit" onPress={() => startEdit(log)} /><Action icon="trash-outline" label="Delete" tone="danger" onPress={() => deleteLog(log.id)} /></>}
                  </View>
                </View>
              );
            })}
            {!displayedLogs.length ? <View style={{ padding: 50, alignItems: 'center' }}><Ionicons name="receipt-outline" size={30} color={theme.colors.textSecondary} /><Text style={{ marginTop: 10, color: theme.colors.textSecondary }}>No match events yet.</Text></View> : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Action({ icon, label, onPress, tone }: { icon: any; label: string; onPress: () => void; tone?: 'success' | 'danger' }) {
  const theme = useTheme();
  const color = tone === 'danger' ? theme.colors.error : tone === 'success' ? theme.colors.success : theme.colors.primary;
  return <TouchableOpacity onPress={onPress} accessibilityLabel={label} style={{ width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: `${color}18` }}><Ionicons name={icon} size={16} color={color} /></TouchableOpacity>;
}
