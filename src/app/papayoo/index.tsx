import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { FloatingActionBar } from '@/components/floating-action-bar';
import {
  ParallaxHeaderBar,
  ParallaxTitle,
  useParallaxHeader,
} from '@/components/parallax-header';
import { PapayooGameCard } from '@/components/papayoo/papayoo-game-card';
import {
  AnimatedFlatList,
  AnimatedListItem,
  Icon,
  Screen,
  Swipeable,
  SwipeableGroup,
  Text,
  View,
  VStack,
} from '@/components/ui';
import { icons } from '@/constants/icons';
import { PapayooGame } from '@/domain/papayoo';
import { usePapayooStore } from '@/stores/papayoo.store';
import { formatDate } from '@/utils/date';

export default function PapayooHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrollY, scrollHandler } = useParallaxHeader();
  const games = usePapayooStore(useShallow((state) => state.items()));
  const removeOne = usePapayooStore((state) => state.removeOne);

  const sortedGames = [...games].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const confirmDelete = (game: PapayooGame) => {
    Alert.alert(
      'Supprimer la partie ?',
      `La partie du ${formatDate(game.createdAt)} sera définitivement supprimée.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => removeOne(game.id) },
      ],
    );
  };

  const renderGame = ({ item: game, index }: { item: PapayooGame; index: number }) => (
    <AnimatedListItem index={index} marginBottom="xs">
      <Swipeable
        item={game}
        rightActions={[
          {
            icon: <Icon icon={icons.delete} color="text" size={18} />,
            variant: 'danger',
            onPress: confirmDelete,
          },
        ]}
      >
        {/* Padding DANS le contenu swipé : la carte glisse jusqu'au bord de l'écran. */}
        <View paddingHorizontal="ms">
          <PapayooGameCard game={game} onPress={() => router.push(`/papayoo/${game.id}`)} />
        </View>
      </Swipeable>
    </AnimatedListItem>
  );

  return (
    <Screen edges={['top']}>
      <ParallaxHeaderBar title="Papayoo" scrollY={scrollY} />
      <SwipeableGroup>
        <AnimatedFlatList
          data={sortedGames}
          keyExtractor={(game: PapayooGame) => game.id}
          renderItem={renderGame}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          isWebReduces={false}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 120,
          }}
          ListHeaderComponent={
            <VStack gap="ms" marginBottom="xs" paddingHorizontal="ms">
              <ParallaxTitle title="Papayoo" scrollY={scrollY} />
              {sortedGames.length > 0 && (
                <Text variant="heading" color="textSecondary">
                  Parties
                </Text>
              )}
            </VStack>
          }
          ListEmptyComponent={
            <EmptyState
              icon={icons.papayoo}
              message={'Aucune partie en cours.\nCréez votre première partie !'}
              marginHorizontal="ms"
            />
          }
        />
      </SwipeableGroup>

      <FloatingActionBar>
        <Button title="Nouvelle partie" onPress={() => router.push('/papayoo/new')} />
      </FloatingActionBar>
    </Screen>
  );
}
