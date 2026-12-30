import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isSecureStoreSupported = Platform.OS !== 'web';

export const appStorage = {
  getItem(key: string) {
    return isSecureStoreSupported ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key);
  },
  setItem(key: string, value: string) {
    return isSecureStoreSupported
      ? SecureStore.setItemAsync(key, value)
      : AsyncStorage.setItem(key, value);
  },
  removeItem(key: string) {
    return isSecureStoreSupported ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key);
  },
};
