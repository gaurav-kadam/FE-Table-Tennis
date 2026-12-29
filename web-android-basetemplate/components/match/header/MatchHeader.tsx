// MatchHeader.tsx.

import React, { ComponentProps, useState, useEffect } from 'react';
import { View, Text, Platform, ViewStyle, TextStyle, useWindowDimensions } from 'react-native';

import { useTheme } from '../../../theme/themeContext';

import { Button as PaperButton, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

import ViewLogModal from './ViewLogModal';

import QuarterConfirmationModal from './QuarterConfirmationModal';

import PenaltyPlayerSelectionModal from './PenaltyPlayerSelectionModal';

import MatchResultModal from './MatchResultModal';

import { useMatch, type PenaltyLineup } from '../layout/MatchContext';

import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TeamService from '../../../services/team/team.service';
type IoniconName = ComponentProps<typeof Ionicons>['name'];
export default function MatchHeader() {

  const theme = useTheme();

  const safeAreaInsets = useSafeAreaInsets();
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const isTabletMatchScreen =
  Platform.OS === 'web' &&
  Math.min(viewportWidth, viewportHeight) >= theme.layout.breakpoints.tablet;
  const isMobileMatchScreen =
    Platform.OS !== 'web' &&
    Math.min(viewportWidth, viewportHeight) < theme.layout.breakpoints.tablet;
  const isIosMatchScreen = isMobileMatchScreen && Platform.OS === 'ios';

  const [isLogVisible, setIsLogVisible] = useState(false);

  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  const [isPenaltySelectionVisible, setIsPenaltySelectionVisible] = useState(false);

  const [isResultVisible, setIsResultVisible] = useState(false);

  const { whiteTeamName, blueTeamName, whiteTeamCode, blueTeamCode } = useLocalSearchParams<{ whiteTeamName?: string; blueTeamName?: string; whiteTeamCode?: string; blueTeamCode?: string }>();



  const {

    secondsElapsed,

    toggleTimer,

    timerStatus,

    isTimerActionPending,

    isLoadingTimer,

    formatTime,

    scoreA,

    scoreB,

    currentQuarter,

    endQuarter,

    getQuarterScore,

    activeMatch,

    penaltyPhase,

    setPenaltyPhase,

    setPenaltyLineup,

    isPenaltyRoundComplete,

    setIsPenaltyRoundComplete,

    resetPenaltyOnlyForContinuation,
    showQuarterConfirmation,
    setShowQuarterConfirmation,

  } = useMatch();



  const displayWhiteTeam = whiteTeamName || activeMatch?.whiteTeamName || 'Team A';

  const displayBlueTeam = blueTeamName || activeMatch?.blueTeamName || 'Team B';

  const resolvedWhiteTeamCode = whiteTeamCode || activeMatch?.whiteTeamCode || activeMatch?.white_team_code || activeMatch?.white_team;

  const resolvedBlueTeamCode = blueTeamCode || activeMatch?.blueTeamCode || activeMatch?.blue_team_code || activeMatch?.blue_team;



  const [whiteShortName, setWhiteShortName] = useState('');

  const [blueShortName, setBlueShortName] = useState('');



  useEffect(() => {

    const fetchShort = async (code: string | undefined): Promise<string> => {

      if (!code) return '';

      try {

        const res = await TeamService.getTeams({ team_code: code });

        const list = res.success ? res.data.items : [];

        const team = list.find((t: any) => String(t.team_code) === String(code));

        return team?.short_name || '';

      } catch {

        return '';

      }

    };

    if (resolvedWhiteTeamCode || resolvedBlueTeamCode) {

      Promise.all([fetchShort(resolvedWhiteTeamCode), fetchShort(resolvedBlueTeamCode)]).then(

        ([ws, bs]) => { setWhiteShortName(ws); setBlueShortName(bs); }

      );

    }

  }, [resolvedWhiteTeamCode, resolvedBlueTeamCode]);



  const scoreboardWhite = whiteShortName || displayWhiteTeam;

  const scoreboardBlue = blueShortName || displayBlueTeam;



  const handleEndInning = () => setIsConfirmVisible(true);



  useEffect(() => {

    if (isPenaltyRoundComplete) {

      setIsConfirmVisible(true);

    }

  }, [isPenaltyRoundComplete]);

  useEffect(() => {
    if (showQuarterConfirmation) {
      setIsConfirmVisible(true);
      setShowQuarterConfirmation(false);
    }
  }, [showQuarterConfirmation, setShowQuarterConfirmation]);



  const handleConfirmEndQuarter = () => {

    setIsConfirmVisible(false);



    if (penaltyPhase) {

      setIsPenaltyRoundComplete(false);

      setIsResultVisible(true);

      return;

    }



    if (currentQuarter === 4) {

      if (scoreA === scoreB) {

        setIsPenaltySelectionVisible(true);

      }

    } else {

      endQuarter();

    }

  };



  const handleForceEndMatch = () => {

    setIsConfirmVisible(false);

    setIsResultVisible(true);

  };

  const handleToggleFullscreen = async () => {
    if (typeof document === 'undefined') return;

    try {
      if (!document.fullscreenElement) {
        const docEl = document.documentElement;
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch (err) {
      console.warn('Error toggling fullscreen:', err);
    }
  };




  const baseLayout = theme.layout.header;
  const layout = isMobileMatchScreen
    ? {
      ...baseLayout,
      height: Math.min(baseLayout.height, Math.max(58, viewportHeight * 0.18)),
      scoreboardWidth: Math.min(baseLayout.scoreboardWidth, 120),
      scoreboardRowHeight: Math.min(baseLayout.scoreboardRowHeight, 15),
      scoreboardHeaderWidth: Math.min(baseLayout.scoreboardHeaderWidth, 40),
      hudContainerHeight: Math.min(baseLayout.hudContainerHeight, 52),
      hudTimeMinWidth: Math.min(baseLayout.hudTimeMinWidth, 55),
      hudTimeFontSize: Math.min(baseLayout.hudTimeFontSize, 11),
    }
    : baseLayout;
  const mobileHudButtonSize = Math.max(
    isIosMatchScreen ? 22 : 24,
    Math.min(isIosMatchScreen ? 22 : 24, layout.hudContainerHeight * 0.58),
  );
  const mobileHudButtonStyle = isMobileMatchScreen
    ? {
      width: mobileHudButtonSize,
      height: mobileHudButtonSize,
      minHeight: mobileHudButtonSize,
      paddingHorizontal: 0,
      paddingVertical: 0,
      borderRadius: theme.radius.sm,
    }
    : undefined;
  const mobileHudIconSize = isMobileMatchScreen
    ? Math.max(
      isIosMatchScreen ? 11 : 12,
      mobileHudButtonSize * (isIosMatchScreen ? 0.44 : 0.46),
    )
    : undefined;

  const colors = theme.colors.matchScreen.scoreboard;

  const weights = theme.typography.weights;

  const sizes = theme.typography.sizes;



  return (

    <View style={{

      flexDirection: 'row',
      borderBottomWidth: theme.layout.borderWidth,
      borderBottomColor: theme.colors.black,
      height: layout.height,

      width: '100%',

      backgroundColor: theme.colors.secondary,

      alignItems: 'center',

      paddingLeft: isMobileMatchScreen
        ? safeAreaInsets.left + theme.spacing.xs
        : theme.spacing.md,
      paddingRight: isMobileMatchScreen
        ? (isIosMatchScreen ? 0 : safeAreaInsets.right) + theme.spacing.xs
        : theme.spacing.md,

    } as ViewStyle}>

      <View style={{ flex: 3.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } as ViewStyle}>

        <View style={{ width: layout.scoreboardWidth, justifyContent: 'center' } as ViewStyle}>



          <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: theme.radius.sm, overflow: 'hidden', backgroundColor: colors.bg } as ViewStyle}>

            <View style={{ flexDirection: 'row', backgroundColor: colors.headerBg, borderBottomWidth: 1, borderColor: colors.border, height: layout.scoreboardRowHeight, alignItems: 'center' } as ViewStyle}>

              <Text style={{ width: layout.scoreboardHeaderWidth, color: colors.headerText, fontSize: sizes.tableCell, fontWeight: weights.bold, paddingLeft: theme.spacing.sm } as TextStyle}>Quarter</Text>

              {[1, 2, 3, 4].map(q => (

                <Text key={q} style={{ flex: 1, color: colors.text, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border } as TextStyle}>{q}</Text>

              ))}

              <Text style={{ flex: 2, color: colors.text, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border } as TextStyle}>Total</Text>

            </View>



            <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border, height: layout.scoreboardRowHeight, alignItems: 'center' } as ViewStyle}>

              <Text numberOfLines={1} style={{ width: layout.scoreboardHeaderWidth, color: colors.text, fontSize: sizes.tableCell, fontWeight: weights.heavy, paddingLeft: theme.spacing.sm } as TextStyle}>{scoreboardWhite}</Text>

              {[1, 2, 3, 4].map(q => (

                <Text key={q} style={{ flex: 1, color: colors.text, fontSize: sizes.tableCell, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border } as TextStyle}>{getQuarterScore('left', q)}</Text>

              ))}

              <Text style={{ flex: 2, color: colors.text, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border } as TextStyle}>{scoreA}</Text>

            </View>



            <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border, height: layout.scoreboardRowHeight, alignItems: 'center' } as ViewStyle}>

              <Text numberOfLines={1} style={{ width: layout.scoreboardHeaderWidth, color: colors.text, fontSize: sizes.tableCell, fontWeight: weights.heavy, paddingLeft: theme.spacing.sm } as TextStyle}>{scoreboardBlue}</Text>

              {[1, 2, 3, 4].map(q => (

                <Text key={q} style={{ flex: 1, color: colors.text, fontSize: sizes.tableCell, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border } as TextStyle}>{getQuarterScore('right', q)}</Text>

              ))}

              <Text style={{ flex: 2, color: colors.text, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border } as TextStyle}>{scoreB}</Text>

            </View>

          </View>

        </View>



        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 } as ViewStyle}>

          <Text numberOfLines={1} style={{ fontSize: sizes.body, fontWeight: weights.heavy, color: theme.colors.black, textAlign: 'center' } as TextStyle}>{displayWhiteTeam}</Text>

          <Text style={{ fontSize: sizes.tableCell, color: theme.colors.black, fontWeight: weights.bold, marginTop: 1, letterSpacing: 0.5 } as TextStyle}>WHITE</Text>

        </View>

      </View>



      <View style={{ flex: 3, height: '100%', justifyContent: 'center', alignItems: 'center', paddingHorizontal: theme.spacing.sm } as ViewStyle}>

        <View style={{ flexDirection: 'row', height: layout.hudContainerHeight, width: '100%', borderRadius: theme.radius.sm, overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.black } as ViewStyle}>

          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.secondary } as ViewStyle}>

            <Text style={{ fontSize: sizes.scoreHUD, fontWeight: weights.heavy, color: theme.colors.black } as TextStyle}>{scoreA}</Text>

          </View>



          <View style={{ flex: 2.2, backgroundColor: theme.colors.secondary, borderLeftWidth: theme.layout.borderWidth, borderRightWidth: theme.layout.borderWidth, borderColor: theme.colors.black, justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: layout.hudCenterGap, paddingVertical: theme.spacing.xs } as ViewStyle}>

            <View style={{
              paddingHorizontal: isMobileMatchScreen ? theme.spacing.xs : theme.spacing.sm + 4,
              paddingVertical: 2,
              borderRadius: theme.radius.sm,
              borderWidth: 1,
              borderColor: theme.colors.black,
              maxWidth: '96%',
            } as ViewStyle}>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit={isMobileMatchScreen}
                minimumFontScale={0.65}
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: isMobileMatchScreen && penaltyPhase ? 9 : sizes.miniLabel,
                  fontWeight: weights.heavy,
                  textAlign: 'center',
                } as TextStyle}
              >

                {penaltyPhase ? "PENALTY SHOOTOUT" : `Quarter ${currentQuarter}`}

              </Text>

            </View>



            <View style={{ flexDirection: 'row', gap: layout.hudCenterGap + 2, alignItems: 'center' } as ViewStyle}>

              <IconButton
                icon={({ size, color }) => (
                  <Ionicons
                    name="document-text-outline"
                    size={mobileHudIconSize ?? size}
                    color={color}
                  />
                )}
                iconColor={theme.colors.primary}
                containerColor={theme.colors.surface}
                size={mobileHudIconSize ?? theme.layout.button.smallIconSize}
                onPress={() => setIsLogVisible(true)}
                style={{
                  ...mobileHudButtonStyle,
                  borderWidth: theme.layout.borderWidth,
                  borderColor: theme.colors.primary,
                }}
              />
              <View style={{
                paddingHorizontal: isMobileMatchScreen ? theme.spacing.xs : theme.spacing.sm,
                paddingVertical: theme.spacing.xs,
                justifyContent: 'center',
                alignItems: 'center',
                borderColor: theme.colors.black,
                borderWidth: 1,
                borderRadius: theme.radius.sm,
                minWidth: isMobileMatchScreen
                  ? Math.min(layout.hudTimeMinWidth, 48)
                  : layout.hudTimeMinWidth,
              } as ViewStyle}>

                <Text style={{ color: theme.colors.black, fontWeight: weights.bold, fontSize: layout.hudTimeFontSize } as TextStyle}>{formatTime(secondsElapsed)}</Text>

              </View>

              <IconButton
                icon={({ size, color }) => (
                  <Ionicons
                    name={
                      (timerStatus === 'running'
                        ? 'pause'
                        : timerStatus === 'completed'
                          ? 'checkmark-circle-outline'
                          : 'play') as IoniconName
                    }
                    size={mobileHudIconSize ?? size}
                    color={color}
                  />
                )}
                iconColor={theme.colors.primary}
                containerColor={theme.colors.surface}
                size={mobileHudIconSize ?? theme.layout.button.smallIconSize}
                disabled={
                  timerStatus === 'completed' ||
                  isTimerActionPending ||
                  isLoadingTimer
                }
                onPress={toggleTimer}
                style={{
                  ...mobileHudButtonStyle,
                  borderWidth: theme.layout.borderWidth,
                  borderColor: theme.colors.primary,
                }}
              />
            </View>

          </View>



          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.secondary } as ViewStyle}>

            <Text style={{ fontSize: sizes.scoreHUD, fontWeight: weights.heavy, color: theme.colors.black } as TextStyle}>{scoreB}</Text>

          </View>

        </View>

      </View>



      <View style={{ flex: 3.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } as ViewStyle}>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 } as ViewStyle}>

          <Text numberOfLines={1} style={{ fontSize: sizes.body, fontWeight: weights.heavy, color: theme.colors.black, textAlign: 'center' } as TextStyle}>{displayBlueTeam}</Text>

          <Text style={{ fontSize: sizes.tableCell, color: theme.colors.black, fontWeight: weights.bold, marginTop: 1, letterSpacing: 0.5 } as TextStyle}>BLUE</Text>

        </View>



        {/* End Quarter button scaled comfortably to fill space */}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs } as ViewStyle}>

          <View style={{ width: 100, height: 42, justifyContent: 'center' } as ViewStyle}>

            <PaperButton
              mode="contained"
              buttonColor={theme.colors.primary}
              textColor={theme.colors.surface}
              onPress={handleEndInning}
              maxFontSizeMultiplier={1}
              labelStyle={{ fontSize: sizes.small, marginHorizontal: 0 }}
              contentStyle={{ paddingHorizontal: theme.spacing.xs }}
              style={{
                width: 135,
                height: '100%',
                borderRadius: theme.radius.md,
                transform: [{ translateX: -35 }],
              }}
            >

              End Quarter
            </PaperButton>

          </View>



          {isTabletMatchScreen && (
  <View style={{ height: 42, justifyContent: 'center' } as ViewStyle}>
    <IconButton
      icon={({ size, color }) => (
        <Ionicons name="expand-outline" size={size} color={color} />
      )}
      iconColor={theme.colors.surface}
      containerColor={theme.colors.primary}
      onPress={handleToggleFullscreen}
      style={{
        height: '100%',
        borderRadius: theme.radius.sm,
      }}
    />
  </View>
)}
        </View>


      </View>



      <ViewLogModal isVisible={isLogVisible} onClose={() => setIsLogVisible(false)} />



      <PenaltyPlayerSelectionModal

        isVisible={isPenaltySelectionVisible}

        onClose={() => setIsPenaltySelectionVisible(false)}

        onNext={(lineup: PenaltyLineup) => {

          setPenaltyLineup(lineup);

          setIsPenaltySelectionVisible(false);

          setPenaltyPhase(true);

        }}

        whiteTeamCode={resolvedWhiteTeamCode}

        blueTeamCode={resolvedBlueTeamCode}

        whiteTeamName={displayWhiteTeam}

        blueTeamName={displayBlueTeam}

      />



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

        whiteTeamName={displayWhiteTeam}

        blueTeamName={displayBlueTeam}

        timeString={formatTime(secondsElapsed)}

        penaltyPhase={penaltyPhase}

        onContinuePenalty={() => {

          resetPenaltyOnlyForContinuation();

          setIsConfirmVisible(false);

        }}

      />



      <MatchResultModal

        isVisible={isResultVisible}

        onClose={() => setIsResultVisible(false)}

        scoreA={scoreA}

        scoreB={scoreB}

        whiteTeamName={displayWhiteTeam}
        blueTeamName={displayBlueTeam}
        whiteTeamCode={resolvedWhiteTeamCode}
        blueTeamCode={resolvedBlueTeamCode}
        getQuarterScore={getQuarterScore}

      />

      {/* <ExitConfirmModal
        visible={exitModalVisible}
        onStay={() => setExitModalVisible(false)}
        onExit={() => {
          setExitModalVisible(false);
          router.replace('/matches');
        }}
      /> */}

    </View>

  );

}
