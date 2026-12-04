
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';

const BackHeader = ({
    title,
    subtitle,
    onBack,
}) => {

    const navigation = useNavigation();
    const notificationCount = 58;
    const handleBack = () => {
        if (onBack) {
            onBack();
        } else if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate('Home');
        }
    };

    const handleNotification = () => {
        navigation.navigate('Notifications');
    };

    return (

        <View style={styles.header}>
            {/* Back Button */}

            <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
                activeOpacity={0.7}
            >
                <Ionicons
                    name="arrow-back"
                    size={21}
                    color="#319B7D"
                />
            </TouchableOpacity>

            {/* Header Text */}
            <View style={styles.headerText}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
                {subtitle ? (
                    <Text style={styles.subtitle} numberOfLines={1} >{subtitle}</Text>
                ) : null}
            </View>

            {/* Notification Button */}

            <TouchableOpacity
                style={styles.notificationButton}
                onPress={handleNotification}
                activeOpacity={0.7}
            >
                <Ionicons name="notifications-outline" size={23} color="#319B7D" />
                {notificationCount > 0 && (
                    <View style={styles.notificationBadge}>
                        <Text style={styles.badgeText}>
                            {notificationCount > 99
                                ? '99+'
                                : notificationCount}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
};

export default BackHeader;


const styles = StyleSheet.create({
    header: {
        minHeight: 76,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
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
    },
    // Header Text

    headerText: {
        flex: 1,
        justifyContent: 'center',
    },

    title: {
        color: '#203A31',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 0.2,
    },

    subtitle: {
        color: '#87968F',
        fontSize: 12,
        fontWeight: '500',
        marginTop: 4,
    },

    // Notification

    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#EAF6F1',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10,
    },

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
