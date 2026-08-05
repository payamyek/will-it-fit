import { Text, type TextProps } from 'react-native';

import { ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TypeScaleRole = keyof typeof Typography;

export type ThemedTextProps = TextProps & {
  /** @default 'body' */
  type?: TypeScaleRole;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'ivory'] }, Typography[type], style]} {...rest} />;
}
