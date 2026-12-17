import { Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';

const RLM = '\u200F';

const V = {
  display: { fontFamily: F.ruqaa, fontSize: 40, lineHeight: 64, color: 'ink' },
  h1: { fontFamily: F.ruqaa, fontSize: 31, lineHeight: 64, color: 'ink' },
  h2: { fontFamily: F.handBold, fontSize: 21, lineHeight: 32, color: 'ink' },
  note: { fontFamily: F.hand, fontSize: 17, lineHeight: 32, color: 'ink' },
  small: { fontFamily: F.hand, fontSize: 14, lineHeight: 26, color: 'inkSoft' },
  tiny: { fontFamily: F.sans, fontSize: 12.5, lineHeight: 18, color: 'inkSoft' },
  body: { fontFamily: F.sans, fontSize: 16.5, lineHeight: 32, color: 'ink' },
  bold: { fontFamily: F.sansBold, fontSize: 17, lineHeight: 32, color: 'ink' },
  code: { fontFamily: F.mono, fontSize: 13, lineHeight: 23, color: 'ink' },
  latin: { fontFamily: F.latin, fontSize: 18, lineHeight: 24, color: 'ink' },
};

/** نص عربي: محاذاة يمين واتجاه RTL حتى لو بدأ بكلمة إنجليزي */
export function T({ v = 'body', c, center, ltr, f, size, lh, style, children, ...rest }) {
  const t = useTheme();
  const base = V[v] || V.body;
  const color = c ? t[c] || c : t[base.color];
  return (
    <Text
      {...rest}
      style={[
        base,
        { color, textAlign: center ? 'center' : ltr ? 'left' : 'right', writingDirection: ltr ? 'ltr' : 'rtl' },
        f && { fontFamily: F[f] || f },
        size && { fontSize: size, lineHeight: lh || Math.round(size * 1.75) },
        lh && { lineHeight: lh },
        style,
      ]}
    >
      {ltr ? null : RLM}
      {children}
    </Text>
  );
}

/** جزء جوه سطر (من غير محاذاة) */
export function Span({ f, c, size, style, children, ...rest }) {
  const t = useTheme();
  return (
    <Text {...rest} style={[f && { fontFamily: F[f] || f }, c && { color: t[c] || c }, size && { fontSize: size }, style]}>
      {children}
    </Text>
  );
}

/** حقل كتابة بخط الإيد وتحته خط */
export function Field({ label, hint, value, onChangeText, multiline, ltr, mono, big, style, inputStyle, minHeight, ref, ...rest }) {
  const t = useTheme();
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? <T v="small">{label}</T> : null}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        placeholderTextColor={t.pencil}
        selectionColor={t.margin}
        cursorColor={t.redPen}
        accessibilityLabel={label || rest.placeholder}
        autoCapitalize={ltr ? 'none' : 'sentences'}
        autoCorrect={!ltr}
        {...rest}
        style={[
          {
            fontFamily: mono ? F.mono : F.hand,
            fontSize: mono ? 13.5 : big ? 22 : 17,
            color: t.inkBlue,
            textAlign: ltr ? 'left' : 'right',
            writingDirection: ltr ? 'ltr' : 'rtl',
            textAlignVertical: multiline ? 'top' : 'center',
            minHeight: minHeight || (multiline ? 96 : 46),
            borderBottomWidth: 2,
            borderBottomColor: t.pencil,
            paddingHorizontal: 2,
            paddingVertical: multiline ? 6 : 4,
          },
          multiline && { lineHeight: mono ? 23 : 32 },
          inputStyle,
        ]}
      />
      {hint ? <T v="tiny">{hint}</T> : null}
    </View>
  );
}
