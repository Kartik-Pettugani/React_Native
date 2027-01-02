import AsyncStorage from '@react-native-async-storage/async-storage';

export const sessionOptions = {
  storage: AsyncStorage,
  persistSession: true,
  autoRefreshToken: true,
};
