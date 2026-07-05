import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, TextInput as RNTextInput } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button } from '@/components/button';
import {
  ParallaxHeaderBar,
  ParallaxTitle,
  useParallaxHeader,
} from '@/components/parallax-header';
import {
  HStack,
  Icon,
  KeyboardAvoidingView,
  Pressable,
  Screen,
  Text,
  TextInput,
  VStack,
} from '@/components/ui';
import { icons } from '@/constants/icons';
import { createPapayooGame, MAX_PLAYERS, MIN_PLAYERS } from '@/domain/papayoo';
import { usePapayooStore } from '@/stores/papayoo.store';
import { resolveFontFamily, useTheme } from '@/theme';

export default function NewPapayooGameScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const { scrollY, scrollHandler } = useParallaxHeader();
  const addOne = usePapayooStore((state) => state.addOne);
  const [names, setNames] = useState<string[]>(['', '', '']);
  const [firstDealerIndex, setFirstDealerIndex] = useState(0);
  const inputRefs = useRef<(RNTextInput | null)[]>([]);

  const focusInput = (index: number) => inputRefs.current[index]?.focus();

  const setName = (index: number, value: string) => {
    setNames((current) => current.map((name, i) => (i === index ? value : name)));
  };

  const addPlayer = () => {
    setNames((current) => [...current, '']);
    // Focus le nouveau champ une fois monté.
    requestAnimationFrame(() => focusInput(names.length));
  };

  const removePlayer = (index: number) => {
    inputRefs.current.splice(index, 1);
    setNames((current) => current.filter((_, i) => i !== index));
    setFirstDealerIndex((current) =>
      index < current ? current - 1 : index === current ? 0 : current,
    );
  };

  const isStartEnabled = names.every((name) => name.trim().length > 0);

  const start = () => {
    const game = createPapayooGame(names, firstDealerIndex);
    addOne(game);
    router.replace(`/papayoo/${game.id}`);
  };

  return (
    <Screen edges={['top']}>
      <ParallaxHeaderBar title="Nouvelle partie" scrollY={scrollY} />
      <KeyboardAvoidingView flex={1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.ms,
            paddingBottom: spacing.xl,
            gap: spacing.ms,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <ParallaxTitle title="Nouvelle partie" scrollY={scrollY} />
          <Text variant="small" color="textSecondary">
            De {MIN_PLAYERS} à {MAX_PLAYERS} joueurs. Le joueur avec le moins de points gagne.
          </Text>

          <VStack gap="xs">
            {names.map((name, index) => {
              const isFirstDealer = index === firstDealerIndex;
              return (
              <HStack key={index} alignItems="center" gap="ms">
                <TextInput
                  ref={(input: RNTextInput | null) => {
                    inputRefs.current[index] = input;
                  }}
                  flex={1}
                  borderRadius="lg"
                  paddingHorizontal="ms"
                  paddingVertical="sm"
                  backgroundColor="backgroundElement"
                  style={{ fontSize: 16, color: colors.text, fontFamily: resolveFontFamily() }}
                  placeholder={`Joueur ${index + 1}`}
                  placeholderTextColor={colors.textSecondary}
                  value={name}
                  onChangeText={(value) => setName(index, value)}
                  autoCapitalize="words"
                  returnKeyType={index < names.length - 1 ? 'next' : 'done'}
                  submitBehavior={index < names.length - 1 ? 'submit' : 'blurAndSubmit'}
                  onSubmitEditing={() => focusInput(index + 1)}
                />
                <Pressable
                  width={40}
                  height={40}
                  borderRadius="full"
                  alignItems="center"
                  justifyContent="center"
                  borderWidth={2}
                  backgroundColor={isFirstDealer ? 'backgroundSelected' : 'backgroundElement'}
                  borderColor={isFirstDealer ? 'accent' : 'transparent'}
                  onPress={() => setFirstDealerIndex(index)}
                >
                  <Icon
                    icon={icons.dealer}
                    color={isFirstDealer ? 'accent' : 'textSecondary'}
                    size={16}
                  />
                </Pressable>
                {names.length > MIN_PLAYERS && (
                  <Pressable hitSlop={8} onPress={() => removePlayer(index)}>
                    <Icon icon={icons.close} color="danger" size={18} />
                  </Pressable>
                )}
              </HStack>
              );
            })}
            <HStack alignItems="center" gap="xxs">
              <Icon icon={icons.dealer} color="textSecondary" size={12} />
              <Text variant="small" color="textSecondary">
                Touchez la main pour choisir qui distribue en premier.
              </Text>
            </HStack>
          </VStack>

          {names.length < MAX_PLAYERS && (
            <Button title="Ajouter un joueur" variant="secondary" onPress={addPlayer} />
          )}

          <Button title="Commencer la partie" disabled={!isStartEnabled} onPress={start} />
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
