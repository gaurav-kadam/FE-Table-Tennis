// PenaltyShootoutOverlay.tsx
import React, { useState, useEffect } from 'react';
import { Alert, View, Pressable, Text, useWindowDimensions } from 'react-native';
import {Button} from 'react-native-paper';
import { useTheme } from '@/theme/themeContext';
import { useMatch } from '../layout/MatchContext';

type PenaltyResult = 'goal' | 'save' | 'bar';
type PenaltyAttempt = {
  result: PenaltyResult;
  targetCell: number;
};

export default function PenaltyShootoutOverlay({ side }: { side: 'left' | 'right' }) {
  const theme = useTheme();
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const isCompact = Math.min(viewportWidth, viewportHeight) < theme.layout.breakpoints.tablet;
  const { addPenaltyLog, penaltyLineup, currentPenaltyIndex } = useMatch();
  
  const [selectedResult, setSelectedResult] = useState<PenaltyResult | null>(null);
  const [activeRound, setActiveRound] = useState(0);
  const [attempts, setAttempts] = useState<(PenaltyAttempt | null)[]>([null, null, null, null, null]);

  const shooters = side === 'left' ? penaltyLineup?.whiteShooters : penaltyLineup?.blueShooters;

  // Wipes out selected dots visually back to gray when sudden death continuation is executed
  useEffect(() => {
    if (currentPenaltyIndex === 0) {
      setAttempts([null, null, null, null, null]);
      setActiveRound(0);
      setSelectedResult(null);
    }
  }, [currentPenaltyIndex]);

  const isGoalArea = (index: number) => {
    const row = Math.floor(index / 5);
    const col = index % 5;
    return row > 0 && col > 0 && col < 4;
  };

  const getCellBackgroundColor = (index: number) => {

    // 1. If this round has a completed attempt, show the dark/light locked colors 
    const attempt = attempts[activeRound];
    if (attempt) {
      const selected = attempt.targetCell === index;
      if (attempt.result === 'goal' && isGoalArea(index)) return selected ? '#4ebd77' : '#BBF7D0';
      return selected ? '#f05353' : '#FECACA';
    }

    // 2. If a button is clicked but no cell selected yet, show "preview" colors
    if (selectedResult === 'goal') {
      return isGoalArea(index) ? '#BBF7D0' : '#FECACA';
    }
    
    if (selectedResult === 'save' || selectedResult === 'bar') {
      return '#FECACA';
    }

    return '#D1D5DB'; 
  };

  const getCellBorderStyle = (index: number) => {
    const row = Math.floor(index / 5);
    const col = index % 5;
    return {
      borderTopWidth: row === 1 && col >= 1 && col <= 3 ? 8 : 0.5,
      borderLeftWidth: row >= 1 && col === 1 ? 8 : 0.5,
      borderRightWidth: row >= 1 && col === 3 ? 8 : 0.5,
    };
  };

  const handlePenaltyResult = (result: PenaltyResult) => {
    setSelectedResult(result);
  };

  const handleCellPress = (cellIndex: number) => {
    if (activeRound >= 5) {
      Alert.alert('Penalty Complete', 'All 5 attempts for this side are recorded.');
      return;
    }

    if (!selectedResult) {
      Alert.alert('Penalty Shootout', 'Choose Goal, Save, or Bar first');
      return;
    }

    if (selectedResult === 'goal' && !isGoalArea(cellIndex)) {
    return; 
  }

    // Lock the result into local state array immediately to display dark colors
    const updatedAttempts = [...attempts];
    updatedAttempts[activeRound] = { result: selectedResult, targetCell: cellIndex };
    setAttempts(updatedAttempts);
    
    const shooterCap = shooters?.[activeRound] || (activeRound + 1).toString();
    addPenaltyLog?.(selectedResult, side, cellIndex, shooterCap);
    
    
    setSelectedResult(null);
  };

  return (
    <View style={{
      flex: 1,
      paddingHorizontal: isCompact ? 8 : 20,
      paddingVertical: isCompact ? 6 : 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#8be0f5',
    }}>
      <View style={{
        flex: 1,
        width: '82%',
        maxWidth: 520,
        maxHeight: '60%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignContent: 'flex-start',
        borderWidth: 6,
        borderColor: '#1E293B',
        borderRadius: 6,
        overflow: 'hidden'
      }}>
        {[...Array(15)].map((_, i) => (
          <Pressable
            key={i}
            style={[
              {
                width: '20%',
                height: '33.333%',
                borderWidth: 0.5,
                borderColor: 'rgba(0, 0, 0, 0.4)',
              },
              getCellBorderStyle(i),
              { backgroundColor: getCellBackgroundColor(i) }
            ]}
            onPress={() => handleCellPress(i)}
          />
        ))}
      </View>

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        gap: isCompact ? 8 : 20,
        marginVertical: isCompact ? 6 : 16,
      }}>
        {(['goal', 'save', 'bar'] as const).map((res) => (
          <Button
            key={res}
            mode="contained"
            compact
            buttonColor={theme.colors.primary}
            textColor={theme.colors.surface}
            onPress={() => handlePenaltyResult(res)}
            style={{
              borderRadius: theme.radius.md,
              flex: 1,
              maxWidth: isCompact ? 60 : 80,
            }}
          >
            {res.charAt(0).toUpperCase() + res.slice(1)}
          </Button>
        ))}
      </View>

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        gap: isCompact ? 6 : 15,
      }}>
        {attempts.map((attempt, index) => {
          let bgColor = index === activeRound ? '#FFFFFF' : '#dbdcdf';
          if (attempt?.result === 'goal') bgColor = '#4CAF50';
          if (attempt?.result === 'save' || attempt?.result === 'bar') bgColor = '#F44336';

          return (
            <Pressable
              key={index}
              onPress={() => setActiveRound(index)}
              style={{
                width: isCompact ? 40 : 60,
                flexShrink: 1,
                minWidth: 0,
                aspectRatio: 1,
                borderRadius: 30,
                borderWidth: 1,
                borderColor: '#000',
                backgroundColor: bgColor,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontWeight: 'bold', fontSize: isCompact ? 13 : 16 }}>
                {shooters?.[index] || index + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
