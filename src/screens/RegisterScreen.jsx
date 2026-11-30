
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
import { validateRegister } from '../utils/validation';

const RegisterScreen = () => {
    const navigation = useNavigation();
    const { register } = useAuth();

    const [name, setName] = useState("");
    // const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);


    const handleRegister = async () => {

        // Prevent multiple requests
        if (loading) return;
        // Validation
        const error = validateRegister({ name, email, password, confirmPassword });
        if (error) {
            Alert.alert('Error', error);
            return;
        }

        try {
            setLoading(true);
            // PHP API authentication
            const formData = new FormData();
            formData.append('name', name.trim());
            formData.append('email', email.trim());
            formData.append('password', password);


            const response = await register(formData);
            if (!response.success) {
                Alert.alert('Register Failed', response.message);
                return;
            }

            navigation.navigate('Login');
            // No need to navigate manually.
            // AuthContext updates authentication state.
            // AppNavigator automatically opens Home.

        } catch (error) {
            Alert.alert('Error', 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? "padding" : undefined}
        >
            <View style={styles.content}>
                <View style={styles.logo}>
                    <Ionicons name="person" size={35} color="#6C63FF" />
                </View>

                <Text style={styles.title}>Create the New Account</Text>
                <Text style={styles.subtitle}>Register to continue your journey</Text>
                <Text style={styles.label}>Full Name</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="person-circle-outline" size={20} color="#64748b" />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your fullname"
                        keyboardType="default"
                        autoCapitalize="words"
                        value={name}
                        onChangeText={setName}
                    />
                </View>
                {/* <Text style={styles.label}>Contact Number</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="call-outline" size={20} color="#64748b" />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your contact number"
                        keyboardType="numeric"
                        autoCapitalize="none"
                        value={phone}
                        onChangeText={setPhone}
                    />
                </View> */}
                <Text style={styles.label}>Emal Addresss</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={20} color="#64748b" />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={20} color="#647486" />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your password"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                    />
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                    >
                        <Ionicons
                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                            size={20}
                            color="#64748b"
                        />
                    </TouchableOpacity>
                </View>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={20} color="#647486" />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your confirm password"
                        secureTextEntry={!showPassword}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                    />
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                    >
                        <Ionicons
                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                            size={20}
                            color="#64748b"
                        />
                    </TouchableOpacity>
                </View>




                <TouchableOpacity style={styles.loginButton} onPress={handleRegister}>
                    <Text style={styles.loginButtonText}>Create Account</Text>
                </TouchableOpacity>

                <View style={styles.registerRow}>
                    <Text style={styles.registerText}>Already have an account?</Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Login')}
                    >
                        <Text style={styles.registerLink}>Sign In</Text>
                    </TouchableOpacity>
                </View>
            </View>

        </KeyboardAvoidingView>
    )
}

export default RegisterScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#ffffff",
        justifyContent: 'center',
    },
    content: {
        padding: 25,
    },
    logo: {
        width: 70,
        height: 70,
        borderRadius: 20,
        backgroundColor: "#dbeafe",
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        textAlign: 'center',
        color: "#0f172a",
    },
    subtitle: {
        fontSize: 15,
        color: "#64748b",
        textAlign: 'center',
        marginTop: 3,
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        color: "#334155",
    },
    inputContainer: {
        height: 55,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        borderRadius: 12,
        paddingHorizontal: 15,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20,
    },
    input: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: "#0f172a",
    },

    loginButton: {
        height: 55,
        backgroundColor: "#6C63FF",
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginButtonText: {
        color: '#ffffff',
        fontSize: 17,
        fontWeight: "bold",
    },
    registerRow: {
        flexDirection: 'row',
        justifyContent: "center",
        marginTop: 10,
    },
    registerText: {
        color: "#64748b",
    },
    registerLink: {
        color: "#6C63FF",
        fontWeight: "bold",
    }
})