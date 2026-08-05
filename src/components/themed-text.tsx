import { Text, type TextProps } from 'react-native';

import { ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type V1Type = keyof typeof Typography;

export type ThemedTextProps = TextProps & {
  /** @default 'body' */
  type?: V1Type;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'ink'] }, Typography[type], style]} {...rest} />;
}
