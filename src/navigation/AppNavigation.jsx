import { View, Text, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from "../screens/HomeScreen";
import OfferScreen from "../screens/OfferScreen";
import ProfileScreen from "../screens/ProfileScreen";
import LeadsScreen from "../screens/LeadsScreen";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ReferScreen from '../screens/ReferScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import PaymentsScreen from '../screens/PaymentsScreen';
import RedeemScreen from '../screens/RedeemScreen';
import SettingsScreen from '../screens/SettingsScreen';
import WithdrawScreen from '../screens/WithdrawScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PaymentDetailsScreen from '../screens/PaymentDetailsScreen';
import PaymentMethodsScreen from '../screens/PaymentMethodsScreen';
import MyEarningScreen from '../screens/MyEarningScreen';
import { useAuth } from '../context/AuthContext';
import Colors from '../theme/Color';
import QuickScreen from '../screens/QuickScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

// pages 

import ContactUsScreen from '../screens/pages/ContactUsScreen';
import HelpScreen from '../screens/pages/HelpScreen';
import PrivacyPolicyScreen from '../screens/pages/PrivacyPolicyScreen';
import TermsConditionsScreen from '../screens/pages/TermsConditionsScreen'
import OnboardingScreen from '../screens/OnboardingScreen';


// auth
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import VerifyOptScreen from '../screens/auth/VerifyOptScreen';
import EmailVerificationScreen from '../screens/auth/EmailVerificationScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();


const TabNavigation = () => {
    const insets = useSafeAreaInsets();
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: Colors.success,
                tabBarInactiveTintColor: "#080b0f",
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: "600",
                    marginTop: 2,
                },
                tabBarStyle: {
                    height: 58 + insets.bottom,
                    paddingTop: 7,
                    paddingBottom: Math.max(insets.bottom, 8),
                    backgroundColor: '#FFFFFF',
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: '#E5E7EB',
                    elevation: Platform.OS === 'android' ? 8 : 0,
                },
                tabBarIconStyle: {
                    paddingVertical: 2,
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name='home-outline' color={color} size={size} />
                    ),
                }}
            />
            <Tab.Screen
                name="Offer"
                component={OfferScreen}
                options={{
                    title: 'Offer',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name='list-circle-outline' color={color} size={size} />
                    ),
                }}
            />
            <Tab.Screen
                name="Quick"
                component={QuickScreen}
                options={{
                    title: 'Quick',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name='menu-outline' color={color} size={size} />
                    ),
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name='person-outline' color={color} size={size} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

// Stack Navigation
const AppStack = () => {
    const { loading, isAuthenticated } = useAuth();

    if (loading) return null;

    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
            }}
        >
            {isAuthenticated ? (
                <>
                    <Stack.Screen
                        name="MainTabs"
                        component={TabNavigation}
                    />

                    <Stack.Screen name="Leads" component={LeadsScreen} />
                    <Stack.Screen name="Refer" component={ReferScreen} />
                    <Stack.Screen name="Transactions" component={TransactionsScreen} />
                    <Stack.Screen name="Payments" component={PaymentsScreen} />
                    <Stack.Screen name="Redeem" component={RedeemScreen} />
                    <Stack.Screen name="Settings" component={SettingsScreen} />
                    <Stack.Screen name="Withdraw" component={WithdrawScreen} />
                    <Stack.Screen name="PaymentDetails" component={PaymentDetailsScreen} />
                    <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
                    <Stack.Screen name="MyEarning" component={MyEarningScreen} />
                    <Stack.Screen name="Quick" component={QuickScreen} />
                    <Stack.Screen name="Profile" component={ProfileScreen} />
                    <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
                    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
                    <Stack.Screen name="Notifications" component={NotificationsScreen} />
                    <Stack.Screen name="ContactUs" component={ContactUsScreen} />
                    <Stack.Screen name="Help" component={HelpScreen} />
                    <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
                    <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />


                </>
            ) : (
                <>

                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                    <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
                    <Stack.Screen name="VerifyOtp" component={VerifyOptScreen} />
                    <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />



                </>
            )}
        </Stack.Navigator>
    );
};

const AppNavigation = () => {
    return (
        <NavigationContainer>
            <AppStack />
        </NavigationContainer>
    );
};

export default AppNavigation;