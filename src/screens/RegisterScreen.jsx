
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';

import {
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { validateRegister } from '../utils/validation';
import Colors from '../theme/Color';
const API_URL = 'https://reapbucks.com/api/v1';
const RegisterScreen = () => {

    const navigation = useNavigation();
    const { register } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    // Register Function
    const handleRegister = async () => {
        if (loading) return;
        const error = validateRegister({
            name,
            email,
            password,
            confirmPassword,
        });

        if (error) {
            Alert.alert('Validation Error', error);
            return;
        }

        try {
            setLoading(true);
            // Step 1: Existing signup API
            const response = await register({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
            });

            // Supports either Axios response or response.data
            const result = response?.data ?? response;
            if (!result?.status) {
                Alert.alert(
                    'Registration Failed',
                    result?.message || 'Unable to create account.'
                );
                return;
            }
            const userId = result.user_id;
            const userEmail = result.email || email.trim().toLowerCase();
            if (!userId) {
                Alert.alert(
                    'Registration Error',
                    'Account created, but user ID was not returned by the signup API.'
                );
                return;
            }

            // Step 2: Send email verification OTP
            try {
                const otpResponse = await axios.post(
                    `${API_URL}/send-email-verification.php`,
                    {
                        user_id: userId
                    }
                );

                if (!otpResponse.data?.status) {
                    // Account is created, allow user to retry OTP
                    Alert.alert('OTP Sending Failed', otpResponse.data?.message || 'Unable to send verification OTP.');
                }

            } catch (otpError) {
                console.log('OTP Error:', otpError?.response?.data || otpError.message);
                Alert.alert(
                    'OTP Error',
                    'Your account was created, but OTP could not be sent. You can resend it on the next screen.'
                );
            }

            // Step 3: Navigate to email verification
            navigation.navigate('EmailVerification', {
                user_id: userId,
                email: userEmail
            });

        } catch (error) {
            Alert.alert(
                'Registration Failed',
                error?.response?.data?.message ||
                error?.message ||
                'Something went wrong. Please try again.'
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

            <StatusBar
                backgroundColor={Colors.themeColor}
                barStyle="light-content"
            />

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

                    {/* Green Header */}
                    <View style={styles.header}>
                        <View style={styles.headerTop}>
                            <View style={styles.headerIcon}>
                                <Ionicons name="person-add-outline" size={25} color={Colors.white} />
                            </View>
                            <View>
                                <Text style={styles.headerTitle}>Sign Up</Text>
                                <Text style={styles.headerSubtitle}>
                                    Create your new account
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.card}>
                        {/* Full Name */}
                        <Text style={styles.label}>Full Name</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="person-circle-outline" size={20} color={Colors.themeColor} />
                            <TextInput
                                style={styles.input}
                                placeholder="Enter your full name"
                                placeholderTextColor={Colors.secondary}
                                keyboardType="default"
                                autoCapitalize="words"
                                autoCorrect={false}
                                value={name}
                                onChangeText={setName}
                                editable={!loading}
                                returnKeyType="next"
                            />

                        </View>

                        {/* Email */}
                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="mail-outline" size={20} color={Colors.themeColor} />
                            <TextInput
                                style={styles.input}
                                placeholder="Enter your email"
                                placeholderTextColor={Colors.secondary}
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
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color={Colors.themeColor} />
                            <TextInput
                                style={styles.input}
                                placeholder="Create your password"
                                placeholderTextColor={Colors.secondary}
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={setPassword}
                                editable={!loading}
                                returnKeyType="next"
                            />

                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                disabled={loading}
                                hitSlop={10}
                            >
                                <Ionicons
                                    name={
                                        showPassword
                                            ? 'eye-off-outline'
                                            : 'eye-outline'
                                    }
                                    size={21}
                                    color={Colors.secondary}
                                />
                            </TouchableOpacity>

                        </View>

                        {/* Confirm Password */}

                        <Text style={styles.label}>Confirm Password</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color={Colors.themeColor} />
                            <TextInput
                                style={styles.input}
                                placeholder="Confirm your password"
                                placeholderTextColor={Colors.secondary}
                                secureTextEntry={!showConfirmPassword}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                editable={!loading}
                                returnKeyType="done"
                                onSubmitEditing={handleRegister}
                            />

                            <TouchableOpacity
                                onPress={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                disabled={loading}
                                hitSlop={10}
                            >
                                <Ionicons
                                    name={
                                        showConfirmPassword
                                            ? 'eye-off-outline'
                                            : 'eye-outline'
                                    }
                                    size={21}
                                    color={Colors.secondary}
                                />
                            </TouchableOpacity>

                        </View>

                        {/* Create Account Button */}

                        <TouchableOpacity
                            style={[
                                styles.registerButton,
                                loading && styles.disabledButton,
                            ]}
                            onPress={handleRegister}
                            disabled={loading}
                            activeOpacity={0.85}
                        >

                            {loading ? (
                                <ActivityIndicator color={Colors.white} />
                            ) : (

                                <View style={styles.buttonContent}>
                                    <Text style={styles.registerButtonText}>Create Account</Text>
                                    <Ionicons name="arrow-forward" size={19} color={Colors.white}/>
                                </View>
                            )}

                        </TouchableOpacity>

                        {/* Login Link */}

                        <View style={styles.loginRow}>
                            <Text style={styles.loginText}>
                                Already have an account?
                            </Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('Login')}
                                disabled={loading}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.loginLink}>
                                    {' '}Sign In
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Footer */}

                        <View style={styles.bottomSection}>
                            <View style={styles.bottomLine} />
                            <View style={styles.footerContent}>
                                <Ionicons
                                    name="shield-checkmark-outline"
                                    size={15}
                                    color={Colors.secondary}
                                />
                                <Text style={styles.bottomText}>
                                    Your information is secure
                                </Text>
                            </View>
                            <View style={styles.bottomLine} />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default RegisterScreen;


// Styles

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: Colors.themeColor,
    },
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 25,
    },
    header: {
        height: 235,
        backgroundColor: Colors.themeColor,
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
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 25,
        fontWeight: 'bold',
        color: Colors.white,
    },
    headerSubtitle: {
        fontSize: 13,
        color: Colors.white,
        marginTop: 4,
    },
    card: {
        backgroundColor: Colors.white,
        marginHorizontal: 20,
        marginTop: -85,
        paddingHorizontal: 23,
        paddingVertical: 30,
        borderRadius: 25,
        elevation: 6,
        shadowColor: Colors.themeColor,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.09,
        shadowRadius: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 9,
    },
    inputContainer: {
        height: 54,
        backgroundColor: Colors.white,
        borderRadius: 12,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 21,
        borderWidth: 1,
        borderColor: Colors.secondary,
    },
    input: {
        flex: 1,
        marginLeft: 11,
        fontSize: 14,
        color: Colors.text,
        paddingVertical: 0,
    },
    registerButton: {
        height: 54,
        backgroundColor: Colors.themeColor,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,
        elevation: 3,
        shadowColor: Colors.themeColor,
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
    registerButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 18,
    },
    loginText: {
        fontSize: 13,
        color: Colors.secondary,
    },
    loginLink: {
        fontSize: 14,
        color: Colors.themeColor,
        fontWeight: 'bold',
    },
    bottomSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
        gap: 5,
    },
    bottomLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.secondary,
    },
    footerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    bottomText: {
        fontSize: 11,
        color: Colors.secondary,
        fontWeight: '500',
    },
});
