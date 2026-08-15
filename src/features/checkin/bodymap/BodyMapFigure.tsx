import type { ComponentProps, ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { useTheme } from '../../../theme';
import { type BodyZoneId, BODY_ZONE_LABELS } from './zones';

export interface BodyMapFigureProps {
  selectedZones: string[];
  onToggleZone: (zoneId: BodyZoneId) => void;
}

/**
 * react-native-svg's shape components genuinely forward arbitrary extra
 * props to the underlying native touchable (see `extractedProps`'s
 * `[touchableProperty: string]: unknown` index signature) — `accessible`
 * and `accessibilityLabel` are typed, but `accessibilityRole` isn't,
 * despite working identically at runtime. This local alias closes that
 * typing gap for the one prop we need, without loosening anything else.
 */
const TappableEllipse = Ellipse as unknown as ComponentType<
  ComponentProps<typeof Ellipse> & { accessibilityRole?: string }
>;

/**
 * Illustration ported from design/mockups.html Screen 05 (skin, organs,
 * the coiled intestine/colon) — these colors are the illustration's own
 * fixed palette, not theme tokens, same as the mockup. The five tappable
 * zones overlaid on top are new: positioned per design/mockups-v2-teen.html
 * Screen 06's "five big tap zones" layout, translated into this figure's
 * (wider, more detailed) 260x254 viewBox.
 *
 * Zone fill/stroke *does* use theme tokens (sky = discoverable-but-neutral,
 * good = selected) — location is information, never a severity signal, so
 * it deliberately never reaches for maybe/flare colors even when several
 * zones are selected at once.
 */

interface ZoneDef {
  id: BodyZoneId;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

// The wrapping View locks to the viewBox's own aspect ratio (see `styles.wrap`),
// so the SVG always scales uniformly at ~viewBox-width/240pt regardless of
// device width. Every radius below is >=24 viewBox units on both axes, which
// keeps each zone's on-screen hit area comfortably >=44pt at that scale.
const ZONE_DEFS: ZoneDef[] = [
  { id: 'upperBelly', cx: 130, cy: 95, rx: 38, ry: 24 },
  { id: 'left', cx: 100, cy: 150, rx: 26, ry: 32 },
  { id: 'right', cx: 160, cy: 150, rx: 26, ry: 32 },
  { id: 'middle', cx: 130, cy: 150, rx: 26, ry: 26 },
  { id: 'lowerBelly', cx: 130, cy: 190, rx: 34, ry: 24 },
];

export function BodyMapFigure({ selectedZones, onToggleZone }: BodyMapFigureProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <Svg viewBox="0 0 260 254" width="100%" height="100%">
        {/* Head, neck, torso, arms, legs — flesh tone, fixed per the illustration. */}
        <Ellipse cx={130} cy={18} rx={13} ry={14} fill="#F6D3B5" stroke="#E3AD82" strokeWidth={1.6} />
        <Ellipse cx={126} cy={12} rx={6.5} ry={4.4} fill="#F0B8C4" opacity={0.5} />
        <Path d="M124 31 L136 31 L134.5 43 L125.5 43 Z" fill="#F6D3B5" stroke="#E3AD82" strokeWidth={1.4} />
        <Path
          d="M107 46 Q99 68 101 106 Q102 146 108 190 L152 190 Q158 146 159 106 Q161 68 153 46 Q142 40 130 40 Q118 40 107 46 Z"
          fill="#F6D3B5"
          stroke="#E3AD82"
          strokeWidth={1.6}
        />
        <Path
          d="M104 50 Q96 56 94 90 Q93 120 96 150 Q99 153 103 151 Q100 120 101 90 Q102 62 112 54 Z"
          fill="#F6D3B5"
          stroke="#E3AD82"
          strokeWidth={1.4}
        />
        <Path
          d="M156 50 Q164 56 166 90 Q167 120 164 150 Q161 153 157 151 Q160 120 159 90 Q158 62 148 54 Z"
          fill="#F6D3B5"
          stroke="#E3AD82"
          strokeWidth={1.4}
        />
        <Path d="M114 190 Q111 218 113 248 Q116 252 120 250 Q119 222 121 192 Z" fill="#F6D3B5" stroke="#E3AD82" strokeWidth={1.4} />
        <Circle cx={117} cy={208} r={5.5} fill="#F0B8C4" opacity={0.4} />
        <Ellipse cx={115} cy={250} rx={6.5} ry={3.2} fill="#F6D3B5" stroke="#E3AD82" strokeWidth={1.2} />
        <Path d="M146 190 Q149 218 147 248 Q144 252 140 250 Q141 222 139 192 Z" fill="#F6D3B5" stroke="#E3AD82" strokeWidth={1.4} />
        <Circle cx={143} cy={208} r={5.5} fill="#F0B8C4" opacity={0.4} />
        <Ellipse cx={145} cy={250} rx={6.5} ry={3.2} fill="#F6D3B5" stroke="#E3AD82" strokeWidth={1.2} />

        {/* Lungs, heart, liver/pancreas/gallbladder cluster. */}
        <Ellipse cx={116} cy={72} rx={12} ry={17.5} fill="#E8899B" opacity={0.85} />
        <Path d="M116 57 Q113 72 116 87" stroke="#C1607A" strokeWidth={1} fill="none" opacity={0.6} />
        <Ellipse cx={144} cy={72} rx={12} ry={17.5} fill="#E8899B" opacity={0.85} />
        <Path d="M144 57 Q147 72 144 87" stroke="#C1607A" strokeWidth={1} fill="none" opacity={0.6} />
        <Path
          d="M130 86 C125.5 79 116 79.9 116 87 C116 94.5 130 105 130 105 C130 105 144 94.5 144 87 C144 79.9 134.5 79 130 86 Z"
          fill="#C1544B"
        />
        <Path d="M83 98 Q84 92 92 92 Q104 92 106 98 Q107 104 100 105 Q90 106 84 103 Q83 101 83 98 Z" fill="#D9A45C" />
        <Ellipse cx={90} cy={109} rx={6} ry={3} fill="#E8D9A0" opacity={0.7} />
        <Path d="M112 94 Q126 90 132 100 Q134 110 122 112 Q110 110 108 102 Q108 96 112 94 Z" fill="#6B3A2E" />
        <Circle cx={133} cy={104} r={3.2} fill="#5FA36B" />

        {/* Colon frame + coiled small intestine. */}
        <Path
          d="M100 116 Q96 154 100 182 Q103 194 130 196 Q157 194 160 182 Q164 154 160 116 Q145 107 130 109 Q115 107 100 116 Z"
          fill="none"
          stroke="#D9793A"
          strokeWidth={9}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Path
          d="M104 120 Q100 152 104 178 Q107 189 130 191 Q153 189 156 178 Q160 152 156 120 Q144 112 130 114 Q116 112 104 120 Z"
          fill="#F0B8B0"
        />
        <G stroke="#D98A9A" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6}>
          <Path d="M108 126 Q120 121 132 126 Q144 131 152 126" />
          <Path d="M106 136 Q118 143 130 136 Q142 129 154 136" />
          <Path d="M106 146 Q120 139 132 146 Q144 153 154 146" />
          <Path d="M108 156 Q120 163 132 156 Q142 149 152 156" />
          <Path d="M110 166 Q122 161 132 166 Q142 171 150 166" />
          <Path d="M114 176 Q124 173 132 176 Q140 179 146 176" />
        </G>
        <Ellipse cx={130} cy={193} rx={7} ry={6} fill="#C1544B" opacity={0.85} />

        {/* Tappable zones — the actual interaction surface. */}
        {ZONE_DEFS.map((zone) => {
          const selected = selectedZones.includes(zone.id);
          return (
            <TappableEllipse
              key={zone.id}
              cx={zone.cx}
              cy={zone.cy}
              rx={zone.rx}
              ry={zone.ry}
              fill={selected ? theme.colors.good : theme.colors.skySoft}
              fillOpacity={selected ? 0.3 : 0.4}
              stroke={selected ? theme.colors.good : theme.colors.sky}
              strokeWidth={selected ? 2.5 : 2}
              onPress={() => onToggleZone(zone.id)}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`${BODY_ZONE_LABELS[zone.id]}, ${selected ? 'selected' : 'not selected'}`}
            />
          );
        })}

      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 240,
    // Matches the viewBox's own 260:254 ratio so the SVG scales uniformly
    // (no letterboxing/stretching) at a predictable ~width/260 factor.
    aspectRatio: 260 / 254,
  },
});
