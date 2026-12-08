
import React, { useEffect, useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    ActivityIndicator,
} from 'react-native';

import NetInfo from '@react-native-community/netinfo';

const InternetConnection = () => {

    const [isConnected, setIsConnected] = useState(null);
    const [checking, setChecking] = useState(false);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            const connected =
                state.isConnected === true &&
                state.isInternetReachable !== false;
            setIsConnected(connected);
        });
        return () => unsubscribe();
    }, []);

    const checkConnection = async () => {
        setChecking(true);
        try {
            const state = await NetInfo.fetch();
            const connected =
                state.isConnected === true &&
                state.isInternetReachable !== false;
            setIsConnected(connected);
        } catch (error) {
            setIsConnected(false);
        } finally {
            setChecking(false);
        }
    };

    const openSettings = () => {
        Linking.openSettings();
    };

    if (isConnected !== false) {
        return null;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.icon}>📡</Text>
            <Text style={styles.title}>
                No Internet Connection!
            </Text>
            <Text style={styles.message}>
                Please check your internet connection and try again.
            </Text>

            <TouchableOpacity
                style={styles.button}
                onPress={checkConnection}
                disabled={checking}
            >
                {checking ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>
                        Try Again
                    </Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.settingsButton}
                onPress={openSettings}
            >
                <Text style={styles.settingsText}>
                    Go to Settings
                </Text>
            </TouchableOpacity>

        </View>
    );
};

const styles = StyleSheet.create({

    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        elevation: 20,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
    },

    icon: {
        fontSize: 55,
        marginBottom: 20,
    },

    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#222',
        marginBottom: 10,
    },

    message: {
        fontSize: 15,
        color: '#666',
        textAlign: 'center',
        marginBottom: 25,
    },

    button: {
        backgroundColor: '#007bff',
        paddingVertical: 12,
        paddingHorizontal: 35,
        borderRadius: 8,
        minWidth: 130,
        alignItems: 'center',
    },

    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },

    settingsButton: {
        marginTop: 18,
        padding: 10,
    },

    settingsText: {
        color: '#007bff',
        fontSize: 15,
        fontWeight: '600',
    },

});

export default InternetConnection;