import { useRef, useState } from 'react';
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useTheme } from '../theme';

export interface Slider010Props {
  /** Used as both the visible field label and the accessibility label — e.g. "Pain level". */
  label: string;
  value: number;
  onChange: (value: number) => void;
  accessibilityHint?: string;
}

const MIN = 0;
const MAX = 10;
const THUMB_SIZE = 17;

function clamp(value: number): number {
  return Math.max(MIN, Math.min(MAX, Math.round(value)));
}

/**
 * 0-10 pain/fatigue-style slider. Matches `.slider-track{height:7px}` +
 * `.slider-thumb{width:17px;height:17px}`. Built on `PanResponder` (core
 * React Native, no extra native module) rather than a community Slider
 * package, since this project stays inside Expo Go — see ARCHITECTURE.md §1.
 */
export function Slider010({ label, value, onChange, accessibilityHint }: Slider010Props) {
  const theme = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);

  // PanResponder is created once (via useRef) so gesture handlers stay
  // stable across renders, but that means its closures would otherwise
  // capture stale `trackWidth`/`onChange` from the first render. Refs let
  // the handlers always read the latest values without recreating the
  // responder.
  const trackWidthRef = useRef(0);
  trackWidthRef.current = trackWidth;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  function handleTouch(locationX: number) {
    const width = trackWidthRef.current;
    if (width <= 0) return;
    onChangeRef.current(clamp((locationX / width) * MAX));
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event: GestureResponderEvent) => handleTouch(event.nativeEvent.locationX),
      onPanResponderMove: (event: GestureResponderEvent) => handleTouch(event.nativeEvent.locationX),
    })
  );

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName === 'increment') {
      onChange(clamp(value + 1));
    } else if (event.nativeEvent.actionName === 'decrement') {
      onChange(clamp(value - 1));
    }
  }

  const percent = (value / MAX) * 100;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: theme.colors.sub }]}>{label}</Text>
        <Text style={[styles.value, { color: theme.colors.ink }]}>{value}/10</Text>
      </View>
      <View
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        style={styles.trackWrap}
        {...panResponder.current.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityValue={{ min: MIN, max: MAX, now: value, text: `${value} out of 10` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={handleAccessibilityAction}
      >
        <View style={[styles.track, { backgroundColor: theme.colors.line }]}>
          <View style={[styles.fill, { width: `${percent}%`, backgroundColor: theme.colors.good }]} />
        </View>
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              left: `${percent}%`,
              backgroundColor: theme.colors.good,
              borderColor: theme.colors.card,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
  },
  // Extra vertical padding around the 7px visual track gives the drag
  // gesture a taller hit area than the line itself, closer to the ≥44pt
  // guideline for an isolated adjustable control.
  trackWrap: {
    justifyContent: 'center',
    paddingVertical: 18,
    marginHorizontal: 9,
  },
  track: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 3,
    marginLeft: -THUMB_SIZE / 2,
    top: '50%',
    marginTop: -THUMB_SIZE / 2,
  },
});
