import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Button, Divider, Menu, RadioButton, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { DatePickerModal, TimePickerModal } from 'react-native-paper-dates';
import type { Player } from '@/services/player/player.type';
import type { MatchCreatePayload, MatchType, PlayerSlot } from '@/services/match/match.type';
import { createInitialServingState, isReceiverOnOpposingSide } from '@/services/match/servingState';
import { commonStyles } from '@/theme/commonStyles';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';

type Option = { label: string; value: string };
type TournamentOption = { id: number; tournament_code: string; tournament_name: string };
type OfficialOption = { id: number; official_name: string; official_code?: string; role_title?: string | null; is_active: boolean };
type FormData = {
  matchType: MatchType;
  bestOf: '3' | '5' | '7' | '9';
  tournamentCode: string;
  matchDate: string;
  matchTime: string;
  courtNo: string;
  matchNo: string;
  round: string;
  category: string;
  ageCategory: string;
  gender: string;
  player1: string;
  player2: string;
  player3: string;
  player4: string;
  firstServer: PlayerSlot;
  firstReceiver: PlayerSlot;
  digitalScorerId: string;
  referee1Id: string;
  referee2Id: string;
  umpireId: string;
};
type PlayerFormSlot = keyof Pick<FormData, 'player1' | 'player2' | 'player3' | 'player4'>;
const EMPTY_FORM: FormData = {
  matchType: 'SINGLES', bestOf: '5', tournamentCode: '', matchDate: '', matchTime: '',
  courtNo: '', matchNo: '', round: '', category: '', ageCategory: 'OPEN', gender: 'Open',
  player1: '', player2: '', player3: '', player4: '', firstServer: 'PLAYER1', firstReceiver: 'PLAYER2', digitalScorerId: '', referee1Id: '', referee2Id: '', umpireId: '',
};
const SLOTS: PlayerSlot[] = ['PLAYER1', 'PLAYER2', 'PLAYER3', 'PLAYER4'];

