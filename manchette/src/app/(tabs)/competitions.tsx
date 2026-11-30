import { ListGroup, ListRow, Screen, SectionTitle, Txt } from '@/components/ui';
import { comitesOf, ENTITIES } from '@/ffvb/entities';
import { useColors } from '@/theme';
import { openEntity, openWeek } from '@/utils/nav';

export default function CompetitionsScreen() {
  const c = useColors();
  const ligues = ENTITIES.filter((e) => e.level === 'ligue');
  return (
    <Screen title="Compétitions">
      <Txt variant="subhead" tone="secondary">
        Du championnat départemental aux ligues professionnelles : choisissez un niveau, puis une poule pour voir le
        classement et les matchs.
      </Txt>

      <SectionTitle title="Professionnel et national" />
      <ListGroup>
        <ListRow
          icon="trophyFill"
          iconColor={c.accent}
          title="Ligues professionnelles (LNV)"
          subtitle="Ligue A, Ligue B, Ligue A féminine et playoffs"
          onPress={() => openEntity('AALNV')}
        />
        <ListRow
          icon="medal"
          title="Championnats nationaux seniors"
          subtitle="Élite, Nationale 2, Nationale 3, Coupes de France"
          onPress={() => openEntity('ABCCS')}
        />
        <ListRow
          icon="week"
          title="Programme de la semaine"
          subtitle="Tous les matchs nationaux et pros de la semaine"
          onPress={() => openWeek('ABCCS')}
        />
      </ListGroup>

      <SectionTitle title="Coupes de France" />
      <ListGroup>
        <ListRow icon="person" title="Coupes de France jeunes" subtitle="M13, M15, M18, M21" onPress={() => openEntity('ACJEUNES')} />
        <ListRow icon="trophy" title="Coupe de France Masters" onPress={() => openEntity('AVETE')} />
        <ListRow icon="beach" title="Coupes de France de beach-volley" onPress={() => openEntity('AVBEACH')} />
        <ListRow icon="volleyball" title="Coupe de France Compet'Lib" onPress={() => openEntity('ACOMPETL')} />
      </ListGroup>

      <SectionTitle title="Para-volley" />
      <ListGroup>
        <ListRow
          icon="accessibility"
          iconColor={c.win}
          title="Volley assis"
          subtitle="Championnats de France"
          onPress={() => openEntity('ADPVA')}
        />
        <ListRow
          icon="ear"
          iconColor={c.win}
          title="Volley sourd"
          subtitle="Championnats et coupes de France"
          onPress={() => openEntity('ADPV')}
        />
      </ListGroup>

      <SectionTitle title="Régional et départemental" />
      <Txt variant="footnote" tone="secondary" style={{ marginTop: -8 }}>
        Les championnats départementaux se trouvent dans la ligue de leur région.
      </Txt>
      <ListGroup>
        {ligues.map((l) => {
          const n = comitesOf(l.code).length;
          return (
            <ListRow
              key={l.code}
              title={l.name}
              subtitle={n ? `Ligue régionale · ${n} comités départementaux` : 'Ligue régionale'}
              onPress={() => openEntity(l.code)}
            />
          );
        })}
      </ListGroup>
    </Screen>
  );
}
