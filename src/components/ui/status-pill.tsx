import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing, type ThemeColor } from '@/constants/theme';
import type { Status } from '@/core/geometry';

export const STATUS_LABEL: Record<Status, string> = {
  FITS: 'FITS',
  TIGHT: 'TIGHT',
  WONT_FIT: "WON'T FIT",
};

export const STATUS_COLOR: Record<Status, ThemeColor> = {
  FITS: 'fits',
  TIGHT: 'tight',
  WONT_FIT: 'wontFit',
};

type StatusPillProps = {
  status: Status;
};

export function StatusPill({ status }: StatusPillProps) {
  const colorKey = STATUS_COLOR[status];

  return (
    <View style={[styles.pill, { borderColor: Colors[colorKey] }]}>
      <ThemedText type="statusPill" themeColor={colorKey}>
        {STATUS_LABEL[status]}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: Spacing.s8,
    paddingVertical: Spacing.s4,
    alignSelf: 'flex-start',
  },
});
