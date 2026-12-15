
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Linking,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackHeader from '../../components/BackHeader';
import Colors from '../../theme/Color';


const ContactUsScreen = () => {

    const contactOptions = [
        {
            icon: 'mail-outline',
            title: 'Email Us',
            subtitle: 'Our team is ready to help',
            value: 'support@example.com',
            color: Colors.themeColor,
            action: () => Linking.openURL('mailto:support@example.com'),
        },
        {
            icon: 'call-outline',
            title: 'Call Us',
            subtitle: 'Mon - Sat, 9 AM - 6 PM',
            value: '+91 98765 43210',
            color: Colors.themeColor,
            action: () => Linking.openURL('tel:+919876543210'),
        },
        {
            icon: 'chatbubble-ellipses-outline',
            title: 'Live Support',
            subtitle: 'Get help with your questions',
            value: 'Chat with our team',
            color: Colors.themeColor,
            action: () => Linking.openURL('mailto:support@example.com'),
        },
    ];

    return (
        <View style={styles.container}>
            <BackHeader
                title="Contact Us"
                subtitle="Get in touch with our team"
            />
            <StatusBar backgroundColor={Colors.white} barStyle="white-content" />
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header */}

                {/* Support Banner */}
                <View style={styles.banner}>
                    <View style={styles.bannerIcon}>
                        <Ionicons name="headset-outline" size={32} color={Colors.white} />
                    </View>
                    <View style={styles.bannerContent}>
                        <Text style={styles.bannerTitle}>We're here to help!</Text>
                        <Text style={styles.bannerText}>
                            Have a question or need assistance? Our support team
                            is always happy to help.
                        </Text>
                    </View>
                </View>

                {/* Contact Options */}
                <Text style={styles.sectionTitle}>Get in Touch</Text>
                {contactOptions.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.contactCard}
                        activeOpacity={0.7}
                        onPress={item.action}
                    >
                        <View style={[styles.contactIcon, { backgroundColor: item.color + '15' }]}>
                            <Ionicons name={item.icon} size={25} color={item.color} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactTitle}>{item.title}</Text>
                            <Text style={styles.contactSubtitle}>{item.subtitle}</Text>
                            <Text style={styles.contactValue}>{item.value}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={Colors.secondary} />
                    </TouchableOpacity>
                ))}

                {/* Business Hours */}
                <View style={styles.hoursCard}>
                    <View style={styles.hoursHeader}>
                        <Ionicons name="time-outline" size={23} color={Colors.themeColor} />
                        <Text style={styles.hoursTitle}>Support Hours</Text>
                    </View>

                    <View style={styles.hoursRow}>
                        <Text style={styles.hoursDay}>Monday - Friday</Text>
                        <Text style={styles.hoursTime}>9:00 AM - 6:00 PM</Text>
                    </View>

                    <View style={styles.hoursRow}>
                        <Text style={styles.hoursDay}>Saturday</Text>
                        <Text style={styles.hoursTime}>9:00 AM - 2:00 PM</Text>
                    </View>

                    <View style={styles.hoursRow}>
                        <Text style={styles.hoursDay}>Sunday</Text>
                        <Text style={styles.closedText}>Closed</Text>
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Ionicons name="heart" size={18} color={Colors.danger} />
                    <Text style={styles.footerText}>Thank you for being with us!</Text>
                    <Text style={styles.footerSubtext}>We appreciate your trust and support.</Text>
                </View>
            </ScrollView>
        </View>
    );
};

export default ContactUsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    banner: {
        backgroundColor: Colors.themeColor,
        marginHorizontal: 18,
        borderRadius: 18,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10
    },
    bannerIcon: {
        width: 55,
        height: 55,
        borderRadius: 15,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    bannerContent: {
        flex: 1,
    },
    bannerTitle: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 6,
    },
    bannerText: {
        color: Colors.white,
        fontSize: 12,
        lineHeight: 19,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: Colors.text,
        marginHorizontal: 20,
        marginTop: 28,
        marginBottom: 14,
    },
    contactCard: {
        backgroundColor: Colors.white,
        marginHorizontal: 18,
        marginBottom: 12,
        padding: 15,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
        shadowColor: Colors.black,
        shadowOpacity: 0.04,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },
    contactIcon: {
        width: 52,
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    contactInfo: {
        flex: 1,
    },
    contactTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.text,
    },
    contactSubtitle: {
        fontSize: 12,
        color: Colors.black,
        marginTop: 3,
    },
    contactValue: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.themeColor,
        marginTop: 6,
    },
    hoursCard: {
        backgroundColor: Colors.white,
        margin: 18,
        marginTop: 15,
        padding: 18,
        borderRadius: 16,
        elevation: 2,
        shadowColor: Colors.text,
        shadowOpacity: 0.04,
        shadowRadius: 5,
    },
    hoursHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
    },
    hoursTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: Colors.text,
        marginLeft: 10,
    },
    hoursRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: Colors.white,
    },
    hoursDay: {
        fontSize: 13,
        color: Colors.secondary,
    },
    hoursTime: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.black,
    },
    closedText: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.danger,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 25,
        paddingBottom: 35,
    },
    footerText: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.black,
        marginTop: 9,
    },
    footerSubtext: {
        fontSize: 12,
        color: Colors.secondary,
        marginTop: 5,
    },
});
