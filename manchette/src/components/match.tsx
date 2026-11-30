import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { niceTitle } from '@/ffvb/labels';
import { outcomeFor, sameTeam } from '@/ffvb/team';
import type { Match } from '@/ffvb/types';
import { radius, space, useColors } from '@/theme';
import { dayLabel, longDate, timeLabel } from '@/utils/format';

import { Button, Card, Icon, type IconName, IconButton, Pill, Separator, Txt, tapFeedback } from './ui';

function setPair(set: string): [number, number] {
  const [a, b] = set.split(':').map((x) => parseInt(x, 10));
  return [a || 0, b || 0];
}

export function OutcomePill({ match, team }: { match: Match; team: string }) {
  const c = useColors();
  const o = outcomeFor(match, team);
  if (!o) return null;
  const map = {
    win: { label: 'V', color: c.win, bg: c.winSoft },
    loss: { label: 'D', color: c.loss, bg: c.lossSoft },
    draw: { label: 'N', color: c.draw, bg: c.drawSoft },
  }[o];
  return <Pill label={map.label} color={map.color} background={map.bg} style={{ minWidth: 24, alignItems: 'center' }} />;
}

/** One line per team, score and set scores on the right. */
export function MatchRow({
  match,
  highlight,
  showDate = true,
  showRound = false,
  onPress,
}: {
  match: Match;
  highlight?: string;
  showDate?: boolean;
  showRound?: boolean;
  onPress?: (m: Match) => void;
}) {
  const c = useColors();
  const sets = match.sets.map(setPair);
  const homeHL = !!highlight && sameTeam(match.home, highlight);
  const awayHL = !!highlight && sameTeam(match.away, highlight);
  const o = highlight ? outcomeFor(match, highlight) : null;
  const hlScoreColor = o === 'win' ? c.win : o === 'loss' ? c.loss : c.text;

  const teamLine = (name: string, side: 'home' | 'away', hl: boolean) => {
    const won = match.played && match.winner === side;
    const lost = match.played && match.winner && match.winner !== side;
    const score = side === 'home' ? match.scoreHome : match.scoreAway;
    return (
      <View style={styles.teamLine}>
        <Txt
          variant="callout"
          weight={hl || won ? '700' : '500'}
          tone={lost && !hl ? 'secondary' : 'primary'}
          style={[{ flex: 1 }, hl && { color: c.primary }]}
          numberOfLines={1}>
          {/^x{3,}$/i.test(name.trim()) ? 'Exempt' : name || '—'}
        </Txt>
        {match.played ? (
          <>
            <View style={styles.sets}>
              {sets.map(([h, a], i) => {
                const mine = side === 'home' ? h : a;
                const theirs = side === 'home' ? a : h;
                return (
                  <Txt
                    key={i}
                    variant="caption"
                    tone={mine > theirs ? 'primary' : 'tertiary'}
                    weight={mine > theirs ? '700' : '400'}
                    style={styles.setCell}>
                    {mine}
                  </Txt>
                );
              })}
            </View>
            <Txt
              variant="headline"
              weight="800"
              style={[styles.score, { color: hl ? hlScoreColor : won ? c.text : c.textTertiary }]}>
              {score ?? ''}
            </Txt>
          </>
        ) : null}
      </View>
    );
  };

  return (
    <Pressable
      onPress={onPress ? () => onPress(match) : undefined}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${match.home} contre ${match.away}${
        match.played ? `, ${match.scoreHome} à ${match.scoreAway}` : `, ${dayLabel(match.date)} ${timeLabel(match.time)}`
      }`}
      style={({ pressed }) => [styles.matchRow, pressed && { backgroundColor: c.cardAlt }]}>
      {showDate || showRound ? (
        <View style={styles.matchMeta}>
          {showDate ? (
            <Txt variant="caption" tone={match.played ? 'tertiary' : 'secondary'} weight="600" style={{ flex: 1 }}>
              {dayLabel(match.date)}
              {match.played && match.time ? ` · ${timeLabel(match.time)}` : ''}
            </Txt>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          {showRound && match.round ? (
            <Txt variant="caption" tone="tertiary">
              {match.round}
            </Txt>
          ) : null}
          {highlight ? <OutcomePill match={match} team={highlight} /> : null}
        </View>
      ) : null}
      <View style={styles.matchBody}>
        <View style={{ flex: 1, gap: 4 }}>
          {teamLine(match.home, 'home', homeHL)}
          {teamLine(match.away, 'away', awayHL)}
        </View>
        {!match.played ? (
          <View style={styles.upcomingTime}>
            <Txt variant="headline" weight="700" tone={match.time ? 'primary' : 'tertiary'}>
              {match.time ? timeLabel(match.time) : '—'}
            </Txt>
          </View>
        ) : null}
      </View>
      {!match.played && match.venue ? (
        <View style={styles.venue}>
          <Icon name="location" size={12} color={c.textTertiary} />
          <Txt variant="caption" tone="tertiary" numberOfLines={1} style={{ flex: 1 }}>
            {match.venue}
          </Txt>
        </View>
      ) : null}
    </Pressable>
  );
}

export function MatchList({
  matches,
  highlight,
  showDate = true,
  showRound = false,
  onPress,
}: {
  matches: Match[];
  highlight?: string;
  showDate?: boolean;
  showRound?: boolean;
  onPress?: (m: Match) => void;
}) {
  return (
    <Card padded={false} style={{ overflow: 'hidden' }}>
      {matches.map((m, i) => (
        <View key={`${m.code}-${i}`}>
          {i > 0 ? <Separator inset={space.lg} /> : null}
          <MatchRow match={m} highlight={highlight} showDate={showDate} showRound={showRound} onPress={onPress} />
        </View>
      ))}
    </Card>
  );
}

// ------------------------------------------------------------------- sheet

function InfoLine({ icon, label, value, onPress }: { icon: IconName; label: string; value: string; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.infoLine} accessibilityRole={onPress ? 'link' : undefined}>
      <Icon name={icon} size={18} color={c.textSecondary} />
      <View style={{ flex: 1 }}>
        <Txt variant="caption" tone="tertiary">
          {label}
        </Txt>
        <Txt variant="callout" tone={onPress ? 'link' : 'primary'}>
          {value}
        </Txt>
      </View>
    </Pressable>
  );
}

export function useMatchSheet(competition?: string) {
  const [match, setMatch] = useState<Match | null>(null);
  const open = (m: Match) => {
    tapFeedback();
    setMatch(m);
  };
  const sheet = <MatchSheet match={match} competition={competition} onClose={() => setMatch(null)} />;
  return { open, sheet };
}

export function MatchSheet({
  match,
  competition,
  onClose,
}: {
  match: Match | null;
  competition?: string;
  onClose: () => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const m = match;
  const openUrl = (url: string) => {
    if (Platform.OS === 'web') void Linking.openURL(url);
    else void WebBrowser.openBrowserAsync(url);
  };
  const openMaps = (venue: string) => {
    const q = encodeURIComponent(venue);
    void Linking.openURL(Platform.OS === 'ios' ? `http://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`);
  };
  return (
    <Modal
      visible={!!m}
      animationType="slide"
      presentationStyle="pageSheet"
      transparent={Platform.OS === 'web'}
      onRequestClose={onClose}>
      <View style={[{ flex: 1, backgroundColor: Platform.OS === 'web' ? c.overlay : c.bg }]}>
        <View style={[styles.sheet, { backgroundColor: c.bg }, Platform.OS === 'web' && styles.sheetWeb]}>
          <View style={styles.sheetHeader}>
            <Txt variant="headline" style={{ flex: 1 }} numberOfLines={1}>
              {m?.round || 'Match'}
            </Txt>
            <IconButton icon="close" label="Fermer" onPress={onClose} color={c.textSecondary} />
          </View>
          {m ? (
            <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: insets.bottom + space.xl }}>
              {competition ? (
                <Txt variant="footnote" tone="secondary" style={{ textAlign: 'center' }}>
                  {niceTitle(competition)}
                </Txt>
              ) : null}
              <Card>
                <View style={styles.scoreboard}>
                  <Txt variant="headline" weight={m.winner === 'home' ? '800' : '600'} style={styles.sbTeam} numberOfLines={3}>
                    {m.home}
                  </Txt>
                  <View style={styles.sbScore}>
                    {m.played ? (
                      <Txt variant="largeTitle" weight="800">
                        {m.scoreHome} – {m.scoreAway}
                      </Txt>
                    ) : (
                      <>
                        <Txt variant="title2">{m.time ? timeLabel(m.time) : 'À venir'}</Txt>
                        <Txt variant="caption" tone="secondary">
                          {dayLabel(m.date)}
                        </Txt>
                      </>
                    )}
                  </View>
                  <Txt
                    variant="headline"
                    weight={m.winner === 'away' ? '800' : '600'}
                    style={[styles.sbTeam, { textAlign: 'right' }]}
                    numberOfLines={3}>
                    {m.away}
                  </Txt>
                </View>
                {m.sets.length ? (
                  <View style={[styles.setTable, { borderTopColor: c.separator }]}>
                    {m.sets.map((s, i) => {
                      const [h, a] = setPair(s);
                      return (
                        <View key={i} style={styles.setCol}>
                          <Txt variant="caption" tone="tertiary">
                            Set {i + 1}
                          </Txt>
                          <Txt variant="callout" weight={h > a ? '800' : '400'} tone={h > a ? 'primary' : 'secondary'}>
                            {h}
                          </Txt>
                          <Txt variant="callout" weight={a > h ? '800' : '400'} tone={a > h ? 'primary' : 'secondary'}>
                            {a}
                          </Txt>
                        </View>
                      );
                    })}
                  </View>
                ) : null}
                {m.totalPoints ? (
                  <Txt variant="footnote" tone="secondary" style={{ textAlign: 'center', marginTop: space.sm }}>
                    Points marqués : {m.totalPoints.replace('-', ' – ')}
                  </Txt>
                ) : null}
              </Card>
              <Card padded={false}>
                <InfoLine icon="calendar" label="Date" value={`${longDate(m.date)}${m.time ? ` à ${timeLabel(m.time)}` : ''}`} />
                {m.venue ? (
                  <>
                    <Separator inset={48} />
                    <InfoLine icon="location" label="Salle" value={m.venue} onPress={() => openMaps(m.venue as string)} />
                  </>
                ) : null}
                {m.referees ? (
                  <>
                    <Separator inset={48} />
                    <InfoLine icon="whistle" label="Arbitrage" value={m.referees} />
                  </>
                ) : null}
                <Separator inset={48} />
                <InfoLine icon="info" label="N° de match" value={m.code} />
              </Card>
              {m.scoresheetUrl ? (
                <Button label="Voir la feuille de match" icon="sheet" kind="primary" onPress={() => openUrl(m.scoresheetUrl as string)} />
              ) : null}
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  matchRow: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: 6 },
  matchMeta: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  matchBody: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  teamLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 22 },
  sets: { flexDirection: 'row' },
  setCell: { width: 22, textAlign: 'center' },
  score: { width: 22, textAlign: 'right' },
  upcomingTime: { minWidth: 56, alignItems: 'flex-end' },
  venue: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sheet: { flex: 1 },
  sheetWeb: {
    marginTop: 60,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  scoreboard: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sbTeam: { flex: 1 },
  sbScore: { alignItems: 'center', minWidth: 90 },
  setTable: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.lg,
    marginTop: space.lg,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  setCol: { alignItems: 'center', gap: 2 },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
});
