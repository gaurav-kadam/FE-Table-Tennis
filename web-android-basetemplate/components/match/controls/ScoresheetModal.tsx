import React, { useEffect, useState } from 'react';
import { View, Modal, Platform } from 'react-native';
import { Text, useTheme, ActivityIndicator, Button, IconButton } from 'react-native-paper';
import { WebView } from 'react-native-webview';

import matchService from '@/services/match/match.service';
import { generateScoresheetHtml } from '@/components/match/controls/scoresheetHtmlBuilder';
import { generateMatchWorkbook, saveWorkbook, type ScoresheetJsonPayload } from './excelUtils';

interface ScoresheetModalProps {
  visible: boolean;
  matchCode: string | null;
  onClose: () => void;
}

export default function ScoresheetModal({ visible, matchCode, onClose }: ScoresheetModalProps) {
  const theme = useTheme();
  const [loading, setLoading] = useState<boolean>(true);
  const [scoresheet, setScoresheet] = useState<{ matchCode: string; data: ScoresheetJsonPayload; html: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const current = scoresheet?.matchCode === matchCode ? scoresheet : null;

  useEffect(() => {
    setScoresheet(null);
    setError(null);
    setDownloadError(false);
    if (!visible || !matchCode) return;

    let active = true;
    setLoading(true);
    matchService.getScoresheetData(matchCode)
      .then((response) => {
        if (!active) return;
        const data: ScoresheetJsonPayload = response?.data ?? response;
        setScoresheet({ matchCode, data, html: generateScoresheetHtml(data) });
      })
      .catch(() => {
        if (active) setError('Failed to load scoresheet data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [visible, matchCode]);

  const download = async () => {
    if (!current || downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const { meta, rosters, formattedLogs, rawLogs } = current.data;
      const workbook = generateMatchWorkbook(
        formattedLogs, rosters?.whitePlayers, rosters?.bluePlayers,
        meta.whiteTeamName, meta.blueTeamName, meta, rawLogs,
      );
      const filename = `Waterpolo_${current.matchCode.replace(/[^a-zA-Z0-9_-]/g, '_')}.xlsx`;
      await saveWorkbook(workbook, filename);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: 12, paddingTop: Platform.OS === 'ios' ? 44 : 8, paddingBottom: 8,
        }}>
          <IconButton icon="arrow-left" accessibilityLabel="Close scoresheet" onPress={onClose} />
          <Button mode="contained" icon="download" onPress={download}
            loading={downloading} disabled={!current || loading || downloading}>
            Download Excel
          </Button>
        </View>
        {downloadError && (
          <Text style={{ color: theme.colors.error, paddingHorizontal: 16 }}>Could not download the scoresheet.</Text>
        )}
        <View style={{ flex: 1 }}>
          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" />
              <Text style={{ marginTop: 10 }}>Fetching Scoresheet...</Text>
            </View>
          ) : error ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: theme.colors.error }}>{error}</Text>
            </View>
          ) : current ? (
            <View style={{ flex: 1, width: '100%', height: '100%' }}>
              {Platform.OS === 'web' ? (
                <iframe
                  srcDoc={current.html}
                  sandbox=""
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    overflowX: 'auto',
                    overflowY: 'hidden',
                  }}
                  title="Official Match Scoresheet"
                />
              ) : (
                <WebView
                  originWhitelist={['*']}
                  source={{ html: current.html }}
                  javaScriptEnabled={false}
                  style={{ flex: 1, width: '100%', height: '100%' }}
                  scalesPageToFit={false}
                  scrollEnabled={true}
                  nestedScrollEnabled={true}
                  showsHorizontalScrollIndicator={true}
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                />
              )}
            </View>
          ) : null}
        </View>

      </View>
    </Modal>
  );
}
