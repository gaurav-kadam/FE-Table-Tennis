// QuarterConfirmationModal.tsx
import React from 'react';
import { View, Text, Modal, useWindowDimensions } from 'react-native';
import { useTheme } from '../../../theme/themeContext';
import { Button as PaperButton } from 'react-native-paper';
interface QuarterConfirmationModalProps {
  isVisible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onForceEndMatch: () => void; // New callback
  currentQuarter: number;
  scoreA: number;
  scoreB: number;
  whiteTeamName: string;
  blueTeamName: string;
  timeString: string;
  penaltyPhase?: boolean;
  onContinuePenalty?: () => void;
}

export default function QuarterConfirmationModal({
  isVisible,
  onClose,
  onConfirm,
  onForceEndMatch,
  currentQuarter,
  scoreA,
  scoreB,
  whiteTeamName,
  blueTeamName,
  timeString,
  penaltyPhase = false,
  onContinuePenalty,
}: QuarterConfirmationModalProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const isMobile =
    Math.min(width, height) < theme.layout.breakpoints.tablet;
  const modalGap = theme.spacing.sm;
  const panelWidth = Math.min(
    Math.max(width - theme.spacing.lg * 2, 280),
    isMobile ? 520 : 420,
  );
  const panelText = '#0f172a';
  const mutedText = '#64748b';
  const panelBorder = '#dbe3ee';

  const isTie = scoreA === scoreB;

  const getWinnerString = () => {
    if (scoreA > scoreB) return `${whiteTeamName} (WHITE) Wins!`;
    if (scoreB > scoreA) return `${blueTeamName} (BLUE) Wins!`;
    return "Match is a Draw!";
  };

  return (
    <Modal transparent visible={isVisible} animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.colors.overlay || 'rgba(15, 23, 42, 0.75)', justifyContent: 'center', alignItems: 'center', padding: isMobile ? theme.spacing.sm : theme.spacing.lg }}>
        <View style={{ width: panelWidth }}>
          <View
            style={{
              width: '100%',
              backgroundColor: '#ffffff',
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
              elevation: 8,
              shadowColor: '#000000',
              shadowOpacity: 0.18,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 5 },
            }}
          >
            <View style={{ alignItems: 'center', width: '100%' }}>

              <Text style={{ color: '#ef4444', fontSize: theme.typography.sizes.badge, fontWeight: theme.typography.weights.heavy as any, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: theme.spacing.xs }}>
                {penaltyPhase ? "Penalty Round Concluded" : isTie && currentQuarter === 4 ? "Tie Match Detected" : "End Quarter Confirmation"}
              </Text>

              <Text style={{ color: panelText, fontSize: theme.typography.sizes.h3, fontWeight: theme.typography.weights.bold as any, textAlign: 'center', marginBottom: theme.spacing.lg }}>
                {penaltyPhase
                  ? (isTie ? "Score is equal. Do you want to continue penalty shootout?" : `Penalty Round Complete.\nResult: ${getWinnerString()}`)
                  : (isTie && currentQuarter === 4 ? "Score is equal. Do you want to start penalty?" : `Are you sure you want to end Quarter ${currentQuarter}?`)
                }
              </Text>

              {/* Score Display Area */}
              <View style={{ backgroundColor: '#f8fafc', width: '100%', borderRadius: theme.radius.sm, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.md, borderWidth: 1, borderColor: panelBorder, marginBottom: theme.spacing.lg, alignItems: 'center' }}>
                <Text style={{ color: mutedText, fontSize: theme.typography.sizes.caption, fontWeight: theme.typography.weights.medium as any, marginBottom: theme.spacing.sm }}>
                  TOTAL SCORE
                </Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text numberOfLines={1} style={{ color: panelText, fontSize: theme.typography.sizes.small, fontWeight: '700', textAlign: 'center' }}>{whiteTeamName}</Text>
                    <Text style={{ color: mutedText, fontSize: theme.typography.sizes.miniLabel, fontWeight: '600', marginTop: 2 }}>WHITE</Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.sm }}>
                    <Text style={{ fontSize: theme.typography.sizes.h1, fontWeight: '700', color: panelText }}>{scoreA}</Text>
                    <Text style={{ fontSize: theme.typography.sizes.h2, fontWeight: '700', color: theme.colors.border, marginHorizontal: theme.spacing.sm }}>—</Text>
                    <Text style={{ fontSize: theme.typography.sizes.h1, fontWeight: '700', color: panelText }}>{scoreB}</Text>
                  </View>

                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text numberOfLines={1} style={{ color: panelText, fontSize: theme.typography.sizes.small, fontWeight: '700', textAlign: 'center' }}>{blueTeamName}</Text>
                    <Text style={{ color: mutedText, fontSize: theme.typography.sizes.miniLabel, fontWeight: '600', marginTop: 2 }}>BLUE</Text>
                  </View>
                </View>
              </View>

              {/* Layout Button Selection Blocks */}
              <View style={{ flexDirection: 'column', gap: modalGap, width: '100%' }}>
                <View style={{ flexDirection: 'row', gap: modalGap, width: '100%' }}>
                  {penaltyPhase && isTie ? (
                    <>
                      <PaperButton
                        mode="outlined"
                        onPress={onClose}
                        style={{ flex: 1, borderRadius: theme.radius.md }}
                      >
                        No
                      </PaperButton>
                      <PaperButton
                        mode="contained"
                        onPress={onContinuePenalty}
                        style={{ flex: 1, borderRadius: theme.radius.md }}
                      >
                        Yes
                      </PaperButton>                    </>
                  ) : penaltyPhase && !isTie ? (
                    <PaperButton
                      mode="contained"
                      onPress={onConfirm}
                      style={{ flex: 1, borderRadius: theme.radius.md }}
                    >
                      Close and Show Results
                    </PaperButton>) : (
                    <>
                      <PaperButton
                        mode="outlined"
                        onPress={onClose}
                        style={{ flex: 1, borderRadius: theme.radius.md }}
                      >
                        {(currentQuarter === 4 && isTie) ? "No" : "Cancel"}
                      </PaperButton>
                      <PaperButton
                        mode="contained"
                        onPress={onConfirm}
                        style={{ flex: 1, borderRadius: theme.radius.md }}
                      >
                        {(currentQuarter === 4 && isTie) ? "Yes" : "End Quarter"}
                      </PaperButton>
                    </>
                  )}
                </View>

                {/* Shared "End Match" Escape Button across every variation panel */}
                <PaperButton
                  mode="outlined"
                  onPress={onForceEndMatch}
                  style={{ flex: 1, borderRadius: theme.radius.md }}
                >
                  End Match
                </PaperButton>

              </View>

            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
