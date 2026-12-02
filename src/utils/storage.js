
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export const storage = {

    setToken: async (token) => {
        await AsyncStorage.setItem(TOKEN_KEY, token);
    },

    getToken: async () => {
        return await AsyncStorage.getItem(TOKEN_KEY);
    },

    removeToken: async () => {
        await AsyncStorage.removeItem(TOKEN_KEY);
    },

    setUser: async (user) => {
        await AsyncStorage.setItem(
            USER_KEY,
            JSON.stringify(user)
        );
    },

    getUser: async () => {
        const user = await AsyncStorage.getItem(USER_KEY);

        return user ? JSON.parse(user) : null;
    },

    removeUser: async () => {
        await AsyncStorage.removeItem(USER_KEY);
    },

    clear: async () => {
        await AsyncStorage.removeItem(TOKEN_KEY);
        await AsyncStorage.removeItem(USER_KEY);
    },
};
