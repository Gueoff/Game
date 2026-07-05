import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { View } from '@/components/ui';
import { useTheme } from '@/theme';

/**
 * Barre d'actions flottante en bas d'écran : liquid glass quand disponible,
 * sinon pastille opaque ombrée. Prévoir ~120px de paddingBottom sur le
 * contenu scrollable en dessous.
 */
export function FloatingActionBar({ children }: { children: ReactNode }) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      position="absolute"
      left={0}
      right={0}
      bottom={0}
      paddingHorizontal="ms"
      style={{ paddingBottom: insets.bottom + spacing.xs }}
    >
      {isLiquidGlassAvailable() ? (
        <GlassView
          glassEffectStyle="regular"
          isInteractive
          style={{ borderRadius: 999, overflow: 'hidden', padding: spacing.xs }}
        >
          {children}
        </GlassView>
      ) : (
        <View
          borderRadius="full"
          padding="xs"
          backgroundColor="backgroundElement"
          style={{
            shadowColor: colors.shadow,
            shadowOpacity: 0.15,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
}
