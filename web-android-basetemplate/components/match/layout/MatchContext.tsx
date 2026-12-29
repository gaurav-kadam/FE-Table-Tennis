import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert,AppState, Platform } from 'react-native';
import { environment } from '../../../environment/environment';
import ApiService from '../../../services/api/api.service';
import logService from '../../../services/log/Log.service';
import matchService from '../../../services/match/match.service';
import { MatchStateEvent, MatchTimerState, MatchTimerStatus } from '../../../services/match/match.type';

export interface LogItem {
  id: string;
  match_code: string;
  quarter: number;
  time: string;
  team: 'White' | 'Blue';
  type: string;
  player: number | null;
  assist: number | null;
  score: string;
}

interface FieldDot {
  x: number;
  y: number;
  side: 'left' | 'right';
}

interface PenaltyLog {
  result: 'goal' | 'save' | 'bar';
  side: 'left' | 'right';
  targetCell: number;
}

export interface PenaltyLineup {
  whiteShooters: string[];
  blueShooters: string[];
  whiteGoalkeeper: string;
  blueGoalkeeper: string;
}

interface MatchContextType {
  canSelectPlayers: boolean;
  secondsElapsed: number;
  isRunning: boolean;
  quarterDurationSeconds: number;
  currentQuarter: number;
  timerState: MatchTimerState | null;
  timerStatus: MatchTimerStatus;
  isLoadingTimer: boolean;
  isTimerActionPending: boolean;
  timerError: string | null;
  socketConnected: boolean;
  logs: LogItem[];
  penaltyPhase: boolean;
  penaltyLogs: PenaltyLog[];
  penaltyLineup: PenaltyLineup | null;
  selectedPlayer: { number: string; side: 'left' | 'right' } | null;
  scoreA: number;
  scoreB: number;
  activeMatch: any | null;
  currentPenaltyIndex: number;
  isPenaltyRoundComplete: boolean;
  setIsPenaltyRoundComplete: (val: boolean) => void;
  resetPenaltyOnlyForContinuation: () => void;
  setActiveMatch: (match: any) => void;
  startTimer: () => Promise<void>;
  pauseTimer: () => Promise<void>;
  resumeTimer: () => Promise<void>;
  resetTimer: () => Promise<void>;
  toggleTimer: () => Promise<void>;
  endQuarter: () => Promise<void>;
  setPenaltyPhase: (val: boolean) => void;
  setPenaltyLineup: (lineup: PenaltyLineup | null) => void;
  addPenaltyLog: (result: 'goal' | 'save' | 'bar', side: 'left' | 'right', targetCell: number, shooterCap: string) => void;
  selectPlayer: (playerNumber: string, side: 'left' | 'right') => void;
  clearSelection: () => void;
  addLog: (type: string, targetSide?: 'left' | 'right', assist?: string, explicitPlayerNum?: string, quarterOverride?: number) => void;
  updateLog: (id: string, updates: Partial<LogItem>) => void;
  deleteLog: (id: string) => void;
  saveAllLogs: () => Promise<void>;
  finalizeAndEndMatch: () => Promise<void>;
  formatTime: (totalSeconds: number) => string;
  getQuarterScore: (teamSide: 'left' | 'right', quarter: number) => number;
  resetMatchState: () => void;
  showQuarterConfirmation: boolean;
  setShowQuarterConfirmation: (value: boolean) => void;
  fieldDots: FieldDot[];
  addFieldDot: (dot: FieldDot) => void;
  clearFieldDots: () => void;
  permanentlyDisabledPlayers:
Record<'left' | 'right', Record<string, 'redCard' | 'threeExclusions'>>;
  disablePlayerForMatch:
(
    side:'left'|'right',
    player:string,
    reason:'redCard' | 'threeExclusions'
)=>void;
  incrementExclusion: (side:'left'|'right',player:string)=>void;
  openPopupSide: 'left' | 'right' | null;
  setOpenPopupSide: React.Dispatch<React.SetStateAction<'left' | 'right' | null>>;
}

const MatchContext = createContext<MatchContextType | undefined>(undefined);

const WS_BASE = environment.API_URL
  .replace(/\/api\/v1\/?$/, '')
  .replace(/^http/, 'ws');

const DEFAULT_QUARTER_DURATION_SECONDS = 8 * 60;

const getErrorMessage = (error: any) =>
  error?.response?.data?.detail ||
  error?.response?.data?.message ||
  error?.message ||
  'Timer action failed';

  

const clampSeconds = (value: number, max: number) =>
  Math.max(0, Math.min(Math.floor(value), max));

