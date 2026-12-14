
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Keyboard,
    StatusBar
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import axios from 'axios';
import { useNavigation, useRoute } from '@react-navigation/native';

const API_URL = 'https://reapbucks.com/api/v1';

const EmailVerificationScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { user_id, email, otp_sent = true } = route.params || {};
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [timer, setTimer] = useState(otp_sent ? 60 : 0);

    useEffect(() => {
        if (timer <= 0) return;
        const timeout = setTimeout(() => {
            setTimer(prev => prev - 1);
        }, 1000);
        return () => clearTimeout(timeout);
    }, [timer]);

    const handleVerify = async () => {
        if (!otp || otp.length !== 6) {
            Alert.alert('Invalid OTP', 'Please enter your 6-digit OTP.');
            return;
        }

        if (loading) return;
        Keyboard.dismiss();
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_URL}/verify-email.php`,
                {
                    user_id,
                    otp
                }
            );

            if (response.data?.status) {
                Alert.alert('Verified Successfully', 'Your email address has been verified.',
                    [
                        {
                            text: 'Continue',
                            onPress: () => {
                                navigation.reset({
                                    index: 0,
                                    routes: [{ name: 'Login' }]
                                });
                            }
                        }
                    ]
                );
            } else {
                Alert.alert('Verification Failed', response.data?.message || 'Invalid OTP. Please try again.');
            }
        } catch (error) {
            console.log('Verify OTP Error:', error?.response?.data || error.message);
            Alert.alert('Error', error?.response?.data?.message || 'Unable to verify OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (timer > 0 || resendLoading) return;
        setResendLoading(true);
        try {
            const response = await axios.post(
                `${API_URL}/resend-email-verification.php`,
                { user_id }
            );
            if (response.data?.status) {
                setOtp('');
                setTimer(60);
                Alert.alert('OTP Sent', 'A new verification code has been sent to your email.');
            } else {
                Alert.alert('Unable to Send OTP', response.data?.message || 'Please try again later.');
            }
        } catch (error) {
            console.log('Resend OTP Error:', error?.response?.data || error.message);
            Alert.alert('Error', error?.response?.data?.message || 'Unable to resend OTP.');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <View style={styles.content}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={23} color="#222222" />
                </TouchableOpacity>

                <View style={styles.iconContainer}>
                    <Ionicons name="mail-unread-outline" size={48} color="#FFFFFF" />
                </View>
                <Text style={styles.title}>Verify Your Email</Text>
                <Text style={styles.subtitle}>
                    We've sent a 6-digit verification code to
                </Text>
                <Text style={styles.email}>{email || 'your email address'}</Text>
                <Text style={styles.inputLabel}>Enter verification code</Text>
                <TextInput
                    style={styles.otpInput}
                    value={otp}
                    onChangeText={value => setOtp(value.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder="000000"
                    placeholderTextColor="#B8B8B8"
                    keyboardType="number-pad"
                    maxLength={6}
                    textAlign="center"
                    editable={!loading}
                />

                <TouchableOpacity
                    style={[styles.verifyButton, loading && styles.disabledButton]}
                    onPress={handleVerify}
                    disabled={loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.verifyButtonText}>Verify Email</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Didn't receive the code? </Text>
                    <TouchableOpacity
                        onPress={handleResend}
                        disabled={timer > 0 || resendLoading}
                    >
                        {resendLoading ? (
                            <ActivityIndicator size="small" color="#2563EB" />
                        ) : (
                            <Text
                                style={[
                                    styles.resendButton,
                                    timer > 0 && styles.resendDisabled
                                ]}
                            >
                                {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
                <Text style={styles.footerText}>
                    Please check your inbox and spam folder.
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },
    content: {
        flex: 1,
        paddingHorizontal: 25,
        justifyContent: 'center'
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 25,
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center'
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 30,
        backgroundColor: '#2563EB',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 28
    },
    title: {
        fontSize: 27,
        fontWeight: '800',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 12
    },
    subtitle: {
        fontSize: 15,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 23
    },
    email: {
        fontSize: 16,
        fontWeight: '700',
        color: '#2563EB',
        textAlign: 'center',
        marginTop: 5,
        marginBottom: 35
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 12
    },
    otpInput: {
        height: 65,
        borderWidth: 1.5,
        borderColor: '#D1D5DB',
        borderRadius: 15,
        backgroundColor: '#F9FAFB',
        fontSize: 27,
        fontWeight: '800',
        letterSpacing: 12,
        color: '#111827',
        marginBottom: 25
    },
    verifyButton: {
        height: 55,
        backgroundColor: '#2563EB',
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3
    },
    disabledButton: {
        opacity: 0.65
    },
    verifyButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF'
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 28
    },
    resendText: {
        fontSize: 14,
        color: '#6B7280'
    },
    resendButton: {
        fontSize: 14,
        fontWeight: '700',
        color: '#2563EB'
    },
    resendDisabled: {
        color: '#9CA3AF'
    },
    footerText: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
        marginTop: 35
    }
});

export default EmailVerificationScreen;
