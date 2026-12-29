import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Surface, useTheme } from 'react-native-paper';
import CreateMatchForm from '@/components/elements/CreateMatchModal';
import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import matchService from '@/services/match/match.service';
import officialService from '@/services/official/official.service';
import playerService from '@/services/player/player.service';
import tournamentService from '@/services/tournament/tournamment.service';

const unwrap = (response: any) => response?.data ?? response;

export default function CreateMatchScreen() {
  const theme = useTheme();
  const { tournament_code } = useLocalSearchParams<{ tournament_code?: string }>();
  const [players, setPlayers] = useState<any[]>([]);
  const [officials, setOfficials] = useState<any[]>([]);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const [playerResponse, tournamentResponse, officialResponse] = await Promise.all([
          playerService.getPlayers({ page: 1, page_size: 100, is_active: true }),
          tournamentService.getTournaments({ page: 1, page_size: 100, is_active: true }),
          officialService.getOfficials({ page: 1, page_size: 100, is_active: true }),
        ]);
        if (!active) return;
        setPlayers(Array.isArray(unwrap(playerResponse)?.items) ? unwrap(playerResponse).items : []);
        setTournaments(Array.isArray(unwrap(tournamentResponse)?.items) ? unwrap(tournamentResponse).items : []);
        setOfficials(Array.isArray(unwrap(officialResponse)?.items) ? unwrap(officialResponse).items : []);
      } catch (error: any) {
        if (active) setSaveError(error?.response?.data?.message || 'Failed to load players or tournaments.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const handleSave = async (payload: any) => {
    try {
      await matchService.createMatch(payload);
      router.replace({ pathname: '/matches', params: { created: '1' } });
    } catch (error: any) {
      const details = error?.response?.data?.errors ?? error?.response?.data?.detail;
      setSaveError(Array.isArray(details) ? details.map((item: any) => item.msg ?? item.message ?? String(item)).join('\n') : error?.response?.data?.message || String(details || 'Failed to create match.'));
    }
  };

  if (loading) return <Surface elevation={0} style={[styles.centered, { backgroundColor: theme.colors.surface }]}><AppLoader label="Loading match form…" /></Surface>;
  return <>
    <CreateMatchForm presentation="page" onSave={handleSave} onClose={() => router.replace('/matches')} players={players} officials={officials} tournaments={tournaments} initialData={tournament_code ? { tournament_code } : null} />
    <NotificationModal visible={Boolean(saveError)} type="error" title="Match Setup" message={saveError} onClose={() => setSaveError('')} />
  </>;
}

const styles = StyleSheet.create({ centered: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
