import { useCallback } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

const TRACK_HEIGHT = 46;
const HANDLE_WIDTH = 4;
const HANDLE_HEIGHT = 30;

type TiltDialProps = {
  angleDeg: number;
  onChange: (angleDeg: number) => void;
  /** "BEST ANGLE 90°" or "NO ANGLE CLEARS THIS OPENING". */
  hint: string;
};

/** The tilt dial: a pointer-driven track mapping x-position to 0–90°, live. */
export function TiltDial({ angleDeg, onChange, hint }: TiltDialProps) {
  const trackWidth = useSharedValue(0);

  const handleLayout = (e: LayoutChangeEvent) => {
    trackWidth.value = e.nativeEvent.layout.width;
  };

  const setAngleFromX = useCallback(
    (x: number, width: number) => {
      if (width <= 0) return;
      const t = Math.max(0, Math.min(1, x / width));
      onChange(Math.round(t * 90));
    },
    [onChange],
  );

  const pan = Gesture.Pan()
    .activeOffsetX([-2, 2])
    .failOffsetY([-10, 10])
    .onBegin((e) => {
      runOnJS(setAngleFromX)(e.x, trackWidth.value);
    })
    .onUpdate((e) => {
      runOnJS(setAngleFromX)(e.x, trackWidth.value);
    });

  const anglePct = Math.max(0, Math.min(100, (angleDeg / 90) * 100));

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.track} onLayout={handleLayout} hitSlop={{ top: 14, bottom: 14 }}>
        <View style={styles.baseLine} />
        <View style={[styles.fillLine, { width: `${anglePct}%` }]} />
        <View style={[styles.handle, { left: `${anglePct}%`, marginLeft: -HANDLE_WIDTH / 2 }]} />
        <ThemedText type="eyebrow" themeColor="faint" style={styles.labelLeft}>
          0° FLAT
        </ThemedText>
        <ThemedText type="eyebrow" themeColor="faint" style={styles.labelRight}>
          90° ON END
        </ThemedText>
        <ThemedText type="eyebrow" themeColor="faint" style={styles.hint}>
          {hint}
        </ThemedText>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    justifyContent: 'center',
  },
  baseLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 22,
    height: 2,
    backgroundColor: Colors.rule,
  },
  fillLine: {
    position: 'absolute',
    left: 0,
    top: 22,
    height: 2,
    backgroundColor: Colors.terracotta,
  },
  handle: {
    position: 'absolute',
    top: 8,
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
    backgroundColor: Colors.ivory,
  },
  labelLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  labelRight: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  hint: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    textAlign: 'center',
  },
});
