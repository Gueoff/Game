import { Pressable, View, type PressableProps } from '@/components/ui';

type Props = PressableProps & {
  children: React.ReactNode;
};

export function Card({ children, onPress, onLongPress, disabled, ...boxProps }: Props) {
  if (!onPress && !onLongPress) {
    return (
      <View backgroundColor="backgroundElement" borderRadius="lg" padding="ms" {...boxProps}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      backgroundColor="backgroundElement"
      borderRadius="lg"
      padding="ms"
      overflow="hidden"
      opacity={disabled ? 0.5 : 1}
      {...boxProps}
    >
      {children}
    </Pressable>
  );
}
