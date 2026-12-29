import { Animated, Platform, ScrollView, View } from 'react-native';

export default function Content({ children, marginLeft, theme }: any) {
  return (
    <Animated.View style={{ flex: 1, marginLeft, backgroundColor: theme.colors.background }}>
      <View pointerEvents="none" style={{ position: 'absolute', top: -120, right: -80, width: 360, height: 360, borderRadius: 180, backgroundColor: theme.isDark ? 'rgba(91,140,255,0.12)' : 'rgba(91,140,255,0.15)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', bottom: -140, left: 40, width: 320, height: 320, borderRadius: 160, backgroundColor: theme.isDark ? 'rgba(55,214,194,0.08)' : 'rgba(55,214,194,0.13)' }} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: Platform.OS === 'web' ? theme.spacing.lg : theme.spacing.md,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.spacing.xl,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
}