export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [currentQuarter, setCurrentQuarter] = useState(1);
  const [timerState, setTimerState] = useState<MatchTimerState | null>(null);
  const [isLoadingTimer, setIsLoadingTimer] = useState(false);
  const [isTimerActionPending, setIsTimerActionPending] = useState(false);
  const [timerError, setTimerError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [penaltyPhase, _setPenaltyPhase] = useState(false);
  const [penaltyLogs, setPenaltyLogs] = useState<PenaltyLog[]>([]);
  const [penaltyLineup, setPenaltyLineup] = useState<PenaltyLineup | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<{ number: string; side: 'left' | 'right' } | null>(null);
  const [activeMatch, setActiveMatch] = useState<any | null>(null);
  const [currentPenaltyIndex, setCurrentPenaltyIndex] = useState(0);
  const [isPenaltyRoundComplete, setIsPenaltyRoundComplete] = useState(false);
  const [showQuarterConfirmation, setShowQuarterConfirmation] = useState(false);
  const [fieldDots, setFieldDots] = useState<FieldDot[]>([]);
  type DisabledReason = 'redCard' | 'threeExclusions';
  const [permanentlyDisabledPlayers, setPermanentlyDisabledPlayers] =useState<
         Record<'left' | 'right', Record<string, DisabledReason>>>({left: {},right: {},});
  const [openPopupSide, setOpenPopupSide] = useState<'left' | 'right' | null>(null);

  const [exclusionCounts, setExclusionCounts] = useState<
  Record<'left' | 'right', Record<string, number>>>({left: {},right: {},});

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const timerVersionRef = useRef(-1);
  const serverOffsetMsRef = useRef(0);
  const popupShownQuarterRef = useRef(0);

  const activeMatchCode = String(activeMatch?.match_code || activeMatch?.matchCode || '');

  const addFieldDot = (dot: FieldDot) => {
  setFieldDots(prev => [...prev, dot]);
};

const clearFieldDots = () => {
  setFieldDots([]);
};

  const fallbackQuarterDurationSeconds =
    (Number(activeMatch?.quarter_duration) > 0
      ? Number(activeMatch.quarter_duration)
      : DEFAULT_QUARTER_DURATION_SECONDS / 60) * 60;

  const quarterDurationSeconds =
    timerState?.quarter_duration_seconds || fallbackQuarterDurationSeconds;

  const timerStatus: MatchTimerStatus =
  timerState?.status || (isRunning ? "running" : "scheduled");

const canSelectPlayers =
  timerStatus === "running" &&
  !penaltyPhase;
  
  const computeDisplayedSeconds = useCallback((state: MatchTimerState) => {
    let elapsed = Number(state.elapsed_seconds || 0);

    if (state.status === 'running' && state.timer_started_at) {
      const adjustedNow = Date.now() + serverOffsetMsRef.current;
      const startedAt = Date.parse(state.timer_started_at);
      if (!Number.isNaN(startedAt)) {
        elapsed += (adjustedNow - startedAt) / 1000;
      }
    }

    return clampSeconds(elapsed, state.quarter_duration_seconds);
  }, []);

  const applyTimerState = useCallback((state: MatchTimerState) => {
    if (state.timer_version < timerVersionRef.current) return;

    const serverTime = Date.parse(state.server_time);
    if (!Number.isNaN(serverTime)) {
      serverOffsetMsRef.current = serverTime - Date.now();
    }

    timerVersionRef.current = state.timer_version;
    setTimerState(state);
    setCurrentQuarter(state.current_quarter);
    setIsRunning(state.status === 'running');
    setSecondsElapsed(computeDisplayedSeconds(state));
    setTimerError(null);
  }, [computeDisplayedSeconds]);

  const fetchTimerState = useCallback(async () => {
    if (!activeMatchCode) return;
    setIsLoadingTimer(true);
    try {
      const state = await matchService.getTimerState(activeMatchCode);
      applyTimerState(state);
    } catch (error) {
      const message = getErrorMessage(error);
      setTimerError(message);
    } finally {
      setIsLoadingTimer(false);
    }
  }, [activeMatchCode, applyTimerState]);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (timerState?.status === 'running') {
      intervalRef.current = setInterval(() => {

    const elapsed = computeDisplayedSeconds(timerState);

setSecondsElapsed(elapsed);

if (
    elapsed >= timerState.quarter_duration_seconds &&
    timerState.status === "running" &&
    !showQuarterConfirmation
) {
    pauseTimer();
}

},1000);
    } else if (timerState) {
      setSecondsElapsed(computeDisplayedSeconds(timerState));
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [ timerState,
    computeDisplayedSeconds,
    showQuarterConfirmation,]);

  useEffect(() => {
    if (!timerState) return;

    if (
    timerStatus === "paused" &&
    secondsElapsed >= quarterDurationSeconds &&
    popupShownQuarterRef.current !== currentQuarter
) {
    popupShownQuarterRef.current = currentQuarter;
    setShowQuarterConfirmation(true);
}
}, [
    timerStatus,
    secondsElapsed,
    quarterDurationSeconds,
    timerState,
    showQuarterConfirmation,
]);

  useEffect(() => {
    timerVersionRef.current = -1;
    setTimerState(null);
    setSecondsElapsed(0);
    setIsRunning(false);
    setCurrentQuarter(1);
    if (activeMatchCode) fetchTimerState();
  }, [activeMatchCode, fetchTimerState]);

  useEffect(() => {
    if (!activeMatchCode) return;
    let active = true;
    let reconnectAttempt = 0;

    const clearReconnect = () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };

    const scheduleReconnect = () => {
      if (!active) return;
      clearReconnect();
      const delay = Math.min(3000 * Math.max(reconnectAttempt, 1), 15000);
      reconnectAttempt += 1;
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    };

    const connect = async () => {
      if (!active) return;
      const token = await AsyncStorage.getItem('access_token');
      if (!token) {
        setTimerError('Missing authentication token');
        return;
      }

      const ws = new WebSocket(`${WS_BASE}/ws/match/${activeMatchCode}`);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttempt = 0;
        setSocketConnected(true);
        ws.send(JSON.stringify({ type: 'auth', token }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string);
          if (msg.type === 'match:state' && msg.data) {
            applyTimerState((msg as MatchStateEvent).data);
            return;
          }
          if (msg.type === 'match:error') {
            setTimerError(msg.message || 'Match socket error');
            return;
          }
          switch (msg.type) {
            case 'LOG_ADD':
              if (msg.log) setLogs((prev) => [...prev, msg.log]);
              break;
            case 'LOG_DELETE':
              if (msg.id) setLogs((prev) => prev.filter((l) => l.id !== msg.id));
              break;
            case 'PENALTY_PHASE':
              _setPenaltyPhase(msg.active);
              break;
          }
        } catch {
          // Ignore malformed non-critical socket messages.
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) wsRef.current = null;
        setSocketConnected(false);
        scheduleReconnect();
      };

      ws.onerror = () => ws.close();
    };

    connect();

    return () => {
      active = false;
      clearReconnect();
      wsRef.current?.close();
      wsRef.current = null;
      setSocketConnected(false);
    };
  }, [activeMatchCode, applyTimerState, fetchTimerState]);

   useEffect(() => {
  clearFieldDots();
}, [currentQuarter]);

