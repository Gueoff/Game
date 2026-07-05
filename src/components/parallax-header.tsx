import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { HStack, Icon, Pressable, Text } from '@/components/ui';
import { icons } from '@/constants/icons';

/** Plage de scroll (px) sur laquelle le grand titre se replie dans la barre. */
const COLLAPSE_START = 24;
const COLLAPSE_END = 72;

/**
 * Header animé en parallax : le grand titre défile plus lentement que le
 * contenu et s'estompe, pendant qu'un titre compact apparaît dans la barre.
 *
 * Usage :
 *   const { scrollY, scrollHandler } = useParallaxHeader();
 *   <ParallaxHeaderBar title="…" scrollY={scrollY} />
 *   <Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16}>
 *     <ParallaxTitle title="…" scrollY={scrollY} />
 *     …
 */
export function useParallaxHeader() {
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  return { scrollY, scrollHandler };
}

type ParallaxHeaderBarProps = {
  title: string;
  scrollY: SharedValue<number>;
  rightAction?: ReactNode;
  /** Masque le bouton retour, par ex. sur l'écran racine. */
  isBackDisplayed?: boolean;
};

/** Barre compacte fixe : bouton retour + titre qui apparaît une fois le grand titre replié. */
export function ParallaxHeaderBar({
  title,
  scrollY,
  rightAction,
  isBackDisplayed = true,
}: ParallaxHeaderBarProps) {
  const router = useRouter();

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [COLLAPSE_START, COLLAPSE_END],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [COLLAPSE_START, COLLAPSE_END],
          [10, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <HStack alignItems="center" height={48} paddingHorizontal="ms" gap="sm">
      <Animated.View
        pointerEvents="none"
        style={[
          titleStyle,
          { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
        ]}
      >
        <Text variant="heading" numberOfLines={1}>
          {title}
        </Text>
      </Animated.View>
      {isBackDisplayed && router.canGoBack() && (
        <Pressable
          onPress={() => router.back()}
          width={40}
          height={40}
          borderRadius="full"
          backgroundColor="backgroundElement"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          hitSlop={8}
        >
          <Icon icon={icons.chevronLeft} size={16} />
        </Pressable>
      )}
      <HStack flex={1} />
      {rightAction}
    </HStack>
  );
}

type ParallaxTitleProps = {
  title: string;
  scrollY: SharedValue<number>;
};

/**
 * Grand titre à placer en premier enfant du ScrollView : translation à
 * ~50 % de la vitesse du scroll (parallax), fondu au repli, léger zoom
 * élastique quand on tire la page vers le bas.
 */
export function ParallaxTitle({ title, scrollY }: ParallaxTitleProps) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, COLLAPSE_END], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [-120, 0, 120],
          [-42, 0, 58],
          Extrapolation.CLAMP,
        ),
      },
      {
        scale: interpolate(scrollY.value, [-120, 0, 1], [1.12, 1, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <Animated.View style={style}>
      <Text variant="title" numberOfLines={1} marginBottom="xs">
        {title}
      </Text>
    </Animated.View>
  );
}
