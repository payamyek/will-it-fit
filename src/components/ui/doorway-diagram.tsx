import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

/** TOKENS.md — doorway aperture, 4.4 px/in. */
const PX = 4.4;
const STAGE_HEIGHT = 250;
const CAPTION_GAP = 26;

type DoorwayDiagramProps = {
  /** Item cross-section, inches. */
  itemD: number;
  itemH: number;
  openingWidthIn: number;
  /** Live tilt, 0–90°. */
  angleDeg: number;
  /** presented(item, angleDeg), inches — the width shown by the presented-width bar. */
  presentedIn: number;
  jambColor: string;
  caption: string;
};

/** The doorway cross-section stage: rotating item rect, jambs, and the live presented-width bar. */
export function DoorwayDiagram({ itemD, itemH, openingWidthIn, angleDeg, presentedIn, jambColor, caption }: DoorwayDiagramProps) {
  const itemW = Math.round(itemD * PX);
  const itemHeightPx = Math.round(itemH * PX);
  const openPx = Math.round(openingWidthIn * PX);
  const needPx = Math.round(presentedIn * PX);

  const rotateStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(`${angleDeg}deg`, { duration: 280, easing: Easing.bezier(0.32, 0.72, 0, 1) }) }],
  }));

  const jambStyle = useAnimatedStyle(() => ({
    width: withTiming(openPx, { duration: 300, easing: Easing.ease }),
    marginLeft: withTiming(-openPx / 2, { duration: 300, easing: Easing.ease }),
  }));

  return (
    <View style={styles.stage}>
      <View style={styles.crosshairH} />
      <View style={styles.crosshairV} />
      <Animated.View
        style={[styles.item, { width: itemW, height: itemHeightPx, marginLeft: -itemW / 2, marginTop: -itemHeightPx / 2 }, rotateStyle]}
      />
      <Animated.View style={[styles.jambs, { bottom: CAPTION_GAP, borderColor: jambColor }, jambStyle]} />
      <View style={[styles.presentedBar, { width: needPx, marginLeft: -needPx / 2, backgroundColor: jambColor }]} />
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
  crosshairH: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: Colors.rule,
  },
  crosshairV: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.rule,
  },
  item: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.wall,
  },
  jambs: {
    position: 'absolute',
    left: '50%',
    top: 0,
    borderLeftWidth: 3,
    borderRightWidth: 3,
  },
  presentedBar: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    height: 2,
    opacity: 0.85,
  },
  captionRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 6,
    alignItems: 'center',
  },
});
