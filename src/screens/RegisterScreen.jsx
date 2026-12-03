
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
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar
                backgroundColor="#F8F9FF"
                barStyle="dark-content"
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.content}>

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.logo}>
                            <Ionicons
                                name="person-add"
                                size={34}
                                color="#317871"
                            />
                        </View>

                        <Text style={styles.title}>
                            Create Account
                        </Text>

                        <Text style={styles.subtitle}>
                            Create your account and start your journey with us.
                        </Text>
                    </View>

                    {/* Registration Form */}

                    {/* Full Name */}
                    <Text style={styles.label}>Full Name</Text>

                    <View style={styles.inputContainer}>
                        <Ionicons
                            name="person-circle-outline"
                            size={21}
                            color="#FFFFFF"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Enter your full name"
                            placeholderTextColor="#FFFFFF"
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
                        <Ionicons
                            name="mail-outline"
                            size={21}
                            color="#FFFFFF"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email"
                            placeholderTextColor="#FFFFFF"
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
                        <Ionicons
                            name="lock-closed-outline"
                            size={21}
                            color="#FFFFFF"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Create your password"
                            placeholderTextColor="#FFFFFF"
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
                                color="#FFFFFF"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Confirm Password */}
                    <Text style={styles.label}>Confirm Password</Text>

                    <View style={styles.inputContainer}>
                        <Ionicons
                            name="lock-closed-outline"
                            size={21}
                            color="#FFFFFF"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Confirm your password"
                            placeholderTextColor="#FFFFFF"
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
                                color="#FFFFFF"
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
                                    size={20}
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
                        >
                            <Text style={styles.loginLink}>
                                {' '}Sign In
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={15}
                            color="#9A9CAF"
                        />

                        <Text style={styles.footerText}>
                            Your information is secure
                        </Text>
                    </View>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default RegisterScreen;

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#317871',
    },

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },

    content: {
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingHorizontal: 25,
        paddingVertical: 30,
    },

    header: {
        alignItems: 'center',
        marginBottom: 30,
    },

    logo: {
        width: 60,
        height: 60,
        borderRadius: 25,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,

        shadowColor: '#6C63FF',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.22,
        shadowRadius: 14,
        elevation: 7,
    },

    title: {
        fontSize: 29,
        fontWeight: '800',
        color: '#FFFFFF',
        textAlign: 'center',
        letterSpacing: -0.6,
    },

    subtitle: {
        fontSize: 14,
        color: '#FFFFFF',
        textAlign: 'center',
        marginTop: 9,
        lineHeight: 21,
    },

    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 9,
        marginLeft: 3,
    },

    inputContainer: {
        height: 56,
        backgroundColor: '#317871',
        borderWidth: 1,
        borderColor: '#E9EAF2',
        borderRadius: 15,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 19,

        shadowColor: '#25254A',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.035,
        shadowRadius: 8,
        elevation: 2,
    },

    input: {
        flex: 1,
        marginLeft: 12,
        fontSize: 15,
        color: '#FFFFF',
        paddingVertical: 0,
    },

    registerButton: {
        height: 58,
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,

        shadowColor: '#FFFFFF',
        shadowOffset: {
            width: 0,
            height: 7,
        },
        shadowOpacity: 0.24,
        shadowRadius: 12,
        elevation: 5,
    },

    disabledButton: {
        opacity: 0.65,
    },

    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },

    registerButtonText: {
        color: '#317871',
        fontSize: 19,
        fontWeight: '800',
        letterSpacing: 0.3,
    },

    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 25,
    },

    loginText: {
        color: '#FFFFFF',
        fontSize: 14,
    },

    loginLink: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '800',
    },

    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 15,
        gap: 7,
    },

    footerText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '500',
    },

});
