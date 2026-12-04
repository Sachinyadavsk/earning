
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackHeader from '../../components/BackHeader';


const TermsConditionsScreen = () => {

  const termsSections = [
    {
      icon: 'document-text-outline',
      title: '1. Acceptance of Terms',
      content: 'By accessing or using our application, you agree to these Terms and Conditions. If you do not agree with any part of these terms, please discontinue using our services.',
    },
    {
      icon: 'person-outline',
      title: '2. User Account',
      content: 'You are responsible for providing accurate information when creating your account. You must keep your login credentials confidential and are responsible for all activities performed through your account.',
    },
    {
      icon: 'checkmark-circle-outline',
      title: '3. User Responsibilities',
      content: 'You agree to use our application lawfully, provide accurate information, respect other users and avoid any activity that may harm the application, its services or other users.',
    },
    {
      icon: 'wallet-outline',
      title: '4. Payments and Transactions',
      content: 'All payments and transactions must follow the applicable rules displayed within the application. You are responsible for reviewing transaction details before confirming any payment. Refunds, where applicable, are governed by our refund policy.',
    },
    {
      icon: 'ban-outline',
      title: '5. Prohibited Activities',
      content: 'You must not use our services for fraudulent, illegal or unauthorized activities. Attempts to manipulate the application, access restricted information or disrupt services are strictly prohibited.',
    },
    {
      icon: 'shield-checkmark-outline',
      title: '6. Privacy and Data Protection',
      content: 'Your use of our application is also governed by our Privacy Policy. Please review it to understand how your personal information is collected, used and protected.',
    },
    {
      icon: 'server-outline',
      title: '7. Service Availability',
      content: 'We aim to provide reliable services but do not guarantee uninterrupted availability. Maintenance, technical issues or circumstances beyond our control may temporarily affect application functionality.',
    },
    {
      icon: 'alert-circle-outline',
      title: '8. Limitation of Liability',
      content: 'To the extent permitted by applicable law, we are not responsible for indirect or incidental losses resulting from the use or inability to use our application. Nothing in these terms excludes liability that cannot legally be excluded.',
    },
    {
      icon: 'close-circle-outline',
      title: '9. Account Suspension and Termination',
      content: 'We reserve the right to suspend or terminate accounts that violate these Terms and Conditions or applicable laws, subject to any rights and obligations imposed by applicable law.',
    },
    {
      icon: 'refresh-outline',
      title: '10. Changes to Terms',
      content: 'We may revise these Terms and Conditions from time to time. Updated terms will be published on this page. Continued use of the application after changes take effect is subject to the updated terms.',
    },
    {
      icon: 'scale-outline',
      title: '11. Governing Law',
      content: 'These Terms and Conditions are subject to applicable laws and regulations. Any disputes will be handled by the competent courts or authorities as required by applicable law.',
    },
    {
      icon: 'mail-outline',
      title: '12. Contact Information',
      content: 'If you have any questions about these Terms and Conditions, please contact our support team at support@example.com.',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        <BackHeader
          title="Terms & Conditions"
          subtitle="Please read these terms carefully"
        />

        {/* Important Notice */}
        <View style={styles.noticeCard}>
          <View style={styles.noticeIcon}>
            <Ionicons
              name="information-circle-outline"
              size={25}
              color="#2563EB"
            />
          </View>

          <View style={styles.noticeContent}>
            <Text style={styles.noticeTitle}>
              Important Information
            </Text>

            <Text style={styles.noticeText}>
              By continuing to use this application, you
              acknowledge that you have read and understood
              these terms.
            </Text>
          </View>
        </View>

        {/* Terms Sections */}
        <Text style={styles.sectionHeading}>
          Terms of Service
        </Text>

        {termsSections.map((section, index) => (
          <View key={index} style={styles.termCard}>
            <View style={styles.termHeader}>
              <View style={styles.termIcon}>
                <Ionicons
                  name={section.icon}
                  size={21}
                  color="#2563EB"
                />
              </View>

              <Text style={styles.termTitle}>
                {section.title}
              </Text>
            </View>

            <Text style={styles.termContent}>
              {section.content}
            </Text>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <Ionicons
            name="checkmark-circle"
            size={23}
            color="#16A34A"
          />

          <Text style={styles.footerTitle}>
            Thank You for Choosing Us
          </Text>

          <Text style={styles.footerText}>
            We appreciate your trust and cooperation.
            Please use our services responsibly.
          </Text>

          <Text style={styles.footerVersion}>
            Terms & Conditions • Version 1.0.0
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsConditionsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  noticeCard: {
    backgroundColor: '#EFF6FF',
    marginHorizontal: 18,
    marginTop: 18,
    borderRadius: 15,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  noticeIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  noticeText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 19,
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: '#111827',
    marginHorizontal: 20,
    marginTop: 27,
    marginBottom: 13,
  },
  termCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 17,
    borderRadius: 15,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  termIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#EFF6FF',
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  termTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  termContent: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 22,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 25,
    paddingBottom: 20,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginTop: 10,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 7,
  },
  footerVersion: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 14,
  },
});
