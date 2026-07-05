import { useCallback, useMemo } from 'react';
import Animated, {
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { Theme, useTheme } from '@/theme';

import { Pressable } from '../Pressable';
import { SwipeableAction } from './types';

interface ActionColors {
  /** Background interpolation range: [resting soft color, fully-open color] */
  readonly range: [string, string];
  readonly rippleColor: keyof Theme['colors'];
}

interface Props<T> {
  readonly action: SwipeableAction<T>;
  readonly progress: SharedValue<number>;
  onPress: (action: SwipeableAction<T>) => void;
}

/**
 * Button revealed behind a `Swipeable` row.
 * Its background interpolates from the variant's soft color to its full color as the row opens.
 */
export const SwipeableActionButton = <T,>({ action, progress, onPress }: Props<T>) => {
  const { borderRadii, colors } = useTheme();

  const handlePress = useCallback(() => onPress(action), [action, onPress]);

  const actionColors: ActionColors = useMemo(() => {
    switch (action.variant) {
      case 'secondary':
        return {
          range: [colors.backgroundElement, colors.backgroundSelected],
          rippleColor: 'backgroundSelected',
        };
      case 'danger':
        return {
          range: [colors.dangerBg, colors.danger],
          rippleColor: 'dangerPressed',
        };
      case 'primary':
      default:
        return {
          range: [colors.accent, colors.accentPressed],
          rippleColor: 'accentPressed',
        };
    }
  }, [colors, action.variant]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], actionColors.range),
  }));

  return (
    // Fond animé porté par une vue non-restyle : sur un composant restyle animé,
    // reanimated réinjecte la couleur interpolée (ex. `rgba(255,255,255,1)`) comme
    // prop `backgroundColor`, que restyle rejette car hors du thème.
    <Animated.View style={[animatedStyle, { borderRadius: borderRadii.md, overflow: 'hidden' }]}>
      <Pressable
        disabled={!action.onPress}
        padding="sm"
        rippleColor={actionColors.rippleColor}
        onPress={handlePress}
      >
        {action.icon}
      </Pressable>
    </Animated.View>
  );
};
