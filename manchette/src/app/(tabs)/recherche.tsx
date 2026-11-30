import { useEffect, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { FollowStar } from '@/components/follow';
import { Button, Card, Empty, Icon, IconButton, ListGroup, ListRow, Screen, SectionTitle, Txt } from '@/components/ui';
import { buildTeamIndex, cachedTeamIndex, loadScope, saveScope, type TeamIndex } from '@/data/search';
import { type Entity, ENTITIES, entityByCode, entityLabel } from '@/ffvb/entities';
import { radius, space, useColors } from '@/theme';
import { matchesQuery } from '@/utils/format';
import { openTeam } from '@/utils/nav';

const LEVEL_ORDER: Record<Entity['level'], number> = { pro: 0, national: 1, para: 2, ligue: 3, comite: 4 };

function entitySubtitle(e: Entity): string {
  if (e.level === 'comite') return `${e.short} · ${entityLabel(e.parent ?? '')}`;
  if (e.level === 'ligue') return 'Ligue régionale (championnats régionaux)';
  if (e.level === 'pro') return 'Ligue A, Ligue B, Ligue A féminine';
  return 'Compétition nationale';
}

function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder: string;
}) {
  const c = useColors();
  return (
    <View style={[styles.field, { backgroundColor: c.card, borderColor: c.separator }]}>
      <Icon name="search" size={18} color={c.textTertiary} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.textTertiary}
        style={[styles.input, { color: c.text }]}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {value ? <IconButton icon="close" label="Effacer" size={16} color={c.textTertiary} onPress={() => onChange('')} /> : null}
    </View>
  );
}

