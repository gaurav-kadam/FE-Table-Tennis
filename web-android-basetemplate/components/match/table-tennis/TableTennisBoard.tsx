import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Button, Surface, Text, useTheme } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokens } from '@/theme/token';
import { playerNamesForSide, sideForPlayerSlot } from '@/services/match/tableTennisScoring';
import { useTableTennisMatch } from './TableTennisMatchContext';
import type { CompletedGame, Side } from '@/services/match/match.type';
import TableTennisEventControls from './TableTennisEventControls';

type MatchContextValue = ReturnType<typeof useTableTennisMatch>;
type TableTennisBoardProps = {
  state: NonNullable<MatchContextValue['state']>;
  point: MatchContextValue['point'];
  undo: MatchContextValue['undo'];
  canScore: MatchContextValue['canScore'];
  canUndo: MatchContextValue['canUndo'];
  undoBlockReason: MatchContextValue['undoBlockReason'];
  expedite: MatchContextValue['expedite'];
  completedGames?: CompletedGame[];
  onElapsedChange?: (elapsed: string) => void;
};

export default function TableTennisBoard({ completedGames, onElapsedChange }: { completedGames?: CompletedGame[]; onElapsedChange?: (elapsed: string) => void }) {
  const match = useTableTennisMatch();
  if (!match.state) return null;
  return <TableTennisBoardContent state={match.state} point={match.point} undo={match.undo} canScore={match.canScore} canUndo={match.canUndo} undoBlockReason={match.undoBlockReason} expedite={match.expedite} completedGames={completedGames} onElapsedChange={onElapsedChange} />;
}

