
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


const ContactUsScreen = () => {

    const contactOptions = [
        {
            icon: 'mail-outline',
            title: 'Email Us',
            subtitle: 'Our team is ready to help',
            value: 'support@example.com',
            color: '#2563EB',
            action: () => Linking.openURL('mailto:support@example.com'),
        },
        {
            icon: 'call-outline',
            title: 'Call Us',
            subtitle: 'Mon - Sat, 9 AM - 6 PM',
            value: '+91 98765 43210',
            color: '#16A34A',
            action: () => Linking.openURL('tel:+919876543210'),
        },
        {
            icon: 'chatbubble-ellipses-outline',
            title: 'Live Support',
            subtitle: 'Get help with your questions',
            value: 'Chat with our team',
            color: '#9333EA',
            action: () => Linking.openURL('https://example.com/support'),
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header */}
               <BackHeader
                    title="Contact Us"
                    subtitle="Get in touch with our team"
                />

                {/* Support Banner */}
                <View style={styles.banner}>
                    <View style={styles.bannerIcon}>
                        <Ionicons name="headset-outline" size={32} color="#FFFFFF" />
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
                        <View style={[
                            styles.contactIcon,
                            { backgroundColor: item.color + '15' }
                        ]}>
                            <Ionicons
                                name={item.icon}
                                size={25}
                                color={item.color}
                            />
                        </View>

                        <View style={styles.contactInfo}>
                            <Text style={styles.contactTitle}>{item.title}</Text>
                            <Text style={styles.contactSubtitle}>
                                {item.subtitle}
                            </Text>
                            <Text style={styles.contactValue}>
                                {item.value}
                            </Text>
                        </View>

                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#9CA3AF"
                        />
                    </TouchableOpacity>
                ))}

                {/* Business Hours */}
                <View style={styles.hoursCard}>
                    <View style={styles.hoursHeader}>
                        <Ionicons name="time-outline" size={23} color="#2563EB" />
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
                    <Ionicons name="heart" size={18} color="#EF4444" />
                    <Text style={styles.footerText}>
                        Thank you for being with us!
                    </Text>
                    <Text style={styles.footerSubtext}>
                        We appreciate your trust and support.
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

export default ContactUsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    banner: {
        backgroundColor: '#2563EB',
        marginHorizontal: 18,
        borderRadius: 18,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    bannerIcon: {
        width: 55,
        height: 55,
        borderRadius: 15,
        backgroundColor: '#FFFFFF25',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    bannerContent: {
        flex: 1,
    },
    bannerTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 6,
    },
    bannerText: {
        color: '#DBEAFE',
        fontSize: 12,
        lineHeight: 19,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#111827',
        marginHorizontal: 20,
        marginTop: 28,
        marginBottom: 14,
    },
    contactCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 18,
        marginBottom: 12,
        padding: 15,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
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
        color: '#111827',
    },
    contactSubtitle: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 3,
    },
    contactValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#2563EB',
        marginTop: 6,
    },
    hoursCard: {
        backgroundColor: '#FFFFFF',
        margin: 18,
        marginTop: 15,
        padding: 18,
        borderRadius: 16,
        elevation: 2,
        shadowColor: '#000',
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
        color: '#111827',
        marginLeft: 10,
    },
    hoursRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    hoursDay: {
        fontSize: 13,
        color: '#64748B',
    },
    hoursTime: {
        fontSize: 13,
        fontWeight: '600',
        color: '#111827',
    },
    closedText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#EF4444',
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 25,
        paddingBottom: 35,
    },
    footerText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
        marginTop: 9,
    },
    footerSubtext: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 5,
    },
});
