import React, { useCallback, useEffect } from 'react';
import { Platform, StatusBar, View } from 'react-native';
import { Text } from 'react-native-paper';
import * as NavigationBar from 'expo-navigation-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import TableTennisLiveScreen from '@/components/match/table-tennis/TableTennisLiveScreen';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';

export default function MatchScreen() {
  const params = useLocalSearchParams<{ matchId?: string }>();
  const matchId = Number(params.matchId);
  const validMatchId = Number.isSafeInteger(matchId) && matchId > 0;
  useFocusEffect(useCallback(() => {
    if (Platform.OS === 'web') return undefined;
    StatusBar.setHidden(true, 'fade');
    if (Platform.OS === 'android') {
      NavigationBar.setBehaviorAsync('overlay-swipe').catch(() => undefined);
      NavigationBar.setVisibilityAsync('hidden').catch(() => undefined);
    }
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => undefined);
    return () => {
      StatusBar.setHidden(false, 'fade');
      if (Platform.OS === 'android') NavigationBar.setVisibilityAsync('visible').catch(() => undefined);
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => undefined);
    };
  }, []));
  useEffect(() => () => {
    if (typeof document !== 'undefined' && document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }, []);
  return <View style={[commonStyles.flex1, { backgroundColor: tokens.colors.matchScreen.background }]}>
    {validMatchId ? <TableTennisLiveScreen matchId={matchId} /> : <Text style={{ padding: tokens.spacing.lg }}>A valid numeric match ID is required.</Text>}
  </View>;
}
