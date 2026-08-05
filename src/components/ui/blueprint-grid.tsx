import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { Colors, GridSize } from '@/constants/theme';

/**
 * The 26×26px hairline blueprint grid behind every screen. RN has no
 * `background-image`, so this tiles thin absolutely-positioned lines across
 * the measured container instead of porting the prototype's CSS gradients.
 */
export function BlueprintGrid() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  const columns = Math.ceil(size.width / GridSize);
  const rows = Math.ceil(size.height / GridSize);

  return (
    <View style={StyleSheet.absoluteFill} onLayout={handleLayout} pointerEvents="none">
      {Array.from({ length: columns }, (_, i) => (
        <View key={`v${i}`} style={[styles.vLine, { left: i * GridSize }]} />
      ))}
      {Array.from({ length: rows }, (_, i) => (
        <View key={`h${i}`} style={[styles.hLine, { top: i * GridSize }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.grid,
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.grid,
  },
});
