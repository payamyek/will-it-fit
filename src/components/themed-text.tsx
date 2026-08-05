import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type LegacyType = 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
type V1Type = keyof typeof Typography;

export type ThemedTextProps = TextProps & {
  // LegacyType values are consumed only by the default Expo boilerplate
  // (index/explore screens, hint-row, web-badge, collapsible), which the
  // app-shell rebuild replaces. Remove alongside that work.
  type?: LegacyType | V1Type;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[
        { color: theme[themeColor ?? 'text'] },
        type === 'default' && legacyStyles.default,
        type === 'title' && legacyStyles.title,
        type === 'small' && legacyStyles.small,
        type === 'smallBold' && legacyStyles.smallBold,
        type === 'subtitle' && legacyStyles.subtitle,
        type === 'link' && legacyStyles.link,
        type === 'linkPrimary' && legacyStyles.linkPrimary,
        type === 'code' && legacyStyles.code,
        type in Typography && Typography[type as V1Type],
        style,
      ]}
      {...rest}
    />
  );
}

const legacyStyles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
