import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { BeloteGameCard } from '@/components/belote/belote-game-card';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { FloatingActionBar } from '@/components/floating-action-bar';
import {
  ParallaxHeaderBar,
  ParallaxTitle,
  useParallaxHeader,
} from '@/components/parallax-header';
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
import { BeloteGame } from '@/domain/belote';
import { useBeloteStore } from '@/stores/belote.store';
import { formatDate } from '@/utils/date';

export default function BeloteHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrollY, scrollHandler } = useParallaxHeader();
  const games = useBeloteStore(useShallow((state) => state.items()));
  const removeOne = useBeloteStore((state) => state.removeOne);

  const sortedGames = [...games].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const confirmDelete = (game: BeloteGame) => {
    Alert.alert(
      'Supprimer la partie ?',
      `La partie du ${formatDate(game.createdAt)} sera définitivement supprimée.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => removeOne(game.id) },
      ],
    );
  };

  const renderGame = ({ item: game, index }: { item: BeloteGame; index: number }) => (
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
          <BeloteGameCard game={game} onPress={() => router.push(`/belote/${game.id}`)} />
        </View>
      </Swipeable>
    </AnimatedListItem>
  );

  return (
    <Screen edges={['top']}>
      <ParallaxHeaderBar title="Belote" scrollY={scrollY} />
      <SwipeableGroup>
        <AnimatedFlatList
          data={sortedGames}
          keyExtractor={(game: BeloteGame) => game.id}
          renderItem={renderGame}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          isWebReduces={false}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 120,
          }}
          ListHeaderComponent={
            <VStack gap="ms" marginBottom="xs" paddingHorizontal="ms">
              <ParallaxTitle title="Belote" scrollY={scrollY} />
              {sortedGames.length > 0 && (
                <Text variant="heading" color="textSecondary">
                  Parties
                </Text>
              )}
            </VStack>
          }
          ListEmptyComponent={
            <EmptyState
              icon={icons.belote}
              message={'Aucune partie en cours.\nCréez votre première partie !'}
              marginHorizontal="ms"
            />
          }
        />
      </SwipeableGroup>

      <FloatingActionBar>
        <Button title="Nouvelle partie" onPress={() => router.push('/belote/new')} />
      </FloatingActionBar>
    </Screen>
  );
}
