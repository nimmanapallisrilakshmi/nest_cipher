import { TextStyle } from 'react-native';
import { colors } from './colors';

export const typography: Record<string, TextStyle> = {
  h1: {
    fontSize: 30,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 36,
  },
  h2: {
    fontSize: 27,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 33,
  },
  h3: {
    fontSize: 23,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 29,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 22,
  },
  bodySmall: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.muted,
    lineHeight: 18,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.red,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginTop: 4,
  },
};
