import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform } from 'react-native';

import { Card, ListGroup, ListRow, Screen, SectionTitle, Txt } from '@/components/ui';
import { clearCache } from '@/data/store';
import { space, useColors } from '@/theme';

const SOURCE = 'https://www.ffvbbeach.org/ffvbapp/resu/planning_volley.php';
const FFVB = 'https://www.ffvb.org/115-37-1-COMPETITIONS';

export default function AboutScreen() {
  const c = useColors();
  const [cleared, setCleared] = useState(false);
  const open = (url: string) => {
    if (Platform.OS === 'web') void Linking.openURL(url);
    else void WebBrowser.openBrowserAsync(url);
  };
  return (
    <Screen>
      <Card style={{ gap: space.sm }}>
        <Txt variant="title2">Manchette</Txt>
        <Txt variant="subhead" tone="secondary">
          Résultats, classements et calendriers du volley-ball français, du départemental aux ligues professionnelles,
          para-volley compris. Suivez vos équipes et retrouvez-les dès l&apos;ouverture de l&apos;application.
        </Txt>
        <Txt variant="caption" tone="tertiary">
          Version {Constants.expoConfig?.version ?? '1.0.0'}
        </Txt>
      </Card>

      <SectionTitle title="D'où viennent les données ?" />
      <Card style={{ gap: space.sm }}>
        <Txt variant="subhead">
          Toutes les informations sont lues sur l&apos;espace résultats public de la Fédération française de volley
          (FFVB). Chaque écran se met à jour à l&apos;ouverture puis automatiquement dès que ses données ont plus de 10
          minutes ; tirez l&apos;écran vers le bas pour forcer la mise à jour.
        </Txt>
        <Txt variant="caption" tone="tertiary">
          Manchette est une application indépendante, non affiliée à la FFVB ni à la LNV. En cas de doute, le site de la
          fédération fait foi.
        </Txt>
      </Card>
      <ListGroup>
        <ListRow icon="external" title="Espace résultats FFVB" subtitle="ffvbbeach.org" onPress={() => open(SOURCE)} />
        <ListRow icon="external" title="Compétitions sur ffvb.org" subtitle="ffvb.org" onPress={() => open(FFVB)} />
      </ListGroup>

      <SectionTitle title="Confidentialité" />
      <Card>
        <Txt variant="subhead">
          Aucun compte, aucune publicité, aucun suivi. Vos équipes suivies et les données en cache restent uniquement sur
          votre téléphone.
        </Txt>
      </Card>

      <ListGroup>
        <ListRow
          icon="trash"
          iconColor={c.loss}
          title={cleared ? 'Cache vidé' : 'Vider le cache'}
          subtitle="Les données seront rechargées depuis le site de la FFVB. Vos équipes suivies sont conservées."
          chevron={false}
          onPress={() => {
            void clearCache().then(() => setCleared(true));
          }}
        />
      </ListGroup>
    </Screen>
  );
}
