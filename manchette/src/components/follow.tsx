import { Pressable, StyleSheet, View } from 'react-native';

import { follow, type FollowedTeam, teamId, unfollow, useFollows } from '@/data/follows';
import { niceTitle } from '@/ffvb/labels';
import {
  awaitingResult,
  findGroup,
  isHome,
  opponentOf,
  results,
  scoreFor,
  standingOf,
  teamMatches,
  upcoming,
} from '@/ffvb/team';
import { pouleResource } from '@/data/api';
import { useSeason } from '@/data/season';
import { useResource } from '@/data/store';
import { entityLabel } from '@/ffvb/entities';
import { radius, space, useColors } from '@/theme';
import { dayLabel, ordinal, timeLabel } from '@/utils/format';
import { openPoule, openTeam } from '@/utils/nav';

import { OutcomePill } from './match';
import { Button, Card, Icon, Txt, tapFeedback } from './ui';

export function FollowButton({ team }: { team: Omit<FollowedTeam, 'id' | 'addedAt'> }) {
  const c = useColors();
  const follows = useFollows();
  const id = teamId(team.ref, team.team);
  const on = follows.some((f) => f.id === id);
  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        if (on) unfollow(id);
        else follow(team);
      }}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={on ? `Ne plus suivre ${team.team}` : `Suivre ${team.team}`}
      style={({ pressed }) => [
        styles.follow,
        { backgroundColor: on ? c.accentSoft : c.primarySoft, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Icon name={on ? 'starFill' : 'star'} size={16} color={on ? c.accent : c.primary} />
      <Txt variant="footnote" weight="700" style={{ color: on ? c.accent : c.primary }}>
        {on ? 'Suivie' : 'Suivre'}
      </Txt>
    </Pressable>
  );
}

/** Small star only, for lists. */
export function FollowStar({ team }: { team: Omit<FollowedTeam, 'id' | 'addedAt'> }) {
  const c = useColors();
  const follows = useFollows();
  const id = teamId(team.ref, team.team);
  const on = follows.some((f) => f.id === id);
  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        if (on) unfollow(id);
        else follow(team);
      }}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={on ? `Ne plus suivre ${team.team}` : `Suivre ${team.team}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 4 })}>
      <Icon name={on ? 'starFill' : 'star'} size={22} color={on ? c.accent : c.textTertiary} />
    </Pressable>
  );
}

/** Home screen card: rank, next match, last result and shortcuts. */
export function TeamCard({ followed }: { followed: FollowedTeam }) {
  const c = useColors();
  const season = useSeason();
  const res = useResource(pouleResource(followed.ref));
  const page = res.data;
  const group = page ? findGroup(page, followed.team, followed.group) : undefined;
  const standing = standingOf(group, followed.team);
  const matches = page ? teamMatches(page, followed.team) : [];
  const next = upcoming(matches)[0];
  const last = results(matches)[0];
  const pending = awaitingResult(matches)[0];
  const total = group?.standings.length ?? 0;

  const go = (tab: 'apercu' | 'calendrier' | 'classement') =>
    openTeam(followed.ref, followed.team, {
      group: followed.group,
      competition: followed.competition,
      club: followed.club,
      tab,
    });

  return (
    <Card padded={false} style={{ overflow: 'hidden' }}>
      <Pressable
        onPress={() => go('apercu')}
        accessibilityRole="button"
        style={({ pressed }) => [{ padding: space.lg, gap: space.md }, pressed && { backgroundColor: c.cardAlt }]}>
        <View style={styles.cardHead}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="headline" numberOfLines={2}>
              {followed.team}
            </Txt>
            <Txt variant="footnote" tone="secondary" numberOfLines={2}>
              {niceTitle(followed.competition)} · {entityLabel(followed.ref.codent)}
              {followed.ref.saison !== season ? ` · saison ${followed.ref.saison}` : ''}
            </Txt>
          </View>
          {standing ? (
            <View style={[styles.rankBadge, { backgroundColor: standing.rank === 1 ? c.accentSoft : c.primarySoft }]}>
              <Txt variant="title2" weight="800" style={{ color: standing.rank === 1 ? c.accent : c.primary }}>
                {ordinal(standing.rank)}
              </Txt>
              <Txt variant="caption" tone="secondary">
                {standing.points} pts{total ? ` · /${total}` : ''}
              </Txt>
            </View>
          ) : null}
        </View>

        {res.loading && !page ? (
          <Txt variant="footnote" tone="tertiary">
            Chargement…
          </Txt>
        ) : res.error && !page ? (
          <Txt variant="footnote" tone="loss">
            {res.error}
          </Txt>
        ) : (
          <View style={{ gap: space.sm }}>
            {next ? (
              <View style={styles.line}>
                <Icon name="calendar" size={16} color={c.primary} />
                <View style={{ flex: 1 }}>
                  <Txt variant="caption" tone="secondary" weight="600">
                    PROCHAIN MATCH · {dayLabel(next.date).toUpperCase()}
                    {next.time ? ` · ${timeLabel(next.time)}` : ''}
                  </Txt>
                  <Txt variant="subhead" weight="600" numberOfLines={1}>
                    {isHome(next, followed.team) ? 'Domicile' : 'Extérieur'} contre {opponentOf(next, followed.team)}
                  </Txt>
                  {next.venue ? (
                    <Txt variant="caption" tone="tertiary" numberOfLines={1}>
                      {next.venue}
                    </Txt>
                  ) : null}
                </View>
              </View>
            ) : (
              <View style={styles.line}>
                <Icon name="calendar" size={16} color={c.textTertiary} />
                <Txt variant="subhead" tone="secondary">
                  Aucun match à venir programmé
                </Txt>
              </View>
            )}
            {last ? (
              <View style={styles.line}>
                <OutcomePill match={last} team={followed.team} />
                <Txt variant="subhead" style={{ flex: 1 }} numberOfLines={1}>
                  <Txt variant="subhead" weight="700">
                    {scoreFor(last, followed.team)}
                  </Txt>{' '}
                  contre {opponentOf(last, followed.team)}
                  <Txt variant="caption" tone="tertiary">
                    {'  '}
                    {dayLabel(last.date)}
                  </Txt>
                </Txt>
              </View>
            ) : null}
            {pending && (!last || pending.date > last.date) ? (
              <Txt variant="caption" tone="tertiary">
                Résultat en attente : match du {dayLabel(pending.date)} contre {opponentOf(pending, followed.team)}
              </Txt>
            ) : null}
          </View>
        )}
      </Pressable>
      <View style={[styles.shortcuts, { borderTopColor: c.separator }]}>
        <Button
          label="Classement"
          icon="ranking"
          kind="plain"
          style={styles.shortcut}
          onPress={() =>
            openPoule(followed.ref, { label: followed.competition, group: followed.group, tab: 'classement' })
          }
        />
        <View style={[styles.vsep, { backgroundColor: c.separator }]} />
        <Button label="Calendrier" icon="calendar" kind="plain" style={styles.shortcut} onPress={() => go('calendrier')} />
        <View style={[styles.vsep, { backgroundColor: c.separator }]} />
        <Button
          label="Journée"
          icon="volleyball"
          kind="plain"
          style={styles.shortcut}
          onPress={() => openPoule(followed.ref, { label: followed.competition, group: followed.group, tab: 'matchs' })}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  follow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  cardHead: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  rankBadge: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md, minWidth: 64 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  shortcuts: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  shortcut: { flex: 1, paddingHorizontal: 4, borderRadius: 0 },
  vsep: { width: StyleSheet.hairlineWidth, height: 24 },
});
