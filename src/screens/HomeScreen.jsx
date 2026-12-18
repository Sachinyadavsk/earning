import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    AppState,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import CustomTabView from '../components/CustomTabView';

import { useAuth } from '../context/AuthContext';
import Colors from '../theme/Color';
import Card from '../components/ui/Card';


const IMAGE_BASE_URL = 'https://reapbucks.com/admin/images/offers/';
const API_URL = 'https://reapbucks.com/api/v1/offers.php';
const APPLY_API_URL = 'https://reapbucks.com/api/v1/offers_apply.php';
const CURRENCY_API = 'https://reapbucks.com/api/v1/currency-format.php';
const BLUE = Colors.primary;

const HomeScreen = () => {
    const navigation = useNavigation();

    const {
        user,
        token,
        loading: authLoading,
        isAuthenticated,
        fetchProfile,
    } = useAuth();

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [selectedOffer, setSelectedOffer] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [applying, setApplying] = useState(false);

    // Currency is kept in one state so symbol, locale and conversion
    // always update together without reloading the screen.
    const [currency, setCurrency] = useState({
        name: 'inr',
        symbol: '₹',
        locale: 'en-IN',
        divisor: 1,
    });

    const getHeaders = useCallback(() => ({
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
    }), [token]);

    // Format a value using the currently selected currency locale.
    const formatAmount = useCallback((value) => {
        const amount = Number(value) || 0;

        return amount.toLocaleString(currency.locale, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        });
    }, [currency.locale]);

    // Fetch the user's current currency preference.
    const getCurrency = useCallback(async () => {
        if (!token || !isAuthenticated) {
            return null;
        }

        try {
            const response = await axios.get(CURRENCY_API, {
                headers: getHeaders(),
                params: { _t: Date.now() },
            });

            const result = response.data;

            if (!result?.status || !result?.data) {
                throw new Error(result?.message || 'Unable to fetch currency.');
            }

            const currencyName = String(
                result.data.currency_name || 'inr'
            ).toLowerCase().trim();

            const isUSD = ['usd', 'dollar', 'doller'].includes(currencyName);

            const nextCurrency = isUSD
                ? {
                    name: 'usd',
                    symbol: '$',
                    locale: 'en-US',
                    divisor: 100,
                }
                : {
                    name: 'inr',
                    symbol: '₹',
                    locale: 'en-IN',
                    divisor: 1,
                };

            setCurrency(previous => {
                if (
                    previous.name === nextCurrency.name &&
                    previous.symbol === nextCurrency.symbol
                ) {
                    return previous;
                }

                return nextCurrency;
            });

            console.log('Currency updated:', nextCurrency.name);
            return nextCurrency;
        } catch (err) {
            console.log(
                'Currency API Error:',
                err.response?.data || err.message
            );
            return null;
        }
    }, [token, isAuthenticated, getHeaders]);

    // Balance is derived from profile data and currency state.
    // It updates automatically whenever either value changes.
    const balance = (Number(user?.balance) || 0) / currency.divisor;

    // Fetch latest profile balance while HomeScreen is focused.
    useFocusEffect(
        useCallback(() => {
            if (!authLoading && isAuthenticated && token) {
                fetchProfile();
            }
        }, [authLoading, isAuthenticated, token, fetchProfile])
    );

    // Keep the profile balance refreshed while the screen is mounted.
    useEffect(() => {
        if (authLoading || !isAuthenticated || !token) {
            return undefined;
        }

        fetchProfile();

        const interval = setInterval(() => {
            fetchProfile();
        }, 5000);

        return () => clearInterval(interval);
    }, [authLoading, isAuthenticated, token, fetchProfile]);

    // Fetch offers.
    const getOffers = useCallback(async () => {
        if (authLoading) {
            return;
        }

        if (!token || !isAuthenticated) {
            setOffers([]);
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
                params: { _t: Date.now() },
            });

            const responseData = response.data;
            const offersData = Array.isArray(responseData)
                ? responseData
                : responseData?.offers || [];

            if (!Array.isArray(offersData)) {
                throw new Error('Invalid Offers API response');
            }

            const formattedOffers = offersData.map((item, index) => ({
                id: String(item.id ?? index),
                icon_url: item.icon_url ?? '',
                category: item.category ?? 'N/A',
                name: item.name ?? 'N/A',
                description: item.description ?? '0',
                point_status: item.point_status ?? '0',
                preview_link: item.preview_link ?? '0',
                points: item.points ?? 'N/A',
            }));

            setOffers(formattedOffers);
        } catch (err) {
            console.log(
                'Offers API Error:',
                err.response?.data || err.message
            );
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to fetch Offers.'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [authLoading, token, isAuthenticated]);

    useEffect(() => {
        if (!authLoading && isAuthenticated && token) {
            getOffers();
        } else if (!authLoading) {
            setOffers([]);
        }
    }, [authLoading, isAuthenticated, token, getOffers]);

    // Refresh currency when HomeScreen gets focus, every 10 seconds,
    // and whenever the app returns to the foreground.
    useFocusEffect(
        useCallback(() => {
            if (authLoading || !isAuthenticated || !token) {
                return undefined;
            }

            let active = true;

            const refreshCurrency = async () => {
                if (active) {
                    await getCurrency();
                }
            };

            refreshCurrency();

            const interval = setInterval(refreshCurrency, 10000);

            const appStateSubscription = AppState.addEventListener(
                'change',
                nextState => {
                    if (nextState === 'active') {
                        refreshCurrency();
                        fetchProfile();
                    }
                }
            );

            return () => {
                active = false;
                clearInterval(interval);
                appStateSubscription.remove();
            };
        }, [
            authLoading,
            isAuthenticated,
            token,
            getCurrency,
            fetchProfile,
        ])
    );

    const openOfferModal = offer => {
        setSelectedOffer(offer);
        setModalVisible(true);
    };

    const closeOfferModal = () => {
        setModalVisible(false);
        setSelectedOffer(null);
    };

    const handleStartOffer = async offer => {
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

            if (response.data?.status === true) {
                closeOfferModal();
                Alert.alert(
                    'Success',
                    response.data.message || 'Offer applied successfully.'
                );
                fetchProfile();
            } else {
                Alert.alert(
                    'Offer',
                    response.data?.message || 'Unable to apply for this offer.'
                );
            }
        } catch (err) {
            console.log(
                'Apply Offer Error:',
                err.response?.data || err.message
            );
            Alert.alert(
                'Error',
                err.response?.data?.message || 'Something went wrong.'
            );
        } finally {
            setApplying(false);
        }
    };

    return (
        <View style={styles.page}>
            <View style={styles.hero}>
                <Text style={styles.hello}>Hey, {user?.name || 'User'} 👋</Text>
                {/* <Text style={styles.heading}>Start Earning Today</Text> */}
                {/* <Text style={styles.muted}>Your Balance</Text> */}

                <View style={styles.balanceRow}>
                    <Text style={styles.coin}>✹</Text>
                    <Text style={styles.balance}>
                        {currency.symbol}{formatAmount(balance)}
                    </Text>
                    <Text style={styles.pts}>pts</Text>
                    <TouchableOpacity
                        style={styles.redeem}
                        onPress={() => navigation.navigate('Leads')}
                    >
                        <Text style={styles.redeemText}>
                            <Ionicons name="gift-outline" size={18} color={Colors.danger} />{' '}Leads
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>


            <View style={styles.body}>
                {/* <Text style={styles.section}>Earn points</Text> */}
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    refreshing={refreshing}
                    onRefresh={() => {
                        setRefreshing(true);
                        fetchProfile();
                        getOffers();
                        getCurrency();
                    }}
                >

                    {!!error && !loading && (
                        <Card padding={15}>
                            <Text style={styles.error}>{error}</Text>
                            <TouchableOpacity style={styles.retryButton} onPress={getOffers}>
                                <Text style={styles.retryText}>Try Again</Text>
                            </TouchableOpacity>
                        </Card>
                    )}

                    {loading && !refreshing ? (
                        <View style={styles.loader}>
                            <ActivityIndicator size="large" color={Colors.primary} />
                            <Text style={styles.loadingText}> Loading offers...</Text>
                        </View>
                    ) : (
                        <CustomTabView
                            offers={offers}
                            renderOffer={offer => (
                                <View style={styles.offer}>
                                    <View style={styles.offerIcon}>
                                        {offer.icon_url && offer.icon_url !== 'N/A' ? (
                                            <Image
                                                source={{ uri: `${IMAGE_BASE_URL}${offer.icon_url}` }}
                                                style={styles.iconImage}
                                                resizeMode="contain"
                                            />
                                        ) : (
                                            <Text style={{ fontSize: 22 }}>🎁</Text>
                                        )}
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
                            )}
                        />
                    )}
                </ScrollView>
            </View>


            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeOfferModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <TouchableOpacity style={styles.closeButton} onPress={closeOfferModal}>
                            <Ionicons name="close" size={24} color={Colors.textSecondary} />
                        </TouchableOpacity>

                        <View style={styles.modalIconContainer}>
                            {selectedOffer?.icon_url &&
                                selectedOffer.icon_url !== 'N/A' ? (
                                <Image
                                    source={{
                                        uri: `${IMAGE_BASE_URL}${selectedOffer.icon_url}`,
                                    }}
                                    style={styles.modalIcon}
                                    resizeMode="contain"
                                />
                            ) : (
                                <Text style={{ fontSize: 45 }}>🎁</Text>
                            )}
                        </View>

                        <Text style={styles.modalTitle}>{selectedOffer?.name}</Text>
                        <View style={styles.pointsBadge}>
                            <Ionicons name="star" size={18} color={Colors.warning} />
                            <Text style={styles.pointsText}>{selectedOffer?.points} Points</Text>
                        </View>
                        <Text style={styles.descriptionTitle}>Offer Description</Text>
                        <Text style={styles.modalDescription}>{selectedOffer?.description}</Text>
                        <Text style={styles.offerId}>Offer ID: {selectedOffer?.id}</Text>
                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity style={styles.cancelButton} onPress={closeOfferModal}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.startButton,
                                    applying && { opacity: 0.6 },
                                ]}
                                onPress={() => handleStartOffer(selectedOffer)}
                                disabled={applying}
                            >
                                {applying ? (
                                    <ActivityIndicator color={Colors.white} />
                                ) : (
                                    <>
                                        <Text style={styles.startButtonText}>Start Now</Text>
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

export default HomeScreen;

const styles = StyleSheet.create({

    // home page css start
    page: { flex: 1, backgroundColor: Colors.white },
    hero: {
        paddingHorizontal: 20,
        paddingTop: 49,
        paddingBottom: 25,
        backgroundColor: Colors.themeColor,
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },
    hello: { color: Colors.border, fontSize: 12 },
    heading: {
        color: Colors.white,
        fontSize: 21,
        fontWeight: '800',
        marginTop: 4,
        marginBottom: 20,
    },
    muted: { color: Colors.backgroundLight, fontSize: 11 },
    balanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    coin: { color: Colors.warning, fontSize: 21, marginRight: 5 },
    balance: { color: Colors.backgroundLight, fontSize: 30, fontWeight: '900' },
    pts: {
        color: Colors.backgroundLight,
        fontSize: 12,
        marginLeft: 5,
        marginTop: 9,
    },
    redeem: {
        marginLeft: 'auto',
        backgroundColor: Colors.warning,
        borderRadius: 9,
        paddingHorizontal: 13,
        paddingVertical: 9,
    },
    redeemText: { color: Colors.backgroundLight, fontSize: 11, fontWeight: '800' },
    body: { paddingLeft: 14 },
    section: {
        color: Colors.text,
        fontSize: 15,
        fontWeight: '800',
        marginTop: 20,
        marginBottom: 12,
    },
    offer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 13,
        padding: 11,
        marginBottom: 9,
    },
    offerIcon: {
        width: 42,
        height: 42,
        borderRadius: 11,
        backgroundColor: Colors.backgroundLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    offerName: { color: Colors.text, fontWeight: '800', fontSize: 12 },
    offerDesc: { color: Colors.black, fontSize: 10, marginTop: 3 },
    earn: {
        backgroundColor: Colors.warning,
        paddingHorizontal: 13,
        paddingVertical: 7,
        borderRadius: 8,
    },
    earnText: { color: Colors.white, fontSize: 10, fontWeight: '800' },
    error: { color: Colors.danger, fontSize: 13, textAlign: 'center' },
    retryButton: {
        backgroundColor: BLUE,
        padding: 12,
        borderRadius: 10,
        marginTop: 12,
        alignItems: 'center',
    },
    retryText: { color: Colors.white, fontWeight: '700' },
    loader: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    loadingText: { color: Colors.secondary, marginTop: 10, fontSize: 12 },
    iconImage: { width: 42, height: 42, borderRadius: 10 },
    modalOverlay: {
        flex: 1,
        backgroundColor: Colors.black,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: '100%',
        backgroundColor: Colors.white,
        borderRadius: 22,
        padding: 22,
        alignItems: 'center',
    },
    closeButton: { alignSelf: 'flex-end', padding: 5 },
    modalIconContainer: {
        width: 90,
        height: 90,
        borderRadius: 22,
        backgroundColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 15,
    },
    modalIcon: { width: 65, height: 65 },
    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: Colors.text,
        textAlign: 'center',
    },
    pointsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.backgroundLight,
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 20,
        marginTop: 12,
    },
    pointsText: {
        color: Colors.warning,
        fontSize: 14,
        fontWeight: '800',
        marginLeft: 7,
    },
    descriptionTitle: {
        alignSelf: 'flex-start',
        color: Colors.text,
        fontSize: 14,
        fontWeight: '800',
        marginTop: 22,
    },
    modalDescription: {
        alignSelf: 'flex-start',
        color: Colors.textSecondary,
        fontSize: 13,
        lineHeight: 21,
        marginTop: 8,
    },
    offerId: {
        alignSelf: 'flex-start',
        color: Colors.textSecondary,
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
        backgroundColor: Colors.backgroundLight,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: Colors.textSecondary,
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
        color: Colors.white,
        fontSize: 13,
        fontWeight: '800',
    },
    // home page css ends
});