export default function CreateMatchModal({ visible = true, onClose, onSave, initialData, players = [], officials = [], tournaments = [], presentation = 'modal' }: any) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const styles = createFormStyles(theme, isMobile);
  const isPage = presentation === 'page';
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setErrors({});
    setForm({ ...EMPTY_FORM, tournamentCode: String(initialData?.tournament_code ?? '') });
  }, [visible, initialData]);

  const playerById = useMemo(() => new Map<number, Player>(players.map((player: Player) => [player.id, player] as const)), [players]);
  const activePlayers = useMemo(() => players.filter((player: Player) => player.is_active), [players]);
  const selectedIds = [form.player1, form.player2, form.player3, form.player4].filter(Boolean);
  const playerOptions = (slot: keyof Pick<FormData, 'player1' | 'player2' | 'player3' | 'player4'>): Option[] => {
    const current = form[slot];
    return activePlayers.filter((player: Player) => String(player.id) === current || !selectedIds.includes(String(player.id)))
      .map((player: Player) => ({ label: `${player.player_name} (${player.player_code})`, value: String(player.id) }));
  };
  const tournamentOptions: Option[] = tournaments.map((tournament: TournamentOption) => ({ label: tournament.tournament_name, value: tournament.tournament_code }));
  const officialOptions: Option[] = officials.filter((official: OfficialOption) => official.is_active).map((official: OfficialOption) => ({ label: official.official_name, value: String(official.id) }));
  const participants = form.matchType === 'SINGLES' ? SLOTS.slice(0, 2) : SLOTS;
  const serverOptions: Option[] = participants.map((slot) => ({ label: `${slot}: ${playerById.get(Number(form[slot.toLowerCase() as 'player1' | 'player2' | 'player3' | 'player4']))?.player_name ?? 'Select player'}`, value: slot }));
  const receiverOptions: Option[] = participants.filter((slot) => isReceiverOnOpposingSide(form.matchType, form.firstServer, slot))
    .map((slot) => ({ label: `${slot}: ${playerById.get(Number(form[slot.toLowerCase() as 'player1' | 'player2' | 'player3' | 'player4']))?.player_name ?? 'Select player'}`, value: slot }));

  const update = (field: keyof FormData, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };
  const changeType = (type: MatchType) => setForm((current) => ({
    ...current, matchType: type, player3: '', player4: '',
    firstServer: 'PLAYER1', firstReceiver: type === 'DOUBLES' ? 'PLAYER3' : 'PLAYER2',
  }));

  const validate = () => {
    const next: Record<string, string> = {};
    const playerSlots: PlayerFormSlot[] = form.matchType === 'SINGLES'
      ? ['player1', 'player2']
      : ['player1', 'player2', 'player3', 'player4'];
    for (const slot of playerSlots) {
      if (!form[slot] || !playerById.has(Number(form[slot]))) next[slot] = 'Select a registered player';
    }
    if (new Set([form.player1, form.player2, ...(form.matchType === 'DOUBLES' ? [form.player3, form.player4] : [])]).size !== (form.matchType === 'SINGLES' ? 2 : 4)) {
      next.player2 = 'Choose a different player for each position';
    }
    if (!isReceiverOnOpposingSide(form.matchType, form.firstServer, form.firstReceiver)) next.firstReceiver = 'Receiver must be on the opposing side';
    if (form.matchDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.matchDate)) next.matchDate = 'Use YYYY-MM-DD';
    if (form.matchTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.matchTime)) next.matchTime = 'Use HH:MM';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const p1 = playerById.get(Number(form.player1))!;
    const p2 = playerById.get(Number(form.player2))!;
    const p3 = form.matchType === 'DOUBLES' ? playerById.get(Number(form.player3))! : undefined;
    const p4 = form.matchType === 'DOUBLES' ? playerById.get(Number(form.player4))! : undefined;
    const payload: MatchCreatePayload = {
      match_type: form.matchType,
      best_of: Number(form.bestOf) as MatchCreatePayload['best_of'],
      ...(form.tournamentCode ? { tournament_code: form.tournamentCode } : {}),
      ...(form.matchDate ? { match_date: form.matchDate } : {}),
      ...(form.matchTime ? { match_time: form.matchTime } : {}),
      ...(form.courtNo.trim() ? { court_no: form.courtNo.trim() } : {}),
      ...(form.matchNo.trim() ? { match_no: form.matchNo.trim() } : {}),
      ...(form.category.trim() ? { match_category: form.category.trim() } : {}),
      ...(form.ageCategory.trim() ? { age_category: form.ageCategory.trim() } : {}),
      ...(form.gender.trim() ? { gender: form.gender.trim() } : {}),
      ...(form.round.trim() ? { round: form.round.trim() } : {}),
      ...(form.digitalScorerId ? { digital_scorer_id: Number(form.digitalScorerId) } : {}),
      ...(form.referee1Id ? { referee_1_id: Number(form.referee1Id) } : {}),
      ...(form.referee2Id ? { referee_2_id: Number(form.referee2Id) } : {}),
      ...(form.umpireId ? { umpire_id: Number(form.umpireId) } : {}),
      player1_id: p1.id, player1_name: p1.player_name,
      player2_id: p2.id, player2_name: p2.player_name,
      ...(p3 ? { player3_id: p3.id, player3_name: p3.player_name } : {}),
      ...(p4 ? { player4_id: p4.id, player4_name: p4.player_name } : {}),
      serving_state: createInitialServingState(form.matchType, form.firstServer, form.firstReceiver),
    };
    onSave(payload);
  };

  const fields = <>
    <Section title="Match Details" styles={styles}>
      <FieldRow mobile={isMobile}>
        <PaperSelect label="Tournament (optional)" value={form.tournamentCode} options={tournamentOptions} onChange={(value: string) => update('tournamentCode', value)} />
        <PaperSelect label="Best of" value={form.bestOf} options={['3', '5', '7', '9'].map((value) => ({ label: `Best of ${value}`, value }))} onChange={(value: string) => update('bestOf', value)} />
      </FieldRow>
      <View style={styles.genderField}>
        <Text variant="labelMedium">Match Type</Text>
        <RadioButton.Group value={form.matchType} onValueChange={(value) => changeType(value as MatchType)}>
          <View style={commonStyles.row}><RadioButton.Item label="Singles" value="SINGLES" position="leading" style={commonStyles.radioItem} /><RadioButton.Item label="Doubles" value="DOUBLES" position="leading" style={commonStyles.radioItem} /></View>
        </RadioButton.Group>
      </View>
      <FieldRow mobile={isMobile}>
        <DateField label="Match Date" value={form.matchDate} error={errors.matchDate} onPress={() => setShowDate(true)} styles={styles} />
        <TimeField label="Match Time" value={form.matchTime} error={errors.matchTime} onPress={() => setShowTime(true)} styles={styles} />
      </FieldRow>
      <FieldRow mobile={isMobile}>
        <PaperField label="Match No." value={form.matchNo} onChangeText={(value: string) => update('matchNo', value)} styles={styles} />
        <PaperField label="Court No." value={form.courtNo} onChangeText={(value: string) => update('courtNo', value)} styles={styles} />
      </FieldRow>
      <FieldRow mobile={isMobile}>
        <PaperField label="Round" value={form.round} onChangeText={(value: string) => update('round', value)} styles={styles} />
        <PaperField label="Match Category" value={form.category} onChangeText={(value: string) => update('category', value)} styles={styles} />
      </FieldRow>
      <FieldRow mobile={isMobile}>
        <PaperField label="Age Category" value={form.ageCategory} onChangeText={(value: string) => update('ageCategory', value)} styles={styles} />
        <PaperField label="Gender" value={form.gender} onChangeText={(value: string) => update('gender', value)} styles={styles} />
      </FieldRow>
    </Section>
    <Section title={form.matchType === 'SINGLES' ? 'Players' : 'Doubles Players'} styles={styles}>
      <FieldRow mobile={isMobile}><PaperSelect label="Side 1 Player 1" value={form.player1} options={playerOptions('player1')} error={errors.player1} onChange={(value: string) => update('player1', value)} /><PaperSelect label={form.matchType === 'DOUBLES' ? 'Side 1 Player 2' : 'Side 2 Player'} value={form.player2} options={playerOptions('player2')} error={errors.player2} onChange={(value: string) => update('player2', value)} /></FieldRow>
      {form.matchType === 'DOUBLES' && <FieldRow mobile={isMobile}><PaperSelect label="Side 2 Player 1" value={form.player3} options={playerOptions('player3')} error={errors.player3} onChange={(value: string) => update('player3', value)} /><PaperSelect label="Side 2 Player 2" value={form.player4} options={playerOptions('player4')} error={errors.player4} onChange={(value: string) => update('player4', value)} /></FieldRow>}
    </Section>
    <Section title="Initial Serving Order" styles={styles}>
      <Text variant="bodySmall" style={styles.sectionDescription}>Set the first server and receiver for Game 1. The remaining doubles order is prepared from these choices.</Text>
      <FieldRow mobile={isMobile}><PaperSelect label="First Server" value={form.firstServer} options={serverOptions} error={errors.firstServer} onChange={(value: string) => {
        const server = value as PlayerSlot;
        const receiver = participants.find((slot) => isReceiverOnOpposingSide(form.matchType, server, slot))!;
        setForm((current) => ({ ...current, firstServer: server, firstReceiver: receiver }));
      }} /><PaperSelect label="First Receiver" value={form.firstReceiver} options={receiverOptions} error={errors.firstReceiver} onChange={(value: string) => update('firstReceiver', value)} /></FieldRow>
    </Section>
    <Section title="Officials (Optional)" styles={styles}>
      <FieldRow mobile={isMobile}><PaperSelect label="Digital Scorer" value={form.digitalScorerId} options={officialOptions} onChange={(value: string) => update('digitalScorerId', value)} /><PaperSelect label="Referee 1" value={form.referee1Id} options={officialOptions} onChange={(value: string) => update('referee1Id', value)} /></FieldRow>
      <FieldRow mobile={isMobile}><PaperSelect label="Referee 2" value={form.referee2Id} options={officialOptions} onChange={(value: string) => update('referee2Id', value)} /><PaperSelect label="Umpire" value={form.umpireId} options={officialOptions} onChange={(value: string) => update('umpireId', value)} /></FieldRow>
    </Section>
    <DatePickerModal locale="en-GB" mode="single" visible={showDate} date={form.matchDate ? new Date(`${form.matchDate}T00:00:00`) : undefined} onDismiss={() => setShowDate(false)} onConfirm={({ date }) => { setShowDate(false); if (date) update('matchDate', `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`); }} />
    <TimePickerModal visible={showTime} hours={12} minutes={0} onDismiss={() => setShowTime(false)} onConfirm={({ hours, minutes }) => { setShowTime(false); update('matchTime', `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`); }} use24HourClock />
  </>;

  return isPage ? <Surface elevation={0} style={styles.page}>
    <View style={styles.header}><View style={styles.headerCopy}><Text variant="headlineSmall">Create New Match</Text><Text variant="bodyMedium" style={styles.headerDescription}>Configure the Table Tennis match and initial serving order.</Text></View><Button style={styles.headerAction} mode="text" icon="arrow-left" onPress={onClose}>Back</Button></View>
    <Divider style={styles.pageDivider} />
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}><View style={styles.sections}>{fields}</View></ScrollView>
    <View style={styles.actionsShell}><View style={styles.actions}><Button mode="outlined" onPress={onClose} style={styles.actionButton}>Cancel</Button><Button mode="contained" onPress={handleSave} style={styles.actionButton}>Create</Button></View></View>
  </Surface> : null;
}

