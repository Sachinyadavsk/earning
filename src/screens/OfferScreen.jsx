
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
    Linking,
    Modal
} from 'react-native';

import BackHeader from '../components/BackHeader';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Colors from '../theme/Color';
import Ionicons from '@react-native-vector-icons/ionicons';
import { appLog } from '../services/appLog';

const IMAGE_BASE_URL = 'https://reapbucks.com/admin/images/offers/';
const API_URL = 'https://reapbucks.com/api/v1/offers.php';
const APPLY_API_URL = 'https://reapbucks.com/api/v1/offers_apply.php';

const BLUE = Colors.themeColor;

const OfferScreen = () => {

    const {
        user,
        token,
        loading: authLoading,
        isAuthenticated
    } = useAuth();

    // States
    const [offers, setOffers] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');

    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [selectedOffer, setSelectedOffer] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [applying, setApplying] = useState(false);

    // Dynamic categories
    const categories = useMemo(() => {
        const uniqueCategories = [
            ...new Set(
                offers
                    .map(item => item.category?.trim())
                    .filter(category => category && category !== 'N/A')
            )
        ];

        return ['All', ...uniqueCategories];
    }, [offers]);

    // Filter offers
    const filteredOffers = useMemo(() => {
        if (selectedCategory === 'All') {
            return offers;
        }

        return offers.filter(
            item => item.category?.trim() === selectedCategory
        );
    }, [offers, selectedCategory]);

    // Keep selected tab valid after API refresh
    useEffect(() => {
        if (!categories.includes(selectedCategory)) {
            setSelectedCategory('All');
        }
    }, [categories, selectedCategory]);

    // Open modal
    const openOfferModal = (offer) => {
        setSelectedOffer(offer);
        setModalVisible(true);
    };

    // Close modal
    const closeOfferModal = () => {
        if (applying) return;

        setModalVisible(false);
        setSelectedOffer(null);
    };

    // Fetch Offers API
    const getOffers = useCallback(async () => {

        if (authLoading) return;

        if (!token || !isAuthenticated) {
            setOffers([]);
            setLoading(false);
            setRefreshing(false);
            return;
        }

        try {
            setError('');
            setLoading(true);

            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                    'Cache-Control': 'no-cache',
                },
            });

            console.log('Offers API Response:', response.data);
            const responseData = response.data;
            const offersData = Array.isArray(responseData)
                ? responseData
                : responseData?.offers || [];
            if (!Array.isArray(offersData)) {
                throw new Error('Invalid Offers API response');
            }

            const formattedOffers = offersData.map((item, index) => ({
                id: String(item.id ?? index),
                icon_url: item.icon_url ?? null,
                category: item.category ?? 'N/A',
                name: item.name ?? 'N/A',
                description: item.description ?? 'No description available',
                point_status: item.point_status ?? '0',
                preview_link: item.preview_link ?? null,
                points: item.points ?? '0',
            }));
            setOffers(formattedOffers);
        } catch (err) {
            console.log('Offers API Error:', err.response?.data || err.message);
            setError(err.response?.data?.message || err.message || 'Unable to fetch offers.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }

    }, [token, isAuthenticated, authLoading]);

    // Initial API call
    useEffect(() => {
        if (!authLoading && isAuthenticated && token) {
            getOffers();
        }
    }, [authLoading, isAuthenticated, token, getOffers]);

    // Pull to refresh
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        getOffers();
    }, [getOffers]);

    // Apply offer API
    const handleStartOffer = async (offer) => {
        if (!offer?.id) {
            Alert.alert('Error', 'Invalid offer selected.');
            return;
        }
        if (!token || !isAuthenticated) {
            Alert.alert('Login Required', 'Please login to continue.');
            return;
        }

        try {
            setApplying(true);
            const formData = new URLSearchParams();
            formData.append('offer_id', String(offer.id));

            const response = await axios.post(
                APPLY_API_URL,
                formData.toString(),
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json',
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                }
            );

            console.log('Apply Offer Response:', response.data);
            if (response.data?.status === true) {
                appLog({
                    userId: user?.id,
                    token: token,
                    activityType: 'offer',
                    screenName: 'Offer',
                    actionName: 'Offer applied',
                    description: `Offer applied successfully oid ${String(offer.id)}`,
                });

                setModalVisible(false);
                setSelectedOffer(null);
                Alert.alert('Success', response.data.message || 'Offer applied successfully.');
            } else {
                Alert.alert('Offer', response.data?.message || 'Unable to apply for this offer.');
            }

        } catch (err) {
            console.log('Apply Offer Error:', err.response?.data || err.message);
            Alert.alert('Error', err.response?.data?.message || 'Something went wrong.');
        } finally {
            setApplying(false);
        }
    };

    // Open preview link
    const handleOfferPress = async (url) => {
        if (!url) {
            Alert.alert('Error', 'Offer link not available.');
            return;
        }
        try {
            await Linking.openURL(url);
        } catch (err) {
            Alert.alert('Error', 'Unable to open offer link.');
        }
    };

    // Render offer item
    const renderOffer = (offer) => {

        return (
            <View key={offer.id} style={styles.offer}>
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
                        <Ionicons name="gift-outline" size={27} color={BLUE} />
                    )}
                </View>

                {/* Offer Details */}
                <View style={styles.offerContent}>
                    <Text style={styles.category}>{offer.category}</Text>
                    <Text style={styles.offerName} numberOfLines={2}>{offer.name}</Text>
                    <Text style={styles.offerDesc} numberOfLines={3}>{offer.description}</Text>
                    <Text style={styles.pointStatus}> Status: {offer.point_status}</Text>
                </View>

                {/* Points Button */}
                <TouchableOpacity
                    style={styles.earn}
                    onPress={() => openOfferModal(offer)}
                    activeOpacity={0.8}
                >
                    <Ionicons name="star" size={12} color={Colors.white} />
                    <Text style={styles.earnText}>{offer.points} pts</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (

        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[BLUE]}
                        tintColor={BLUE}
                    />
                }
            >

                {/* Header */}
                <BackHeader
                    title="Offers"
                    subtitle="View your Offers List"
                />
                <View style={styles.body}>
                    {/* <Text style={styles.section}>Earn points</Text> */}
                    {/* CATEGORY TABS */}
                    {!loading && categories.length > 1 && (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.tabContainer}
                        >
                            {categories.map((category, index) => {
                                const active = selectedCategory === category;

                                return (
                                    <TouchableOpacity
                                        key={`${category}-${index}`}
                                        style={[
                                            styles.tab,
                                            active && styles.activeTab
                                        ]}
                                        onPress={() =>
                                            setSelectedCategory(category)
                                        }
                                        activeOpacity={0.8}
                                    >
                                        <Text
                                            style={[
                                                styles.tabText,
                                                active && styles.activeTabText
                                            ]}
                                        >
                                            {category}
                                        </Text>

                                        {category === 'All' && (
                                            <Text
                                                style={[
                                                    styles.tabCount,
                                                    active && styles.activeTabCount
                                                ]}
                                            >
                                                {offers.length}
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    )}

                    {/* ERROR */}
                    {!!error && !loading && (
                        <View style={styles.errorContainer}>
                            <Ionicons name="alert-circle-outline" size={30} color={Colors.danger} />
                            <Text style={styles.error}>{error}</Text>
                            <TouchableOpacity style={styles.retryButton} onPress={getOffers}>
                                <Text style={styles.retryText}>Try Again</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* LOADING */}
                    {loading && !refreshing ? (
                        <View style={styles.loader}>
                            <ActivityIndicator size="large" color={BLUE} />
                            <Text style={styles.loadingText}>Loading offers...</Text>
                        </View>
                    ) : (

                        <>
                            {/* EMPTY OFFERS */}
                            {filteredOffers.length === 0 && !error ? (
                                <View style={styles.emptyContainer}>
                                    <View style={styles.emptyIconBox}>
                                        <Ionicons name="gift-outline" size={45} color={BLUE} />
                                    </View>
                                    <Text style={styles.emptyTitle}> No Offers Available</Text>
                                    <Text style={styles.emptyText}>
                                        {selectedCategory === 'All'
                                            ? 'Please check again later.'
                                            : `No offers available in ${selectedCategory}.`
                                        }
                                    </Text>
                                </View>
                            ) : (
                                <>
                                    {/* OFFER COUNT */}
                                    {filteredOffers.length > 0 && (
                                        <View style={styles.resultHeader}>
                                            <Text style={styles.resultText}>
                                                {selectedCategory === 'All'
                                                    ? 'All Offers'
                                                    : selectedCategory
                                                }
                                            </Text>
                                            <Text style={styles.resultCount}>
                                                {filteredOffers.length} Offers
                                            </Text>
                                        </View>
                                    )}
                                    {/* OFFERS LIST */}
                                    {filteredOffers.map(renderOffer)}
                                </>
                            )}
                        </>
                    )}
                </View>
            </ScrollView>

            {/* OFFER DETAILS MODAL */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeOfferModal}
            >

                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        {/* Close Button */}
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={closeOfferModal}
                            disabled={applying}
                        >
                            <Ionicons name="close-circle" size={28} color={Colors.secondary} />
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
                                <Ionicons name="gift-outline" size={50} color={BLUE} />
                            )}
                        </View>

                        {/* Offer Name */}
                        <Text style={styles.modalTitle}>{selectedOffer?.name}</Text>
                        {/* Category */}
                        <Text style={styles.modalCategory}>{selectedOffer?.category}</Text>
                        {/* Points */}
                        <View style={styles.pointsBadge}>
                            <Ionicons name="star" size={18} color={Colors.warning} />
                            <Text style={styles.pointsText}>
                                {selectedOffer?.points} Points
                            </Text>
                        </View>

                        {/* Description */}
                        <Text style={styles.descriptionTitle}>Offer Description</Text>
                        <ScrollView style={styles.descriptionScroll} nestedScrollEnabled>
                            <Text style={styles.modalDescription}>
                                {selectedOffer?.description}
                            </Text>
                        </ScrollView>

                        {/* Offer ID */}
                        <Text style={styles.offerId}>Offer ID: {selectedOffer?.id}</Text>
                        {/* Buttons */}
                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={closeOfferModal}
                                disabled={applying}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.startButton,
                                    applying && { opacity: 0.6 }
                                ]}
                                onPress={() =>
                                    handleStartOffer(selectedOffer)
                                }
                                disabled={applying}
                            >

                                {applying ? (
                                    <ActivityIndicator color={Colors.white} />
                                ) : (
                                    <>
                                        <Text style={styles.startButtonText}> Start Now</Text>
                                        <Ionicons name="arrow-forward" size={17} color={Colors.white} />
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default OfferScreen;


// STYLES
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.backgroundLight,
    },
    content: {
        flexGrow: 1,
        backgroundColor: Colors.backgroundLight,
        paddingBottom: 20,
    },
    body: {
        paddingHorizontal: 14,
    },
    section: {
        color: Colors.text,
        fontSize: 17,
        fontWeight: '800',
        marginTop: 20,
        marginBottom: 10,
    },
    tabContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 9,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 17,
        paddingVertical: 10,
        borderRadius: 25,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.backgroundLight,
    },
    activeTab: {
        backgroundColor: BLUE,
        borderColor: BLUE,
    },
    tabText: {
        color: Colors.secondary,
        fontSize: 12,
        fontWeight: '700',
    },
    activeTabText: {
        color: Colors.white,
    },
    tabCount: {
        color: Colors.secondary,
        fontSize: 10,
        fontWeight: '800',
        marginLeft: 6,
    },
    activeTabCount: {
        color: Colors.white,
    },
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 12,
    },

    resultText: {
        color: Colors.text,
        fontSize: 14,
        fontWeight: '800',
    },
    resultCount: {
        color: Colors.secondary,
        fontSize: 11,
        fontWeight: '600',
    },
    offer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 13,
        padding: 11,
        marginBottom: 10,
        elevation: 2,
        shadowColor: Colors.black,
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: {
            width: 0,
            height: 2,
        },
    },
    offerIcon: {
        width: 48,
        height: 48,
        borderRadius: 11,
        backgroundColor: Colors.backgroundLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    iconImage: {
        width: 42,
        height: 42,
        borderRadius: 10,
    },
    offerContent: {
        flex: 1,
    },
    category: {
        color: BLUE,
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 3,
    },
    offerName: {
        color: Colors.text,
        fontWeight: '800',
        fontSize: 12,
    },
    offerDesc: {
        color: Colors.text,
        fontSize: 10,
        marginTop: 3,
        lineHeight: 15,
    },
    pointStatus: {
        color: Colors.secondary,
        fontSize: 9,
        marginTop: 4,
    },
    earn: {
        flexDirection: 'row',
        backgroundColor: Colors.warning,
        paddingHorizontal: 10,
        paddingVertical: 9,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 5,
        gap: 4,
    },
    earnText: {
        color: Colors.white,
        fontSize: 12,
        fontWeight: '800',
    },
    loader: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
    },
    loadingText: {
        color: Colors.secondary,
        marginTop: 10,
        fontSize: 12,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 45,
    },
    emptyIconBox: {
        width: 85,
        height: 85,
        borderRadius: 45,
        backgroundColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
    },
    emptyTitle: {
        color: Colors.text,
        fontSize: 15,
        fontWeight: '800',
    },
    emptyText: {
        color: Colors.secondary,
        fontSize: 12,
        marginTop: 6,
        textAlign: 'center',
    },
    errorContainer: {
        alignItems: 'center',
        padding: 20,
        backgroundColor:Colors.white,
        borderRadius: 12,
        marginTop: 10,
    },
    error: {
        color: Colors.danger,
        fontSize: 13,
        textAlign: 'center',
        marginTop: 10,
    },
    retryButton: {
        backgroundColor: BLUE,
        paddingHorizontal: 25,
        paddingVertical: 11,
        borderRadius: 10,
        marginTop: 12,
        alignItems: 'center',
    },
    retryText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },

    // OFFER MODAL
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },

    modalContainer: {
        width: '100%',
        maxHeight: '85%',
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        padding: 22,
        alignItems: 'center',
    },

    closeButton: {
        alignSelf: 'flex-end',
        padding: 3,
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

    modalCategory: {
        fontSize: 11,
        color: BLUE,
        fontWeight: '700',
        marginTop: 5,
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

    descriptionScroll: {
        width: '100%',
        maxHeight: 150,
        marginTop: 8,
    },

    modalDescription: {
        alignSelf: 'flex-start',
        color: '#77758A',
        fontSize: 13,
        lineHeight: 21,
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
        justifyContent: 'center',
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
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '800',
    },

});
