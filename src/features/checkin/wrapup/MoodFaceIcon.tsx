import Svg, { Circle, Line, Path } from 'react-native-svg';

import type { Mood } from '../../../data/models/checkIn';

interface MoodFaceIconProps {
  mood: Mood;
  color: string;
}

/** SVG faces transcribed from design/mockups-v2-teen.html Screen 05. */
export function MoodFaceIcon({ mood, color }: MoodFaceIconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={26} height={26} accessibilityElementsHidden>
      <Circle cx="8.5" cy="10" r="1.6" fill={color} />
      <Circle cx="15.5" cy="10" r="1.6" fill={color} />
      {mood === 'great' ? (
        <Path d="M7.5 14.5 Q12 19 16.5 14.5" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ) : null}
      {mood === 'okay' ? (
        <Path d="M8 15 Q12 17.5 16 15" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ) : null}
      {mood === 'meh' ? (
        <Line x1="8" y1="15.5" x2="16" y2="15.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      ) : null}
      {mood === 'low' ? (
        <Path d="M8 16.5 Q12 14 16 16.5" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ) : null}
      {mood === 'rough' ? (
        <>
          <Path d="M8 17 Q12 13.5 16 17" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <Path d="M6.5 7.5 L10 9" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
          <Path d="M17.5 7.5 L14 9" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : null}
    </Svg>
  );
}
