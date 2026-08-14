import { type StyleProp, StyleSheet, TextInput, type TextInputProps, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';

export interface TextFieldProps
  extends Pick<
    TextInputProps,
    | 'value'
    | 'onChangeText'
    | 'placeholder'
    | 'keyboardType'
    | 'autoCapitalize'
    | 'autoCorrect'
    | 'maxLength'
    | 'editable'
    | 'secureTextEntry'
    | 'onBlur'
    | 'onFocus'
    | 'onSubmitEditing'
    | 'returnKeyType'
  > {
  multiline?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Matches `.textin{background:var(--a-bg); border:1px solid var(--a-line); border-radius:11px; padding:9px 11px; font-size:12.5px}` and `.textarea{min-height:38px}`. */
export function TextField({ multiline, style, accessibilityLabel, ...rest }: TextFieldProps) {
  const theme = useTheme();

  return (
    <TextInput
      accessibilityLabel={accessibilityLabel ?? rest.placeholder}
      placeholderTextColor={theme.colors.sub}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      style={[
        styles.field,
        multiline && styles.multiline,
        { backgroundColor: theme.colors.bg, borderColor: theme.colors.line, color: theme.colors.ink },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    borderWidth: 1,
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 11,
    fontSize: 12.5,
    minHeight: 44,
  },
  multiline: {
    minHeight: 44,
    paddingTop: 9,
  },
});
