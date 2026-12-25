import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks';

/**
 * Reusable themed Input with label, helper text, error state, icons, and green focus border.
 * surface: 'white' | 'cream'
 */
export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  helperText,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  multiline = false,
  surface = 'white',
  style,
  inputStyle,
  ...rest
}) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary
      : colors.border;

  const backgroundColor = surface === 'cream' ? colors.creamSoft : colors.surface;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <Text
          style={[
            typography.textVariants.label,
            { color: error ? colors.error : colors.text, marginBottom: spacing.xs + 2 },
          ]}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.field,
          {
            minHeight: multiline ? layout.inputHeight * 2 : layout.inputHeight,
            borderRadius: radius.md,
            borderColor,
            borderWidth: focused || error ? 1.5 : 1,
            backgroundColor,
            paddingHorizontal: spacing.sm + 4,
            alignItems: multiline ? 'flex-start' : 'center',
            paddingVertical: multiline ? spacing.sm : 0,
          },
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={focused ? colors.primary : colors.textMuted}
            style={[styles.leftIcon, multiline && styles.multilineIcon]}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label || placeholder}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            typography.textVariants.body,
            {
              color: colors.text,
              fontSize: typography.sizes.md,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            inputStyle,
          ]}
          {...rest}
        />

        {rightIcon ? (
          <Pressable
            onPress={onRightIconPress}
            accessibilityRole="button"
            accessibilityLabel={label ? `Action for ${label}` : 'Input action'}
            hitSlop={8}
            disabled={!onRightIconPress}
          >
            <Ionicons
              name={rightIcon}
              size={18}
              color={colors.textMuted}
              style={styles.rightIcon}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text
          style={[
            typography.textVariants.caption,
            { color: colors.error, marginTop: spacing.xs },
          ]}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text
          style={[
            typography.textVariants.caption,
            { color: colors.textMuted, marginTop: spacing.xs },
          ]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  field: {
    flexDirection: 'row',
  },
  leftIcon: {
    marginRight: 8,
  },
  multilineIcon: {
    marginTop: 4,
  },
  rightIcon: {
    marginLeft: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 8,
  },
});