function TableTennisBoardContent({ state, point, undo, canScore, canUndo, undoBlockReason, expedite, completedGames, onElapsedChange }: TableTennisBoardProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const isWide = width >= 1000;
  const actionPanelWidth = isWide ? Math.min(420, Math.max(340, Math.round(width * 0.22))) : undefined;
  const [clockNow, setClockNow] = useState(Date.now());
  const [gameClock, setGameClock] = useState<{ elapsedMs: number; startedAt: number | null; ended: boolean }>({ elapsedMs: 0, startedAt: null, ended: false });
  const [loadedClockKey, setLoadedClockKey] = useState<string | null>(null);
  const expediteRecordedForGame = useRef<string | null>(null);
  const clockKey = `table-tennis-clock:${state.matchId}:${state.currentGame}`;

  useEffect(() => {
    let active = true;
    setLoadedClockKey(null);
    AsyncStorage.getItem(clockKey).then((saved) => {
      if (!active) return;
      if (saved) {
        try {
          const parsed: unknown = JSON.parse(saved);
          if (typeof parsed === 'object' && parsed !== null && 'elapsedMs' in parsed && 'startedAt' in parsed && 'ended' in parsed &&
            typeof parsed.elapsedMs === 'number' && Number.isFinite(parsed.elapsedMs) && parsed.elapsedMs >= 0 &&
            (parsed.startedAt === null || (typeof parsed.startedAt === 'number' && Number.isFinite(parsed.startedAt))) && typeof parsed.ended === 'boolean') {
            setGameClock({ elapsedMs: parsed.elapsedMs, startedAt: parsed.startedAt, ended: parsed.ended });
          } else {
            setGameClock({ elapsedMs: 0, startedAt: null, ended: false });
          }
        } catch {
          setGameClock({ elapsedMs: 0, startedAt: null, ended: false });
        }
      } else {
        setGameClock({ elapsedMs: 0, startedAt: null, ended: false });
      }
      setLoadedClockKey(clockKey);
    }).catch(() => {
      if (active) {
        setGameClock({ elapsedMs: 0, startedAt: null, ended: false });
        setLoadedClockKey(clockKey);
      }
    });
    return () => { active = false; };
  }, [clockKey]);

  useEffect(() => {
    if (!clockKey || loadedClockKey !== clockKey) return;
    AsyncStorage.setItem(clockKey, JSON.stringify(gameClock)).catch(() => undefined);
  }, [clockKey, gameClock, loadedClockKey]);

  useEffect(() => {
    if (gameClock.startedAt === null) return undefined;
    const timer = setInterval(() => setClockNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [gameClock.startedAt]);

  const scoreHistory = completedGames ?? state.completedGames;
  const playerName = (slot: string) => state.players[Number(slot.slice(-1)) - 1] || slot;
  const serverSide = sideForPlayerSlot(state.currentServer, state.matchType);
  const receiverSide = sideForPlayerSlot(state.currentReceiver, state.matchType);
  const scoringDisabled = !canScore || state.status !== 'LIVE' || state.awaitingNextGame;
  const activeClockMs = gameClock.elapsedMs + (gameClock.startedAt === null ? 0 : Math.max(0, clockNow - gameClock.startedAt));
  const elapsedSeconds = Math.floor(activeClockMs / 1000);
  const remainingSeconds = Math.max(0, 600 - elapsedSeconds);
  const timerLabel = `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`;
  const elapsedLabel = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(elapsedSeconds % 60).padStart(2, '0')}`;
  useEffect(() => { onElapsedChange?.(elapsedLabel); }, [elapsedLabel, onElapsedChange]);
  const gameHasPoints = state.points.SIDE_1 + state.points.SIDE_2 > 0 || state.events.some((event) => event.payload.game_number === state.currentGame && (event.payload.event_type === 'RALLY' || event.payload.event_type === 'PENALTY'));
  const timerKeyForExpedite = `${state.matchId}:${state.currentGame}`;
  const scoreRows = state.matchType === 'SINGLES'
    ? [{ side: 'SIDE_1' as const, name: playerName('PLAYER1'), slot: 'PLAYER1' }, { side: 'SIDE_2' as const, name: playerName('PLAYER2'), slot: 'PLAYER2' }]
    : [
      { side: 'SIDE_1' as const, name: playerNamesForSide(state, 'SIDE_1').join(' / '), slot: null },
      { side: 'SIDE_2' as const, name: playerNamesForSide(state, 'SIDE_2').join(' / '), slot: null },
    ];

  useEffect(() => {
    if (loadedClockKey !== clockKey || state.awaitingNextGame || state.matchWinner || state.status !== 'LIVE' || gameClock.startedAt === null) return;
    const elapsed = gameClock.elapsedMs + Math.max(0, clockNow - gameClock.startedAt);
    if (elapsed >= 600_000) {
      setGameClock((current) => current.startedAt === null ? current : {
        elapsedMs: current.elapsedMs + Math.max(0, Date.now() - current.startedAt), startedAt: null, ended: true,
      });
    }
  }, [clockKey, clockNow, gameClock.elapsedMs, gameClock.startedAt, loadedClockKey, state.awaitingNextGame, state.matchWinner, state.status]);

  useEffect(() => {
    if (state.servingState.expedite_active) expediteRecordedForGame.current = timerKeyForExpedite;
    const totalPoints = state.points.SIDE_1 + state.points.SIDE_2;
    if (loadedClockKey === clockKey && remainingSeconds === 0 && totalPoints < 18 && canScore && !state.servingState.expedite_active && expediteRecordedForGame.current !== timerKeyForExpedite) {
      expediteRecordedForGame.current = timerKeyForExpedite;
      void expedite('ELAPSED_10_MINUTES');
    }
  }, [canScore, clockKey, expedite, loadedClockKey, remainingSeconds, state.points.SIDE_1, state.points.SIDE_2, state.servingState.expedite_active, timerKeyForExpedite]);

  useEffect(() => {
    if ((!state.awaitingNextGame && !state.matchWinner) || gameClock.startedAt === null) return;
    setGameClock((current) => current.startedAt === null ? current : {
      elapsedMs: current.elapsedMs + Math.max(0, Date.now() - current.startedAt), startedAt: null, ended: true,
    });
  }, [gameClock.startedAt, state.awaitingNextGame, state.matchWinner]);

  const startClock = () => {
    if (!scoringDisabled && loadedClockKey === clockKey && !gameClock.ended && gameClock.startedAt === null) {
      setClockNow(Date.now());
      setGameClock((current) => ({ ...current, startedAt: Date.now() }));
    }
  };
  const resetClock = () => {
    if (!gameHasPoints && loadedClockKey === clockKey) {
      setClockNow(Date.now());
      setGameClock({ elapsedMs: 0, startedAt: null, ended: false });
      expediteRecordedForGame.current = null;
    }
  };
  const endClock = () => {
    setGameClock((current) => current.startedAt === null ? current : {
      elapsedMs: current.elapsedMs + Math.max(0, Date.now() - current.startedAt), startedAt: null, ended: true,
    });
  };

  const scoreValue = (side: Side, gameNumber: number) => {
    const completed = scoreHistory.find((game) => game.game_number === gameNumber);
    if (completed) return side === 'SIDE_1' ? completed.side1_points : completed.side2_points;
    if (gameNumber === state.currentGame && state.status === 'LIVE') return state.points[side];
    return '–';
  };

  const eventLabel = (event: (typeof state.events)[number]) => {
    const payload = event.payload;
    if (payload.event_type === 'RALLY') return `${payload.point_awarded_side?.replace('_', ' ')} point${payload.server ? ` · ${playerName(payload.server)} served` : ''}`;
    if (payload.event_type === 'PENALTY') return `${payload.participant_slot ? playerName(payload.participant_slot) : 'Player'} penalty`;
    if (payload.event_type === 'WARNING') return `${payload.participant_slot ? playerName(payload.participant_slot) : 'Player'} warning`;
    if (payload.event_type === 'CHANGE_OF_END') return 'Ends changed';
    if (payload.event_type === 'LET') return 'Let';
    if (payload.event_type === 'EXPEDITE_ACTIVATED') return 'Expedite activated';
    return 'Order correction';
  };

  return (
    <View style={{ flex: 1, width: '100%', flexDirection: isWide ? 'row' : 'column', gap: tokens.spacing.sm }}>
      <View style={{ flex: 1, minWidth: 0, gap: tokens.spacing.sm }}>
        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: tokens.spacing.sm }}>
          <Surface elevation={1} style={{ flex: 3, padding: tokens.spacing.sm, borderRadius: tokens.radius.md, backgroundColor: theme.colors.surface, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: tokens.spacing.xs, borderBottomWidth: 1, borderColor: theme.colors.outlineVariant }}>
              <View style={{ flex: 2.2 }}><Text variant="labelLarge" style={{ fontWeight: '700' }}>Scoreboard</Text></View>
              {Array.from({ length: state.bestOf }, (_, index) => <View key={`heading-${index + 1}`} style={{ flex: 1, alignItems: 'center' }}><Text variant="labelMedium" style={{ fontWeight: '700' }}>GAME {index + 1}</Text></View>)}
              <View style={{ flex: 0.8, alignItems: 'center' }}><Text variant="labelMedium" style={{ fontWeight: '700' }}>MATCH</Text></View>
            </View>
            {scoreRows.map(({ side, name, slot }) => (
              <View key={side} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 38, borderBottomWidth: side === 'SIDE_1' ? 1 : 0, borderColor: theme.colors.outlineVariant }}>
                <View style={{ flex: 2.2, paddingRight: tokens.spacing.xs, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs }}>
                  <Text variant="labelMedium" numberOfLines={1} style={{ flexShrink: 1, color: side === 'SIDE_1' ? theme.colors.primary : theme.colors.tertiary, fontWeight: '700' }}>{name}</Text>
                  {slot === state.currentServer || (slot === null && serverSide === side) ? <Text variant="labelSmall" style={{ color: '#05251F', backgroundColor: theme.colors.tertiary, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, fontWeight: '800' }}>SERVE</Text> : null}
                </View>
                {Array.from({ length: state.bestOf }, (_, index) => (
                  <View key={`${side}-game-${index + 1}`} style={{ flex: 1, alignItems: 'center' }}>
                    <Text variant={index + 1 === state.currentGame ? 'labelLarge' : 'bodySmall'} style={{ minWidth: 40, textAlign: 'center', paddingVertical: 3, borderRadius: tokens.radius.xs, color: index + 1 === state.currentGame ? theme.colors.onPrimary : theme.colors.onSurface, backgroundColor: index + 1 === state.currentGame ? theme.colors.primary : 'transparent', fontWeight: index + 1 === state.currentGame ? '700' : '400' }}>{scoreValue(side, index + 1)}</Text>
                  </View>
                ))}
                <View style={{ flex: 0.8, alignItems: 'center' }}><Text variant="labelLarge" style={{ fontWeight: '700' }}>{state.gamesWon[side]}</Text></View>
              </View>
            ))}
          </Surface>

          <Surface elevation={1} style={{ flex: 1, minWidth: isWide ? 190 : undefined, padding: tokens.spacing.sm, borderRadius: tokens.radius.md, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs }}>
            <Text variant="labelLarge" style={{ color: theme.colors.tertiary, fontWeight: '800', borderColor: theme.colors.tertiary, borderWidth: 1, paddingHorizontal: tokens.spacing.sm, paddingVertical: 2, borderRadius: tokens.radius.lg }}>GAME {state.currentGame} OF {state.bestOf}</Text>
            <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: tokens.spacing.xs }}>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <View style={{ minWidth: 52, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.sm, backgroundColor: theme.colors.primary }}><Text variant="headlineSmall" style={{ color: theme.colors.onPrimary, fontWeight: '800' }}>{state.points.SIDE_1}</Text></View>
                <Text variant="labelSmall" numberOfLines={1}>{playerNamesForSide(state, 'SIDE_1').join(' / ')}</Text>
              </View>
              <View style={{ alignItems: 'center', flex: 1.4 }}><Text variant="headlineMedium" style={{ fontWeight: '800', lineHeight: 42 }}>{elapsedLabel}</Text><Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>Elapsed</Text></View>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <View style={{ minWidth: 52, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.sm, backgroundColor: theme.colors.tertiary }}><Text variant="headlineSmall" style={{ color: theme.colors.onTertiary, fontWeight: '800' }}>{state.points.SIDE_2}</Text></View>
                <Text variant="labelSmall" numberOfLines={1}>{playerNamesForSide(state, 'SIDE_2').join(' / ')}</Text>
              </View>
            </View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>10-minute expedite threshold · {timerLabel}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: tokens.spacing.xs }}>
              <Button mode="contained" compact disabled={scoringDisabled || loadedClockKey !== clockKey || gameClock.startedAt !== null || gameClock.ended} onPress={startClock}>Start</Button>
              <Button mode="outlined" compact disabled={gameHasPoints || loadedClockKey !== clockKey || gameClock.startedAt !== null} onPress={resetClock}>Reset</Button>
              <Button mode="outlined" compact disabled={gameClock.startedAt === null} onPress={endClock}>End</Button>
            </View>
            {remainingSeconds === 0 ? <Text variant="labelSmall" style={{ color: state.points.SIDE_1 + state.points.SIDE_2 < 18 ? theme.colors.error : theme.colors.onSurfaceVariant, textAlign: 'center' }}>
              {state.points.SIDE_1 + state.points.SIDE_2 >= 18 ? '18-point exception applies' : state.servingState.expedite_active ? 'Expedite system active' : 'Expedite threshold reached'}
            </Text> : null}
            <Text variant="labelSmall" style={{ textAlign: 'center' }}>Server: {playerName(state.currentServer)} · Receiver: {playerName(state.currentReceiver)}</Text>
          </Surface>
        </View>

        <View style={{ flexDirection: isWide ? 'row' : 'column', alignItems: 'stretch', flex: 1, minHeight: isWide ? Math.max(350, height - 370) : undefined, gap: tokens.spacing.sm }}>
          <Surface elevation={1} style={{ flex: 1, minWidth: 0, padding: tokens.spacing.sm, borderRadius: tokens.radius.lg, backgroundColor: theme.colors.surface, gap: tokens.spacing.sm }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: tokens.spacing.sm }}>
              <Text variant="titleMedium" style={{ fontWeight: '700' }}>Table Tennis table</Text>
              <Text variant="labelLarge" style={{ color: theme.colors.primary, fontWeight: '700' }}>{state.matchType} · Game {state.currentGame} of {state.bestOf}</Text>
            </View>
            <View style={{ flex: 1, minHeight: isWide ? 300 : 260, justifyContent: 'center', padding: tokens.spacing.xs }}>
              <View style={{ flex: 1, minHeight: isWide ? 300 : 260, flexDirection: 'row', overflow: 'hidden', borderRadius: tokens.radius.xs, borderWidth: 5, borderColor: '#F8FAFC', backgroundColor: '#064CCB', elevation: 4 }}>
                <View style={{ flex: 1, borderRightWidth: 2, borderColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', padding: tokens.spacing.sm }}>
                  <Text variant="headlineSmall" style={{ color: '#FFFFFF', fontWeight: '800', textAlign: 'center' }}>{playerNamesForSide(state, 'SIDE_1').join(' / ')}</Text>
                  <Text variant="labelLarge" style={{ color: '#D9E8FF', marginTop: tokens.spacing.xs }}>LEFT SIDE</Text>
                  {serverSide === 'SIDE_1' ? <Text variant="labelSmall" style={{ color: '#E0F2FE', marginTop: tokens.spacing.xs }}>Serving · {playerName(state.currentServer)}</Text> : null}
                  {receiverSide === 'SIDE_1' ? <Text variant="labelSmall" style={{ color: '#E0F2FE', marginTop: tokens.spacing.xs }}>Receiving · {playerName(state.currentReceiver)}</Text> : null}
                </View>
                <View style={{ width: 4, backgroundColor: '#F8FAFC', elevation: 5 }} />
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: tokens.spacing.sm }}>
                  <Text variant="headlineSmall" style={{ color: '#FFFFFF', fontWeight: '800', textAlign: 'center' }}>{playerNamesForSide(state, 'SIDE_2').join(' / ')}</Text>
                  <Text variant="labelLarge" style={{ color: '#D9E8FF', marginTop: tokens.spacing.xs }}>RIGHT SIDE</Text>
                  {serverSide === 'SIDE_2' ? <Text variant="labelSmall" style={{ color: '#E0F2FE', marginTop: tokens.spacing.xs }}>Serving · {playerName(state.currentServer)}</Text> : null}
                  {receiverSide === 'SIDE_2' ? <Text variant="labelSmall" style={{ color: '#E0F2FE', marginTop: tokens.spacing.xs }}>Receiving · {playerName(state.currentReceiver)}</Text> : null}
                </View>
                {state.matchType === 'DOUBLES' ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, backgroundColor: 'rgba(255,255,255,0.8)' }} /> : null}
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: tokens.spacing.xs }}>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Ends: Side 1 {state.tableEnds.SIDE_1 === 'END_A' ? 'A' : 'B'} · Side 2 {state.tableEnds.SIDE_2 === 'END_A' ? 'A' : 'B'}</Text>
              {state.currentGame === state.bestOf ? <Text variant="bodySmall" style={{ color: theme.colors.primary }}>Deciding game</Text> : null}
            </View>
          </Surface>
        </View>
      </View>

      <Surface elevation={1} style={{
        flex: isWide ? 0 : 1,
        width: actionPanelWidth,
        minWidth: isWide ? 340 : undefined,
        minHeight: isWide ? Math.max(350, height - 370) : undefined,
        alignSelf: isWide ? 'stretch' : undefined,
        padding: isWide ? tokens.spacing.lg : tokens.spacing.md,
        borderRadius: tokens.radius.lg,
        backgroundColor: theme.colors.surface,
        gap: isWide ? tokens.spacing.md : tokens.spacing.sm,
      }}>
        <View>
          <Text variant={isWide ? 'titleLarge' : 'titleMedium'} style={{ color: theme.colors.onPrimary, backgroundColor: theme.colors.primary, textAlign: 'center', padding: isWide ? tokens.spacing.md : tokens.spacing.sm, borderRadius: tokens.radius.xs, fontWeight: '800' }}>Action Console</Text>
          <Text variant={isWide ? 'titleMedium' : 'titleSmall'} style={{ fontWeight: '700', marginTop: isWide ? tokens.spacing.md : tokens.spacing.sm }}>{playerNamesForSide(state, 'SIDE_1').join(' / ')} vs {playerNamesForSide(state, 'SIDE_2').join(' / ')}</Text>
          <Text variant={isWide ? 'bodyMedium' : 'bodySmall'} style={{ color: theme.colors.onSurfaceVariant, marginTop: tokens.spacing.xs }}>{state.matchType} · {state.status} · Best of {state.bestOf}</Text>
        </View>
        <Text variant={isWide ? 'titleMedium' : 'titleSmall'} style={{ fontWeight: '700' }}>Score a Point</Text>
        {(['SIDE_1', 'SIDE_2'] as const).map((side) => (
          <Pressable
            key={`award-${side}`}
            accessibilityRole="button"
            accessibilityLabel={`Award one point to ${playerNamesForSide(state, side).join(' and ')}`}
            accessibilityState={{ disabled: scoringDisabled }}
            disabled={scoringDisabled}
            onPress={() => { void point(side); }}
            style={{ minHeight: isWide ? 68 : 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm, paddingHorizontal: isWide ? tokens.spacing.md : tokens.spacing.sm, paddingVertical: isWide ? tokens.spacing.sm : tokens.spacing.xs, borderRadius: tokens.radius.md, backgroundColor: side === 'SIDE_1' ? theme.colors.primary : theme.colors.tertiary, opacity: scoringDisabled ? 0.55 : 1 }}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant={isWide ? 'titleMedium' : 'titleSmall'} numberOfLines={2} style={{ color: side === 'SIDE_1' ? theme.colors.onPrimary : theme.colors.onTertiary, fontWeight: '800' }}>{playerNamesForSide(state, side).join(' / ')}</Text>
              <Text variant={isWide ? 'labelMedium' : 'labelSmall'} style={{ color: side === 'SIDE_1' ? theme.colors.onPrimary : theme.colors.onTertiary }}>{side === 'SIDE_1' ? 'Left side' : 'Right side'}</Text>
            </View>
            <View style={{ minWidth: isWide ? 58 : 48, minHeight: isWide ? 52 : 42, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.xs, backgroundColor: 'rgba(0,0,0,0.18)' }}><Text variant={isWide ? 'headlineSmall' : 'titleLarge'} style={{ color: '#FFFFFF', fontWeight: '800' }}>+1</Text></View>
          </Pressable>
        ))}
        <TableTennisEventControls large={isWide} onUndo={() => { void undo(); }} canUndo={canUndo} undoBlockReason={undoBlockReason} />
        <View style={{ height: 1, backgroundColor: theme.colors.outlineVariant, marginVertical: isWide ? tokens.spacing.sm : tokens.spacing.xs }} />
        <Text variant={isWide ? 'titleMedium' : 'titleSmall'} style={{ fontWeight: '700' }}>Recent events</Text>
        <ScrollView style={{ flex: 1, minHeight: isWide ? 100 : 80 }}>
          {state.events.length ? state.events.slice(-12).reverse().map((event) => (
            <View key={event.local_id} style={{ paddingVertical: isWide ? tokens.spacing.sm : tokens.spacing.xs, borderBottomWidth: 1, borderBottomColor: theme.colors.outlineVariant }}>
              <Text variant={isWide ? 'bodyMedium' : 'labelMedium'} style={{ fontWeight: '700' }}>{event.payload.elapsed_seconds === undefined ? '' : `${String(Math.floor(event.payload.elapsed_seconds / 60)).padStart(2, '0')}:${String(event.payload.elapsed_seconds % 60).padStart(2, '0')}  `}#{event.payload.event_number} · {event.payload.event_type}</Text>
              <Text variant={isWide ? 'bodyMedium' : 'bodySmall'}>{eventLabel(event)} · Game {event.payload.game_number ?? state.currentGame}</Text>
            </View>
          )) : <Text variant={isWide ? 'bodyMedium' : 'bodySmall'} style={{ color: theme.colors.onSurfaceVariant }}>No events recorded yet.</Text>}
        </ScrollView>
      </Surface>
    </View>
  );
}
