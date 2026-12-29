import React from 'react';
import { ScrollView, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';
import type { KnockoutRound, KnockoutSide } from './types';

type KnockoutSectionProps = {
  knockoutRounds: KnockoutRound[];
  renderKnockoutSelect: (
    slotIndex: number,
    roundIndex: number,
    matchIndex: number,
    side: KnockoutSide,
    placeholder: string,
  ) => React.ReactNode;
};

export default function KnockoutSection({
  knockoutRounds,
  renderKnockoutSelect,
}: KnockoutSectionProps) {
  const theme = useTheme();

  return (
    <Surface
      elevation={0}
      style={{
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        borderRadius: tokens.radius.md,
        backgroundColor: theme.colors.surface,
        overflow: 'visible',
      }}
    >
      <View style={{ padding: tokens.spacing.md, backgroundColor: theme.colors.surfaceVariant }}>
        <Text variant="titleSmall">Knockout Qualification</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          Qualifier placeholders will be replaced from group standings later.
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.lg, padding: tokens.spacing.md }}>
          {knockoutRounds.map((round, roundIndex) => (
            <View key={round.name} style={{ minWidth: 260, gap: tokens.spacing.md, justifyContent: 'center' }}>
              <Text variant="titleSmall" style={{ textAlign: 'center', fontWeight: 'bold' }}>
                {round.name.toUpperCase()}
              </Text>
              <View style={{ gap: tokens.spacing.md }}>
                {round.matches.map((match) => {
                  const isWinnerRound = round.name === 'Winner';
                  return (
                    <Surface
                      key={`${round.name}-${match.matchIndex}`}
                      elevation={1}
                      style={{
                        borderWidth: 1,
                        borderColor: theme.colors.outlineVariant,
                        borderRadius: tokens.radius.md,
                        backgroundColor: theme.colors.surface,
                        padding: tokens.spacing.sm,
                        gap: tokens.spacing.xs,
                        position: 'relative',
                        alignSelf: 'flex-start',
                        minWidth: 240,
                      }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                          {isWinnerRound ? 'CHAMPION' : `Match ${match.matchIndex + 1}`}
                        </Text>
                      </View>

                      {renderKnockoutSelect(
                        match.slotA,
                        roundIndex,
                        match.matchIndex,
                        'A',
                        isWinnerRound ? 'Select champion' : 'Select Team 1',
                      )}

                      {!isWinnerRound && (
                        <>
                          <View style={{ alignItems: 'center', marginVertical: 2 }}>
                            <Text variant="labelSmall" style={{ color: '#000000', fontWeight: 'bold', fontSize: 11 }}>VS</Text>
                          </View>
                          {renderKnockoutSelect(
                            match.slotB,
                            roundIndex,
                            match.matchIndex,
                            'B',
                            'Select Team 2',
                          )}
                        </>
                      )}
                    </Surface>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </Surface>
  );
}
