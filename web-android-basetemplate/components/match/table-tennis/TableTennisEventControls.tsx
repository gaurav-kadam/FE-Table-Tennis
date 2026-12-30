import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Dialog, Portal, RadioButton, Text, TextInput, useTheme } from 'react-native-paper';
import { tokens } from '@/theme/token';
import type { End, PlayerSlot, Side } from '@/services/match/match.type';
import { sideForPlayerSlot } from '@/services/match/tableTennisScoring';
import { useTableTennisMatch } from './TableTennisMatchContext';

type EventAction = 'LET' | 'WARNING' | 'PENALTY' | 'CORRECTION' | 'EXPEDITE' | 'HISTORY' | null;
const ALL_SLOTS: PlayerSlot[] = ['PLAYER1', 'PLAYER2', 'PLAYER3', 'PLAYER4'];
const allSides: Side[] = ['SIDE_1', 'SIDE_2'];

export default function TableTennisEventControls({ onUndo, canUndo, undoBlockReason, large = false, timerRunning = true }: { onUndo: () => void; canUndo: boolean; undoBlockReason: string | null; large?: boolean; timerRunning?: boolean }) {
  const theme = useTheme();
  const { state, canScore, letPoint, warning, penalty, correction, expedite } = useTableTennisMatch();
  const actionsEnabled = canScore && timerRunning;
  const [action, setAction] = useState<EventAction>(null);
  const [slot, setSlot] = useState<PlayerSlot>('PLAYER1');
  const [reason, setReason] = useState('');
  const [kind, setKind] = useState<'SERVICE_ORDER' | 'RECEIVING_ORDER' | 'ENDS'>('SERVICE_ORDER');
  const [expectedServer, setExpectedServer] = useState<PlayerSlot>('PLAYER1');
  const [actualServer, setActualServer] = useState<PlayerSlot>('PLAYER1');
  const [expectedReceiver, setExpectedReceiver] = useState<PlayerSlot>('PLAYER2');
  const [actualReceiver, setActualReceiver] = useState<PlayerSlot>('PLAYER2');
  const [expectedEnds, setExpectedEnds] = useState<Record<Side, End>>({ SIDE_1: 'END_A', SIDE_2: 'END_B' });
  const [actualEnds, setActualEnds] = useState<Record<Side, End>>({ SIDE_1: 'END_A', SIDE_2: 'END_B' });
  const [expediteReason, setExpediteReason] = useState<'ELAPSED_10_MINUTES' | 'JOINT_REQUEST'>('ELAPSED_10_MINUTES');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [saveError, setSaveError] = useState('');

  const slots = useMemo(() => ALL_SLOTS.slice(0, state?.matchType === 'DOUBLES' ? 4 : 2), [state?.matchType]);
  useEffect(() => {
    const initialReceiver: PlayerSlot = state?.matchType === 'DOUBLES' ? 'PLAYER3' : 'PLAYER2';
    setExpectedServer('PLAYER1'); setActualServer('PLAYER1');
    setExpectedReceiver(initialReceiver); setActualReceiver(initialReceiver);
  }, [state?.matchType]);
  if (!state) return null;
  const close = () => { if (!savingRef.current) { setAction(null); setReason(''); } };
  const run = async (operation: () => Promise<void>) => {
    if (savingRef.current || !actionsEnabled) return;
    savingRef.current = true;
    setSaving(true);
    try { await operation(); setAction(null); setReason(''); setSaveError(''); }
    catch (cause: unknown) { setSaveError(cause instanceof Error ? cause.message : 'Unable to save this event locally.'); }
    finally { savingRef.current = false; setSaving(false); }
  };
  const cycle = <T extends string,>(values: readonly T[], value: T, setter: (next: T) => void) => setter(values[(values.indexOf(value) + 1) % values.length]);
  const slotButton = (label: string, value: PlayerSlot, setter: (next: PlayerSlot) => void, choices: PlayerSlot[] = slots) => <Button mode="outlined" compact onPress={() => cycle(choices, value, setter)}>{label}: {value.replace('PLAYER', 'P')}</Button>;
  const sideOf = (player: PlayerSlot) => state.matchType === 'SINGLES' ? player === 'PLAYER1' ? 'SIDE_1' : 'SIDE_2' : Number(player.slice(-1)) <= 2 ? 'SIDE_1' : 'SIDE_2';
  const oppositeSideSlots = (server: PlayerSlot) => slots.filter((candidate) => sideOf(candidate) !== sideOf(server));
  const chooseExpectedServer = (next: PlayerSlot) => { setExpectedServer(next); if (sideOf(expectedReceiver) === sideOf(next)) setExpectedReceiver(oppositeSideSlots(next)[0] ?? 'PLAYER2'); };
  const chooseActualServer = (next: PlayerSlot) => { setActualServer(next); if (sideOf(actualReceiver) === sideOf(next)) setActualReceiver(oppositeSideSlots(next)[0] ?? 'PLAYER2'); };
  const endButton = (label: string, side: Side, values: Record<Side, End>, setter: (next: Record<Side, End>) => void) => <Button mode="outlined" compact onPress={() => { const selected: End = values[side] === 'END_A' ? 'END_B' : 'END_A'; const other: End = selected === 'END_A' ? 'END_B' : 'END_A'; setter(side === 'SIDE_1' ? { SIDE_1: selected, SIDE_2: other } : { SIDE_1: other, SIDE_2: selected }); }}>{label} {side.replace('_', ' ')}: {values[side].replace('END_', '')}</Button>;
  const buttonStyle = { flexGrow: 1, minWidth: large ? 135 : 120 };
  const buttonContentStyle = large ? { minHeight: 44 } : undefined;
  const buttonLabelStyle = large ? { fontSize: 15, fontWeight: '700' as const } : undefined;
  const playerName = (player: PlayerSlot) => state.players[Number(player.slice(-1)) - 1] || player;
  const penaltyAwardedSide = sideForPlayerSlot(slot, state.matchType) === 'SIDE_1' ? 'SIDE_2' : 'SIDE_1';
  const eventDescription = (event: (typeof state.events)[number]) => {
    const payload = event.payload;
    if (payload.event_type === 'RALLY') return `${payload.point_awarded_side?.replace('_', ' ')} · Server ${playerName(payload.server!)} · Receiver ${playerName(payload.receiver!)}`;
    if (payload.event_type === 'PENALTY') return `${playerName(payload.participant_slot!)} penalized; ${payload.point_awarded_side?.replace('_', ' ')} awarded · ${String(payload.details?.reason ?? '')}`;
    if (payload.event_type === 'WARNING') return `${playerName(payload.participant_slot!)} · ${String(payload.details?.reason ?? '')}`;
    if (payload.event_type === 'CHANGE_OF_END') return String(payload.details?.trigger ?? '').replaceAll('_', ' ').toLowerCase();
    if (payload.event_type === 'ORDER_CORRECTION') {
      const correction = payload.details?.correction;
      if (!correction || typeof correction !== 'object') return 'Order correction';
      const value = correction as Record<string, unknown>;
      if (value.correction_type === 'ENDS') {
        const describeEnds = (ends: unknown) => typeof ends === 'object' && ends !== null && 'SIDE_1' in ends && 'SIDE_2' in ends
          ? `Side 1 ${String(ends.SIDE_1).replace('END_', '')}, Side 2 ${String(ends.SIDE_2).replace('END_', '')}` : 'Unknown ends';
        return `Ends: ${describeEnds(value.expected_ends)} → ${describeEnds(value.actual_ends)}`;
      }
      const name = (value: unknown) => ALL_SLOTS.find((candidate) => candidate === value) ? playerName(value as PlayerSlot) : String(value ?? '');
      return `${String(value.correction_type ?? 'Order')} · ${name(value.expected_server)} / ${name(value.expected_receiver)} → ${name(value.actual_server)} / ${name(value.actual_receiver)}`;
    }
    if (payload.event_type === 'EXPEDITE_ACTIVATED') return String(payload.details?.activation_reason ?? '').replaceAll('_', ' ').toLowerCase();
    return 'No point awarded';
  };
  const submitWarning = () => run(() => action === 'PENALTY' ? penalty(slot, reason) : warning(slot, reason));
  const submitCorrection = () => run(() => kind === 'ENDS'
    ? correction({ correction_type: kind, expected_ends: expectedEnds, actual_ends: actualEnds })
    : correction({ correction_type: kind, expected_server: expectedServer, actual_server: actualServer, expected_receiver: expectedReceiver, actual_receiver: actualReceiver }));

  return <View style={{ gap: large ? tokens.spacing.sm : tokens.spacing.xs }}>
    <View style={{ flexDirection: 'row', gap: large ? tokens.spacing.sm : tokens.spacing.xs }}>
      <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="outlined" disabled={!canUndo} onPress={onUndo}>Undo</Button>
      <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="outlined" disabled={!actionsEnabled} onPress={() => { void run(letPoint); }}>LET</Button>
    </View>
    {undoBlockReason ? <Text variant="bodySmall" style={{ color: theme.colors.error }}>{undoBlockReason}</Text> : null}
    <View style={{ flexDirection: 'row', gap: large ? tokens.spacing.sm : tokens.spacing.xs }}>
      <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="outlined" disabled={!actionsEnabled} onPress={() => { setSaveError(''); setAction('WARNING'); }}>Warning</Button>
      <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="outlined" disabled={!actionsEnabled} onPress={() => { setSaveError(''); setAction('PENALTY'); }}>Penalty</Button>
    </View>
    <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="outlined" disabled={!actionsEnabled} onPress={() => { setSaveError(''); setAction('CORRECTION'); }}>Order correction</Button>
    <View style={{ flexDirection: 'row', gap: large ? tokens.spacing.sm : tokens.spacing.xs }}>
      <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="outlined" disabled={!actionsEnabled || state.servingState.expedite_active} onPress={() => { setSaveError(''); setAction('EXPEDITE'); }}>Expedite</Button>
      <Button style={buttonStyle} contentStyle={buttonContentStyle} labelStyle={buttonLabelStyle} mode="text" onPress={() => setAction('HISTORY')}>All events ({state.events.length})</Button>
    </View>
    {saveError && action === null ? <Text style={{ width: '100%', textAlign: 'center', color: theme.colors.error }}>{saveError}</Text> : null}

    <Portal><Dialog visible={action !== null} onDismiss={close} style={{ alignSelf: 'center', width: '92%', maxWidth: 520, backgroundColor: theme.colors.surface }}>
      <Dialog.Title>{action === 'HISTORY' ? 'Match event history' : action === 'CORRECTION' ? 'Order correction' : action === 'EXPEDITE' ? 'Activate expedite system' : action === 'LET' ? 'Record let' : action === 'PENALTY' ? 'Record penalty' : 'Record warning'}</Dialog.Title>
      <Dialog.ScrollArea style={{ maxHeight: 500, paddingHorizontal: 0 }}><ScrollView contentContainerStyle={{ paddingHorizontal: tokens.spacing.lg, gap: tokens.spacing.sm }}>
        {saveError ? <Text style={{ color: theme.colors.error }}>{saveError}</Text> : null}
        {action === 'HISTORY' && (state.events.length ? [...state.events].reverse().map(({ local_id, payload }) => <View key={local_id} style={{ paddingVertical: tokens.spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.colors.outlineVariant }}>
          <Text variant="titleSmall">#{payload.event_number} · {payload.event_type}{payload.game_number ? ` · Game ${payload.game_number}` : ''}</Text>
          <Text variant="bodyMedium">{eventDescription({ local_id, payload })}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{new Date(payload.recorded_at).toLocaleString()}</Text>
        </View>) : <Text>No events recorded yet.</Text>)}

        {(action === 'WARNING' || action === 'PENALTY') && <>
          <Text>Select participant</Text><RadioButton.Group value={slot} onValueChange={(value) => setSlot(value as PlayerSlot)}>{slots.map((player) => <RadioButton.Item key={player} label={`${player.replace('PLAYER', 'Player ')} · ${playerName(player)}`} value={player} />)}</RadioButton.Group>
          <TextInput mode="outlined" label="Reason (required)" value={reason} onChangeText={setReason} multiline maxLength={500} />
          {action === 'PENALTY' && <Text variant="bodySmall">A point will be awarded to {penaltyAwardedSide.replace('_', ' ')}.</Text>}
        </>}

        {action === 'CORRECTION' && <>
          <Text>Select correction type</Text><RadioButton.Group value={kind} onValueChange={(value) => setKind(value as typeof kind)}>{(['SERVICE_ORDER', 'RECEIVING_ORDER', 'ENDS'] as const).map((value) => <RadioButton.Item key={value} label={value.replaceAll('_', ' ')} value={value} />)}</RadioButton.Group>
          {kind === 'ENDS' ? <>{allSides.map((side) => <View key={side} style={{ gap: tokens.spacing.xs }}><Text variant="labelLarge">Expected ends</Text>{endButton('Expected', side, expectedEnds, setExpectedEnds)}<Text variant="labelLarge">Actual ends</Text>{endButton('Actual', side, actualEnds, setActualEnds)}</View>)}</> : <View style={{ gap: tokens.spacing.xs }}>
            {slotButton('Expected server', expectedServer, chooseExpectedServer)}{slotButton('Actual server', actualServer, chooseActualServer)}
            {slotButton('Expected receiver', expectedReceiver, setExpectedReceiver, oppositeSideSlots(expectedServer))}{slotButton('Actual receiver', actualReceiver, setActualReceiver, oppositeSideSlots(actualServer))}
          </View>}
        </>}

        {action === 'EXPEDITE' && <RadioButton.Group value={expediteReason} onValueChange={(value) => setExpediteReason(value as typeof expediteReason)}><RadioButton.Item label="10 minutes elapsed" value="ELAPSED_10_MINUTES" /><RadioButton.Item label="Joint request" value="JOINT_REQUEST" /></RadioButton.Group>}
      </ScrollView></Dialog.ScrollArea>
      {action !== 'HISTORY' && <Dialog.Actions>
        <Button disabled={saving} onPress={close}>Cancel</Button>
        {action === 'LET' && <Button loading={saving} disabled={saving || !actionsEnabled} onPress={() => { void run(letPoint); }}>Record let</Button>}
        {(action === 'WARNING' || action === 'PENALTY') && <Button loading={saving} disabled={saving || !actionsEnabled || !reason.trim()} onPress={() => { void submitWarning(); }}>Save event</Button>}
        {action === 'CORRECTION' && <Button loading={saving} disabled={saving || !actionsEnabled} onPress={() => { void submitCorrection(); }}>Save correction</Button>}
        {action === 'EXPEDITE' && <Button loading={saving} disabled={saving || !actionsEnabled} onPress={() => { void run(() => expedite(expediteReason)); }}>Activate</Button>}
      </Dialog.Actions>}
      {action === 'HISTORY' && <Dialog.Actions><Button onPress={close}>Close</Button></Dialog.Actions>}
    </Dialog></Portal>
  </View>;
}
