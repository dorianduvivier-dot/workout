import { Stack, useLocalSearchParams } from 'expo-router';

import { PlanningView } from '@/components/planning';
import { clubResource } from '@/data/api';

export default function ClubScreen() {
  const { club = '', name } = useLocalSearchParams<{ club?: string; name?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: 'Programme du club' }} />
      <PlanningView heading={(page) => page?.title || name || 'Club'} build={(weekRef, step) => (club ? clubResource(club, weekRef, step) : null)} />
    </>
  );
}
