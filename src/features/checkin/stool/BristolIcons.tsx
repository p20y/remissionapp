import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

/**
 * The 7 Bristol type icons, ported 1:1 from design/mockups.html Screen 06's
 * `.stool-ic` SVGs (fixed illustrative colors, not theme tokens — same
 * exception as BodyMapFigure.tsx). Each keeps its own viewBox/aspect ratio,
 * centered inside a fixed-size square slot by BristolCard's flex layout.
 */

export function BristolIcon1() {
  return (
    <Svg viewBox="0 0 36 36" width={28} height={28}>
      <Circle cx={10} cy={12} r={5} fill="#8B5E3C" />
      <Circle cx={20} cy={8} r={6} fill="#8B5E3C" />
      <Circle cx={27} cy={15} r={5.5} fill="#8B5E3C" />
      <Circle cx={9} cy={23} r={5} fill="#8B5E3C" />
      <Circle cx={19} cy={25} r={5.5} fill="#8B5E3C" />
    </Svg>
  );
}

export function BristolIcon2() {
  return (
    <Svg viewBox="0 0 36 24" width={28} height={19}>
      <Ellipse cx={18} cy={13} rx={16} ry={9} fill="#A9784C" />
      <Circle cx={10} cy={9} r={4.5} fill="#8B5E3C" />
      <Circle cx={21} cy={7} r={4} fill="#8B5E3C" />
      <Circle cx={26} cy={15} r={4.5} fill="#8B5E3C" />
      <Circle cx={13} cy={17} r={4} fill="#8B5E3C" />
    </Svg>
  );
}

export function BristolIcon3() {
  return (
    <Svg viewBox="0 0 36 16" width={28} height={12}>
      <Rect x={2} y={2} width={32} height={12} rx={6} fill="#C1935F" />
      <Path d="M11 3 Q13 8 10 13" stroke="#8B5E3C" strokeWidth={1.4} fill="none" opacity={0.7} />
      <Path d="M20 3 Q22 8 19 13" stroke="#8B5E3C" strokeWidth={1.4} fill="none" opacity={0.7} />
      <Path d="M28 3 Q30 8 27 13" stroke="#8B5E3C" strokeWidth={1.4} fill="none" opacity={0.7} />
    </Svg>
  );
}

export function BristolIcon4() {
  return (
    <Svg viewBox="0 0 36 14" width={28} height={11}>
      <Rect x={2} y={2} width={32} height={10} rx={5} fill="#D4A876" />
      <Ellipse cx={10} cy={7} rx={5} ry={3.4} fill="#E8C9A0" opacity={0.8} />
    </Svg>
  );
}

export function BristolIcon5() {
  return (
    <Svg viewBox="0 0 36 20" width={28} height={16}>
      <Ellipse cx={12} cy={12} rx={8} ry={7} fill="#E3C39A" />
      <Ellipse cx={24} cy={10} rx={7} ry={6} fill="#E3C39A" />
    </Svg>
  );
}

export function BristolIcon6() {
  return (
    <Svg viewBox="0 0 36 20" width={28} height={16}>
      <Ellipse cx={8} cy={8} rx={5} ry={4} fill="#EAD3B0" />
      <Ellipse cx={17} cy={6} rx={4.5} ry={3.6} fill="#EAD3B0" />
      <Ellipse cx={25} cy={9} rx={5} ry={4} fill="#EAD3B0" />
      <Ellipse cx={12} cy={14} rx={4.5} ry={3.6} fill="#EAD3B0" />
      <Ellipse cx={22} cy={15} rx={4.5} ry={3.6} fill="#EAD3B0" />
    </Svg>
  );
}

export function BristolIcon7() {
  return (
    <Svg viewBox="0 0 36 16" width={28} height={12}>
      <Path
        d="M2 8 Q6 3 10 8 T18 8 T26 8 T34 8 L34 13 Q30 16 26 13 T18 13 T10 13 T2 13 Z"
        fill="#F0E0C4"
        opacity={0.9}
      />
    </Svg>
  );
}

export const BRISTOL_ICONS = {
  1: BristolIcon1,
  2: BristolIcon2,
  3: BristolIcon3,
  4: BristolIcon4,
  5: BristolIcon5,
  6: BristolIcon6,
  7: BristolIcon7,
} as const;
