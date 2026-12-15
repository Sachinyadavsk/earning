
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import BackHeader from '../components/BackHeader';
import { userApi } from '../api/userApi';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import Colors from '../theme/Color';

const notificationStyles = {
    success: { icon: 'checkmark-circle', color: Colors.themeColor, background: '#E8F6F0' },
    payment: { icon: 'wallet', color: '#4787D9', background: '#EAF2FF' },
    account: { icon: 'person-circle', color: '#9870D9', background: '#F2EDFF' },
    offer: { icon: 'gift', color: '#E69A38', background: '#FFF4E5' },
    default: { icon: 'notifications', color: Colors.themeColor, background: '#E8F6F0' },
};

// Normalize database records
const normalizeNotification = (item) => ({
    id: String(item.id),
    title: item.action_name || item.activity_type || 'Notification',
    message: item.description || '',
    screen_name:item.screen_name || '',
    time: item.created_at || '',
    type: item.activity_type || 'default',
    read: Number(item.is_read) === 1,
});

const NotificationsScreen = () => {

    const navigation = useNavigation();
    // AuthContext
    const {
        token,
        loading: authLoading,
        isAuthenticated,
    } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [activeTab, setActiveTab] = useState('All');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Unread count
    const unreadCount = notifications.filter(item => !item.read).length;

    // Filter notifications
    const filteredNotifications =
        activeTab === 'Unread' ? notifications.filter(item => !item.read) : notifications;


    // GET NOTIFICATIONS FROM DATABASE
    const fetchNotifications = useCallback(async (isRefresh = false) => {
        if (authLoading) return;
        if (!isAuthenticated || !token) {
            setNotifications([]);
            setLoading(false);
            setRefreshing(false);
            return;
        }

        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            const response = await userApi.getHistory(token, 'all', 100);
            console.log('NOTIFICATION API RESPONSE:', JSON.stringify(response, null, 2));
            if (response?.success === false) {
                throw new Error(response.message || 'Unable to load notifications');
            }

            // total notifiction

            // Extract actual API records only
            let list = [];

            if (Array.isArray(response)) {
                list = response;
            } else if (Array.isArray(response?.history)) {
                list = response.history;
            } else if (Array.isArray(response?.data?.history)) {
                list = response.data.history;
            } else if (Array.isArray(response?.data)) {
                list = response.data;
            }

            // No database records = empty array
            const formattedNotifications = list
                .filter(item =>
                    item &&
                    item.id !== undefined &&
                    item.id !== null &&
                    String(item.id).trim() !== '' &&
                    !item.deleted_at
                )
                .map(normalizeNotification);

            console.log('FINAL NOTIFICATIONS:', formattedNotifications);
            setNotifications(formattedNotifications);
        } catch (error) {
            console.log('Notification fetch error:', error);
            Alert.alert('Error', error?.response?.data?.message || error.message || 'Unable to load notifications');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }

    }, [token, authLoading, isAuthenticated]);

    // Fetch after authentication is ready
    useEffect(() => {
        if (authLoading) return;
        if (isAuthenticated && token) {
            fetchNotifications();
        } else {
            setNotifications([]);
            setLoading(false);
        }

    }, [authLoading, isAuthenticated, token, fetchNotifications]);

    // MARK ONE AS READ
    const handleMarkRead = async (id) => {
        if (!token || actionLoading) return;
        const selected = notifications.find(item => item.id === String(id));
        if (!selected || selected.read) return;
        const previousNotifications = notifications;

        // Update UI immediately
        setNotifications(prev =>
            prev.map(item => item.id === String(id) ? { ...item, read: true } : item)
        );

        try {
            const response = await userApi.markHistoryRead(token, id);
            if (response?.success === false) {
                throw new Error(response.message || 'Unable to mark as read');
            }
        } catch (error) {
            setNotifications(previousNotifications);
            Alert.alert('Error', error.message || 'Unable to mark as read');
        }
    };

    // MARK ALL AS READ
    const handleMarkAllRead = async () => {
        if (!token || unreadCount === 0 || actionLoading) return;
        const previousNotifications = notifications;
        setNotifications(prev =>
            prev.map(item => ({ ...item, read: true, }))
        );
        setActionLoading(true);
        try {
            const response = await userApi.markAllHistoryRead(token);
            if (response?.success === false) {
                throw new Error(response.message || 'Unable to update');
            }
        } catch (error) {
            setNotifications(previousNotifications);
            Alert.alert('Error', error.message || 'Unable to mark all as read');
        } finally {
            setActionLoading(false);
        }
    };

    // MARK ALL AS UNREAD
    const handleMarkAllUnread = async () => {
        if (!token || !notifications.length || actionLoading) return;
        const previousNotifications = notifications;
        setNotifications(prev =>
            prev.map(item => ({ ...item, read: false, }))
        );
        setActionLoading(true);

        try {
            const response = await userApi.markAllHistoryUnread(token);
            if (response?.success === false) {
                throw new Error(response.message || 'Unable to update');
            }

        } catch (error) {
            setNotifications(previousNotifications);
            Alert.alert('Error', error.message || 'Unable to mark all as unread');
        } finally {
            setActionLoading(false);
        }
    };

    // DELETE ONE NOTIFICATION
    const handleDelete = (id) => {
        if (!token || actionLoading) return;
        Alert.alert('Delete notification', 'Are you sure you want to delete this notification?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const previousNotifications = notifications;
                        setNotifications(prev =>
                            prev.filter(item => item.id !== String(id))
                        );

                        try {
                            const response = await userApi.deleteHistory(token, id);
                            if (response?.success === false) {
                                throw new Error(response.message || 'Delete failed');
                            }

                        } catch (error) {
                            setNotifications(previousNotifications);
                            Alert.alert('Error', error.message || 'Unable to delete notification');
                        }
                    },
                },
            ]
        );
    };

    // DELETE ALL NOTIFICATIONS
    const handleDeleteAll = () => {
        if (!token || !notifications.length || actionLoading) return;
        Alert.alert('Delete all notifications', 'Are you sure you want to delete all notifications?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete all',
                    style: 'destructive',
                    onPress: async () => {
                        const previousNotifications = notifications;
                        setNotifications([]);
                        setActionLoading(true);

                        try {
                            const response = await userApi.deleteAllHistory(token);
                            if (response?.success === false) {
                                throw new Error(response.message || 'Delete failed');
                            }

                        } catch (error) {
                            setNotifications(previousNotifications);
                            Alert.alert('Error', error.message || 'Unable to delete all');
                        } finally {
                            setActionLoading(false);
                        }
                    },
                },
            ]
        );
    };

    // RENDER NOTIFICATION
    const renderNotification = ({ item }) => {
        const style = notificationStyles[item.type] || notificationStyles.default;

        return (

            <TouchableOpacity
                activeOpacity={0.85}
                style={[styles.notificationCard, !item.read && styles.unreadCard,]}
                onPress={() => handleMarkRead(item.id)}
            >

                {/* ICON */}
                <View style={[styles.iconContainer, { backgroundColor: style.background },]}>
                    <Ionicons name={style.icon} size={23} color={style.color} />
                </View>

                {/* CONTENT */}
                <View style={styles.notificationContent}>
                    <TouchableOpacity
                        onPress={() => {
                            const screenName = item.screen_name?.trim();
                            if (screenName) {
                                navigation.navigate(screenName);
                            }
                        }}
                    >
                        <View style={styles.titleRow}>
                            <Text style={styles.notificationTitle}> {item.title}</Text>
                            {!item.read && (<View style={styles.unreadDot} />)}
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.notificationMessage}>{item.message}</Text>
                    <View style={styles.bottomRow}>
                        <View style={styles.timeContainer}>
                            <Ionicons name="time-outline" size={13} color="#A0AAA5" />
                            <Text style={styles.timeText}> {item.time}</Text>
                        </View>

                        <TouchableOpacity activeOpacity={0.7} onPress={() => handleDelete(item.id)} hitSlop={10}>
                            <Ionicons name="trash-outline" size={18} color="#A0AAA5" />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    // AUTH LOADING
    if (authLoading) {
        return (
            <View style={styles.fullLoader}>
                <ActivityIndicator size="large" color={Colors.themeColor} />
            </View>
        );
    }

    // NOT AUTHENTICATED
    if (!isAuthenticated || !token) {
        return (
            <View style={styles.safeArea}>
                <BackHeader
                    title="Notifications"
                    subtitle="Stay updated with your activity"
                />

                <View style={styles.emptyContainer}>
                    <Ionicons name="lock-closed-outline" size={42} color={Colors.themeColor} />
                    <Text style={styles.emptyTitle}> Please login</Text>
                    <Text style={styles.emptyMessage}>Login to view your notifications.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.safeArea}>
            <StatusBar backgroundColor="#FFFFFF" barStyle="white-content" />
            <BackHeader
                title="Notifications"
                subtitle="Stay updated with your activity"
            />

            <View style={styles.container}>
                {/* SUMMARY CARD */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryLeft}>
                        <View style={styles.summaryIcon}>
                            <Ionicons name="notifications" size={25} color={Colors.themeColor} />
                        </View>
                        <View>
                            <Text style={styles.summaryTitle}>Your Notifications</Text>
                            <Text style={styles.summarySubtitle}>
                                You have {unreadCount} unread notifications
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.countText}>{unreadCount}</Text>
                </View>

                {/* TABS */}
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

                                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText,]}>
                                    {tab}
                                </Text>

                                {tab === 'Unread' && unreadCount > 0 && (
                                    <View style={styles.tabBadge}>
                                        <Text style={styles.tabBadgeText}> {unreadCount}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        disabled={!notifications.length || actionLoading}
                        onPress={handleDeleteAll}
                    >
                        <Text style={styles.deleteAllText}>Delete all</Text>
                    </TouchableOpacity>
                </View>

                {/* READ / UNREAD ACTION */}
                <View style={styles.actionRow}>
                    {unreadCount > 0 ? (
                        <TouchableOpacity onPress={handleMarkAllRead} disabled={actionLoading} >
                            <Text style={styles.markAllText}>Mark all read</Text>
                        </TouchableOpacity>
                    ) : notifications.length > 0 ? (
                        <TouchableOpacity onPress={handleMarkAllUnread} disabled={actionLoading}>
                            <Text style={styles.markAllText}>Mark all unread</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>

                {/* NOTIFICATION LIST */}
                {loading ? (
                    <View style={styles.loaderContainer}>
                        <ActivityIndicator size="large" color={Colors.themeColor} />
                        <Text style={styles.loaderText}>Loading notifications...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredNotifications}
                        keyExtractor={item => item.id}
                        renderItem={renderNotification}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.listContent}

                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={() => fetchNotifications(true)}
                                colors={[Colors.themeColor]}
                                tintColor={Colors.themeColor}
                            />
                        }

                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <View style={styles.emptyIcon}>
                                    <Ionicons name="notifications-off-outline" size={42} color={Colors.themeColor} />
                                </View>

                                <Text style={styles.emptyTitle}>
                                    {activeTab === 'Unread' ? 'No unread notifications' : 'No notifications'}
                                </Text>

                                <Text style={styles.emptyMessage}>
                                    You're all caught up! New notifications
                                    will appear here.
                                </Text>
                            </View>
                        }
                    />
                )}

                {/* ACTION LOADER */}
                {actionLoading && (
                    <View style={styles.actionLoader}>
                        <ActivityIndicator size="small" color={Colors.themeColor} />
                    </View>
                )}
            </View>
        </View>
    );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    fullLoader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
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
        color: Colors.themeColor,
        marginLeft: 10,
    },
    tabHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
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
        backgroundColor: Colors.themeColor,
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
        color: Colors.themeColor,
        fontWeight: '800',
    },
    deleteAllText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#E15C5C',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 13,
    },
    markAllText: {
        fontSize: 11,
        fontWeight: '700',
        color: Colors.themeColor,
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
        backgroundColor: Colors.themeColor,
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
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderText: {
        color: '#87968F',
        fontSize: 12,
        marginTop: 12,
    },
    actionLoader: {
        position: 'absolute',
        bottom: 15,
        right: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 10,
        elevation: 3,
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
