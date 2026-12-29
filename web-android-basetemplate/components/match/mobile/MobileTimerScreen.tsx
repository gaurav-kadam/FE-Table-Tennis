import React, { useEffect, useState } from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../theme/themeContext';
import {Button} from 'react-native-paper';
import { useMatch, PenaltyLineup } from '../layout/MatchContext';
import QuarterConfirmationModal from '../header/QuarterConfirmationModal';
import PenaltyPlayerSelectionModal from '../header/PenaltyPlayerSelectionModal';
import MatchResultModal from '../header/MatchResultModal';

interface MobileTimerScreenProps {
  whiteTeamName: string;
  blueTeamName: string;
  whiteTeamCode?: string;
  blueTeamCode?: string;
}

export default function MobileTimerScreen({
  whiteTeamName,
  blueTeamName,
  whiteTeamCode,
  blueTeamCode,
}: MobileTimerScreenProps) {
  const theme = useTheme();

  const {
    secondsElapsed,
    isRunning,
    quarterDurationSeconds,
    currentQuarter,
    scoreA,
    scoreB,
    activeMatch,
    penaltyPhase,
    isPenaltyRoundComplete,
    setIsPenaltyRoundComplete,
    resetPenaltyOnlyForContinuation,
    startTimer,
    pauseTimer,
    resumeTimer,
    timerStatus,
    isTimerActionPending,
    isLoadingTimer,
    endQuarter,
    setPenaltyPhase,
    setPenaltyLineup,
    formatTime,
    getQuarterScore,
  } = useMatch();

  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [isPenaltySelectionVisible, setIsPenaltySelectionVisible] = useState(false);
  const [isResultVisible, setIsResultVisible] = useState(false);

  useEffect(() => {
    if (isPenaltyRoundComplete) {
      setIsConfirmVisible(true);
    }
  }, [isPenaltyRoundComplete]);

  const handleEndQuarter = () => setIsConfirmVisible(true);

  const handleConfirmEndQuarter = async () => {
    setIsConfirmVisible(false);
    if (penaltyPhase) {
      setIsPenaltyRoundComplete(false);
      setIsResultVisible(true);
      return;
    }
    if (currentQuarter === 4) {
      if (scoreA === scoreB) {
        setIsPenaltySelectionVisible(true);
      } else {
        setIsResultVisible(true);
      }
    } else {
      await endQuarter();
    }
  };

  const handleForceEndMatch = () => {
    setIsConfirmVisible(false);
    setIsResultVisible(true);
  };

  const progressPercent =
    quarterDurationSeconds > 0
      ? Math.min(secondsElapsed / quarterDurationSeconds, 1)
      : 0;

  const primaryTimerTitle =
    timerStatus === 'running'
      ? 'Pause Clock'
      : timerStatus === 'paused'
        ? 'Resume Clock'
        : timerStatus === 'completed'
          ? 'Match Complete'
          : 'Start Clock';
  const primaryTimerAction =
    timerStatus === 'running'
      ? pauseTimer
      : timerStatus === 'paused'
        ? resumeTimer
        : startTimer;
  const controlsDisabled =
    timerStatus === 'completed' || isTimerActionPending || isLoadingTimer;

  const BG = '#121212';
  const CARD_BG = '#1e1e1e';
  const BORDER = '#2a2a2a';
  const TEXT_PRIMARY = '#f1f5f9';
  const TEXT_SECONDARY = '#94a3b8';
  const ACCENT = theme.colors.primary || '#3b82f6';
  const DANGER = theme.colors.error || '#ef4444';

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>

      {/* ── Top info bar ───────────────────────────────────────────── */}
      <View style={{
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: BORDER,
        gap: 4,
      } as ViewStyle}>
        <Text style={{ color: TEXT_SECONDARY, fontSize: 11, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' } }>
          Match {activeMatch?.match_no || '—'}
        </Text>
        <Text style={{ color: TEXT_PRIMARY, fontSize: 15, fontWeight: '700' }} numberOfLines={1}>
          {whiteTeamName} (W)  vs  {blueTeamName} (B)
        </Text>
      </View>

      {/* ── Quarter badge ──────────────────────────────────────────── */}
      <View style={{ alignItems: 'center', paddingTop: 28 }}>
        <View style={{
          paddingHorizontal: 16,
          paddingVertical: 5,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: ACCENT,
          backgroundColor: `${ACCENT}18`,
        }}>
          <Text style={{ color: ACCENT, fontSize: 13, fontWeight: '700', letterSpacing: 0.8 }}>
            {penaltyPhase ? 'PENALTY SHOOTOUT' : `QUARTER  ${currentQuarter}  /  4`}
          </Text>
        </View>
      </View>

      {/* ── Main clock ─────────────────────────────────────────────── */}
      <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 36, paddingBottom: 20 }}>
        <Text style={{
          fontSize: 88,
          fontWeight: '700',
          color: TEXT_PRIMARY,
          fontVariant: ['tabular-nums'] as any,
          letterSpacing: -2,
        } }>
          {formatTime(secondsElapsed)}
        </Text>
        <Text style={{ color: TEXT_SECONDARY, fontSize: 13, marginTop: 4 }}>
          of {formatTime(quarterDurationSeconds)}
        </Text>
      </View>

      {/* ── Progress bar ───────────────────────────────────────────── */}
      <View style={{ paddingHorizontal: 28, paddingBottom: 36 }}>
        <View style={{ height: 6, backgroundColor: BORDER, borderRadius: 3, overflow: 'hidden' }}>
          <View style={{
            width: `${progressPercent * 100}%` as any,
            height: '100%',
            backgroundColor: progressPercent >= 1 ? DANGER : ACCENT,
            borderRadius: 3,
          }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ color: TEXT_SECONDARY, fontSize: 11 } as TextStyle}>{formatTime(0)}</Text>
          <Text style={{ color: TEXT_SECONDARY, fontSize: 11 } as TextStyle}>{formatTime(quarterDurationSeconds)}</Text>
        </View>
      </View>

      {/* ── Primary timer control ──────────────────────────────────── */}
      <View style={{ paddingHorizontal: 24, gap: 14 } }>
       <Button
  mode={isRunning ? 'outlined' : 'contained'}
  buttonColor={isRunning ? CARD_BG : ACCENT}
  textColor={isRunning ? TEXT_PRIMARY : theme.colors.surface}
  onPress={primaryTimerAction}
  disabled={controlsDisabled}
  loading={isTimerActionPending}
  contentStyle={{
    height: 62,
    justifyContent: 'center',
    alignItems: 'center',
  }}
  labelStyle={{
    fontSize: 20,
    fontWeight: theme.typography.weights.heavy as TextStyle['fontWeight'],
    marginHorizontal: 0,
    marginVertical: 0,
  }}
  style={{
    height: 62,
    borderRadius: theme.radius.lg,
    borderWidth: isRunning ? theme.layout.borderWidth : 0,
    borderColor: ACCENT,
  }}
