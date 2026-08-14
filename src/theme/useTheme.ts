import { useColorScheme } from 'react-native';

import {
  type ColorTokens,
  type SeverityTokens,
  dark,
  light,
  radii,
  severityFor,
  severitySoftFor,
  spacing,
  type,
} from './tokens';

export interface Theme {
  scheme: 'light' | 'dark';
  colors: ColorTokens;
  severity: SeverityTokens;
  severitySoft: SeverityTokens;
  spacing: typeof spacing;
  radii: typeof radii;
  type: typeof type;
}

function buildTheme(scheme: 'light' | 'dark'): Theme {
  const colors = scheme === 'dark' ? dark : light;
  return {
    scheme,
    colors,
    severity: severityFor(colors),
    severitySoft: severitySoftFor(colors),
    spacing,
    radii,
    type,
  };
}

/**
 * Returns the active theme based on the system color scheme, re-rendering
 * automatically when the user switches Appearance (Settings -> Display).
 */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  return buildTheme(scheme === 'dark' ? 'dark' : 'light');
}
