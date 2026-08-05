import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { formatMeasurement, type Units } from '@/core/units/convert';

/** TOKENS.md — corner plan, 2.2 px/in. Fixed plan box matching the prototype's drawing. */
const PX = 2.2;
const STAGE_HEIGHT = 238;
const BOX_W = 306;
const BOX_H = 206;

type CornerDiagramProps = {
  w1In: number;
  w2In: number;
  itemLengthIn: number;
  itemDepthIn: number;
  units: Units;
  caption: string;
};

/** Static plan view of the real turn: outer + inner walls as two L-shapes, the item pivoting through the inner corner. */
export function CornerDiagram({ w1In, w2In, itemLengthIn, itemDepthIn, units, caption }: CornerDiagramProps) {
  const w1 = Math.round(w1In * PX);
  const innerVerticalHeight = Math.round(BOX_H - w2In * PX);
  const innerHorizontalWidth = Math.round(BOX_W - w1In * PX);
  const itemLen = Math.round(itemLengthIn * PX);
  const itemDep = Math.round(itemDepthIn * PX);

  return (
    <View style={styles.stage}>
      <View style={styles.plan}>
        <View style={[styles.wall, styles.outerVertical]} />
        <View style={[styles.wall, styles.outerHorizontal]} />
        <View style={[styles.wall, { left: w1, top: 0, width: 2, height: innerVerticalHeight }]} />
        <View style={[styles.wall, { left: w1, top: innerVerticalHeight, width: innerHorizontalWidth, height: 2 }]} />
        <View style={styles.w1Label}>
          <ThemedText type="eyebrow" themeColor="faint">
            {formatMeasurement(w1In, units)}
          </ThemedText>
        </View>
        <View style={styles.w2Label}>
          <ThemedText type="eyebrow" themeColor="faint">
            {formatMeasurement(w2In, units)}
          </ThemedText>
        </View>
        <View
          style={[
            styles.item,
            {
              left: w1,
              top: innerVerticalHeight,
              width: itemLen,
              height: itemDep,
              marginLeft: -itemLen / 2,
              marginTop: -itemDep / 2,
            },
          ]}
        />
      </View>
      <View style={styles.captionRow}>
        <ThemedText type="eyebrow" themeColor="faint">
          {caption}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    height: STAGE_HEIGHT,
    overflow: 'hidden',
  },
  plan: {
    width: BOX_W,
    height: BOX_H,
  },
  wall: {
    position: 'absolute',
    backgroundColor: Colors.wall,
  },
  outerVertical: {
    left: 0,
    top: 0,
    width: 2,
    height: BOX_H,
  },
  outerHorizontal: {
    left: 0,
    bottom: 0,
    width: BOX_W,
    height: 2,
  },
  w1Label: {
    position: 'absolute',
    left: 6,
    top: 8,
  },
  w2Label: {
    position: 'absolute',
    right: 6,
    bottom: 8,
  },
  item: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: Colors.terracotta,
    backgroundColor: Colors.terracottaTint,
    transform: [{ rotate: '-45deg' }],
  },
  captionRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 2,
    alignItems: 'center',
  },
});
