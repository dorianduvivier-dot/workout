import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import { FollowButton } from '@/components/follow';
import { MatchList, OutcomePill, useMatchSheet } from '@/components/match';
import { StandingsLegend, StandingsTable } from '@/components/standings';
import {
  Card,
  Empty,
  ErrorState,
  ListGroup,
  ListRow,
  Loading,
  Screen,
  SectionTitle,
  Segmented,
  Txt,
  UpdatedLine,
} from '@/components/ui';
import { pouleResource } from '@/data/api';
import { usePullToRefresh, useResource } from '@/data/store';
import { entityLabel } from '@/ffvb/entities';
import { niceTitle } from '@/ffvb/labels';
import { awaitingResult, findGroup, results, sameTeam, standingOf, teamMatches, upcoming } from '@/ffvb/team';
import { radius, space, useColors } from '@/theme';
import { ordinal } from '@/utils/format';
import { openClub, openTeam, refFromParams, type TeamTab } from '@/utils/nav';

type Params = {
  saison: string;
  codent: string;
  poule?: string;
  division?: string;
  tour?: string;
  team: string;
  group?: string;
  competition?: string;
  club?: string;
  tab?: TeamTab;
};

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const c = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: c.cardAlt }]}>
      <Txt variant="caption" tone="secondary">
        {label}
      </Txt>
      <Txt variant="title2" weight="800">
        {value}
      </Txt>
      {sub ? (
        <Txt variant="caption" tone="tertiary">
          {sub}
        </Txt>
      ) : null}
    </View>
  );
}

