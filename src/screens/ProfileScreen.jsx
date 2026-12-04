import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet, Switch,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import BackHeader from "../components/BackHeader";
import Card from "../components/ui/Card";
import Modal from "../components/ui/Modal";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { userApi } from "../api/userApi";
import { useAuth } from '../context/AuthContext';
import Colors from "../theme/Color";

const ProfileScreen = () => {
    const { logout } = useAuth();
    const navigation = useNavigation();

    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);

    const menu = [
        {
            icon: "settings-outline",
            title: "Settings",
            subtitle: "Manage your account preferences",
            route: "Settings"
        },
        {
            icon: "gift-outline",
            title: "Refer",
            subtitle: "Refer friends and earn rewards",
            route: "Refer"
        },
        {
            icon: "receipt-outline",
            title: "Transactions",
            subtitle: "View your transaction history",
            route: "Transactions"
        },
        {
            icon: "headset-outline",
            title: "Contact Us",
            subtitle: "Get in touch with our support team",
            route: "ContactUs"
        },
        {
            icon: "help-circle-outline",
            title: "Get Help",
            subtitle: "Get help or report a problem",
            route: "Help"
        },
        {
            icon: "shield-checkmark-outline",
            title: "Privacy Policy",
            subtitle: "Read our privacy and data protection policy",
            route: "PrivacyPolicy"
        },
        {
            icon: "document-text-outline",
            title: "Terms & Conditions",
            subtitle: "Read our terms and conditions",
            route: "TermsConditions"
        },
    ];

    //Get Profile API
    const getProfile = useCallback(async (refresh = false) => {
        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await userApi.getProfile();
            if (response.status === true && response.user) {
                setProfile(response.user);
            }

        } catch (error) {
            Alert.alert('Error', 'Unable to fetch profile');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        getProfile();
    }, [getProfile]);

    // Logout
    const handleLogout = () => {

        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                        } catch (error) {
                            console.log('Logout error:', error);

                            Alert.alert(
                                'Error',
                                'Local logout completed, but server logout failed.'
                            );

                        }

                    },
                },
            ]
        );
    };
    // Get initials
    const getInitials = (value) => {
        return (
            value
                ?.trim()
                ?.split(/\s+/)
                .filter(Boolean)
                .map(word => word.charAt(0).toUpperCase())
                .slice(0, 2)
                .join('') || 'U'
        );
    };

    // Loading condition
    if (loading) {
        return (
            <View style={s.loader}>
                <ActivityIndicator
                    size="large"
                    color="#6C63FF"
                />
                <Text style={s.loadingText}>
                    Loading profile...
                </Text>
            </View>
        );
    }

    return (
        <View style={s.container}>
            <BackHeader
                title="Profile"
                subtitle="Manage your profile information"
            />
            <ScrollView contentContainerStyle={s.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => getProfile(true)}
                        colors={['#6C63FF']}
                    />
                }
            >

                {/* Profile Section */}
                <View style={s.profileSection}>

                    <View style={s.avatarContainer}>
                        <View style={s.avatar}>
                            <Text style={s.avatarText}>
                                {getInitials(profile?.name)}
                            </Text>
                        </View>
                    </View>

                    <Text style={s.profileName}>
                        {profile?.name || 'Your Name'}
                    </Text>

                    <View style={s.statusContainer}>
                        <View
                            style={[
                                s.statusDot,
                                {
                                    backgroundColor:
                                        profile?.status == '1'
                                            ? Colors.success
                                            : Colors.danger,
                                },
                            ]}
                        />

                        <Text
                            style={[
                                s.profileStatus,
                                {
                                    color:
                                        profile?.status == '1'
                                            ? Colors.success
                                            : Colors.danger,
                                },
                            ]}
                        >
                            {profile?.status == '1'
                                ? 'Active Account'
                                : 'Inactive Account'}
                        </Text>

                        <Ionicons
                            name={
                                profile?.status == '1'
                                    ? 'checkmark-circle'
                                    : 'close-circle'
                            }
                            size={17}
                            color={
                                profile?.status == '1'
                                    ? Colors.success
                                    : Colors.danger
                            }
                        />
                    </View>

                    <Text style={s.profileSubtitle}>
                        Manage your account information
                    </Text>

                </View>

                <Text style={s.section}>Quick Links</Text>
                <Card padding={15}>
                    <TouchableOpacity style={s.menu}
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('EditProfile', { profile })}>
                        <View style={s.menuIcon}>
                            <Ionicons name="create-outline" size={21} color="#6C63FF" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={s.menuTitle}>Edit Profile</Text>
                            <Text style={s.menuSubtitle}></Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                    </TouchableOpacity>

                    {menu.slice(0, 3).map((item, index) => (
                        <TouchableOpacity key={index} style={s.menu}
                            activeOpacity={0.7}
                            onPress={() => navigation.navigate(item.route)}>
                            <View style={s.menuIcon}>
                                <Ionicons name={item.icon} size={21} color="#6C63FF" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={s.menuTitle}>{item.title}</Text>
                                <Text style={s.menuSubtitle}>{item.subtitle}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                        </TouchableOpacity>
                    ))}
                </Card>


                <Text style={s.section}>Support</Text>
                <Card padding={15}>
                    {menu.slice(3).map((item, index) => (
                        <TouchableOpacity key={index} style={s.menu}
                            onPress={() => navigation.navigate(item.route)}>
                            <View style={s.menuIcon}>
                                <Ionicons name={item.icon} size={21} color="#6C63FF" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={s.menuTitle}>{item.title}</Text>
                                <Text style={s.menuSubtitle}>{item.subtitle}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                        </TouchableOpacity>
                    ))}
                </Card>

                <TouchableOpacity style={s.logout}
                    onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={21} color="#EF4444" />
                    <Text style={s.logoutText}>Logout</Text>
                </TouchableOpacity>

                <Text style={s.version}>Version 1.0.0</Text>
            </ScrollView>
        </View>
    )
}

export default ProfileScreen

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F5F7FB", marginTop: 45 },
    content: { padding: 18, paddingTop: 10, paddingBottom: 110 },
    profile: { flexDirection: "row", alignItems: "center", gap: 13 },


    section: { fontSize: 16, color: "#172033", fontWeight: "800", marginTop: 15, marginBottom: 10 },
    menu: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#EDF0F5" },
    menuIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#EFF6FF", alignItems: "center", justifyContent: "center" },
    menuTitle: { color: "#172033", fontSize: 13, fontWeight: "700" },
    menuSubtitle: { color: "#8490A3", fontSize: 10, marginTop: 4 },
    logout: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10, backgroundColor: "#FEE2E2", borderRadius: 14, padding: 16, marginTop: 18 },
    logoutText: { color: "#EF4444", fontWeight: "800", fontSize: 14 },
    version: { textAlign: "center", color: "#94A3B8", fontSize: 11, marginTop: 18 },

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
    profileSection: {
        alignItems: 'center',
        paddingVertical: 20,
        marginBottom: 15,
    },

    avatarContainer: {
        marginBottom: 14,
    },

    avatar: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: '#E8E9F2',
        borderWidth: 4,
        borderColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
    },

    avatarText: {
        color: Colors.text,
        fontSize: 38,
        fontWeight: '700',
    },

    profileName: {
        fontSize: 21,
        fontWeight: '700',
        color: Colors.text,
        marginTop: 5,
    },

    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
    },

    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },

    profileStatus: {
        fontSize: 13,
        fontWeight: '600',
    },

    profileSubtitle: {
        fontSize: 13,
        color: Colors.secondary,
        marginTop: 8,
    },
});