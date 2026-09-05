import { PapayooDice } from '@/components/papayoo/papayoo-dice';
import { SheetHeader } from '@/components/screen-header';
import { VStack } from '@/components/ui';

/** Zone du dé : hauteur explicite, un `flex: 1` ne centrerait rien dans un formSheet. */
const DICE_ZONE_HEIGHT = 280;

export default function PapayooDiceScreen() {
  return (
    <>
      <SheetHeader title="Lancer le dé" />
      <VStack height={DICE_ZONE_HEIGHT} alignItems="center" justifyContent="center" padding="lg">
        <PapayooDice size={180} />
      </VStack>
    </>
  );
}
