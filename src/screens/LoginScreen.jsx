
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';

import {
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { validateLogin } from '../utils/validation';

const LoginScreen = () => {

    const navigation = useNavigation();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Login Function
    const handleLogin = async () => {

        if (loading) return;

        const error = validateLogin({
            email,
            password,
        });

        if (error) {
            Alert.alert('Validation Error', error);
            return;
        }

        try {

            setLoading(true);

            const response = await login({
                email: email.trim(),
                password: password,
            });

            if (!response?.status) {
                Alert.alert(
                    'Login Failed',
                    response?.message || 'Invalid email or password'
                );
                return;
            }

            // AuthContext handles authentication.
            // AppNavigator automatically navigates to Home.

        } catch (error) {

            Alert.alert(
                'Login Failed',
                error?.message || 'Something went wrong. Please try again.'
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <SafeAreaView
            style={styles.safeArea}
            edges={['top', 'left', 'right']}
        >

            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={0}
            >

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >

                    {/* Header */}

                    <View style={styles.header}>

                        <View style={styles.headerTop}>

                            <View style={styles.headerIcon}>
                                <Ionicons
                                    name="person-outline"
                                    size={25}
                                    color="#FFFFFF"
                                />
                            </View>

                            <View>
                                <Text style={styles.headerTitle}>
                                    Sign In
                                </Text>

                                <Text style={styles.headerSubtitle}>
                                    Welcome back to your account
                                </Text>
                            </View>

                        </View>

                    </View>

                    {/* Login Card */}

                    <View style={styles.card}>

                        {/* Welcome */}

                        <View style={styles.welcomeSection}>

                            <Text style={styles.title}>
                                Welcome Back!
                            </Text>

                            <Text style={styles.subtitle}>
                                To keep connected with us please login
                                with your personal information.
                            </Text>

                        </View>

                        {/* Email */}

                        <Text style={styles.label}>
                            Email Address
                        </Text>

                        <View style={styles.inputContainer}>

                            <Ionicons
                                name="mail-outline"
                                size={20}
                                color="#319B7D"
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Enter your email"
                                placeholderTextColor="#94A3A5"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                value={email}
                                onChangeText={setEmail}
                                editable={!loading}
                                returnKeyType="next"
                            />

                        </View>

                        {/* Password */}

                        <Text style={styles.label}>
                            Password
                        </Text>

                        <View style={styles.inputContainer}>

                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color="#319B7D"
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Enter your password"
                                placeholderTextColor="#94A3A5"
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={setPassword}
                                editable={!loading}
                                returnKeyType="done"
                                onSubmitEditing={handleLogin}
                            />

                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                disabled={loading}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name={
                                        showPassword
                                            ? 'eye-off-outline'
                                            : 'eye-outline'
                                    }
                                    size={21}
                                    color="#64748B"
                                />
                            </TouchableOpacity>

                        </View>

                        {/* Forgot Password */}

                        <TouchableOpacity
                            style={styles.forgot}
                            onPress={() => navigation.navigate('ForgotPassword')}
                            disabled={loading}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.forgotText}>
                                Forgot Password?
                            </Text>
                        </TouchableOpacity>

                        {/* Login Button */}

                        <TouchableOpacity
                            style={[
                                styles.loginButton,
                                loading && styles.disabledButton,
                            ]}
                            onPress={handleLogin}
                            disabled={loading}
                            activeOpacity={0.85}
                        >

                            {loading ? (

                                <ActivityIndicator color="#FFFFFF" />

                            ) : (

                                <View style={styles.buttonContent}>

                                    <Text style={styles.loginButtonText}>
                                        Sign In
                                    </Text>

                                    <Ionicons
                                        name="arrow-forward"
                                        size={19}
                                        color="#FFFFFF"
                                    />

                                </View>

                            )}

                        </TouchableOpacity>

                        {/* Register */}

                        <View style={styles.registerRow}>

                            <Text style={styles.registerText}>
                                Don't have an account?
                            </Text>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('Register')}
                                disabled={loading}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.registerLink}>
                                    {' '}Sign Up
                                </Text>
                            </TouchableOpacity>

                        </View>

                        {/* Bottom */}

                        <View style={styles.bottomSection}>

                            <View style={styles.bottomLine} />

                            <Text style={styles.bottomText}>
                                Secure Login
                            </Text>

                            <View style={styles.bottomLine} />

                        </View>

                    </View>

                </ScrollView>

            </KeyboardAvoidingView>

        </SafeAreaView>
    );
};

export default LoginScreen;


// Styles

const styles = StyleSheet.create({

    safeArea: {
        flex: 1,
        backgroundColor: '#319B7D',
    },

    container: {
        flex: 1,
        backgroundColor: '#F2FAF6',
    },

    scrollContent: {
        flexGrow: 1,
        paddingBottom: 25,
    },

    // Header

    header: {
        height: 235,
        backgroundColor: '#319B7D',
        paddingHorizontal: 25,
        paddingTop: 45,
        borderBottomLeftRadius: 35,
        borderBottomRightRadius: 35,
    },

    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },

    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.18)',
        alignItems: 'center',
        justifyContent: 'center',
    },

    headerTitle: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },

    headerSubtitle: {
        fontSize: 13,
        color: '#E6FFF5',
        marginTop: 4,
    },

    // Login Card

    card: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        marginTop: -85,
        paddingHorizontal: 23,
        paddingVertical: 30,
        borderRadius: 25,

        elevation: 6,

        shadowColor: '#1D5B48',
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.09,
        shadowRadius: 12,
    },

    // Welcome

    welcomeSection: {
        marginBottom: 28,
    },

    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#172B26',
    },

    subtitle: {
        fontSize: 13,
        color: '#82918C',
        lineHeight: 21,
        marginTop: 8,
    },

    // Labels

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#344C43',
        marginBottom: 9,
    },

    // Input

    inputContainer: {
        height: 54,
        backgroundColor: '#F3F6F5',
        borderRadius: 12,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 21,
        borderWidth: 1,
        borderColor: '#EDF1EF',
    },

    input: {
        flex: 1,
        marginLeft: 11,
        fontSize: 14,
        color: '#243B33',
        paddingVertical: 0,
    },

    // Forgot Password

    forgot: {
        alignSelf: 'flex-end',
        marginTop: -5,
        marginBottom: 27,
    },

    forgotText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#319B7D',
    },

    // Login Button

    loginButton: {
        height: 54,
        backgroundColor: '#319B7D',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',

        elevation: 3,

        shadowColor: '#319B7D',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },

    disabledButton: {
        opacity: 0.65,
    },

    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },

    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },

    // Register

    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 28,
    },

    registerText: {
        fontSize: 13,
        color: '#82918C',
    },

    registerLink: {
        fontSize: 14,
        color: '#319B7D',
        fontWeight: 'bold',
    },

    // Bottom

    bottomSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 35,
        gap: 12,
    },

    bottomLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E8EFEB',
    },

    bottomText: {
        fontSize: 11,
        color: '#A0ADA7',
        fontWeight: '500',
    },

});
