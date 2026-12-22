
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


import Ionicons from '@react-native-vector-icons/ionicons';
import Colors from '../../theme/Color';
import { forgotPasswordApi, verifyOtpApi } from '../../services/passwordApi';
import { useNavigation } from '@react-navigation/native';

const VerifyOtpScreen = ({ route }) => {
    const navigation = useNavigation();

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
            if (response.status === true) {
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
            <StatusBar backgroundColor={Colors.white} barStyle="white-content" />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >

                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>
                        <Ionicons name='arrow-back' color={Colors.themeColor} size={28} />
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
                        placeholderTextColor={Colors.secondary}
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
                            <ActivityIndicator color={Colors.white} />
                        ) : (
                            <Text style={styles.buttonText}>Verify OTP</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.resendContainer}>
                        <Text style={styles.resendText}>Didn't receive the code?{' '}</Text>
                        <TouchableOpacity onPress={handleResendOtp} disabled={resending || loading}>
                            {resending ? (
                                <ActivityIndicator color={Colors.themeColor} />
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
        backgroundColor: Colors.white,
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
        backgroundColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 49
    },
    backText: {
        fontSize: 32,
        color: Colors.text,
        marginTop: -5,
    },
    iconContainer: {
        width: 90,
        height: 90,
        borderRadius: 25,
        backgroundColor: Colors.white,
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
        color: Colors.text,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: Colors.secondary,
        textAlign: 'center',
        marginTop: 12,
    },
    email: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.themeColor,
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
        color: Colors.text,
        marginBottom: 12,
        textAlign: 'center',
    },
    otpInput: {
        height: 65,
        borderWidth: 1,
        borderColor: Colors.white,
        borderRadius: 13,
        backgroundColor: Colors.white,
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: 12,
        color: Colors.text,
    },
    button: {
        height: 55,
        backgroundColor: Colors.themeColor,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 25,
    },
    disabledButton: {
        opacity: 0.65,
    },
    buttonText: {
        color: Colors.white,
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
        color: Colors.secondary,
    },
    resendButton: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.themeColor,
    },
});
