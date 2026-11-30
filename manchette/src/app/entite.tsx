import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking } from 'react-native';

import {
  ErrorState,
  ListGroup,
  ListRow,
  Loading,
  Empty,
  Screen,
  SectionTitle,
  UpdatedLine,
} from '@/components/ui';
import { entityHomeResource } from '@/data/api';
import { usePullToRefresh, useResource } from '@/data/store';
import { comitesOf, entityByCode, entityLabel } from '@/ffvb/entities';
import { niceTitle } from '@/ffvb/labels';
import type { MenuItem } from '@/ffvb/types';
import { useColors } from '@/theme';
import { openEntity, openPoule, openWeek } from '@/utils/nav';

function itemTitle(group: string, item: MenuItem): string {
  const label = niceTitle(item.label);
  const g = niceTitle(group);
  // "Championnat X : poule A" inside group "Championnat X" → "Poule A"
  if (label.toLowerCase().startsWith(g.toLowerCase()) && label.length > g.length + 2) {
    const rest = label.slice(g.length).replace(/^[\s:\-–]+/, '');
    if (rest) return rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  return label;
}

export default function EntityScreen() {
  const c = useColors();
  const { code = '' } = useLocalSearchParams<{ code?: string }>();
  const entity = entityByCode(code);
  const res = useResource(code ? entityHomeResource(code) : null);
  const pull = usePullToRefresh(res.refresh);
  const home = res.data;
  const comites = entity?.level === 'ligue' ? comitesOf(code) : [];
  const title = entity ? (entity.level === 'comite' ? `${entity.short} ${entity.name}` : entityLabel(code)) : code;

  return (
    <Screen {...pull}>
      <Stack.Screen options={{ title }} />
      <UpdatedLine at={res.at} loading={res.loading} error={res.error} onRefresh={res.refresh} />

      <ListGroup>
        <ListRow
          icon="week"
          title="Programme de la semaine"
          subtitle="Tous les résultats et les matchs à venir"
          onPress={() => openWeek(code)}
        />
      </ListGroup>

      {comites.length ? (
        <>
          <SectionTitle title="Comités départementaux" />
          <ListGroup>
            {comites.map((d) => (
              <ListRow key={d.code} title={d.name} subtitle={d.short} onPress={() => openEntity(d.code)} />
            ))}
          </ListGroup>
          <SectionTitle title="Championnats régionaux" />
        </>
      ) : null}

      {res.loading && !home ? <Loading /> : null}
      {res.error && !home ? <ErrorState message={res.error} onRetry={res.refresh} /> : null}
      {home && home.groups.length === 0 ? (
        <Empty
          icon="calendar"
          title="Aucune compétition publiée"
          message="Cette structure ne publie pas (ou pas encore) ses compétitions sur l'espace résultats de la FFVB pour la saison en cours."
        />
      ) : null}

      {home?.groups.map((g) => {
        const only = g.items.length === 1 ? g.items[0] : null;
        // A group holding a single entry of the same name is shown as one row.
        if (only && niceTitle(only.label).toLowerCase() === niceTitle(g.name).toLowerCase()) {
          return (
            <ListGroup key={g.name}>
              <ListRow
                icon="trophy"
                title={niceTitle(g.name)}
                subtitle={only.code}
                onPress={() => openPoule(only.ref, { label: only.label })}
              />
            </ListGroup>
          );
        }
        return (
          <ListGroup key={g.name}>
            <ListRow title={niceTitle(g.name)} chevron={false} icon="trophy" iconColor={c.textSecondary} />
            {g.items.map((item) => (
              <ListRow
                key={`${item.ref.poule}${item.ref.division ?? ''}${item.ref.tour ?? ''}`}
                title={itemTitle(g.name, item)}
                subtitle={item.code}
                onPress={() =>
                  openPoule(item.ref, {
                    label: item.ref.poule ? item.label : `${g.name} - ${item.label}`,
                  })
                }
              />
            ))}
          </ListGroup>
        );
      })}

      {home?.website || home?.email ? (
        <ListGroup>
          {home.website ? (
            <ListRow icon="globe" title="Site internet" subtitle={home.website} onPress={() => Linking.openURL(home.website as string)} />
          ) : null}
          {home.email ? (
            <ListRow icon="mail" title="Contact" subtitle={home.email} onPress={() => Linking.openURL(`mailto:${home.email}`)} />
          ) : null}
        </ListGroup>
      ) : null}
    </Screen>
  );
}
