
import React, { useEffect, useState } from 'react';

import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { userApi } from '../api/userApi';
import { useAuth } from '../context/AuthContext';
import Colors from '../theme/Color';

const BackHeader = ({
    title,
    subtitle,
    onBack,
}) => {

    const navigation = useNavigation();
    // Authentication Context
    const {
        token,
        loading: authLoading,
        isAuthenticated,
    } = useAuth();

    // Notification Count
    const [notificationsTotal, setNotificationsTotal] = useState(0);
    // Fetch Notification History
    useEffect(() => {
        if (authLoading || !isAuthenticated || !token) {
            return;
        }

        let isMounted = true;
        const fetchNotifications = async () => {
            try {
                const response = await userApi.getHistory(token, 'all', 100);
                if (!isMounted) return;
                // Get notification count
                const data = response?.total;
                const count = data ?? 0;
                setNotificationsTotal(Number(count) || 0);
            } catch (error) {
                console.log('Notification fetch error:', error?.message || error);
            }
        };

        fetchNotifications();
        return () => {
            isMounted = false;
        };

    }, [token, authLoading, isAuthenticated]);


    // Back Navigation
    const handleBack = () => {
        if (onBack) {
            onBack();
        } else if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate('Home');
        }
    };

    // Notification Navigation
    const handleNotification = () => {
        navigation.navigate('Notifications');
    };


    return (
        <View style={styles.header}>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
                <Ionicons name="arrow-back" size={21} color={Colors.themeColor} />
            </TouchableOpacity>

            {/* Header Title */}
            <View style={styles.headerText}>
                <Text style={styles.title} numberOfLines={1}> {title}</Text>
                {subtitle ? (
                    <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
                ) : null}
            </View>

            {/* Notification Button */}
            <TouchableOpacity style={styles.notificationButton} onPress={handleNotification} activeOpacity={0.7} >
                <Ionicons name="notifications-outline" size={23} color={Colors.themeColor} />
                {/* Notification Badge */}
                {notificationsTotal > 0 && (
                    <View style={styles.notificationBadge}>
                        <Text style={styles.badgeText}>{notificationsTotal > 99 ? '99+' : notificationsTotal}</Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );

};

export default BackHeader;

// Styles
const styles = StyleSheet.create({
    header: {
        minHeight: 100,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 12,
        backgroundColor: Colors.themeColor,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F3F1',
        elevation: 2,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.04,
        shadowRadius: 4,
    },
    // Back Button
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#EAF6F1',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 13,
        marginTop: 40,
    },
    // Header Text
    headerText: {
        flex: 1,
        justifyContent: 'center',
        marginTop: 40
    },
    title: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 0.2,
    },
    subtitle: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '500',
        marginTop: 4,
    },
    // Notification Button
    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#EAF6F1',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10,
        marginTop: 40,
    },
    // Notification Badge
    notificationBadge: {
        position: 'absolute',
        top: 3,
        right: 3,
        minWidth: 17,
        height: 17,
        borderRadius: 10,
        backgroundColor: '#EF4444',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
        borderWidth: 1.5,
        borderColor: '#FFFFFF',
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: 'bold',
    },

});
