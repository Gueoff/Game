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
  KeyboardAvoidingView,
  Pressable,
  Screen,
  Text,
  TextInput,
  VStack,
} from '@/components/ui';
import {
  BELOTE_CAPOT_DEFAULT,
  BELOTE_CAPOT_SCORES,
  BELOTE_TARGET_SCORES,
  createBeloteGame,
} from '@/domain/belote';
import { useBeloteStore } from '@/stores/belote.store';
import { resolveFontFamily, useTheme } from '@/theme';

const DEFAULT_TEAM_NAMES = ['Nous', 'Eux'] as const;

export default function NewBeloteGameScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const { scrollY, scrollHandler } = useParallaxHeader();
  const addOne = useBeloteStore((state) => state.addOne);
  const [names, setNames] = useState<[string, string]>(['', '']);
  const [targetScore, setTargetScore] = useState<number>(BELOTE_TARGET_SCORES[0]);
  const [capotScore, setCapotScore] = useState<number>(BELOTE_CAPOT_DEFAULT);
  const inputRefs = useRef<(RNTextInput | null)[]>([]);

  const setName = (index: number, value: string) => {
    setNames((current) => (index === 0 ? [value, current[1]] : [current[0], value]));
  };

  const start = () => {
    const game = createBeloteGame(
      [names[0].trim() || DEFAULT_TEAM_NAMES[0], names[1].trim() || DEFAULT_TEAM_NAMES[1]],
      targetScore,
      capotScore,
    );
    addOne(game);
    router.replace(`/belote/${game.id}`);
  };

  /** Un réglage de partie : son libellé et ses valeurs en pastilles. */
  const scorePicker = (
    label: string,
    scores: readonly number[],
    value: number,
    onChange: (score: number) => void,
  ) => (
    <VStack gap="xs">
      <Text variant="smallBold" color="textSecondary">
        {label}
      </Text>
      <HStack gap="xs">
        {scores.map((score) => {
          const isSelected = value === score;
          return (
            <Pressable
              key={score}
              flex={1}
              alignItems="center"
              paddingVertical="sm"
              borderRadius="full"
              overflow="hidden"
              borderWidth={2}
              backgroundColor={isSelected ? 'backgroundSelected' : 'backgroundElement'}
              borderColor={isSelected ? 'accent' : 'transparent'}
              onPress={() => onChange(score)}
            >
              <Text variant="button" color={isSelected ? 'accent' : 'textSecondary'}>
                {score} points
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </VStack>
  );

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
            gap: spacing.lg,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <ParallaxTitle title="Nouvelle partie" scrollY={scrollY} />
          <Text variant="small" color="textSecondary">
            2 équipes de 2 joueurs. La première équipe à atteindre l&apos;objectif gagne.
          </Text>

          <VStack gap="xs">
            <Text variant="smallBold" color="textSecondary">
              Équipes
            </Text>
            {names.map((name, index) => (
              <TextInput
                key={index}
                ref={(input: RNTextInput | null) => {
                  inputRefs.current[index] = input;
                }}
                borderRadius="lg"
                paddingHorizontal="ms"
                paddingVertical="sm"
                backgroundColor="backgroundElement"
                style={{ fontSize: 16, color: colors.text, fontFamily: resolveFontFamily() }}
                placeholder={DEFAULT_TEAM_NAMES[index]}
                placeholderTextColor={colors.textSecondary}
                value={name}
                onChangeText={(value) => setName(index, value)}
                autoCapitalize="words"
                returnKeyType={index < names.length - 1 ? 'next' : 'done'}
                submitBehavior={index < names.length - 1 ? 'submit' : 'blurAndSubmit'}
                onSubmitEditing={() => inputRefs.current[index + 1]?.focus()}
              />
            ))}
          </VStack>

          {scorePicker('Objectif', BELOTE_TARGET_SCORES, targetScore, setTargetScore)}

          <VStack gap="xs">
            {scorePicker('Capot (les 8 plis)', BELOTE_CAPOT_SCORES, capotScore, setCapotScore)}
            <Text variant="small" color="textSecondary">
              L&apos;équipe qui remporte tous les plis marque ce forfait à la place des points
              de cartes.
            </Text>
          </VStack>

          <Button title="Commencer la partie" onPress={start} />
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
