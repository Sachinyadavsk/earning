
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

            const response = await register({
                name: name.trim(),
                email: email.trim(),
                password,
            });

            if (!response?.status) {
                Alert.alert(
                    'Registration Failed',
                    response?.message || 'Unable to create account.'
                );
                return;
            }

            navigation.navigate('Login');

        } catch (error) {

            Alert.alert(
                'Registration Failed',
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

            <StatusBar
                backgroundColor="#319B7D"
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
                                <Ionicons
                                    name="person-add-outline"
                                    size={25}
                                    color="#FFFFFF"
                                />
                            </View>

                            <View>
                                <Text style={styles.headerTitle}>
                                    Sign Up
                                </Text>

                                <Text style={styles.headerSubtitle}>
                                    Create your new account
                                </Text>
                            </View>

                        </View>

                    </View>

                    {/* Registration Card */}

                    <View style={styles.card}>

                        {/* Full Name */}

                        <Text style={styles.label}>
                            Full Name
                        </Text>

                        <View style={styles.inputContainer}>

                            <Ionicons
                                name="person-circle-outline"
                                size={20}
                                color="#319B7D"
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Enter your full name"
                                placeholderTextColor="#94A3A5"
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
                                placeholder="Create your password"
                                placeholderTextColor="#94A3A5"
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
                                    color="#64748B"
                                />
                            </TouchableOpacity>

                        </View>

                        {/* Confirm Password */}

                        <Text style={styles.label}>
                            Confirm Password
                        </Text>

                        <View style={styles.inputContainer}>

                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color="#319B7D"
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Confirm your password"
                                placeholderTextColor="#94A3A5"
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
                                    color="#64748B"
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

                                <ActivityIndicator color="#FFFFFF" />

                            ) : (

                                <View style={styles.buttonContent}>

                                    <Text style={styles.registerButtonText}>
                                        Create Account
                                    </Text>

                                    <Ionicons
                                        name="arrow-forward"
                                        size={19}
                                        color="#FFFFFF"
                                    />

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
                                    color="#9AA9A1"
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

    // Header - Same as Login Screen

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

    // Card - Same as Login Screen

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

    // Register Button - Same as Login Button

    registerButton: {
        height: 54,
        backgroundColor: '#319B7D',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,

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

    registerButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },

    // Login Link

    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 18,
    },

    loginText: {
        fontSize: 13,
        color: '#82918C',
    },

    loginLink: {
        fontSize: 14,
        color: '#319B7D',
        fontWeight: 'bold',
    },

    // Footer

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
        backgroundColor: '#E8EFEB',
    },

    footerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },

    bottomText: {
        fontSize: 11,
        color: '#A0ADA7',
        fontWeight: '500',
    },

});
