import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme';

export interface FootNoteProps {
  children: ReactNode;
}

/** Matches `.foot-note{font-size:9.5px; text-align:center; font-style:italic}` — disclaimers, "not medical advice" text, etc. */
export function FootNote({ children }: FootNoteProps) {
  const theme = useTheme();
  return <Text style={[styles.text, { color: theme.colors.sub }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  text: {
    fontSize: 9.5,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 8,
    paddingTop: 2,
  },
});
