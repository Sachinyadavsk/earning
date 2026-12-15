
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
import Colors from '../../theme/Color';


const PrivacyPolicyScreen = () => {

  const policySections = [
    {
      icon: 'information-circle-outline',
      title: '1. Introduction',
      content: 'Welcome to our application. Your privacy is important to us. This Privacy Policy explains how we collect, use, store and protect your personal information when you use our services.',
    },
    {
      icon: 'document-text-outline',
      title: '2. Information We Collect',
      content: 'We may collect information that you provide when creating an account, updating your profile or contacting our support team. This may include your name, email address, phone number and account-related information.',
    },
    {
      icon: 'settings-outline',
      title: '3. How We Use Your Information',
      content: 'We use collected information to provide and improve our services, manage your account, process requests, communicate important updates and provide customer support.',
    },
    {
      icon: 'share-social-outline',
      title: '4. Information Sharing',
      content: 'We do not sell your personal information. We may share information with trusted service providers when necessary to operate our services, comply with applicable laws or protect our legal rights.',
    },
    {
      icon: 'lock-closed-outline',
      title: '5. Data Security',
      content: 'We take reasonable technical and organizational measures to protect your personal information against unauthorized access, loss, misuse or disclosure. However, no online system can guarantee complete security.',
    },
    {
      icon: 'person-outline',
      title: '6. Your Privacy Rights',
      content: 'You may request access to, correction of or deletion of your personal information, subject to applicable laws. You can also contact us if you have questions about how your information is handled.',
    },
    {
      icon: 'people-outline',
      title: '7. Third-Party Services',
      content: 'Our application may use third-party services or contain links to external websites. These services have their own privacy policies, and we encourage you to review them.',
    },
    {
      icon: 'refresh-outline',
      title: '8. Policy Updates',
      content: 'We may update this Privacy Policy from time to time. Any changes will be published on this page with an updated effective date.',
    },
    {
      icon: 'mail-outline',
      title: '9. Contact Us',
      content: 'If you have questions, concerns or requests regarding this Privacy Policy, please contact our support team at support@example.com.',
    },
  ];

  return (
    <View style={styles.container}>
      <BackHeader
        title="Privacy Policy"
        subtitle="manage your personal information."
      />
      <StatusBar backgroundColor={Colors.white} barStyle="white-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Privacy Notice */}
        <View style={styles.noticeCard}>
          <View style={styles.noticeIcon}>
            <Ionicons name="shield-checkmark" size={24} color={Colors.success} />
          </View>

          <View style={styles.noticeContent}>
            <Text style={styles.noticeTitle}>Your Data, Your Control</Text>
            <Text style={styles.noticeText}>
              We are committed to respecting your privacy
              and handling your personal information responsibly.
            </Text>
          </View>
        </View>

        {/* Policy Sections */}
        <Text style={styles.sectionHeading}>Privacy Information</Text>
        {policySections.map((section, index) => (
          <View key={index} style={styles.policyCard}>
            <View style={styles.policyHeader}>
              <View style={styles.policyIcon}>
                <Ionicons name={section.icon} size={21} color={Colors.themeColor} />
              </View>
              <Text style={styles.policyTitle}>{section.title}</Text>
            </View>
            <Text style={styles.policyContent}>{section.content}</Text>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <Ionicons name="heart" size={19} color={Colors.dangerDark} />
          <Text style={styles.footerTitle}>Thank You for Trusting Us</Text>
          <Text style={styles.footerText}>
            We value your privacy and appreciate your
            continued trust in our services.
          </Text>
          <Text style={styles.footerVersion}>Privacy Policy • Version 5.3.0</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default PrivacyPolicyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  noticeCard: {
    backgroundColor: Colors.white,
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
    backgroundColor: Colors.white,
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
    color: Colors.success,
  },
  noticeText: {
    fontSize: 12,
    color: Colors.success,
    lineHeight: 19,
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.text,
    marginHorizontal: 20,
    marginTop: 27,
    marginBottom: 13,
  },
  policyCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 17,
    borderRadius: 15,
    elevation: 1,
    shadowColor: Colors.black,
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  policyIcon: {
    width: 40,
    height: 40,
    backgroundColor: Colors.white,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  policyTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  policyContent: {
    fontSize: 13,
    color: Colors.secondary,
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
    color: Colors.text,
    marginTop: 5,
  },
  footerText: {
    fontSize: 12,
    color: Colors.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 7,
  },
  footerVersion: {
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 8,
  },
});
