export const LightTheme = {
  mode: 'light',
  colors: {
    background: '#F6F7FB',
    card: '#FFFFFF',
    primary: '#FF4D00',
    secondary: '#0B1F3A',
    accent: '#00C2A8',
    text: '#10131A',
    muted: '#6B7280',
    inputBg: '#F1F2F6',
    inputBorder: '#E4E7EF',
    error: '#E53935',
  },
};

export const DarkTheme = {
  mode: 'dark',
  colors: {
    background: '#0B0C14',
    card: '#141826',
    primary: '#FF4D00',
    secondary: '#F9F871',
    accent: '#00E0B8',
    text: '#F6F4F0',
    muted: '#9AA3B2',
    inputBg: '#1E2233',
    inputBorder: '#2B3148',
    error: '#FF6B6B',
  },
};

export function getTheme(scheme) {
  return scheme === 'dark' ? DarkTheme : LightTheme;
}
