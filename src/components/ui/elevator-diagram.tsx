import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

/** TOKENS.md — elevator plan, 2.2 px/in. */
const PX = 2.2;
const STAGE_HEIGHT = 238;
const PLAN_HEIGHT = 206;

type ElevatorDiagramProps = {
  carWidthIn: number;
  carDepthIn: number;
  itemLengthIn: number;
  itemDepthIn: number;
  caption: string;
};

/** Static plan view: car floor and item laid flat, deliberately overrunning the car when it won't lay flat. */
export function ElevatorDiagram({ carWidthIn, carDepthIn, itemLengthIn, itemDepthIn, caption }: ElevatorDiagramProps) {
  const carW = Math.round(carWidthIn * PX);
  const carD = Math.round(carDepthIn * PX);
  const itemLen = Math.round(itemLengthIn * PX);
  const itemDep = Math.round(itemDepthIn * PX);

  return (
    <View style={styles.stage}>
      <View style={styles.plan}>
        <View style={[styles.car, { width: carW, height: carD, marginLeft: -carW / 2, marginTop: -carD / 2 }]} />
        <View
          style={[styles.item, { width: itemLen, height: itemDep, marginLeft: -itemLen / 2, marginTop: -itemDep / 2 }]}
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
    height: PLAN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  car: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    borderWidth: 2,
    borderColor: Colors.wall,
    backgroundColor: Colors.surface,
  },
  item: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    borderWidth: 1,
    borderColor: Colors.terracotta,
    backgroundColor: Colors.terracottaTint,
    transform: [{ rotate: '-47deg' }],
  },
  captionRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 2,
    alignItems: 'center',
  },
});
