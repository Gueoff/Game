import { PapayooDice } from '@/components/papayoo/papayoo-dice';
import { SheetHeader } from '@/components/screen-header';
import { Screen, VStack } from '@/components/ui';

export default function PapayooDiceScreen() {
  return (
    <Screen>
      <SheetHeader title="Lancer le dé" />
      <VStack flex={1} alignItems="center" justifyContent="center" padding="lg">
        <PapayooDice size={180} />
      </VStack>
    </Screen>
  );
}
