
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

import { useAuth } from '../context/AuthContext';
import { validateLogin } from '../utils/validation';

const LoginScreen = () => {

    const navigation = useNavigation();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {

        // Prevent multiple requests
        if (loading) return;

        // Validation
        const error = validateLogin({
            email,
            password,
        });

        if (error) {
            Alert.alert('Error', error);
            return;
        }

        try {

            setLoading(true);

            // PHP API authentication
            const formData = new FormData();

            formData.append('email', email.trim());
            formData.append('password', password);

            const response = await login(formData);

            if (!response.success) {
                Alert.alert(
                    'Login Failed',
                    response.message
                );
                return;
            }

            // No need to navigate manually.
            // AuthContext updates authentication state.
            // AppNavigator automatically opens Home.

        } catch (error) {

            Alert.alert(
                'Error',
                'Something went wrong. Please try again.'
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >

                <View style={styles.content}>

                    <View style={styles.logo}>
                        <Ionicons
                            name="person"
                            size={35}
                            color="#6C63FF"
                        />
                    </View>

                    <Text style={styles.title}>
                        Welcome Back
                    </Text>

                    <Text style={styles.subtitle}>
                        Login to continue your journey
                    </Text>

                    {/* Email */}
                    <Text style={styles.label}>
                        Email Address
                    </Text>

                    <View style={styles.inputContainer}>

                        <Ionicons
                            name="mail-outline"
                            size={20}
                            color="#64748b"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email"
                            placeholderTextColor="#94a3b8"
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
                            color="#64748b"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Enter your password"
                            placeholderTextColor="#94a3b8"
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
                        >
                            <Ionicons
                                name={
                                    showPassword
                                        ? 'eye-off-outline'
                                        : 'eye-outline'
                                }
                                size={20}
                                color="#64748b"
                            />
                        </TouchableOpacity>

                    </View>

                    {/* Forgot Password */}
                    <TouchableOpacity
                        style={styles.forgot}
                        onPress={() => navigation.navigate('ForgotPassword')}
                        disabled={loading}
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
                        activeOpacity={0.8}
                    >

                        {loading ? (
                            <ActivityIndicator color="#ffffff" />
                        ) : (
                            <Text style={styles.loginButtonText}>
                                Login
                            </Text>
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
                        >
                            <Text style={styles.registerLink}>
                                {' '}Sign Up
                            </Text>
                        </TouchableOpacity>

                    </View>

                </View>

            </ScrollView>

        </KeyboardAvoidingView>
    );
};

export default LoginScreen;

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
    },

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },

    content: {
        padding: 25,
    },

    logo: {
        width: 70,
        height: 70,
        borderRadius: 20,
        backgroundColor: '#dbeafe',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 25,
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#0f172a',
    },

    subtitle: {
        fontSize: 15,
        color: '#64748b',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 25,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#334155',
    },

    inputContainer: {
        height: 55,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 12,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },

    input: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: '#0f172a',
    },

    forgot: {
        alignSelf: 'flex-end',
        marginBottom: 25,
    },

    forgotText: {
        color: '#6C63FF',
        fontWeight: '600',
    },

    loginButton: {
        height: 55,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },

    disabledButton: {
        opacity: 0.7,
    },

    loginButtonText: {
        color: '#ffffff',
        fontSize: 17,
        fontWeight: 'bold',
    },

    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 25,
    },

    registerText: {
        color: '#64748b',
    },

    registerLink: {
        color: '#6C63FF',
        fontWeight: 'bold',
    },

});