export default function TeamScreen() {
  const params = useLocalSearchParams<Params>();
  const ref = refFromParams(params);
  const team = params.team ?? '';
  const res = useResource(team && ref.codent ? pouleResource(ref) : null);
  const pull = usePullToRefresh(res.refresh);
  const page = res.data;
  const [tab, setTab] = useState<TeamTab>(params.tab ?? 'apercu');

  const group = page ? findGroup(page, team, params.group) : undefined;
  const standing = standingOf(group, team);
  const matches = page ? teamMatches(page, team) : [];
  const next = upcoming(matches);
  const done = results(matches);
  const pending = awaitingResult(matches);
  const competition = params.competition || page?.title.replace(/^[A-Z0-9]{3} - /, '') || '';
  const club = params.club || standing?.club;
  const { open, sheet } = useMatchSheet(competition);

  const followData = { team, ref, group: group?.poule ?? params.group, competition, club };
  const form = done.slice(0, 5).reverse();

  const openUrl = (url: string) => {
    if (Platform.OS === 'web') void Linking.openURL(url);
    else void WebBrowser.openBrowserAsync(url);
  };

  return (
    <Screen {...pull}>
      <Stack.Screen options={{ title: 'Équipe' }} />
      <View style={{ gap: space.sm }}>
        <Txt variant="title" accessibilityRole="header">
          {team}
        </Txt>
        <Txt variant="subhead" tone="secondary">
          {niceTitle(competition)} · {entityLabel(ref.codent)}
        </Txt>
        <View style={{ flexDirection: 'row' }}>
          {team ? <FollowButton team={followData} /> : null}
        </View>
      </View>
      <UpdatedLine at={res.at} loading={res.loading} error={res.error} onRefresh={res.refresh} />

      {res.loading && !page ? <Loading /> : null}
      {res.error && !page ? <ErrorState message={res.error} onRetry={res.refresh} /> : null}

      {page ? (
        <>
          {standing ? (
            <Card style={{ gap: space.md }}>
              <View style={styles.stats}>
                <Stat label="Classement" value={ordinal(standing.rank)} sub={`sur ${group?.standings.length ?? '?'}`} />
                <Stat label="Points" value={String(standing.points)} sub={`${standing.played} matchs`} />
                <Stat label="Bilan" value={`${standing.won}-${standing.lost}`} sub="V-D" />
                <Stat label="Sets" value={`${standing.setsFor}-${standing.setsAgainst}`} sub="pour-contre" />
              </View>
              {form.length ? (
                <View style={styles.form}>
                  <Txt variant="caption" tone="secondary" style={{ marginRight: 4 }}>
                    Forme
                  </Txt>
                  {form.map((m) => (
                    <OutcomePill key={m.code} match={m} team={team} />
                  ))}
                </View>
              ) : null}
            </Card>
          ) : null}

          <Segmented
            options={[
              { value: 'apercu', label: 'Aperçu' },
              { value: 'calendrier', label: 'Calendrier' },
              { value: 'classement', label: 'Classement' },
            ]}
            value={tab}
            onChange={setTab}
          />

          {tab === 'apercu' ? (
            <>
              <SectionTitle title="Prochain match" />
              {next[0] ? (
                <MatchList matches={[next[0]]} highlight={team} showRound onPress={open} />
              ) : (
                <Card>
                  <Txt variant="subhead" tone="secondary">
                    Aucun match à venir n&apos;est programmé pour le moment.
                  </Txt>
                </Card>
              )}
              {pending.length ? (
                <>
                  <SectionTitle title="Résultat en attente" />
                  <MatchList matches={pending} highlight={team} showRound onPress={open} />
                </>
              ) : null}
              {done.length ? (
                <>
                  <SectionTitle title="Derniers résultats" action="Tout voir" onAction={() => setTab('calendrier')} />
                  <MatchList matches={done.slice(0, 4)} highlight={team} showRound onPress={open} />
                </>
              ) : null}
              {standing && group ? (
                <>
                  <SectionTitle title="Au classement" action="Complet" onAction={() => setTab('classement')} />
                  <StandingsTable standings={group.standings} highlight={team} limitAround={2} />
                </>
              ) : null}
              {club || standing?.website ? (
                <>
                  <SectionTitle title="Le club" />
                  <ListGroup>
                    {club ? (
                      <ListRow
                        icon="club"
                        title="Programme du club"
                        subtitle="Les matchs de toutes les équipes du club cette semaine"
                        onPress={() => openClub(club)}
                      />
                    ) : null}
                    {standing?.website ? (
                      <ListRow
                        icon="globe"
                        title="Site du club"
                        subtitle={standing.website.replace(/^https?:\/\//, '')}
                        onPress={() => openUrl(standing.website as string)}
                      />
                    ) : null}
                  </ListGroup>
                </>
              ) : null}
            </>
          ) : null}

          {tab === 'calendrier' ? (
            matches.length ? (
              <>
                {next.length ? (
                  <>
                    <SectionTitle title={`À venir (${next.length})`} />
                    <MatchList matches={next} highlight={team} showRound onPress={open} />
                  </>
                ) : null}
                {pending.length ? (
                  <>
                    <SectionTitle title="Résultat en attente" />
                    <MatchList matches={pending} highlight={team} showRound onPress={open} />
                  </>
                ) : null}
                {done.length ? (
                  <>
                    <SectionTitle title={`Résultats (${done.length})`} />
                    <MatchList matches={done} highlight={team} showRound onPress={open} />
                  </>
                ) : null}
              </>
            ) : (
              <Empty icon="calendar" title="Aucun match pour cette équipe" />
            )
          ) : null}

          {tab === 'classement' ? (
            group?.standings.length ? (
              <>
                <StandingsTable
                  standings={group.standings}
                  highlight={team}
                  onTeamPress={(s) => {
                    if (!sameTeam(s.team, team)) {
                      openTeam(ref, s.team, { group: group.poule, competition, club: s.club });
                    }
                  }}
                />
                <StandingsLegend />
              </>
            ) : (
              <Empty icon="ranking" title="Pas de classement pour cette phase" />
            )
          ) : null}
        </>
      ) : null}
      {sheet}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: space.sm },
  stat: { flex: 1, borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: 6, alignItems: 'center', gap: 1 },
  form: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
