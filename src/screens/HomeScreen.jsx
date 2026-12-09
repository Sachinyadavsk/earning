
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, Modal, Alert } from 'react-native';
import { demoUser, offers } from '../data/demoData';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import axios from "axios";
import { useCallback, useEffect, useState } from 'react';
import Colors from '../theme/Color';
import Card from '../components/ui/Card';

const IMAGE_BASE_URL = 'https://reapbucks.com/admin/images/offers/';
const API_URL = "https://reapbucks.com/api/v1/offers.php";
const APPLY_API_URL = "https://reapbucks.com/api/v1/offers_apply.php";
const BLUE = Colors.primary;

const HomeScreen = () => {
    const navigation = useNavigation();
    const {
        user,
        token,
        loading: authLoading,
        isAuthenticated,
        fetchProfile, profileLoading
    } = useAuth();

    // Fetch latest balance whenever screen is focused
    useFocusEffect(
        useCallback(() => {
            fetchProfile();
        }, [fetchProfile])
    );

    // Fetch balance every 5 seconds on Home page
    useEffect(() => {
        fetchProfile();
        const interval = setInterval(() => {
            fetchProfile();
        }, 5000);
        return () => {
            clearInterval(interval);
        };
    }, [fetchProfile]);

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [selectedOffer, setSelectedOffer] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [applying, setApplying] = useState(false);

    const openOfferModal = (offer) => {
        setSelectedOffer(offer);
        setModalVisible(true);
    };

    const closeOfferModal = () => {
        setModalVisible(false);
        setSelectedOffer(null);
    };

    const handleStartOffer = async (offer) => {
        if (!offer?.id) {
            Alert.alert("Error", "Invalid offer selected.");
            return;
        }

        if (!token || !isAuthenticated) {
            Alert.alert("Login Required", "Please login to continue.");
            return;
        }

        try {
            setApplying(true);
            const formData = new URLSearchParams();
            formData.append("offer_id", String(offer.id));
            const response = await axios.post(
                APPLY_API_URL,
                formData.toString(),
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                }
            );

            console.log("Apply Offer Response:", response.data);
            if (response.data?.status === true) {
                closeOfferModal();
                Alert.alert("Success", response.data.message || "Offer applied successfully.");
            } else {
                Alert.alert("Offer", response.data?.message || "Unable to apply for this offer.");
            }

        } catch (error) {
            console.log("Apply Offer Error:", error.response?.data || error.message);
            Alert.alert("Error", error.response?.data?.message || "Something went wrong."
            );
        } finally {
            setApplying(false);
        }
    };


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




    return (
        <View style={styles.page}>
            <View style={styles.hero}>
                <Text style={styles.hello}>Hey, {user?.name || 'User'} 👋</Text>
                <Text style={styles.heading}>Start Earning Today</Text>
                <Text style={styles.muted}>Your Balance</Text>
                <View style={styles.balanceRow}>
                    <Text style={styles.coin}>✹</Text>
                    <Text style={styles.balance}>{user?.balance || 0}</Text>
                    <Text style={styles.pts}>pts</Text>
                    <TouchableOpacity style={styles.redeem} onPress={() => navigation.navigate("Leads")}>
                        <Text style={styles.redeemText}>
                            <Ionicons name="gift-outline" size={18} style={{ color: "#DB2777" }} /> 
                            Leads</Text>
                    </TouchableOpacity>
                </View>
            </View>
            {/* Redeem */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.body}>
                    <Text style={styles.section}>Earn points</Text>
                    {/* Error */}
                    {!!error && !loading && (
                        <Card padding={15}>
                            <Text style={styles.error}>{error}</Text>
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
                                <TouchableOpacity
                                    style={styles.earn}
                                    onPress={() => openOfferModal(offer)}
                                >
                                    <Text style={styles.earnText}>{offer.points} pts</Text>
                                </TouchableOpacity>


                            </View>
                        ))
                    )}
                    {/* Earn points */}
                </View>
            </ScrollView>

            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={closeOfferModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>

                        {/* Close Icon */}
                        <TouchableOpacity style={styles.closeButton} onPress={closeOfferModal}>
                            <Ionicons name="close" size={24} color="#555" />
                        </TouchableOpacity>

                        {/* Offer Icon */}
                        <View style={styles.modalIconContainer}>
                            {selectedOffer?.icon_url ? (
                                <Image
                                    source={{
                                        uri: `${IMAGE_BASE_URL}${selectedOffer.icon_url}`
                                    }}
                                    style={styles.modalIcon}
                                    resizeMode="contain"
                                />
                            ) : (
                                <Text style={{ fontSize: 45 }}>🎁</Text>
                            )}
                        </View>

                        {/* Offer Name */}
                        <Text style={styles.modalTitle}>{selectedOffer?.name}</Text>
                        {/* Points */}
                        <View style={styles.pointsBadge}>
                            <Ionicons name="star" size={18} color="#FFB900" />
                            <Text style={styles.pointsText}>{selectedOffer?.points} Points</Text>
                        </View>

                        {/* Description */}
                        <Text style={styles.descriptionTitle}>Offer Description</Text>
                        <Text style={styles.modalDescription}>{selectedOffer?.description}</Text>
                        {/* Offer ID (optional) */}
                        <Text style={styles.offerId}>Offer ID: {selectedOffer?.id}</Text>

                        {/* Buttons */}
                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity style={styles.cancelButton} onPress={closeOfferModal}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.startButton,
                                    applying && { opacity: 0.6 }
                                ]}
                                onPress={() => handleStartOffer(selectedOffer)}
                                disabled={applying}
                            >
                                {applying ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <>
                                        <Text style={styles.startButtonText}>
                                            Start Now
                                        </Text>
                                        <Ionicons
                                            name="arrow-forward"
                                            size={17}
                                            color="#FFFFFF"
                                        />
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>

    );
}

export default HomeScreen

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: '#F4F4FA' },
    hero: { paddingHorizontal: 20, paddingTop: 49, paddingBottom: 25, backgroundColor: '#319B7D', borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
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
    // Offer Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },

    modalContainer: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        padding: 22,
        alignItems: 'center',
    },

    closeButton: {
        alignSelf: 'flex-end',
        padding: 5,
    },

    modalIconContainer: {
        width: 90,
        height: 90,
        borderRadius: 22,
        backgroundColor: '#F3F0FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 15,
    },

    modalIcon: {
        width: 65,
        height: 65,
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#24213D',
        textAlign: 'center',
    },

    pointsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF8E5',
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 20,
        marginTop: 12,
    },

    pointsText: {
        color: '#D99A00',
        fontSize: 14,
        fontWeight: '800',
        marginLeft: 7,
    },

    descriptionTitle: {
        alignSelf: 'flex-start',
        color: '#24213D',
        fontSize: 14,
        fontWeight: '800',
        marginTop: 22,
    },

    modalDescription: {
        alignSelf: 'flex-start',
        color: '#77758A',
        fontSize: 13,
        lineHeight: 21,
        marginTop: 8,
    },

    offerId: {
        alignSelf: 'flex-start',
        color: '#AAA',
        fontSize: 11,
        marginTop: 15,
    },

    modalButtonRow: {
        flexDirection: 'row',
        width: '100%',
        marginTop: 25,
        gap: 10,
    },

    cancelButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: '#F1F1F5',
        alignItems: 'center',
    },

    cancelButtonText: {
        color: '#555',
        fontSize: 13,
        fontWeight: '700',
    },

    startButton: {
        flex: 1.5,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: BLUE,
    },

    startButtonText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '800',
    },
});
