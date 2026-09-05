import { Pressable, Text, type PressableProps } from '@/components/ui';
import { Theme } from '@/theme';

type Props = PressableProps & {
  title: string;
  variant?: 'primary' | 'secondary' | 'danger';
};

const TEXT_COLORS: Record<NonNullable<Props['variant']>, keyof Theme['colors']> = {
  primary: 'accentForeground',
  secondary: 'text',
  danger: 'danger',
};

export function Button({ title, variant = 'primary', disabled, ...rest }: Props) {
  return (
    <Pressable
      disabled={disabled}
      alignItems="center"
      justifyContent="center"
      paddingVertical="sm"
      paddingHorizontal="lg"
      borderRadius="full"
      overflow="hidden"
      backgroundColor={variant === 'primary' ? 'accent' : 'backgroundElement'}
      opacity={disabled ? 0.4 : 1}
      rippleColor={variant === 'primary' ? 'accentPressed' : 'backgroundSelected'}
      {...rest}
    >
      {/* textAlign : un libellé qui passe sur deux lignes reste centré. */}
      <Text variant="button" textAlign="center" color={TEXT_COLORS[variant]}>
        {title}
      </Text>
    </Pressable>
  );
}
