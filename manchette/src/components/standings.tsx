import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { sameTeam } from '@/ffvb/team';
import type { Standing } from '@/ffvb/types';
import { space, useColors } from '@/theme';

import { Card, Separator, Txt } from './ui';

function diff(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

const DETAIL_COLUMNS: { label: string; get: (s: Standing) => string }[] = [
  { label: 'Sets +', get: (s) => String(s.setsFor) },
  { label: 'Sets −', get: (s) => String(s.setsAgainst) },
  { label: 'Coef. sets', get: (s) => s.setRatio },
  { label: 'Pts +', get: (s) => String(s.pointsFor) },
  { label: 'Pts −', get: (s) => String(s.pointsAgainst) },
  { label: 'Coef. pts', get: (s) => s.pointRatio },
  { label: 'Forf.', get: (s) => (s.forfeits ? String(s.forfeits) : '') },
];

export function StandingsTable({
  standings,
  highlight,
  onTeamPress,
  detailed = false,
  limitAround,
}: {
  standings: Standing[];
  highlight?: string;
  onTeamPress?: (s: Standing) => void;
  detailed?: boolean;
  /** Only show the rows around the highlighted team (± n). */
  limitAround?: number;
}) {
  const c = useColors();
  let rows = standings;
  if (limitAround !== undefined && highlight) {
    const i = standings.findIndex((s) => sameTeam(s.team, highlight));
    if (i >= 0) {
      const from = Math.max(0, Math.min(i - limitAround, standings.length - (2 * limitAround + 1)));
      rows = standings.slice(from, from + 2 * limitAround + 1);
    }
  }
  const scoreKeys = detailed
    ? Array.from(new Set(standings.flatMap((s) => Object.keys(s.breakdown)))).sort((a, b) => b.localeCompare(a))
    : [];

  const header = (
    <View style={[styles.row, styles.header]}>
      <Txt variant="caption" tone="tertiary" style={styles.rank}>
        #
      </Txt>
      <Txt variant="caption" tone="tertiary" style={styles.team}>
        Équipe
      </Txt>
      <Txt variant="caption" tone="tertiary" weight="700" style={styles.num}>
        Pts
      </Txt>
      <Txt variant="caption" tone="tertiary" style={styles.num}>
        J
      </Txt>
      <Txt variant="caption" tone="tertiary" style={styles.num}>
        V
      </Txt>
      <Txt variant="caption" tone="tertiary" style={styles.num}>
        D
      </Txt>
      {!detailed ? (
        <Txt variant="caption" tone="tertiary" style={styles.wide}>
          Sets
        </Txt>
      ) : null}
    </View>
  );

  const table = (
    <View>
      {header}
      {rows.map((s, i) => {
        const hl = !!highlight && sameTeam(s.team, highlight);
        return (
          <View key={`${s.team}-${i}`}>
            {i > 0 ? <Separator inset={0} /> : null}
            <Pressable
              onPress={onTeamPress ? () => onTeamPress(s) : undefined}
              disabled={!onTeamPress}
              accessibilityRole={onTeamPress ? 'button' : undefined}
              accessibilityLabel={`${s.rank}e, ${s.team}, ${s.points} points`}
              style={({ pressed }) => [
                styles.row,
                hl && { backgroundColor: c.highlight },
                pressed && { backgroundColor: c.cardAlt },
              ]}>
              {hl ? <View style={[styles.hlBar, { backgroundColor: c.primary }]} /> : null}
              <Txt variant="footnote" tone="secondary" weight="600" style={styles.rank}>
                {s.rank}
              </Txt>
              <Txt
                variant="footnote"
                weight={hl ? '700' : '500'}
                style={[styles.team, hl && { color: c.primary }]}
                numberOfLines={detailed ? 1 : 2}>
                {s.team}
              </Txt>
              <Txt variant="footnote" weight="800" style={styles.num}>
                {s.points}
              </Txt>
              <Txt variant="footnote" tone="secondary" style={styles.num}>
                {s.played}
              </Txt>
              <Txt variant="footnote" tone="secondary" style={styles.num}>
                {s.won}
              </Txt>
              <Txt variant="footnote" tone="secondary" style={styles.num}>
                {s.lost}
              </Txt>
              {!detailed ? (
                <Txt variant="footnote" tone="secondary" style={styles.wide}>
                  {diff(s.setsFor - s.setsAgainst)}
                </Txt>
              ) : null}
            </Pressable>
          </View>
        );
      })}
    </View>
  );

  if (!detailed) return <Card padded={false} style={{ overflow: 'hidden' }}>{table}</Card>;

  // Detailed view: the main table stays fixed on the left, extra columns scroll.
  return (
    <Card padded={false} style={{ overflow: 'hidden', flexDirection: 'row' }}>
      <View style={{ flex: 1, minWidth: 200 }}>{table}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, maxWidth: '45%' }}>
        <View>
          <View style={[styles.row, styles.header]}>
            {[...DETAIL_COLUMNS.map((d) => d.label), ...scoreKeys].map((l) => (
              <Txt key={l} variant="caption" tone="tertiary" style={styles.detail}>
                {l}
              </Txt>
            ))}
          </View>
          {rows.map((s, i) => {
            const hl = !!highlight && sameTeam(s.team, highlight);
            return (
              <View key={`${s.team}-${i}`}>
                {i > 0 ? <Separator inset={0} /> : null}
                <View style={[styles.row, hl && { backgroundColor: c.highlight }]}>
                  {DETAIL_COLUMNS.map((d) => (
                    <Txt key={d.label} variant="footnote" tone="secondary" style={styles.detail}>
                      {d.get(s)}
                    </Txt>
                  ))}
                  {scoreKeys.map((k) => (
                    <Txt key={k} variant="footnote" tone="secondary" style={styles.detail}>
                      {s.breakdown[k] ?? ''}
                    </Txt>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Card>
  );
}

export function StandingsLegend() {
  return (
    <Txt variant="caption" tone="tertiary">
      Pts : points · J : matchs joués · V : victoires · D : défaites · Sets : sets gagnés moins sets perdus.
      Le barème des points dépend du règlement de chaque compétition.
    </Txt>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: space.md, paddingVertical: 6 },
  header: { minHeight: 32 },
  hlBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  rank: { width: 24 },
  team: { flex: 1, paddingRight: space.sm },
  num: { width: 30, textAlign: 'center' },
  wide: { width: 40, textAlign: 'center' },
  detail: { width: 64, textAlign: 'center' },
});