>
  {primaryTimerTitle}
</Button>

          <Button
  mode="contained"
  buttonColor={ACCENT}
  textColor={theme.colors.surface}
  onPress={handleEndQuarter}
  disabled={controlsDisabled}
  contentStyle={{
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  }}
  labelStyle={{
    fontSize: theme.typography.sizes.small,
    fontWeight: theme.typography.weights.bold as TextStyle['fontWeight'],
    marginHorizontal: 0,
    marginVertical: 0,
  }}
  style={{
    width: '100%',
    height: 48,
    borderRadius: theme.radius.md,
  }}
>
  {currentQuarter >= 4 ? 'End Match' : 'End Quarter'}
</Button>
      </View>

      {/* ── Quarter scoreboard ─────────────────────────────────────── */}
      <View style={{
        marginHorizontal: 24,
        marginTop: 32,
        backgroundColor: CARD_BG,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: BORDER,
        overflow: 'hidden',
      } }>
        {/* Header row */}
        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: BORDER, backgroundColor: '#252525' } }>
          <View style={{ width: 90, paddingVertical: 8, paddingLeft: 12 } }>
            <Text style={{ color: TEXT_SECONDARY, fontSize: 11, fontWeight: '600' } }>Quarter</Text>
          </View>
          {[1, 2, 3, 4].map((q) => (
            <View key={q} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderLeftWidth: 1, borderColor: BORDER } }>
              <Text style={{ color: TEXT_SECONDARY, fontSize: 11, fontWeight: '600' } }>{q}</Text>
            </View>
          ))}
          <View style={{ flex: 1.5, alignItems: 'center', paddingVertical: 8, borderLeftWidth: 1, borderColor: BORDER } }>
            <Text style={{ color: TEXT_SECONDARY, fontSize: 11, fontWeight: '600' } }>Total</Text>
          </View>
        </View>

        {/* White row */}
        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: BORDER } }>
          <View style={{ width: 90, paddingVertical: 10, paddingLeft: 12 }}>
            <Text style={{ color: '#93c5fd', fontSize: 12, fontWeight: '700' } } numberOfLines={1}>WHITE</Text>
          </View>
          {[1, 2, 3, 4].map((q) => (
            <View key={q} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderLeftWidth: 1, borderColor: BORDER } }>
              <Text style={{ color: TEXT_PRIMARY, fontSize: 14, fontWeight: '600' } }>{getQuarterScore('left', q)}</Text>
            </View>
          ))}
          <View style={{ flex: 1.5, alignItems: 'center', paddingVertical: 10, borderLeftWidth: 1, borderColor: BORDER } }>
            <Text style={{ color: '#93c5fd', fontSize: 16, fontWeight: '700' } }>{scoreA}</Text>
          </View>
        </View>

        {/* Blue row */}
        <View style={{ flexDirection: 'row' } }>
          <View style={{ width: 90, paddingVertical: 10, paddingLeft: 12 } }>
            <Text style={{ color: '#fbbf24', fontSize: 12, fontWeight: '700' }} numberOfLines={1}>BLUE</Text>
          </View>
          {[1, 2, 3, 4].map((q) => (
            <View key={q} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderLeftWidth: 1, borderColor: BORDER }}>
              <Text style={{ color: TEXT_PRIMARY, fontSize: 14, fontWeight: '600' } }>{getQuarterScore('right', q)}</Text>
            </View>
          ))}
          <View style={{ flex: 1.5, alignItems: 'center', paddingVertical: 10, borderLeftWidth: 1, borderColor: BORDER }}>
            <Text style={{ color: '#fbbf24', fontSize: 16, fontWeight: '700' }}>{scoreB}</Text>
          </View>
        </View>
      </View>

      {/* ── Modals (same flow as MatchHeader) ─────────────────────── */}
      <QuarterConfirmationModal
        isVisible={isConfirmVisible}
        onClose={() => {
          setIsConfirmVisible(false);
          if (penaltyPhase) setIsPenaltyRoundComplete(false);
        }}
        onConfirm={handleConfirmEndQuarter}
        onForceEndMatch={handleForceEndMatch}
        currentQuarter={currentQuarter}
        scoreA={scoreA}
        scoreB={scoreB}
        whiteTeamName={whiteTeamName}
        blueTeamName={blueTeamName}
        timeString={formatTime(secondsElapsed)}
        penaltyPhase={penaltyPhase}
        onContinuePenalty={() => {
          resetPenaltyOnlyForContinuation();
          setIsConfirmVisible(false);
        }}
      />

      <PenaltyPlayerSelectionModal
        isVisible={isPenaltySelectionVisible}
        onClose={() => setIsPenaltySelectionVisible(false)}
        onNext={(lineup: PenaltyLineup) => {
          setPenaltyLineup(lineup);
          setIsPenaltySelectionVisible(false);
          setPenaltyPhase(true);
        }}
        whiteTeamCode={whiteTeamCode}
        blueTeamCode={blueTeamCode}
        whiteTeamName={whiteTeamName}
        blueTeamName={blueTeamName}
      />

      <MatchResultModal
        isVisible={isResultVisible}
        onClose={() => setIsResultVisible(false)}
        scoreA={scoreA}
        scoreB={scoreB}
        whiteTeamName={whiteTeamName}
        blueTeamName={blueTeamName}
        whiteTeamCode={whiteTeamCode}
        blueTeamCode={blueTeamCode}
        getQuarterScore={getQuarterScore}
      />
    </View>
  );
}
