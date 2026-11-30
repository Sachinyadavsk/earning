
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { demoUser, offers } from '../data/demoData';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import axios from "axios";
import { useCallback, useEffect, useState } from 'react';
import Colors from '../theme/Color';


const actions = [
    {
        icon: "gift-outline",
        label: "Leads",
        color: "#FCE5F1",
        route: "Leads",
        iconColor: "#DB2777",
    },
    {
        icon: "people-outline",
        label: "Refer & Earn",
        color: "#FFF2D9",
        route: "Refer",
        iconColor: "#D97706",
    },
    {
        icon: "receipt-outline",
        label: "Transactions",
        color: "#EAE6FF",
        route: "Transactions",
        iconColor: "#7C3AED",
    },
    {
        icon: "wallet-outline",
        label: "Payments",
        color: "#DDF4FF",
        route: "Payments",
        iconColor: "#0284C7",
    },
    {
        icon: "cash-outline",
        label: "Redeem",
        color: "#DCFCE7",
        route: "Redeem",
        iconColor: "#16A34A",
    },
    {
        icon: "settings-outline",
        label: "Settings",
        color: "#FFE8DD",
        route: "Settings",
        iconColor: "#EA580C",
    },
    {
        icon: "wallet-outline",
        label: "Withdraw",
        color: "#FFE8DD",
        route: "Withdraw",
        iconColor: "#EA580C",
    },

];
const IMAGE_BASE_URL = 'https://reapbucks.com/admin/images/offers/';
const API_URL = "https://reapbucks.com/api/v1/offers.php";
const BLUE = Colors.primary;

