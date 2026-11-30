import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config/constants';

export const storage = {
    setToken: async (token) => {
        await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
    },

    getToken: async () => {
        return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    },

    setUser: async (user) => {
        await AsyncStorage.setItem(
            STORAGE_KEYS.USER,
            JSON.stringify(user)
        );
    },

    getUser: async () => {
        const user = await AsyncStorage.getItem(STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    },

    clear: async () => {
        await AsyncStorage.multiRemove([
            STORAGE_KEYS.TOKEN,
            STORAGE_KEYS.USER,
        ]);

        const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
        if (token !== null) {
            throw new Error('Token not removed');
        }
    },
};