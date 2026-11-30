import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { TeamCard } from '@/components/follow';
import { MatchRow, useMatchSheet } from '@/components/match';
import { Button, Card, Empty, IconButton, ListGroup, ListRow, Screen, SectionTitle, Separator, Txt, UpdatedLine } from '@/components/ui';
import { pouleResource } from '@/data/api';
import { useFollows, useFollowsLoaded } from '@/data/follows';
import { ensure, readEntries, useStoreVersion } from '@/data/store';
import { byDate, teamMatches, upcoming } from '@/ffvb/team';
import type { Match, PoulePage } from '@/ffvb/types';
import { space, useColors } from '@/theme';
import { openEntity, openWeek } from '@/utils/nav';

export default function HomeScreen() {
  const c = useColors();
  const follows = useFollows();
  const loaded = useFollowsLoaded();
  const version = useStoreVersion();
  const [refreshing, setRefreshing] = useState(false);
  const [sheetCompetition, setSheetCompetition] = useState<string | undefined>();
  const { open, sheet } = useMatchSheet(sheetCompetition);

  const resources = follows.map((f) => pouleResource(f.ref));
  const entries = readEntries<PoulePage>(
    resources.map((r) => r.key),
    version,
  );
  const oldest = entries.reduce<number | undefined>((min, e) => (e.at && (!min || e.at < min) ? e.at : min), undefined);
  const anyLoading = entries.some((e) => e.loading);
  const anyError = entries.find((e) => e.error)?.error;

  // Next matches of all followed teams, soonest first.
  const agenda: { match: Match; team: string; competition: string }[] = [];
  follows.forEach((f, i) => {
    const page = entries[i].data;
    if (!page) return;
    for (const m of upcoming(teamMatches(page, f.team)).slice(0, 2)) {
      if (!agenda.some((a) => a.match.code === m.code && a.match.codent === m.codent)) {
        agenda.push({ match: m, team: f.team, competition: f.competition });
      }
    }
  });
  agenda.sort((a, b) => byDate(a.match, b.match));

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all(resources.map((r) => ensure(r, true)));
    setRefreshing(false);
  };

  return (
    <Screen
      title="Mes équipes"
      headerRight={<IconButton icon="info" label="À propos" onPress={() => router.push('/a-propos')} />}
      refreshing={refreshing}
      onRefresh={follows.length ? onRefresh : undefined}>
      {follows.length ? <UpdatedLine at={oldest} loading={anyLoading && !refreshing} error={anyError} onRefresh={onRefresh} /> : null}

      {loaded && follows.length === 0 ? (
        <Card>
          <Empty
            icon="starFill"
            title="Suivez vos équipes"
            message="Ajoutez votre équipe et retrouvez ici, dès l'ouverture, son classement, son prochain match et ses derniers résultats.">
            <View style={{ gap: space.sm, alignSelf: 'stretch' }}>
              <Button label="Rechercher mon équipe" icon="search" kind="primary" onPress={() => router.push('/recherche')} />
              <Button label="Parcourir les compétitions" icon="trophy" onPress={() => router.push('/competitions')} />
            </View>
          </Empty>
        </Card>
      ) : null}

      {follows.length > 1 && agenda.length ? (
        <>
          <SectionTitle title="Prochains matchs" />
          <Card padded={false} style={{ overflow: 'hidden' }}>
            {agenda.slice(0, 6).map((a, i) => (
              <View key={`${a.match.code}-${i}`}>
                {i > 0 ? <Separator /> : null}
                <MatchRow
                  match={a.match}
                  highlight={a.team}
                  onPress={(m) => {
                    setSheetCompetition(a.competition);
                    open(m);
                  }}
                />
              </View>
            ))}
          </Card>
        </>
      ) : null}

      {follows.length ? (
        <>
          <SectionTitle title={follows.length > 1 ? 'Mes équipes suivies' : 'Mon équipe'} />
          {follows.map((f) => (
            <TeamCard key={f.id} followed={f} />
          ))}
          <Txt variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
            Touchez l&apos;étoile d&apos;une équipe pour la suivre ou ne plus la suivre.
          </Txt>
        </>
      ) : null}

      <SectionTitle title="Accès rapides" />
      <ListGroup>
        <ListRow
          icon="trophyFill"
          iconColor={c.accent}
          title="Ligues professionnelles"
          subtitle="Ligue A et Ligue B masculines, Ligue A féminine"
          onPress={() => openEntity('AALNV')}
        />
        <ListRow
          icon="medal"
          title="Élite et Nationales"
          subtitle="Élite, Nationale 2, Nationale 3"
          onPress={() => openEntity('ABCCS')}
        />
        <ListRow
          icon="week"
          title="Cette semaine en national"
          subtitle="Résultats et matchs à venir, pros compris"
          onPress={() => openWeek('ABCCS')}
        />
        <ListRow
          icon="accessibility"
          iconColor={c.win}
          title="Para-volley : volley assis"
          subtitle="Championnats de France"
          onPress={() => openEntity('ADPVA')}
        />
        <ListRow
          icon="ear"
          iconColor={c.win}
          title="Para-volley : volley sourd"
          subtitle="Championnats et coupes de France"
          onPress={() => openEntity('ADPV')}
        />
      </ListGroup>
      {sheet}
    </Screen>
  );
}