const HomeScreen = () => {
    const navigation = useNavigation();
    const {
        user,
        token,
        loading: authLoading,
        isAuthenticated
    } = useAuth();

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");


    // Fetch Offers API
    const getOffers = useCallback(async () => {
        if (authLoading) return;
        if (!token || !isAuthenticated) {
            setOffers([]);
            return;
        }

        try {
            setError("");
            setLoading(true);
            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });

            console.log("Offers API Response:", response.data);
            // Handle different API response structures
            const responseData = response.data;
            const offersData = Array.isArray(responseData)
                ? responseData
                : responseData?.offers ||
                [];

            if (!Array.isArray(offersData)) {
                throw new Error("Invalid Offers API response");
            }

            // Set API data into state
            const formattedOffers = offersData.map((item, index) => ({
                id: String(item.id ?? index),
                icon_url: item.icon_url ?? "N/A",
                category: item.category ?? "N/A",
                name: item.name ?? "N/A",
                description: item.description ?? "0",
                point_status: item.point_status ?? "0",
                preview_link: item.preview_link ?? "0",
                points: item.points ?? "N/A",
            }));

            setOffers(formattedOffers);
        } catch (err) {
            console.log("Offers API Error:", err.response?.data || err.message);
            setError(err.response?.data?.message || err.message || "Unable to fetch Offers.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }

    }, [token, isAuthenticated]);

    // GET API when authentication is ready
    useEffect(() => {
        if (!authLoading && isAuthenticated && token) {
            getOffers();
        }
    }, [authLoading, isAuthenticated, token, getOffers]);

    // Pull to refresh


    return (
        <ScrollView style={styles.page} showsVerticalScrollIndicator={false}>
            <View style={styles.hero}>
                <Text style={styles.hello}>Hey, {user?.name || 'User'} 👋</Text>
                <Text style={styles.heading}>Start Earning Today</Text>
                <Text style={styles.muted}>Your Balance</Text>
                <View style={styles.balanceRow}>
                    <Text style={styles.coin}>✹</Text>
                    <Text style={styles.balance}>{demoUser.balance}</Text>
                    <Text style={styles.pts}>pts</Text>
                    <TouchableOpacity style={styles.redeem} onPress={() => navigation.navigate("/redeem")}>
                        <Text style={styles.redeemText}>▣ Redeem</Text>
                    </TouchableOpacity>
                </View>
            </View>
            {/* Redeem */}
            <View style={styles.body}>
                <Text style={styles.section}>Quick Actions</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.actions}
                >
                    {actions.map((item) => (
                        <TouchableOpacity
                            key={item.label}
                            style={styles.action}
                            onPress={() => navigation.navigate(item.route)}
                            activeOpacity={0.75}
                        >
                            <View
                                style={[
                                    styles.actionIcon,
                                    { backgroundColor: item.color },
                                ]}
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={25}
                                    color={item.iconColor}
                                />
                            </View>

                            <Text style={styles.actionLabel}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                {/* Quick Actions */}

                <Text style={styles.section}>Earn points</Text>
                {/* Error */}
                {!!error && !loading && (
                    <Card padding={15}>
                        <Text style={s.error}>{error}</Text>
                        <TouchableOpacity style={styles.retryButton} onPress={getOffers}>
                            <Text style={styles.retryText}>Try Again</Text>
                        </TouchableOpacity>
                    </Card>
                )}

                {/* Loading */}
                {loading && !refreshing ? (
                    <View style={styles.loader}>
                        <ActivityIndicator size="large" color="#6C4CF1" />
                        <Text style={styles.loadingText}>Loading offers...</Text>
                    </View>

                ) : offers.length === 0 ? (
                    /* Empty Offers */
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🎁</Text>
                        <Text style={styles.emptyTitle}>No Offers Available</Text>
                        <Text style={styles.emptyText}>Please check again later.</Text>
                    </View>

                ) : (

                    offers.map((offer) => (
                        <View key={offer.id.toString()} style={styles.offer}>
                            <View style={styles.offerIcon}>
                                <Text style={{ fontSize: 22 }}>
                                    {offer.icon_url ? (
                                        <Image
                                            source={{
                                                uri: `${IMAGE_BASE_URL}${offer.icon_url}`
                                            }}
                                            style={styles.iconImage}
                                            resizeMode="contain"
                                        />

                                    ) : (
                                        <Text style={{ fontSize: 22 }}>🎁</Text>
                                    )}
                                </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.offerName}>{offer.name}</Text>
                                <Text style={styles.offerDesc}>{offer.description}</Text>
                            </View>
                            <TouchableOpacity style={styles.earn}><Text style={styles.earnText}>{offer.points}</Text></TouchableOpacity>
                        </View>
                    ))
                )}
                {/* Earn points */}
            </View>
        </ScrollView>
    );
}

export default HomeScreen

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: '#F4F4FA' },
    hero: { paddingHorizontal: 20, paddingTop: 49, paddingBottom: 25, backgroundColor: '#317871', borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
    hello: { color: '#E5DFFF', fontSize: 12 },
    heading: { color: '#FFFFFF', fontSize: 21, fontWeight: '800', marginTop: 4, marginBottom: 20 },
    muted: { color: '#D8D1FF', fontSize: 11 },
    balanceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    coin: { color: '#FFD23F', fontSize: 21, marginRight: 5 },
    balance: { color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
    pts: { color: '#E3DDFF', fontSize: 12, marginLeft: 5, marginTop: 9 },
    redeem: { marginLeft: 'auto', backgroundColor: '#FFB900', borderRadius: 9, paddingHorizontal: 13, paddingVertical: 9 },
    redeemText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
    body: { paddingLeft: 14 },
    section: { color: '#24213D', fontSize: 15, fontWeight: '800', marginTop: 20, marginBottom: 12 },
    actions: {
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 2,
        gap: 16,
    },

    action: {
        width: 75,
        alignItems: 'center',
        justifyContent: 'center',
    },

    actionIcon: {
        width: 60,
        height: 60,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },

    actionEmoji: {
        fontSize: 27,
    },

    actionLabel: {
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
    offer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 13, padding: 11, marginBottom: 9 },
    offerIcon: { width: 42, height: 42, borderRadius: 11, backgroundColor: '#F4F2FF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    offerName: { color: '#27243F', fontWeight: '800', fontSize: 12 },
    offerDesc: { color: '#9996AA', fontSize: 10, marginTop: 3 },
    earn: { backgroundColor: '#FFBF00', paddingHorizontal: 13, paddingVertical: 7, borderRadius: 8 },
    earnText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
    error: {
        color: "#EF4444",
        fontSize: 13,
        textAlign: "center"
    },
    retryButton: {
        backgroundColor: BLUE,
        padding: 12,
        borderRadius: 10,
        marginTop: 12,
        alignItems: "center"
    },
    retryText: {
        color: "#FFF",
        fontWeight: "700"
    },
    loader: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40
    },
    loadingText: {
        color: '#9996AA',
        marginTop: 10,
        fontSize: 12
    },
    iconImage: {
        width: 42,
        height: 42,
        borderRadius: 10
    },
});