const disablePlayerForMatch = (
    side: 'left' | 'right',
    player: string,
    reason: 'redCard' | 'threeExclusions'
) => {

    setPermanentlyDisabledPlayers(prev => ({
        ...prev,
        [side]: {
            ...prev[side],
            [player]: reason,
        },
    }));
};

const incrementExclusion = (
    side: 'left' | 'right',
    player: string,
) => {

    setExclusionCounts(prev => {

        const count = (prev[side][player] || 0) + 1;

        if (count >= 3) {
            disablePlayerForMatch(
    side,
    player,
    "threeExclusions"
);
        }

        return {
            ...prev,
            [side]: {
                ...prev[side],
                [player]: count,
            },
        };
    });
};

  useEffect(() => {
    if (!activeMatchCode) return;

    if (Platform.OS !== 'web') {
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          fetchTimerState();
        }
      });
      return () => subscription.remove();
    }

    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      if (!document.hidden) {
        fetchTimerState();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [activeMatchCode, fetchTimerState]);

  // const fetchLogs = async (matchId: number) => {
  //   try {
  //     const response = await logService.getLogs(matchId);
  //     setLogs(response.data || []);
  //   } catch (err) {
  //     console.error('Failed to fetch match database logs:', err);
  //   }
  // };

  const fetchLogs = async (matchCode: string) => {
  if (!matchCode) return;

  try {
const response = await logService.getLogsByMatchCode(matchCode);
    const fetchedLogs = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
      ? response.data
      : [];

    setLogs(fetchedLogs);
  } catch (err) {
    console.error('Failed to fetch match database logs:', err);
  }
};

  const scoreA = logs.filter(item => {
    if (item.type === 'Self Goal') return item.team === 'Blue';
    return item.team === 'White' && item.type.includes('Goal');
  }).length;

  const scoreB = logs.filter(item => {
    if (item.type === 'Self Goal') return item.team === 'White';
    return item.team === 'Blue' && item.type.includes('Goal');
  }).length;

  const wsSend = (msg: object) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(msg));
    }
  };

  const runTimerAction = async (
    action: (matchCode: string) => Promise<MatchTimerState>,
    fallbackMessage: string
  ) => {

    
    if (!activeMatchCode) {
        
      return;

    }

    if (isTimerActionPending) {

      return;

    }

    setIsTimerActionPending(true);
    try {
      const state = await action(activeMatchCode);
      applyTimerState(state);
    } catch (error) {
      const message = getErrorMessage(error) || fallbackMessage;
      setTimerError(message);
      Alert.alert('Timer Error', message);
      await fetchTimerState();
    } finally {
      setIsTimerActionPending(false);
    }
  };

  const startTimer = () =>
    runTimerAction((matchCode) => matchService.startTimer(matchCode), 'Could not start timer');

  const pauseTimer = () =>
    runTimerAction((matchCode) => matchService.pauseTimer(matchCode), 'Could not pause timer');

  const resumeTimer = () =>
    runTimerAction((matchCode) => matchService.resumeTimer(matchCode), 'Could not resume timer');

  const resetTimer = () =>
    runTimerAction((matchCode) => matchService.resetTimer(matchCode), 'Could not reset timer');

  // const toggleTimer = async () => {
  //   if (timerStatus === 'running') {
  //     await pauseTimer();
  //   } else if (timerStatus === 'paused') {
  //     await resumeTimer();
  //   } else if (timerStatus === 'scheduled') {
  //     await startTimer();
  //   }
  // };

  const toggleTimer = async () => {

    console.log("toggleTimer");

    console.log(timerStatus);

    if (timerStatus === 'running') {

        await pauseTimer();

    } else if (timerStatus === 'paused') {

        await resumeTimer();

    } else if (timerStatus === 'scheduled') {

        await startTimer();

    } else {

        console.log("UNKNOWN STATUS", timerStatus);

    }
};

  const endQuarter = async () => {
    if (currentQuarter >= 4) return;
    setShowQuarterConfirmation(false);
    await runTimerAction(
      (matchCode) => matchService.advanceQuarter(matchCode, currentQuarter + 1),
      'Could not advance quarter'
    );
  };

  const addPenaltyLog = (result: 'goal' | 'save' | 'bar', side: 'left' | 'right', targetCell: number, shooterCap: string) => {
    setPenaltyLogs(prev => {
      const updated = [...prev];
      updated[currentPenaltyIndex] = { result, side, targetCell };
      return updated;
    });

    const type = result === 'goal' ? 'Penalty Goal' : 'Penalty Missed';
    addLog(type, side, undefined, shooterCap, 5);

    setCurrentPenaltyIndex(prev => {
      const nextIdx = prev + 1;
      if (nextIdx >= 10) {
        setIsPenaltyRoundComplete(true);
      }
      return nextIdx;
    });
  };

  const resetPenaltyOnlyForContinuation = () => {
    setPenaltyLogs([]);
    setCurrentPenaltyIndex(0);
    setIsPenaltyRoundComplete(false);
  };

 const addLog = (
  type: string,
  targetSide?: 'left' | 'right',
  assist?: string,
  explicitPlayerNum?: string,
  quarterOverride?: number
) => {
  const logTeam =
    (targetSide || selectedPlayer?.side) === 'left'
      ? 'White'
      : 'Blue';

  let prospectiveScoreA = scoreA;
  let prospectiveScoreB = scoreB;

  if (type.includes('Goal')) {
    if (type === 'Self Goal') {
      if (logTeam === 'White') {
        prospectiveScoreB += 1;
      } else {
        prospectiveScoreA += 1;
      }
    } else {
      if (logTeam === 'White') {
        prospectiveScoreA += 1;
      } else {
        prospectiveScoreB += 1;
      }
    }
  }

  // Player number -> number or null
  const playerText =
    explicitPlayerNum?.trim() ||
    selectedPlayer?.number?.trim() ||
    '';

  const playerNumber =
    playerText !== '' && /^\d+$/.test(playerText)
      ? Number(playerText)
      : null;

  // Assist -> number or null
  const assistText = assist?.trim() || '';

  const assistNumber =
    assistText !== '' && /^\d+$/.test(assistText)
      ? Number(assistText)
      : null;

  const newLog: LogItem = {
    id: Date.now().toString(),

    match_code: activeMatchCode,

    quarter: quarterOverride ?? currentQuarter,

    time: quarterOverride
      ? '00:00'
      : formatTime(secondsElapsed),

    team: logTeam,

    type,

    player: playerNumber,

    assist: assistNumber,

    score: `${prospectiveScoreA}-${prospectiveScoreB}`,
  };

  setLogs(prev => [...prev, newLog]);

  wsSend({
    type: 'LOG_ADD',
    log: newLog,
  });
};

  const updateLog = (id: string, updates: Partial<LogItem>) => {
    setLogs(prev => prev.map(log => log.id === id ? { ...log, ...updates } : log));
    wsSend({ type: 'LOG_UPDATE', id, updates });
  };

  const deleteLog = (id: string) => {
    setLogs(prev => prev.filter(log => log.id !== id));
    wsSend({ type: 'LOG_DELETE', id });
  };

  const saveAllLogs = async () => {
  if (logs.length === 0) return;

  if (!activeMatchCode) {
    console.error('Cannot save logs: match_code is missing');
    return;
  }

  try {
    const logsToSave = logs.map(({ id, ...log }) => ({
      match_code: activeMatchCode,
      quarter: log.quarter,
      time: log.time,
      team: log.team,
      type: log.type,
      player: log.player,
      score: log.score,
      assist: log.assist,
    }));

    console.log('Saving logs:', logsToSave);

await logService.bulkCreateLogs(logsToSave, activeMatchCode);
    console.log('Logs saved successfully');
  } catch (error) {
    console.error('Failed to save logs:', error);
    throw error;
  }
};

  const finalizeAndEndMatch = async () => {
    if (!activeMatchCode) return;
    try {
      await saveAllLogs();
      throw new Error('Legacy Waterpolo match completion is unavailable: the current backend has no matching completion endpoint.');
    } catch (error) {
      console.error('Failed to finalize legacy Waterpolo match:', error);
    }
  };

  const setPenaltyPhase = (val: boolean) => {
    _setPenaltyPhase(val);
    wsSend({ type: 'PENALTY_PHASE', active: val });
  };

  const resetMatchState = () => {
    setIsRunning(false);
    setSecondsElapsed(0);
    setCurrentQuarter(1);
    setTimerState(null);
    setIsLoadingTimer(false);
    setIsTimerActionPending(false);
    setTimerError(null);
    timerVersionRef.current = -1;
    setLogs([]);
    setPenaltyLogs([]);
    setPenaltyLineup(null);
    _setPenaltyPhase(false);
    setCurrentPenaltyIndex(0);
    setActiveMatch(null);
    setIsPenaltyRoundComplete(false);
    setShowQuarterConfirmation(false);
    setPermanentlyDisabledPlayers({left:{},right:{},});
    setExclusionCounts({left:{},right:{},});
  };

  const formatTime = (total: number) => {
    const resolvedTotal = Math.max(0, Math.floor(total || 0));
    const mins = Math.floor(resolvedTotal / 60);
    const secs = resolvedTotal % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuarterScore = (teamSide: 'left' | 'right', quarter: number) => {
    const team = teamSide === 'left' ? 'White' : 'Blue';
    const oppositeTeam = team === 'White' ? 'Blue' : 'White';
    return logs.filter(item => {
      if (item.quarter !== quarter) return false;
      if (item.type === 'Self Goal') return item.team === oppositeTeam;
      return item.team === team && item.type.includes('Goal');
    }).length;
  };

  return (
    <MatchContext.Provider value={{
      secondsElapsed, isRunning, quarterDurationSeconds, currentQuarter, timerState, timerStatus,canSelectPlayers,
      showQuarterConfirmation,setShowQuarterConfirmation,fieldDots,addFieldDot,clearFieldDots,permanentlyDisabledPlayers,
      disablePlayerForMatch,incrementExclusion,openPopupSide,setOpenPopupSide,
      isLoadingTimer, isTimerActionPending, timerError, socketConnected, logs, penaltyPhase, penaltyLogs,
      selectedPlayer, penaltyLineup, scoreA, scoreB, activeMatch, currentPenaltyIndex, isPenaltyRoundComplete,
      setIsPenaltyRoundComplete, resetPenaltyOnlyForContinuation, setActiveMatch, startTimer, pauseTimer,
      resumeTimer, resetTimer, toggleTimer, endQuarter, setPenaltyPhase, setPenaltyLineup, addPenaltyLog,
      selectPlayer: (n, s) => setSelectedPlayer({ number: n, side: s }),
      clearSelection: () => setSelectedPlayer(null),
      addLog, updateLog, deleteLog, saveAllLogs, finalizeAndEndMatch, formatTime, getQuarterScore, resetMatchState
    }}>
      {children}
    </MatchContext.Provider>
  );
}

export function useMatch() {
  const context = useContext(MatchContext);
  if (!context) throw new Error('useMatch must be used within a MatchProvider');
  return context;
}

