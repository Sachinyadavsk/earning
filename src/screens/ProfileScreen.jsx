import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from '../components/PageHeader';
import { demoUser } from '../data/demoData';
import { useNavigation } from '@react-navigation/native';
import Colors from '../theme/Color';
import BackHeader from '../components/BackHeader';
import { useCallback, useEffect } from 'react';
import { useState } from 'react';

const supportItems = [
    ['♫', 'Contact Support', 'Get help from our team'],
    ['⚑', 'Report an Issue', 'Tell us what went wrong'],
];

const ItemsLink = [
    ['ⓘ', 'Redeem', 'Redeem Screen', 'Redeem'],
    ['♫', 'Refer', 'Refer Screen', 'Refer'],
    ['⚑', 'Transactions', 'Transactions Screen', 'Transactions'],
];


import { userApi } from '../api/userApi';
import { useAuth } from '../context/AuthContext';

const ProfileScreen = () => {
    const navigation = useNavigation();
    const navigateTo = (route) => {
        navigation.navigate(route);
    };
    const openItem = (title) => Alert.alert(title, 'Demo screen — connect your own page or URL here.');

    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);

    //Get Profile API
    const getProfile = useCallback(async (refresh = false) => {
        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await userApi.getProfile();
            if (response.status !== true || !response.user) {
                throw new Error(
                    response.message || 'Unable to fetch profile'
                );
            }

            const data = response.user;
            setProfile(data);

        } catch (error) {
            Alert.alert('Error', error.message?.data?.message || error.message || 'Something went wrong');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        getProfile();
    }, [getProfile]);

    // Loading condition
    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator
                    size="large"
                    color="#6C63FF"
                />
                <Text style={styles.loadingText}>
                    Loading profile...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.page}>
            <BackHeader
                title="Profile"
                subtitle="Manage your account"
            />
            <View style={styles.profile}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {profile?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}
                    </Text>
                    <View style={styles.online} /></View>
                <View>
                    <Text style={styles.name}>{profile?.name || 'User'}</Text>
                    <Text style={styles.handle}>{profile?.email || 'User@gmail.com'}</Text>
                    <Text style={styles.mask}>{profile?.phone || '000000000'}</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => getProfile(true)}
                        colors={['#6C63FF']}
                    />
                }
            >
                <Text style={styles.section}>Quick Links</Text>
                <View style={styles.group}>
                    {ItemsLink.map(([icon, title, desc, route]) => (
                        <TouchableOpacity
                            key={title}
                            style={styles.item}
                            onPress={() => navigation.navigate(route)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.itemIcon}>
                                <Text style={{ color: '#7159E8' }}>{icon}</Text>
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.itemTitle}>{title}</Text>
                                <Text style={styles.itemDesc}>{desc}</Text>
                            </View>

                            <Text style={styles.arrow}>›</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <Text style={styles.section}>Support</Text>
                <View style={styles.group}>
                    {supportItems.map(([icon, title, desc]) => (
                        <TouchableOpacity key={title} style={styles.item} onPress={() => openItem(title)}>
                            <View style={styles.itemIcon}>
                                <Text style={{ color: '#7159E8' }}>{icon}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.itemTitle}>{title}</Text>
                                <Text style={styles.itemDesc}>{desc}</Text>
                            </View>
                            <Text style={styles.arrow}>›</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>

    )
}

export default ProfileScreen

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },

    loadingText: {
        marginTop: 12,
        color: '#64748b',
    },
    page: { flex: 1, backgroundColor: '#F4F4FA', marginTop: 45 },
    profile: {
        margin: 14,
        backgroundColor: Colors.themeColor,
        borderRadius: 15,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center'
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 13,
        backgroundColor: Colors.themeColor,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        borderColor: '#FFFFFF',
    },
    avatarText: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },
    online: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#20D4A5',
        right: -2,
        bottom: -1,
        borderWidth: 1,
        borderColor: '#FFFFFF'
    },
    name: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
    handle: { color: '#E2DAFF', fontSize: 10, marginTop: 3 },
    mask: { color: '#D3C8FF', fontSize: 9, marginTop: 4 },

    section: {
        color: '#77748D',
        fontSize: 11,
        fontWeight: '800',
        marginHorizontal: 17,
        marginTop: 20,
        marginBottom: 9
    },
    group: { marginHorizontal: 14, backgroundColor: '#FFFFFF', borderRadius: 13, paddingHorizontal: 12 },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F0F6'
    },
    itemIcon: {
        width: 30,
        height: 30,
        borderRadius: 9,
        backgroundColor: '#F0EDFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10
    },
    itemTitle: { color: '#302D49', fontSize: 11, fontWeight: '800' },
    itemDesc: { color: '#9A97AA', fontSize: 9, marginTop: 3 },
    arrow: { color: '#B2AFC0', fontSize: 22, marginLeft: 8 },
});