
import React, { useState } from 'react';

import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    StatusBar,
} from 'react-native';

import {
    verifyOtpApi,
    forgotPasswordApi,
} from '../services/passwordApi';
import Ionicons from '@react-native-vector-icons/ionicons';

const VerifyOtpScreen = ({ navigation, route }) => {

    const { email } = route.params || {};
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const handleVerifyOtp = async () => {

        if (!/^\d{6}$/.test(otp)) {
            Alert.alert('Invalid OTP', 'Please enter a valid 6-digit OTP.');
            return;
        }

        try {
            setLoading(true);
            const response = await verifyOtpApi(email, otp);
            if (response.success === true) {
                navigation.navigate('ResetPassword', { email, otp });
            } else {
                Alert.alert('Verification Failed', response.message || 'Invalid or expired OTP.');
            }

        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        try {
            setResending(true);
            const response = await forgotPasswordApi(email);
            if (response.success === true) {
                setOtp('');
                Alert.alert('OTP Sent', 'A new OTP has been sent to your email.');
            } else {
                Alert.alert('Error', response.message || 'Unable to resend OTP.');
            }

        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setResending(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >

                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>
                        <Ionicons name='arrow-back' color="#319B7D" size={28} />
                    </Text>
                </TouchableOpacity>
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>📩</Text>
                </View>
                <Text style={styles.title}>Verify OTP</Text>
                <Text style={styles.subtitle}>We've sent a verification code to</Text>
                <Text style={styles.email}>{email}</Text>

                <View style={styles.form}>
                    <Text style={styles.label}>Enter 6-digit OTP</Text>
                    <TextInput
                        style={styles.otpInput}
                        placeholder="000000"
                        placeholderTextColor="#BBBBBB"
                        keyboardType="number-pad"
                        maxLength={6}
                        value={otp}
                        onChangeText={(value) =>
                            setOtp(value.replace(/[^0-9]/g, ''))
                        }
                        textAlign="center"
                        autoFocus
                    />

                    <TouchableOpacity
                        style={[
                            styles.button,
                            loading && styles.disabledButton,
                        ]}
                        onPress={handleVerifyOtp}
                        disabled={loading || resending}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>Verify OTP</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.resendContainer}>
                        <Text style={styles.resendText}>Didn't receive the code?{' '}</Text>
                        <TouchableOpacity onPress={handleResendOtp} disabled={resending || loading}>
                            {resending ? (
                                <ActivityIndicator color="#319B7D" />
                            ) : (
                                <Text style={styles.resendButton}>Resend OTP</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default VerifyOtpScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 25,
        paddingTop: 20,
    },
    backButton: {
        width: 45,
        height: 45,
        borderRadius: 14,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 49
    },
    backText: {
        fontSize: 32,
        color: '#222222',
        marginTop: -5,
    },
    iconContainer: {
        width: 90,
        height: 90,
        borderRadius: 25,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 25,
    },
    icon: {
        fontSize: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#171717',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: '#777777',
        textAlign: 'center',
        marginTop: 12,
    },
    email: {
        fontSize: 15,
        fontWeight: '700',
        color: '#319B7D',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 35,
    },
    form: {
        width: '100%',
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#333333',
        marginBottom: 12,
        textAlign: 'center',
    },
    otpInput: {
        height: 65,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 13,
        backgroundColor: '#FAFAFA',
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: 12,
        color: '#222222',
    },
    button: {
        height: 55,
        backgroundColor: '#319B7D',
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 25,
    },
    disabledButton: {
        opacity: 0.65,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
    },
    resendText: {
        fontSize: 14,
        color: '#777777',
    },
    resendButton: {
        fontSize: 14,
        fontWeight: '700',
        color: '#319B7D',
    },
});
