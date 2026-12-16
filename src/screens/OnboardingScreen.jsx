
import { useNavigation } from '@react-navigation/native';
import React, { useRef, useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Dimensions,
    StatusBar,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../theme/Color';
const { width, height } = Dimensions.get('window');
const onboardingData = [
    {
        id: '1',
        emoji: '💰',
        title: 'Complete Offers',
        highlight: 'Get Rewards',
        description:
            'Discover exclusive offers, answer surveys and complete activities to earn points and redeem exciting rewards.',
    },
    {
        id: '2',
        emoji: '👛',
        title: 'Withdraw',
        highlight: 'Your Earnings',
        description:
            'Collect your rewards and withdraw your earnings directly to your preferred payment method.',
    },
];

const OnboardingScreen = ({ onComplete, navigation }) => {

    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);

    const handleNext = () => {
        if (currentIndex < onboardingData.length - 1) {
            flatListRef.current?.scrollToIndex({
                index: currentIndex + 1,
                animated: true,
            });
        } else {
            onComplete();
        }
    };

    // const handleSkip = () => {
    //     navigation.replace('Login')
    // };

    const handleScroll = (event) => {
        const index = Math.round(
            event.nativeEvent.contentOffset.x / width
        );

        setCurrentIndex(index);
    };

    const renderItem = ({ item }) => (
        <View style={styles.slide}>
            {/* Illustration */}
            <View style={styles.illustrationContainer}>
                <View style={styles.circleBackground}>
                    <Text style={styles.mainEmoji}>{item.emoji}</Text>
                </View>
                <Text style={styles.coin}>🪙</Text>
                <Text style={styles.gift}>🎁</Text>
                <Text style={styles.star}>✨</Text>
            </View>

            {/* Heading */}
            <View style={styles.content}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.highlight}>{item.highlight}</Text>
                <Text style={styles.description}>{item.description}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar
                backgroundColor={Colors.white}
                barStyle="dark-content"
            />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.logo}>
                    Reap<Text style={styles.logoHighlight}>Bucks</Text>
                </Text>
                {/* <TouchableOpacity onPress={handleSkip}>
                    <Text style={styles.skip}>Skip</Text>
                </TouchableOpacity> */}
            </View>

            {/* Onboarding Pages */}
            <FlatList
                ref={flatListRef}
                data={onboardingData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScroll}
                scrollEventThrottle={16}
                bounces={false}
            />

            {/* Bottom Section */}
            <View style={styles.bottomContainer}>

                {/* Pagination */}
                <View style={styles.pagination}>
                    {onboardingData.map((item, index) => (
                        <View
                            key={item.id}
                            style={[
                                styles.dot,
                                currentIndex === index && styles.activeDot,
                            ]}
                        />
                    ))}
                </View>

                {/* Next Button */}
                <TouchableOpacity
                    style={styles.nextButton}
                    onPress={handleNext}
                    activeOpacity={0.8}
                >
                    <Text style={styles.nextButtonText}>
                        {currentIndex === onboardingData.length - 1
                            ? 'Get Started'
                            : 'Next'}
                    </Text>

                    <Text style={styles.arrow}>→</Text>
                </TouchableOpacity>

                <Text style={styles.footerText}>
                    Play • Complete • Earn • Enjoy
                </Text>
            </View>
        </SafeAreaView>
    );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    header: {
        height: 60,
        paddingHorizontal: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    logo: {
        fontSize: 22,
        fontWeight: '800',
        color: Colors.themeColor,
    },
    logoHighlight: {
        color: Colors.text,
    },
    skip: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.secondary,
        marginTop: 35,
        paddingRight: 20,
    },
    slide: {
        width: width,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 25,
    },
    illustrationContainer: {
        width: width * 0.75,
        height: height * 0.36,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        marginBottom: 30,
    },
    circleBackground: {
        width: width * 0.62,
        height: width * 0.62,
        maxHeight: 260,
        maxWidth: 260,
        borderRadius: 150,
        backgroundColor: Colors.backgroundLight,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: Colors.border,
    },
    mainEmoji: {
        fontSize: 115,
    },
    coin: {
        position: 'absolute',
        top: 25,
        left: 15,
        fontSize: 42,
    },
    gift: {
        position: 'absolute',
        bottom: 30,
        right: 15,
        fontSize: 42,
    },
    star: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 32,
    },
    content: {
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: Colors.text,
        textAlign: 'center',
    },
    highlight: {
        fontSize: 34,
        fontWeight: '800',
        color: Colors.themeColor,
        textAlign: 'center',
        marginTop: 3,
    },
    description: {
        fontSize: 17,
        color: Colors.text,
        lineHeight: 27,
        textAlign: 'center',
        marginTop: 20,
        paddingHorizontal: 15,
    },
    bottomContainer: {
        paddingHorizontal: 25,
        paddingBottom: 20,
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    dot: {
        width: 9,
        height: 9,
        borderRadius: 10,
        backgroundColor: Colors.secondary,
        marginHorizontal: 5,
    },
    activeDot: {
        width: 28,
        backgroundColor: Colors.themeColor,
    },
    nextButton: {
        height: 58,
        borderRadius: 30,
        backgroundColor: Colors.themeColor,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
    },
    nextButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.white,
    },
    arrow: {
        fontSize: 23,
        color: Colors.white,
        marginLeft: 10,
    },
    footerText: {
        fontSize: 13,
        color: Colors.secondary,
        textAlign: 'center',
        marginTop: 18,
    },
});