export default function SearchScreen() {
  const c = useColors();
  const [scope, setScope] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [entityQuery, setEntityQuery] = useState('');
  const [state, setState] = useState<{
    codent: string;
    index?: TeamIndex;
    progress?: { done: number; total: number };
    error?: string;
  } | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    void loadScope().then((s) => {
      if (s && entityByCode(s)) setScope((cur) => cur ?? s);
    });
  }, []);

  // Loads the saved team list of the chosen scope, or builds it from the site.
  useEffect(() => {
    if (!scope) return;
    let cancelled = false;
    void (async () => {
      const saved = reload === 0 ? await cachedTeamIndex(scope) : null;
      if (cancelled) return;
      if (saved) {
        setState({ codent: scope, index: saved });
        return;
      }
      setState({ codent: scope, progress: { done: 0, total: 0 } });
      try {
        const index = await buildTeamIndex(
          scope,
          (done, total) => {
            if (!cancelled) setState({ codent: scope, progress: { done, total } });
          },
          () => cancelled,
        );
        if (cancelled) return;
        const down = index.poules > 0 && index.failed === index.poules;
        setState({
          codent: scope,
          index,
          error: down ? 'Le site de la FFVB ne répond pas. Réessayez plus tard.' : undefined,
        });
      } catch (e) {
        if (!cancelled) setState({ codent: scope, error: (e as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scope, reload]);

  const current = state && state.codent === scope ? state : null;
  const index = current?.index ?? null;
  const progress = current?.progress ?? null;
  const error = current?.error ?? null;
  const rebuild = () => setReload((n) => n + 1);

  const choose = (code: string | null) => {
    setScope(code);
    saveScope(code);
    setQuery('');
    setEntityQuery('');
  };

  const entity = scope ? entityByCode(scope) : undefined;

  // ------------------------------------------------ step 1: choose where
  if (!entity) {
    const list = ENTITIES.filter(
      (e) => !entityQuery || matchesQuery(`${e.name} ${e.short ?? ''} ${e.short?.replace('CD', '') ?? ''}`, entityQuery),
    ).sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
    return (
      <Screen title="Rechercher">
        <Txt variant="subhead" tone="secondary">
          Où joue l&apos;équipe ? Choisissez sa ligue, son comité départemental ou le niveau national, puis tapez le nom du
          club.
        </Txt>
        <SearchField value={entityQuery} onChange={setEntityQuery} placeholder="Région, département, n° de département…" />
        {list.length ? (
          <ListGroup>
            {list.slice(0, 60).map((e) => (
              <ListRow
                key={e.code}
                title={e.level === 'ligue' ? `Ligue ${e.name}` : e.name}
                subtitle={entitySubtitle(e)}
                onPress={() => choose(e.code)}
              />
            ))}
          </ListGroup>
        ) : (
          <Empty icon="search" title="Aucun résultat" message="Essayez le nom de la région ou le numéro du département." />
        )}
      </Screen>
    );
  }

  // ------------------------------------------------ step 2: find the team
  const teams = index?.teams ?? [];
  const found = query.trim()
    ? teams.filter((t) => matchesQuery(`${t.team} ${t.competition}`, query)).slice(0, 80)
    : [];

  return (
    <Screen title="Rechercher">
      <Card style={styles.scope}>
        <View style={{ flex: 1 }}>
          <Txt variant="caption" tone="secondary">
            Recherche dans
          </Txt>
          <Txt variant="headline" numberOfLines={2}>
            {entityLabel(entity.code)}
          </Txt>
        </View>
        <Button label="Changer" onPress={() => choose(null)} />
      </Card>

      <SearchField value={query} onChange={setQuery} placeholder="Nom de l'équipe ou du club" />

      {progress ? (
        <Card style={{ gap: space.sm }}>
          <Txt variant="subhead" weight="600">
            Chargement des équipes…
          </Txt>
          <View style={[styles.track, { backgroundColor: c.separator }]}>
            <View
              style={[
                styles.bar,
                { backgroundColor: c.primary, width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 4}%` },
              ]}
            />
          </View>
          <Txt variant="caption" tone="secondary">
            {progress.total ? `${progress.done} poules lues sur ${progress.total}` : 'Lecture des compétitions…'} — une seule
            fois, la liste est ensuite gardée 12 h.
          </Txt>
        </Card>
      ) : null}

      {error ? (
        <Card style={{ gap: space.sm }}>
          <Txt variant="subhead" tone="loss">
            {error}
          </Txt>
          <Button label="Réessayer" icon="refresh" onPress={rebuild} />
        </Card>
      ) : null}

      {query.trim() && found.length ? (
        <>
          <SectionTitle title={`${found.length}${found.length === 80 ? '+' : ''} équipe${found.length > 1 ? 's' : ''}`} />
          <ListGroup>
            {found.map((t, i) => (
              <ListRow
                key={`${t.team}-${t.competition}-${i}`}
                title={t.team}
                subtitle={`${t.competition}${t.rank ? ` · ${t.rank}${t.rank === 1 ? 'er' : 'e'}, ${t.points} pts` : ''}`}
                onPress={() => openTeam(t.ref, t.team, { group: t.group, competition: t.competition, club: t.club })}
                right={
                  <FollowStar
                    team={{ team: t.team, ref: t.ref, group: t.group, competition: t.competition, club: t.club }}
                  />
                }
              />
            ))}
          </ListGroup>
        </>
      ) : null}

      {query.trim() && !found.length && index && !progress ? (
        <Empty
          icon="search"
          title="Aucune équipe trouvée"
          message={`Vérifiez l'orthographe, ou cherchez dans un autre niveau : une équipe départementale est dans son comité, une équipe régionale dans sa ligue.`}
        />
      ) : null}

      {!query.trim() && index && !progress ? (
        <Card style={{ gap: space.xs }}>
          <Txt variant="subhead">
            {index.teams.length} équipes dans {index.poules} poules. Tapez par exemple le nom de la ville de votre club.
          </Txt>
          <Txt variant="caption" tone="tertiary">
            Touchez l&apos;étoile pour suivre une équipe : elle apparaîtra sur l&apos;écran « Mes équipes ».
          </Txt>
          <Button label="Actualiser la liste" icon="refresh" kind="plain" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={rebuild} />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.md,
    minHeight: 46,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: 10, ...Platform.select({ web: { outlineStyle: 'none' } as object }) },
  scope: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
});
