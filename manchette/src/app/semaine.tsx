import { Stack, useLocalSearchParams } from 'expo-router';

import { PlanningView } from '@/components/planning';
import { weekResource } from '@/data/api';
import { entityLabel } from '@/ffvb/entities';

export default function WeekScreen() {
  const { codent = '' } = useLocalSearchParams<{ codent?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: 'Programme de la semaine' }} />
      <PlanningView heading={() => entityLabel(codent)} build={(weekRef, step) => (codent ? weekResource(codent, weekRef, step) : null)} />
    </>
  );
}