function Section({ title, children, styles }: any) { return <Surface elevation={0} style={styles.section}><View style={styles.sectionHeader}><Text variant="titleMedium">{title}</Text></View><View style={styles.sectionBody}>{children}</View></Surface>; }
function FieldRow({ mobile, children }: { mobile: boolean; children: React.ReactNode }) { const theme = useTheme(); return <View style={createFormStyles(theme, mobile).grid}>{React.Children.map(children, (child) => <View style={createFormStyles(theme, mobile).fieldHalf}>{child}</View>)}</View>; }
function PaperField({ label, value, error, onChangeText, styles }: any) { return <View><TextInput mode="outlined" style={styles.input} label={label} value={value} error={Boolean(error)} onChangeText={onChangeText} /><HelperError message={error} /></View>; }
function PaperSelect({ label, value, options, error, onChange }: any) { const theme = useTheme(); const styles = createFormStyles(theme, false); const [open, setOpen] = useState(false); return <View><Menu visible={open} onDismiss={() => setOpen(false)} anchor={<Pressable onPress={() => setOpen(true)}><View pointerEvents="none"><TextInput mode="outlined" style={styles.input} label={label} value={options.find((option: Option) => option.value === value)?.label ?? ''} editable={false} error={Boolean(error)} right={<TextInput.Icon icon="menu-down" />} /></View></Pressable>}>{options.map((option: Option) => <Menu.Item key={option.value} title={option.label} onPress={() => { onChange(option.value); setOpen(false); }} />)}</Menu><HelperError message={error} /></View>; }
function DateField({ label, value, error, onPress, styles }: any) { return <View><Pressable onPress={onPress}><TextInput mode="outlined" style={styles.input} label={label} value={value} editable={false} pointerEvents="none" error={Boolean(error)} right={<TextInput.Icon icon="calendar" />} /></Pressable><HelperError message={error} /></View>; }
function TimeField({ label, value, error, onPress, styles }: any) { return <View><Pressable onPress={onPress}><TextInput mode="outlined" style={styles.input} label={label} value={value} editable={false} pointerEvents="none" error={Boolean(error)} right={<TextInput.Icon icon="clock-outline" />} /></Pressable><HelperError message={error} /></View>; }
function HelperError({ message }: { message?: string }) { const theme = useTheme(); return message ? <Text variant="bodySmall" style={createFormStyles(theme, false).helperText}>{message}</Text> : null; }
