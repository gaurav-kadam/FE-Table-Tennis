import React, { useState, ComponentProps } from 'react';
import {
  View,
  Alert,
  Platform,
  useWindowDimensions,
  TextStyle,
} from 'react-native';
import { Button as PaperButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme/themeContext';
import ActionPopupCard from './ActionPopupCard';
import { useMatch } from '../layout/MatchContext';

interface MatchSidePanelProps {
  side: 'left' | 'right';
}

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export default function MatchSidePanel({ side }: MatchSidePanelProps) {
  const theme = useTheme();
  const { width: viewportWidth, height: viewportHeight } =
    useWindowDimensions();

  const { selectedPlayer, openPopupSide, setOpenPopupSide } = useMatch();
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const actions = [
    { label: 'Goals', icon: 'football-outline' },
    { label: 'Shots', icon: 'aperture-outline' },
    { label: 'Fouls', icon: 'alert-circle-outline' },
    { label: 'Penalty', icon: 'warning-outline' },
    { label: 'Card', icon: 'people-outline' },
    { label: 'Other', icon: 'ellipsis-horizontal-outline' },
    { label: 'Coach', icon: 'person-circle-outline' },
  ] as const;

  const isLeft = side === 'left';

  const isMobileMatchScreen =
    Platform.OS !== 'web' &&
    Math.min(viewportWidth, viewportHeight) < theme.layout.breakpoints.tablet;

  const panelWidth = theme.layout.sidePanelWidth;
  const buttonWidth = theme.layout.actionButtonWidth;
  const buttonHeight = isMobileMatchScreen
    ? theme.layout.button.smallMinHeight
    : theme.layout.actionButtonHeight;

  const actionButtonIconSize = isMobileMatchScreen
    ? theme.layout.button.smallIconSize
    : theme.layout.button.mediumIconSize;

  const actionButtonTextSize = isMobileMatchScreen
    ? theme.typography.sizes.small
    : theme.typography.sizes.tableText;

  const actionButtonFontWeight =
    theme.typography.weights.bold as TextStyle['fontWeight'];

  const actionButtonGap = isMobileMatchScreen
    ? theme.spacing.xs
    : theme.layout.button.contentGap;

  const actionButtonVerticalGap = theme.spacing.sm;

  const handleActionPress = (actionLabel: string) => {
    if (
      actionLabel !== 'Coach' &&
      (!selectedPlayer || selectedPlayer.side !== side)
    ) {
      Alert.alert(
        'Selection Required',
        `Please select a player from Team ${isLeft ? 'A' : 'B'} before tracking an action.`,
      );
      return;
    }

    if (selectedAction === actionLabel && openPopupSide === side) {
      setSelectedAction(null);
      setOpenPopupSide(null);
      return;
    }

    setSelectedAction(actionLabel);
    setOpenPopupSide(side);
  };

  return (
    <View
      style={{
        flex: theme.layout.flexFull,
        width: panelWidth,
        maxWidth: panelWidth,
        position: 'relative',
        overflow: 'visible',
        zIndex: 10,
        elevation:
          theme.shadow.medium.elevation * theme.layout.elevationMultiplier,
      }}
    >
      <View
        style={{
          flex: theme.layout.flexFull,
          backgroundColor: theme.colors.secondary,
          justifyContent: 'center',
          alignItems: 'center',
          gap: actionButtonVerticalGap,
          overflow: 'visible',
        }}
      >
        {actions.map((action) => (
          <PaperButton
            key={`${side}-${action.label}`}
            mode="outlined"
            compact
            onPress={() => handleActionPress(action.label)}
            textColor={theme.colors.primary}
            icon={({ color }) => (
              <Ionicons
                name={action.icon as IoniconName}
                size={actionButtonIconSize}
                color={color}
              />
            )}
            labelStyle={{
              fontSize: actionButtonTextSize,
              fontWeight: actionButtonFontWeight,
              marginVertical: 0,
              marginHorizontal: 0,
              letterSpacing: theme.typography.letterSpacing.normal,
            }}
            contentStyle={{
              height: buttonHeight,
              alignItems: 'center',
              justifyContent: 'center',
              columnGap: actionButtonGap,
            }}
            style={{
              width: buttonWidth,
              height: buttonHeight,
              borderRadius: theme.radius.md,
              borderWidth: theme.layout.borderWidth,
              borderColor: theme.colors.primary,
              backgroundColor: theme.colors.surface,
            }}
          >
            {action.label}
          </PaperButton>
        ))}
      </View>

      <ActionPopupCard
        selectedAction={openPopupSide === side ? selectedAction : null}
        onClose={() => {
          setSelectedAction(null);
          setOpenPopupSide(null);
        }}
        side={side}
      />
    </View>
  );
}