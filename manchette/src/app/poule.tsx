import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';

import { MatchList, useMatchSheet } from '@/components/match';
import { StandingsLegend, StandingsTable } from '@/components/standings';
import { Chips, Empty, ErrorState, Loading, Screen, Segmented, Txt, UpdatedLine } from '@/components/ui';
import { pouleResource } from '@/data/api';
import { usePullToRefresh, useResource } from '@/data/store';
import { entityLabel } from '@/ffvb/entities';
import { niceTitle, shortRound } from '@/ffvb/labels';
import { byDate, currentRoundIndex } from '@/ffvb/team';
import { pouleUrl } from '@/ffvb/urls';
import { space } from '@/theme';
import { openTeam, type PouleTab, refFromParams } from '@/utils/nav';

type Params = {
  saison: string;
  codent: string;
  poule?: string;
  division?: string;
  tour?: string;
  label?: string;
  group?: string;
  tab?: PouleTab;
};

export default function PouleScreen() {
  const params = useLocalSearchParams<Params>();
  const ref = refFromParams(params);
  const res = useResource(ref.codent ? pouleResource(ref) : null);
  const pull = usePullToRefresh(res.refresh);
  const page = res.data;

  const [tab, setTab] = useState<PouleTab | null>(params.tab ?? null);
  const [groupIdx, setGroupIdx] = useState<number | null>(null);
  const [roundIdx, setRoundIdx] = useState<number | null>(null);
  const [detailed, setDetailed] = useState(false);

  const fromParam = page && params.group ? page.groups.findIndex((g) => g.poule === params.group) : -1;
  const gi = groupIdx ?? Math.max(0, fromParam);
  const group = page?.groups[gi];
  const hasStandings = !!group?.standings.length;
  const activeTab: PouleTab = tab ?? (hasStandings || !group ? 'classement' : 'matchs');
  const ri = roundIdx ?? (group ? currentRoundIndex(group) : 0);
  const round = group?.rounds[Math.min(ri, (group?.rounds.length ?? 1) - 1)];

  const rawTitle = params.label || page?.title.replace(/^[A-Z0-9]{3} - /, '') || '';
  const title = niceTitle(rawTitle);
  const { open, sheet } = useMatchSheet(rawTitle);

  const openSource = () => {
    const url = pouleUrl(ref);
    if (Platform.OS === 'web') void Linking.openURL(url);
    else void WebBrowser.openBrowserAsync(url);
  };

  return (
    <Screen {...pull}>
      <Stack.Screen options={{ title: params.poule ? `Poule ${params.poule}` : params.tour ? `Tour ${params.tour}` : 'Poule' }} />
      <View style={{ gap: 2 }}>
        <Txt variant="title2" accessibilityRole="header">
          {title || 'Compétition'}
        </Txt>
        <Txt variant="footnote" tone="secondary">
          {entityLabel(ref.codent)} · Saison {ref.saison}
        </Txt>
      </View>
      <UpdatedLine at={res.at} loading={res.loading} error={res.error} onRefresh={res.refresh} />

      {res.loading && !page ? <Loading /> : null}
      {res.error && !page ? <ErrorState message={res.error} onRetry={res.refresh} /> : null}
      {page && page.groups.length === 0 ? (
        <Empty icon="calendar" title="Rien à afficher pour l'instant" message="Le calendrier de cette poule n'est pas encore publié." />
      ) : null}

      {page && page.groups.length > 1 ? (
        <Chips
          options={page.groups.map((g, i) => ({ value: i, label: niceTitle(g.name ?? `Groupe ${i + 1}`) }))}
          value={gi}
          onChange={(i) => {
            setGroupIdx(i);
            setRoundIdx(null);
          }}
        />
      ) : null}

      {group ? (
        <>
          <Segmented
            options={[
              { value: 'classement', label: 'Classement' },
              { value: 'matchs', label: 'Matchs et résultats' },
            ]}
            value={activeTab}
            onChange={setTab}
          />

          {activeTab === 'classement' ? (
            hasStandings ? (
              <>
                <StandingsTable
                  standings={group.standings}
                  detailed={detailed}
                  onTeamPress={(s) =>
                    openTeam(ref, s.team, { group: group.poule, competition: rawTitle, club: s.club })
                  }
                />
                <Pressable onPress={() => setDetailed(!detailed)} accessibilityRole="button" hitSlop={8}>
                  <Txt variant="footnote" tone="link" weight="600">
                    {detailed ? 'Afficher moins de colonnes' : 'Afficher toutes les colonnes'}
                  </Txt>
                </Pressable>
                <StandingsLegend />
                <Txt variant="caption" tone="tertiary">
                  Touchez une équipe pour voir ses matchs et la suivre.
                </Txt>
              </>
            ) : (
              <Empty icon="ranking" title="Pas de classement" message="Cette phase se joue sans classement (coupe, tournoi ou phase finale)." />
            )
          ) : group.rounds.length ? (
            <>
              {group.rounds.length > 1 ? (
                <Chips
                  options={group.rounds.map((r, i) => ({ value: i, label: r.name ? shortRound(r.name) : `${i + 1}` }))}
                  value={Math.min(ri, group.rounds.length - 1)}
                  onChange={setRoundIdx}
                />
              ) : null}
              {round ? (
                <>
                  {round.name ? (
                    <Txt variant="headline" style={{ marginBottom: -space.sm }}>
                      {round.name}
                    </Txt>
                  ) : null}
                  <MatchList matches={[...round.matches].sort(byDate)} onPress={open} />
                </>
              ) : null}
            </>
          ) : (
            <Empty icon="calendar" title="Aucun match programmé" />
          )}
        </>
      ) : null}

      {page ? (
        <Pressable onPress={openSource} accessibilityRole="link" hitSlop={8}>
          <Txt variant="footnote" tone="link">
            Voir cette page sur le site de la FFVB
          </Txt>
        </Pressable>
      ) : null}
      {sheet}
    </Screen>
  );
}
