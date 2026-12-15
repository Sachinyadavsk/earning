
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackHeader from '../../components/BackHeader';
import Colors from '../../theme/Color';


const HelpScreen = () => {

  const [expanded, setExpanded] = useState(null);

  const categories = [
    { icon: 'person-outline', title: 'Account & Profile', color: Colors.themeColor },
    { icon: 'wallet-outline', title: 'Payments & Balance', color: Colors.themeColor },
    { icon: 'shield-checkmark-outline', title: 'Security & Privacy', color: Colors.themeColor },
    { icon: 'settings-outline', title: 'App Settings', color: Colors.themeColor },
  ];

  const faqs = [
    {
      question: 'How do I create an account?',
      answer: 'Open the app, tap on Sign Up, enter your required details and follow the instructions to create your account.',
    },
    {
      question: 'How can I update my profile?',
      answer: 'Go to your Profile section, select Edit Profile, update your information and save the changes.',
    },
    {
      question: 'How can I check my balance?',
      answer: 'You can view your available balance from your account dashboard or wallet section.',
    },
    {
      question: 'What should I do if I forget my password?',
      answer: 'On the login screen, tap Forgot Password and follow the instructions to reset your password.',
    },
    {
      question: 'How can I contact customer support?',
      answer: 'Visit the Contact Us section to email our support team or call us for assistance.',
    },
    {
      question: 'Is my personal information secure?',
      answer: 'We take your privacy seriously and use security measures to help protect your personal information.',
    },
  ];

  return (
    <View style={styles.container}>
      <BackHeader
        title="Help & Support"
        subtitle="Find answers to your questions"
      />
      <StatusBar backgroundColor={Colors.white} barStyle="white-content" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Help Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>How can we help you?</Text>
            <Text style={styles.bannerText}>
              Explore helpful topics or find answers to frequently asked questions.
            </Text>
            <TouchableOpacity
              style={styles.bannerButton}
              onPress={() => Linking.openURL('mailto:support@example.com')}
            >
              <Text style={styles.bannerButtonText}>Get Support</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.themeColor} />
            </TouchableOpacity>
          </View>
          <Ionicons name="help-circle-outline" size={75} color={Colors.white} />
        </View>

        {/* Help Categories */}
        <Text style={styles.sectionTitle}>Browse Help Topics</Text>
        <View style={styles.categoryGrid}>
          {categories.map((item, index) => (
            <TouchableOpacity key={index} activeOpacity={0.7} style={styles.categoryCard}>
              <View style={[styles.categoryIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon} size={25} color={item.color} />
              </View>
              <Text style={styles.categoryTitle}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.secondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQs */}
        <View style={styles.faqHeader}>
          <View>
            <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
            <Text style={styles.faqSubtitle}>
              Quick answers to common questions
            </Text>
          </View>
          <Ionicons name="chatbubbles-outline" size={25} color={Colors.themeColor} />
        </View>

        {faqs.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.8}
            style={styles.faqCard}
            onPress={() =>
              setExpanded(expanded === index ? null : index)
            }
          >
            <View style={styles.faqQuestion}>
              <Text style={styles.questionText}>{item.question}</Text>
              <Ionicons
                name={expanded === index ? 'remove-circle-outline' : 'add-circle-outline'}
                size={22}
                color={Colors.themeColor}
              />
            </View>
            {expanded === index && (
              <Text style={styles.answerText}>{item.answer}</Text>
            )}
          </TouchableOpacity>
        ))}

        {/* Contact Support */}
        <View style={styles.supportCard}>
          <View style={styles.supportIcon}>
            <Ionicons name="headset-outline" size={30} color={Colors.themeColor} />
          </View>
          <Text style={styles.supportTitle}>Still need help?</Text>
          <Text style={styles.supportText}>
            Can't find the answer you're looking for?
            Our support team is ready to assist you.
          </Text>
          <TouchableOpacity
            style={styles.supportButton}
            onPress={() => Linking.openURL('mailto:support@example.com')}
          >
            <Ionicons name="mail-outline" size={18} color={Colors.white} />
            <Text style={styles.supportButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>We're always here to help you!</Text>
          <Text style={styles.footerVersion}>Help Center • Version 5.3.0</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default HelpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  banner: {
    marginHorizontal: 18,
    backgroundColor: Colors.themeColor,
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10
  },
  bannerContent: {
    flex: 1,
    marginRight: 8,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.white,
  },
  bannerText: {
    fontSize: 12,
    color: Colors.white,
    lineHeight: 19,
    marginTop: 8,
  },
  bannerButton: {
    backgroundColor: Colors.white,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 15,
    gap: 7,
  },
  bannerButtonText: {
    color: Colors.themeColor,
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    marginHorizontal: 20,
    marginTop: 27,
    marginBottom: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  categoryCard: {
    width: '46%',
    backgroundColor: Colors.white,
    margin: '2%',
    borderRadius: 14,
    padding: 13,
    minHeight: 112,
    justifyContent: 'space-between',
    elevation: 1,
    shadowColor: Colors.black,
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.secondary,
    marginTop: 10,
    flex: 1,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginRight: 22,
  },
  faqSubtitle: {
    fontSize: 12,
    color: Colors.secondary,
    marginLeft: 20,
    marginTop: -7,
    marginBottom: 14,
  },
  faqCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 18,
    marginBottom: 10,
    padding: 16,
    borderRadius: 13,
    elevation: 1,
    shadowColor: Colors.black,
    shadowOpacity: 0.03,
    shadowRadius: 4,
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginRight: 12,
  },
  answerText: {
    fontSize: 13,
    color: Colors.secondary,
    lineHeight: 21,
    marginTop: 13,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  supportCard: {
    backgroundColor: Colors.white,
    margin: 18,
    marginTop: 25,
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
  },
  supportIcon: {
    width: 58,
    height: 58,
    backgroundColor: Colors.white,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  supportTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 13,
  },
  supportText: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.secondary,
    lineHeight: 21,
    marginTop: 8,
  },
  supportButton: {
    backgroundColor: Colors.themeColor,
    borderRadius: 11,
    paddingHorizontal: 22,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 18,
  },
  supportButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingBottom: 35,
  },
  footerText: {
    fontSize: 13,
    color: Colors.secondary,
    fontWeight: '600',
  },
  footerVersion: {
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 7,
  },
});
