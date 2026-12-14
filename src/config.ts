import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PATH = '/Application/api';

function getHost(): string {
  // Browser: same machine the page was opened from
  if (Platform.OS === 'web') return window.location.hostname;

  // Expo Go / dev build: hostUri looks like "192.168.1.5:8081"
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) return hostUri.split(':')[0];

  // Android emulator fallback (points to the PC)
  return '10.0.2.2';
}

export const API_URL = `http://${getHost()}${API_PATH}`;