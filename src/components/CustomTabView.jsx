
import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    useWindowDimensions,
} from 'react-native';

import { TabBar, TabView } from 'react-native-tab-view';
import { DEMO_HOT_OFFER } from '../data/hotOfferData';
import { DEMO_GAME } from '../data/gameData';
import { DEMO_HOT_GAME } from '../data/hotGameData';


// ======================================
// CATEGORY NORMALIZATION
// ======================================

const getCategoryKey = value => {
    const key = String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

    if (['hotoffer', 'hotoffers', 'hot'].includes(key)) {
        return 'hotoffer';
    }

    if (['hotgame', 'hotgames'].includes(key)) {
        return 'hotgame';
    }

    if (['game', 'games'].includes(key)) {
        return 'game';
    }

    if (['offer', 'offers'].includes(key)) {
        return 'offer';
    }

    if (['reedem', 'reedems'].includes(key)) {
        return 'reedem';
    }

    // Unknown API categories go into Offer
    return 'offer';
};

// ======================================
// TAB ROUTES
// ======================================

const ROUTES = [
    { key: 'offer', title: 'Offer' },
    { key: 'hotoffer', title: 'Hot Offer' },
    { key: 'game', title: 'Game' },
    { key: 'hotgame', title: 'Hot Game' },
    { key: 'reedem', title: 'Reedem' },
];



const CustomTabView = ({
    offers = [],
    renderOffer,
    loading = false,
    emptyText = 'Please check again later.',
}) => {
    const layout = useWindowDimensions();
    const [index, setIndex] = useState(0);
    const routes = useMemo(() => ROUTES, []);

    // Select data according to tab
    const getTabData = routeKey => {
        switch (routeKey) {
            case 'offer': return offers;
            // case 'hotoffer': return DEMO_HOT_OFFER;
            // case 'game': return DEMO_GAME;
            // case 'hotgame': return DEMO_HOT_GAME;
            default:
                return [];
        }
    };

    // Render default demo card
    const renderDefaultOffer = offer => (
        <View key={String(offer.id)} style={styles.offerCard}>
            <View style={styles.offerIcon}>
                <Text style={styles.iconText}>{offer.icon || '🎁'}
                </Text>
            </View>
            <View style={styles.offerInfo}>
                <Text style={styles.offerName}>{offer.name}</Text>
                <Text style={styles.offerDescription}>{offer.description}</Text>
                <Text style={styles.points}>{offer.points} Points</Text>
            </View>
        </View>
    );

    // Render tab scene
    const renderScene = ({ route }) => {
        const categoryOffers = getTabData(route.key);

        return (
            <ScrollView
                style={styles.scene}
                contentContainerStyle={styles.sceneContent}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {categoryOffers.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🎁</Text>
                        <Text style={styles.emptyTitle}> No {route.title} Available</Text>
                        <Text style={styles.emptyText}>{emptyText}</Text>
                    </View>
                ) : (
                    categoryOffers.map((offer, offerIndex) => (
                        <React.Fragment key={String(offer.id ?? offerIndex)}>
                            {renderOffer ? renderOffer(offer) : renderDefaultOffer(offer)}
                        </React.Fragment>
                    ))
                )}
            </ScrollView>
        );
    };

    if (loading) {
        return null;
    }

    return (
        <View style={styles.container}>
            <TabView
                navigationState={{ index, routes, }}
                onIndexChange={setIndex}
                initialLayout={{ width: layout.width, }}
                renderScene={renderScene}
                renderTabBar={props => (
                    <TabBar
                        {...props}
                        scrollEnabled
                        activeColor="#e63946"
                        inactiveColor="#666666"
                        indicatorStyle={styles.indicator}
                        style={styles.tabBar}
                        tabStyle={styles.tab}
                        labelStyle={styles.label}
                    />
                )}
            />
        </View>
    );
};

export default CustomTabView;

const styles = StyleSheet.create({
    container: {
        height: 560,
        backgroundColor: '#F4F4FA',
    },
    tabBar: {
        backgroundColor: '#FFFFFF',
        elevation: 2,
    },
    indicator: {
        backgroundColor: '#e63946',
        height: 3,
    },
    tab: {
        width: 'auto',
        paddingHorizontal: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'none',
    },
    scene: {
        flex: 1,
    },
    sceneContent: {
        paddingTop: 12,
        paddingBottom: 20,
    },
    offerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 14,
        marginHorizontal: 12,
        marginBottom: 10,
        borderRadius: 12,
        elevation: 2,
    },
    offerIcon: {
        width: 50,
        height: 50,
        borderRadius: 10,
        backgroundColor: '#FFF0F0',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    iconText: {
        fontSize: 25,
    },

    offerInfo: {
        flex: 1,
    },
    offerName: {
        color: '#24213D',
        fontSize: 15,
        fontWeight: '800',
    },
    offerDescription: {
        color: '#888888',
        fontSize: 12,
        marginTop: 4,
    },
    points: {
        color: '#e63946',
        fontSize: 13,
        fontWeight: '700',
        marginTop: 7,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 45,
    },
    emptyIcon: {
        fontSize: 38,
        marginBottom: 10,
    },
    emptyTitle: {
        color: '#24213D',
        fontSize: 15,
        fontWeight: '800',
    },
    emptyText: {
        color: '#9996AA',
        fontSize: 12,
        marginTop: 6,
    },
});


