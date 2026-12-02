
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    ActivityIndicator,
    RefreshControl,
    Linking
} from 'react-native';

import BackHeader from '../components/BackHeader';
import { useAuth } from '../context/AuthContext';
import axios from "axios";
import { useCallback, useEffect, useState } from 'react';
import Colors from '../theme/Color';

// Replace with your actual backend image folder URL
const IMAGE_BASE_URL = 'https://reapbucks.com/admin/images/offers/';
const API_URL = "https://reapbucks.com/api/v1/offers.php";
const BLUE = Colors.primary;

const OfferScreen = () => {

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const {
        token,
        loading: authLoading,
        isAuthenticated
    } = useAuth();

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
                    'Cache-Control': 'no-cache',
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
    const onRefresh = () => {
        setRefreshing(true);
        getOffers();
    };

    // Open offer link
    const handleOfferPress = async (url) => {
        if (!url) {
            Alert.alert('Error', 'Offer link not available');
            return;
        }

        try {
            await Linking.openURL(url);
        } catch (error) {
            Alert.alert('Error', 'Unable to open offer link');
        }
    };

    return (

        <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={[BLUE]}
                />
            }
        >

            <BackHeader
                title="Offers"
                subtitle="View your Offers List"
            />
            <View style={styles.body}>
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
                    /* Offers List */
                    offers.map((offer) => (
                        <View key={offer.id.toString()} style={styles.offer}>
                            {/* Offer Icon */}
                            <View style={styles.offerIcon}>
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

                            </View>

                            {/* Offer Details */}
                            <View style={styles.offerContent}>
                                <Text style={styles.category}>{offer.category}</Text>
                                <Text style={styles.offerName} numberOfLines={2}>{offer.name}</Text>
                                <Text style={styles.offerDesc} numberOfLines={3}>{offer.description}</Text>
                                <Text style={styles.pointStatus}>Status: {offer.point_status}</Text>
                            </View>

                            {/* Points Button */}
                            <TouchableOpacity
                                style={styles.earn}
                                activeOpacity={0.8}
                                onPress={() => handleOfferPress(offer.preview_link)}
                            >
                                <Text style={styles.earnText}>+{offer.points}</Text>
                                <Text style={styles.pointLabel}>Points</Text>
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
};

export default OfferScreen;


// Styles
const styles = StyleSheet.create({
    content: {
        flex: 1,
        backgroundColor: '#F4F4FA',
        marginTop: 45
    },
    body: {
        padding: 14
    },
    section: {
        color: '#24213D',
        fontSize: 15,
        fontWeight: '800',
        marginTop: 20,
        marginBottom: 12
    },
    offer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 13,
        padding: 11,
        marginBottom: 9,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },
    offerIcon: {
        width: 48,
        height: 48,
        borderRadius: 11,
        backgroundColor: '#F4F2FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10
    },
    iconImage: {
        width: 42,
        height: 42,
        borderRadius: 10
    },
    offerContent: {
        flex: 1
    },
    category: {
        color: '#6C4CF1',
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 3
    },
    offerName: {
        color: '#27243F',
        fontWeight: '800',
        fontSize: 12
    },
    offerDesc: {
        color: '#9996AA',
        fontSize: 10,
        marginTop: 3,
        lineHeight: 15
    },
    pointStatus: {
        color: '#9996AA',
        fontSize: 9,
        marginTop: 4
    },
    earn: {
        backgroundColor: '#FFBF00',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
        marginLeft: 5
    },
    earnText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '800'
    },
    pointLabel: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '700'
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
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40
    },
    emptyIcon: {
        fontSize: 40,
        marginBottom: 10
    },
    emptyTitle: {
        color: '#27243F',
        fontSize: 15,
        fontWeight: '800'
    },
    emptyText: {
        color: '#9996AA',
        fontSize: 12,
        marginTop: 5
    },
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

});
