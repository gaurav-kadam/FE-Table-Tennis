import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, useWindowDimensions, View } from 'react-native';
import { Button } from 'react-native-paper';
import { useTheme } from '../../../theme/themeContext';
import { useMatch } from '../layout/MatchContext';

interface PlayerNoProps {
  side: 'left' | 'right';
}

export default function PlayerNo({ side }: PlayerNoProps) {
  const playerNumbers = [
    '1', '2', '3', '4', '5', '6', '7',
    '8', '9', '10', '11', '12', '13', '14',
  ];

  const theme = useTheme();
  const { width: viewportWidth, height: viewportHeight } =
    useWindowDimensions();

  const [playerColumnHeight, setPlayerColumnHeight] = useState(0);
  const [disabledCooldowns, setDisabledCooldowns] = useState<
    Record<string, number>
  >({});

  const lastTapRef = useRef<Record<string, number>>({});
  const timerRef = useRef<any>(null);

  const isLeft = side === 'left';

  const isMobileMatchScreen =
    Platform.OS !== 'web' &&
    Math.min(viewportWidth, viewportHeight) <
    theme.layout.breakpoints.tablet;

  const playerGap = isMobileMatchScreen
    ? 1
    : theme.layout.playerBadge.stackRowGap;

  const availablePlayerHeight =
    playerColumnHeight || viewportHeight * 0.62;

  const compactButtonSize = Math.max(
    14,
    Math.min(
      theme.layout.playerBadge.buttonSize,
      Math.floor(
        (availablePlayerHeight - playerGap * 13 - theme.spacing.xs) / 14,
      ),
    ),
  );

  const buttonSize = isMobileMatchScreen
    ? compactButtonSize
    : theme.layout.playerBadge.buttonSize;

  const buttonRadius = isMobileMatchScreen
    ? Math.max(
      theme.radius.xs,
      Math.round(
        theme.radius.md *
        (buttonSize / theme.layout.playerBadge.buttonSize),
      ),
    )
    : theme.radius.md;

  const playerFontSize = Math.min(
    theme.typography.sizes.playerNumber,
    Math.max(theme.typography.sizes.tableCell, buttonSize * 0.38),
  );

 const cooldownFontSize = Math.min(
  theme.typography.sizes.cooldownTimer,
  Math.max(theme.typography.sizes.scoreHUD, buttonSize * 0.24),
);

  const {
    selectedPlayer,
    selectPlayer,
    clearSelection,
    addLog,
    permanentlyDisabledPlayers,
    incrementExclusion,
  } = useMatch();

  useEffect(() => {
    const hasActiveCooldowns = Object.keys(disabledCooldowns).length > 0;

    if (hasActiveCooldowns && !timerRef.current) {
      timerRef.current = setInterval(() => {
        setDisabledCooldowns((previousCooldowns) => {
          const updatedCooldowns = { ...previousCooldowns };

          Object.keys(updatedCooldowns).forEach((playerNumber) => {
            if (updatedCooldowns[playerNumber] <= 1) {
              delete updatedCooldowns[playerNumber];
            } else {
              updatedCooldowns[playerNumber] -= 1;
            }
          });

          return updatedCooldowns;
        });
      }, 1000);
    } else if (!hasActiveCooldowns && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (!hasActiveCooldowns && timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [disabledCooldowns]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const handlePlayerPress = (playerNum: string) => {
    if (disabledCooldowns[playerNum] !== undefined) {
      return;
    }

    const now = Date.now();
    const doubleTapDelay = 300;
    const lastTap = lastTapRef.current[playerNum] || 0;

    if (now - lastTap < doubleTapDelay) {
      setDisabledCooldowns((previousCooldowns) => ({
        ...previousCooldowns,
        [playerNum]: 18,
      }));

      incrementExclusion(side, playerNum);
      addLog('Exclusion Foul', side, '---', playerNum);

      if (
        selectedPlayer?.number === playerNum &&
        selectedPlayer?.side === side
      ) {
        clearSelection();
      }

      delete lastTapRef.current[playerNum];
      return;
    }

    lastTapRef.current[playerNum] = now;

    if (
      selectedPlayer?.number === playerNum &&
      selectedPlayer?.side === side
    ) {
      clearSelection();
    } else {
      selectPlayer(playerNum, side);
    }
  };

  return (
    <View
      onLayout={(event) => {
        if (!isMobileMatchScreen) {
          return;
        }

        const measuredHeight = event.nativeEvent.layout.height;

        if (measuredHeight !== playerColumnHeight) {
          setPlayerColumnHeight(measuredHeight);
        }
      }}
      style={{
        width: isMobileMatchScreen
          ? buttonSize + theme.spacing.xs
          : theme.layout.playerBadge.containerWidth,
        height: '100%',
        backgroundColor: theme.colors.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: isMobileMatchScreen ? 'hidden' : 'visible',
      }}
    >
      <View
        style={{
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: playerGap,
        }}
      >
        {playerNumbers.map((item) => {
          const cooldownSeconds = disabledCooldowns[item];
          const disabledReason = permanentlyDisabledPlayers[side][item];
          const permanentlyDisabled = !!disabledReason;

          const isButtonDisabled =
            cooldownSeconds !== undefined || permanentlyDisabled;

          const isCurrentSelected =
            selectedPlayer?.number === item &&
            selectedPlayer?.side === side;

          const backgroundColor = permanentlyDisabled
            ? disabledReason === 'redCard'
              ? '#FDEAEA'
              : '#FFF3E0'
            : isCurrentSelected
              ? theme.colors.primary
              : isLeft
                ? theme.colors.secondary
                : theme.colors.surface;

          const borderColor = permanentlyDisabled
            ? disabledReason === 'redCard'
              ? '#C62828'
              : '#EF6C00'
            : isButtonDisabled
              ? theme.colors.primary
              : theme.colors.primary;

          const textColor = permanentlyDisabled
            ? disabledReason === 'redCard'
              ? '#C62828'
              : '#EF6C00'
            : isCurrentSelected
              ? theme.colors.surface
              : theme.colors.primary;

          const hasCooldown =
            !permanentlyDisabled && cooldownSeconds !== undefined;
const displayedPlayerFontSize = hasCooldown
  ? Math.min(playerFontSize, buttonSize * 0.28)
  : playerFontSize;
          return (
            <View
              key={`${side}-player-${item}`}
              style={{
                width: buttonSize,
                height: buttonSize,
                borderRadius: buttonRadius,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
              }}
            >
              <Button
                mode="outlined"
                compact
                disabled={isButtonDisabled}
                buttonColor={backgroundColor}
                textColor={textColor}
                maxFontSizeMultiplier={1}
                onPress={() => handlePlayerPress(item)}
                contentStyle={{
                  width: buttonSize,
                  minWidth: buttonSize,
                  height: buttonSize,
                  minHeight: buttonSize,
                  justifyContent: 'center',
                  paddingHorizontal: 0,
                  paddingVertical: 0,
alignItems: hasCooldown ? 'flex-start' : 'center',
paddingTop: hasCooldown ? theme.spacing.xs / 2 : 0,
                }}
                labelStyle={{
                  color: textColor,
                  fontSize: displayedPlayerFontSize,
lineHeight: displayedPlayerFontSize,
                  fontWeight: theme.typography.weights.bold as any,
                  textAlign: 'center',
                  marginHorizontal: 0,
                  marginVertical: 0,
                  paddingHorizontal: 0,
                }}
                style={{
                  width: buttonSize,
                  minWidth: buttonSize,
                  height: buttonSize,
                  minHeight: buttonSize,
                  borderRadius: buttonRadius,
                  borderWidth: theme.layout.borderWidth,
                  borderColor,
                  opacity: theme.layout.playerBadge.activeOpacity,
                }}
              >
                {item}
              </Button>

              {hasCooldown && (
                <Text
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
bottom: theme.spacing.xs / 2,
                    color: textColor,
                    fontSize: cooldownFontSize,
                    lineHeight: cooldownFontSize,
                    fontWeight: theme.typography.weights.medium as any,
                    textAlign: 'center',
                  }}
                >
                  {cooldownSeconds}s
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}