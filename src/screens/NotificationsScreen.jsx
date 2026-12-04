
import React, { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import BackHeader from '../components/BackHeader';

const initialNotifications = [
    {
        id: '1',
        title: 'Welcome!',
        message: 'Welcome to our app. We are happy to have you here.',
        time: 'Just now',
        type: 'success',
        read: false,
    },
    {
        id: '2',
        title: 'Payment Successful',
        message: 'Your payment has been successfully completed.',
        time: '2 hours ago',
        type: 'payment',
        read: false,
    },
    {
        id: '3',
        title: 'Account Update',
        message: 'Your account information has been updated successfully.',
        time: 'Yesterday',
        type: 'account',
        read: true,
    },
    {
        id: '4',
        title: 'New Offer Available',
        message: 'Check out the latest offers available for you.',
        time: '2 days ago',
        type: 'offer',
        read: true,
    },
];

const notificationStyles = {
    success: {
        icon: 'checkmark-circle',
        color: '#319B7D',
        background: '#E8F6F0',
    },
    payment: {
        icon: 'wallet',
        color: '#4787D9',
        background: '#EAF2FF',
    },
    account: {
        icon: 'person-circle',
        color: '#9870D9',
        background: '#F2EDFF',
    },
    offer: {
        icon: 'gift',
        color: '#E69A38',
        background: '#FFF4E5',
    },
    default: {
        icon: 'notifications',
        color: '#319B7D',
        background: '#E8F6F0',
    },
};

const NotificationsScreen = ({ navigation }) => {
    const [notifications, setNotifications] = useState(initialNotifications);
    const [activeTab, setActiveTab] = useState('All');
    const unreadCount = notifications.filter(item => !item.read).length;

    const filteredNotifications =
        activeTab === 'Unread'
            ? notifications.filter(item => !item.read)
            : notifications;

    const markAsRead = (id) => {
        setNotifications(prev =>
            prev.map(item =>
                item.id === id ? { ...item, read: true } : item
            )
        );
    };

    const markAllAsRead = () => {
        setNotifications(prev =>
            prev.map(item => ({ ...item, read: true }))
        );
    };

    const deleteNotification = (id) => {
        setNotifications(prev => prev.filter(item => item.id !== id));
    };

    const renderNotification = ({ item }) => {
        const style =
            notificationStyles[item.type] || notificationStyles.default;

        return (
            <TouchableOpacity
                activeOpacity={0.8}
                style={[
                    styles.notificationCard,
                    !item.read && styles.unreadCard,
                ]}
                onPress={() => markAsRead(item.id)}
            >
                <View
                    style={[
                        styles.iconContainer,
                        { backgroundColor: style.background },
                    ]}
                >
                    <Ionicons
                        name={style.icon}
                        size={23}
                        color={style.color}
                    />
                </View>

                <View style={styles.notificationContent}>
                    <View style={styles.titleRow}>
                        <Text style={styles.notificationTitle}>
                            {item.title}
                        </Text>

                        {!item.read && <View style={styles.unreadDot} />}
                    </View>

                    <Text style={styles.notificationMessage}>
                        {item.message}
                    </Text>

                    <View style={styles.bottomRow}>
                        <View style={styles.timeContainer}>
                            <Ionicons
                                name="time-outline"
                                size={13}
                                color="#A0AAA5"
                            />
                            <Text style={styles.timeText}>{item.time}</Text>
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() => deleteNotification(item.id)}
                        >
                            <Ionicons
                                name="trash-outline"
                                size={17}
                                color="#A0AAA5"
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.safeArea}>
            <StatusBar
                backgroundColor="#FFFFFF"
                barStyle="dark-content"
            />

            <BackHeader
                title="Notifications"
                subtitle="Stay updated with your activity"
                onNotification={() => { }}
            />

            <View style={styles.container}>
                {/* Summary */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryLeft}>
                        <View style={styles.summaryIcon}>
                            <Ionicons
                                name="notifications"
                                size={25}
                                color="#319B7D"
                            />
                        </View>

                        <View>
                            <Text style={styles.summaryTitle}>
                                Your Notifications
                            </Text>
                            <Text style={styles.summarySubtitle}>
                                You have {unreadCount} unread notifications
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.countText}>{unreadCount}</Text>
                </View>

                {/* Tabs */}
                <View style={styles.tabHeader}>
                    <View style={styles.tabs}>
                        {['All', 'Unread'].map(tab => (
                            <TouchableOpacity
                                key={tab}
                                activeOpacity={0.8}
                                onPress={() => setActiveTab(tab)}
                                style={[
                                    styles.tabButton,
                                    activeTab === tab && styles.activeTab,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        activeTab === tab && styles.activeTabText,
                                    ]}
                                >
                                    {tab}
                                </Text>

                                {tab === 'Unread' && unreadCount > 0 && (
                                    <View style={styles.tabBadge}>
                                        <Text style={styles.tabBadgeText}>
                                            {unreadCount}
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>

                    {unreadCount > 0 && (
                        <TouchableOpacity
                            onPress={markAllAsRead}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.markAllText}>
                                Mark all read
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Notification List */}
                <FlatList
                    data={filteredNotifications}
                    keyExtractor={item => item.id}
                    renderItem={renderNotification}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <View style={styles.emptyIcon}>
                                <Ionicons
                                    name="notifications-off-outline"
                                    size={42}
                                    color="#319B7D"
                                />
                            </View>

                            <Text style={styles.emptyTitle}>
                                No notifications
                            </Text>

                            <Text style={styles.emptyMessage}>
                                You're all caught up! New notifications will
                                appear here.
                            </Text>
                        </View>
                    }
                />
            </View>
        </View>
    );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        marginTop:45
    },

    container: {
        flex: 1,
        backgroundColor: '#F2FAF6',
        paddingHorizontal: 18,
        paddingTop: 18,
    },

    summaryCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 17,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 22,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
    },

    summaryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },

    summaryIcon: {
        width: 48,
        height: 48,
        borderRadius: 15,
        backgroundColor: '#E8F6F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 13,
    },

    summaryTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#203A31',
    },

    summarySubtitle: {
        fontSize: 11,
        color: '#87968F',
        marginTop: 5,
    },

    countText: {
        fontSize: 23,
        fontWeight: '900',
        color: '#319B7D',
        marginLeft: 10,
    },

    tabHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },

    tabs: {
        flexDirection: 'row',
        backgroundColor: '#E7F1EB',
        borderRadius: 12,
        padding: 4,
    },

    tabButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 17,
        paddingVertical: 9,
        borderRadius: 9,
    },

    activeTab: {
        backgroundColor: '#319B7D',
    },

    tabText: {
        color: '#788B81',
        fontSize: 12,
        fontWeight: '700',
    },

    activeTabText: {
        color: '#FFFFFF',
    },

    tabBadge: {
        backgroundColor: '#FFFFFF',
        minWidth: 17,
        height: 17,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 6,
        paddingHorizontal: 4,
    },

    tabBadgeText: {
        fontSize: 9,
        color: '#319B7D',
        fontWeight: '800',
    },

    markAllText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#319B7D',
    },

    listContent: {
        paddingBottom: 25,
        flexGrow: 1,
    },

    notificationCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#EDF2EF',
    },

    unreadCard: {
        borderColor: '#CDEBDD',
        backgroundColor: '#FCFFFD',
    },

    iconContainer: {
        width: 45,
        height: 45,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },

    notificationContent: {
        flex: 1,
    },

    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    notificationTitle: {
        flex: 1,
        fontSize: 13,
        fontWeight: '800',
        color: '#203A31',
    },

    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#319B7D',
        marginLeft: 8,
    },

    notificationMessage: {
        fontSize: 11,
        lineHeight: 18,
        color: '#84938B',
        marginTop: 6,
    },

    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 11,
    },

    timeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    timeText: {
        fontSize: 10,
        color: '#A0AAA5',
        marginLeft: 5,
    },

    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 30,
        paddingVertical: 65,
    },

    emptyIcon: {
        width: 85,
        height: 85,
        borderRadius: 28,
        backgroundColor: '#E8F6F0',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
    },

    emptyTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#203A31',
    },

    emptyMessage: {
        fontSize: 12,
        color: '#87968F',
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 8,
    },
});
