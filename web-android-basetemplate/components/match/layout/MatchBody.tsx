// MatchBody.tsx
import React from 'react';
import { Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MatchSidePanel from '../side-panel/MatchSidePanel';
import PlayerNo from '../side-panel/playerno'; 
import PenaltyShootoutOverlay from '../field/PenaltyShootoutOverlay';
import MatchField from '../field/MatchField';
import { useTheme } from '@/theme/themeContext';
import { useMatch } from '../layout/MatchContext';

export default function MatchBody() {
  const { penaltyPhase, setOpenPopupSide } = useMatch();
  const theme = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const isMobileMatchScreen =
    Platform.OS !== 'web' &&
    Math.min(viewportWidth, viewportHeight) < theme.layout.breakpoints.tablet;
  const isIosMatchScreen = isMobileMatchScreen && Platform.OS === 'ios';

  const innerPadding = isMobileMatchScreen ? 4 : 8;

  return (
    <Pressable
      style={{
        flex: 1,
      }}
      onPress={() => {
        setOpenPopupSide(null);
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flex: 1,
          width: '100%',
          paddingLeft: isMobileMatchScreen ? safeAreaInsets.left : 0,
          paddingRight: isMobileMatchScreen
            ? (isIosMatchScreen ? 0 : safeAreaInsets.right)
            : 0,
          paddingBottom: isMobileMatchScreen ? safeAreaInsets.bottom : 0,
          backgroundColor: isMobileMatchScreen
            ? theme.colors.secondary
            : undefined,
        }}
      >
        {/* ================================================================= */}
        {/* LEFT COLUMN SYSTEM (TEAM A) */}
        {/* ================================================================= */}
        <View
          style={{
            flex: 1,
            flexDirection: 'column',
          }}
        >
          <View style={{ flex: 1, flexDirection: 'row' }}>
            {!penaltyPhase && (
              <>
                <PlayerNo side="left" />
                <MatchSidePanel side="left" />
              </>
            )}

            {/* Inner edge field space */}
            <View
              style={{
                flex: 1,
                paddingTop: innerPadding,
                paddingBottom: innerPadding,
                paddingLeft: innerPadding,
                paddingRight: 0,
                backgroundColor: theme.colors.textSecondary,
              }}
            >
              <View
                style={{
                  flex: 1,
                  borderTopWidth: 2,
                  borderBottomWidth: 2,
                  borderLeftWidth: 2,
                  borderRightWidth: 0,
                  borderColor: '#00000030',
                  borderTopLeftRadius: 8,
                  borderBottomLeftRadius: 8,
                  overflow: 'hidden',
                }}
              >
                {penaltyPhase ? (
                  <PenaltyShootoutOverlay side="left" />
                ) : (
                  <MatchField side="left" />
                )}
              </View>
            </View>
          </View>
        </View>

        {/* SEPARATOR */}
        <View
          style={{
            width: 1,
            alignSelf: 'stretch',
            backgroundColor: isMobileMatchScreen
              ? theme.colors.textSecondary
              : '#FFFFFF30',
            marginHorizontal: 0,
          }}
        />

        {/* ================================================================= */}
        {/* RIGHT COLUMN SYSTEM (TEAM B) */}
        {/* ================================================================= */}
        <View
          style={{
            flex: 1,
            flexDirection: 'column',
          }}
        >
          <View style={{ flex: 1, flexDirection: 'row' }}>
            {/* Inner edge field space */}
            <View
              style={{
                flex: 1,
                paddingTop: innerPadding,
                paddingBottom: innerPadding,
                paddingLeft: 0,
                paddingRight: innerPadding,
                backgroundColor: theme.colors.textSecondary,
              }}
            >
              <View
                style={{
                  flex: 1,
                  borderTopWidth: 2,
                  borderBottomWidth: 2,
                  borderLeftWidth: 0,
                  borderRightWidth: 2,
                  borderColor: '#00000030',
                  borderTopRightRadius: 8,
                  borderBottomRightRadius: 8,
                  overflow: 'hidden',
                }}
              >
                {penaltyPhase ? (
                  <PenaltyShootoutOverlay side="right" />
                ) : (
                  <MatchField side="right" />
                )}
              </View>
            </View>

            {!penaltyPhase && (
              <>
                <MatchSidePanel side="right" />
                <PlayerNo side="right" />
              </>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
}
