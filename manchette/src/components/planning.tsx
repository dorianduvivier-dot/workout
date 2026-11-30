import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { usePullToRefresh, useResource, type Resource } from '@/data/store';
import { niceTitle } from '@/ffvb/labels';
import type { Match, PlanningPage } from '@/ffvb/types';
import type { WeekStep } from '@/ffvb/urls';
import { space, useColors } from '@/theme';
import { shortDate } from '@/utils/format';
import { openPoule } from '@/utils/nav';

import { MatchRow, useMatchSheet } from './match';
import { Card, Empty, ErrorState, Icon, IconButton, Loading, Pill, Screen, Separator, Txt, UpdatedLine } from './ui';

const LEVELS: Record<string, string> = { NAT: 'National', REG: 'Régional', DEP: 'Départemental', JEU: 'Jeunes' };

export function PlanningView({
  heading,
  build,
}: {
  heading?: (page: PlanningPage | undefined) => string;
  build: (weekRef?: string, step?: WeekStep) => Resource<PlanningPage> | null;
}) {
  const c = useColors();
  const [nav, setNav] = useState<{ weekRef?: string; step?: WeekStep }>({});
  const res = useResource(build(nav.weekRef, nav.step));
  const pull = usePullToRefresh(res.refresh);
  const page = res.data;
  const [competition, setCompetition] = useState<string | undefined>();
  const { open, sheet } = useMatchSheet(competition);

  const go = (step: WeekStep) => {
    if (page?.weekRef) setNav({ weekRef: page.weekRef, step });
  };
  const onMatch = (title: string) => (m: Match) => {
    setCompetition(title);
    open(m);
  };
  const played = page?.sections.reduce((n, s) => n + s.matches.filter((m) => m.played).length, 0) ?? 0;
  const total = page?.sections.reduce((n, s) => n + s.matches.length, 0) ?? 0;

  return (
    <Screen {...pull}>
      {heading ? (
        <Txt variant="title2" accessibilityRole="header">
          {heading(page)}
        </Txt>
      ) : null}
      <Card style={styles.weekBar}>
        <IconButton icon="chevronLeft" label="Semaine précédente" onPress={() => go('PRE')} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Txt variant="headline">
            {page?.from ? `Du ${shortDate(page.from)} au ${shortDate(page.to)}` : 'Cette semaine'}
          </Txt>
          {page ? (
            <Txt variant="caption" tone="secondary">
              {total} match{total > 1 ? 's' : ''} · {played} joué{played > 1 ? 's' : ''}
            </Txt>
          ) : null}
        </View>
        <IconButton icon="chevronRight" label="Semaine suivante" onPress={() => go('SUI')} />
      </Card>
      {nav.step ? (
        <Pressable onPress={() => setNav({})} accessibilityRole="button" style={{ alignSelf: 'center' }} hitSlop={8}>
          <Txt variant="footnote" tone="link" weight="600">
            Revenir à cette semaine
          </Txt>
        </Pressable>
      ) : null}
      <UpdatedLine at={res.at} loading={res.loading} error={res.error} onRefresh={res.refresh} />

      {res.loading && !page ? <Loading /> : null}
      {res.error && !page ? <ErrorState message={res.error} onRetry={res.refresh} /> : null}
      {page && page.sections.length === 0 ? (
        <Empty icon="calendar" title="Aucun match cette semaine" message="Essayez la semaine suivante ou précédente." />
      ) : null}

      {page?.sections.map((s, i) => (
        <Card key={`${s.title}-${i}`} padded={false} style={{ overflow: 'hidden' }}>
          <Pressable
            onPress={s.ref?.codent ? () => openPoule(s.ref!, { label: s.title }) : undefined}
            disabled={!s.ref?.codent}
            accessibilityRole={s.ref?.codent ? 'button' : undefined}
            style={({ pressed }) => [styles.sectionHead, { backgroundColor: pressed ? c.cardAlt : c.card }]}>
            <View style={{ flex: 1, gap: 4 }}>
              {s.level ? (
                <Pill label={LEVELS[s.level] ?? s.level} color={c.primary} background={c.primarySoft} />
              ) : null}
              <Txt variant="subhead" weight="700" numberOfLines={2}>
                {niceTitle(s.title) || 'Compétition'}
              </Txt>
            </View>
            {s.ref?.codent ? <Icon name="chevronRight" size={14} color={c.textTertiary} /> : null}
          </Pressable>
          {s.matches.map((m, j) => (
            <View key={`${m.code}-${j}`}>
              <Separator />
              <MatchRow match={m} onPress={onMatch(s.title)} />
            </View>
          ))}
        </Card>
      ))}
      {sheet}
    </Screen>
  );
}

const styles = StyleSheet.create({
  weekBar: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, paddingHorizontal: space.md },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg },
});
