
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Alert,
    ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import BackHeader from '../components/BackHeader';
import Colors from '../theme/Color';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/userApi';
import { appLog } from '../services/appLog';

const EditProfileScreen = ({ navigation, route }) => {
    const { user, token, isAuthenticated } = useAuth();
    const profile = route?.params?.profile || {};
    const [name, setName] = useState(profile.name || '');
    const [phone, setPhone] = useState(profile.phone || '');
    // Phone can only be added once
    const [phoneLocked, setPhoneLocked] = useState(
        Boolean(profile.phone?.trim())
    );

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // Read-only profile information
    const email = profile.email || '';
    const countryISO = profile.location || '';
    const accountIP = profile.ip || '';
    const joinedOn = profile.timestamp || '';
    const status = profile.status;

    // Get initials
    const getInitials = (value) => {
        return (
            value
                ?.trim()
                ?.split(/\s+/)
                .filter(Boolean)
                .map(word => word.charAt(0).toUpperCase())
                .slice(0, 2)
                .join('') || 'U'
        );
    };

    // Format joined date
    const formatDate = (date) => {
        if (!date) return 'Not available';
        const parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Form validation
    const validateForm = () => {
        let newErrors = {};
        if (!name.trim()) {
            newErrors.name = 'Please enter your name';
        }

        if (!phoneLocked && phone.trim()) {
            if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
                newErrors.phone = 'Please enter a valid phone number';
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Save profile
    const handleSave = async () => {
        if (!token || !isAuthenticated) {
            Alert.alert('Login Required', 'Please login to continue.');
            return;
        }

        if (!validateForm()) return;

        try {
            setLoading(true);

            const profileData = { name: name.trim(), };
            // Phone can only be added once
            if (!phoneLocked && phone.trim()) {
                profileData.phone = phone.trim();
            }

            const response = await userApi.updateProfile(
                token,
                profileData
            );

            // Lock phone after successful API response
            if (!phoneLocked && phone.trim()) {
                setPhoneLocked(true);
            }

            appLog({
                userId: user?.id,
                token: token,
                activityType: 'account',
                screenName: 'Profile',
                actionName: 'Profile update',
                description: `Your profile has been updated successfully ${name.trim()}`,
            });

            Alert.alert(
                'Success',
                'Your profile has been updated successfully.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation?.goBack(),
                    },
                ]
            );

        } catch (error) {
            console.log('Update Profile Error:', error);

            Alert.alert(
                'Error',
                'Unable to update profile. Please try again.'
            );

        } finally {
            setLoading(false);
        }
    };

    // Read-only information row
    const InfoRow = ({ label, value, icon }) => (
        <View style={styles.infoRow}>
            <View style={styles.infoRowLeft}>
                <View style={styles.infoRowIcon}>
                    <Ionicons
                        name={icon}
                        size={19}
                        color={Colors.primary}
                    />
                </View>

                <Text style={styles.infoRowLabel}>
                    {label}
                </Text>
            </View>

            <Text style={styles.infoRowValue} numberOfLines={2}>
                {value || 'Not available'}
            </Text>
        </View>
    );

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={['top', 'bottom']}
        >
            <StatusBar
                barStyle="white-content"
                backgroundColor={Colors.background}
            />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >

                {/* Header */}
                <BackHeader
                    title="Edit Profile"
                    subtitle="Update your personal information"
                />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.scrollContent}
                >

                    {/* Profile Section */}
                    <View style={styles.profileSection}>

                        <View style={styles.avatarContainer}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {getInitials(name)}
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.profileName}>
                            {name || 'Your Name'}
                        </Text>

                        <View style={styles.statusContainer}>
                            <View
                                style={[
                                    styles.statusDot,
                                    {
                                        backgroundColor:
                                            status == '1'
                                                ? Colors.success
                                                : Colors.danger,
                                    },
                                ]}
                            />

                            <Text
                                style={[
                                    styles.profileStatus,
                                    {
                                        color:
                                            status == '1'
                                                ? Colors.success
                                                : Colors.danger,
                                    },
                                ]}
                            >
                                {status == '1'
                                    ? 'Active Account'
                                    : 'Inactive Account'}
                            </Text>

                            <Ionicons
                                name={
                                    status == '1'
                                        ? 'checkmark-circle'
                                        : 'close-circle'
                                }
                                size={17}
                                color={
                                    status == '1'
                                        ? Colors.success
                                        : Colors.danger
                                }
                            />
                        </View>

                        <Text style={styles.profileSubtitle}>
                            Manage your account information
                        </Text>

                    </View>

                    {/* Personal Information */}
                    <View style={styles.section}>

                        <View style={styles.sectionHeader}>
                            <Ionicons
                                name="person-outline"
                                size={20}
                                color={Colors.primary}
                            />

                            <Text style={styles.sectionTitle}>
                                Personal Information
                            </Text>
                        </View>

                        {/* Full Name */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>
                                Full Name
                            </Text>

                            <View
                                style={[
                                    styles.inputContainer,
                                    errors.name && styles.inputError,
                                ]}
                            >
                                <Ionicons
                                    name="person-outline"
                                    size={20}
                                    color={Colors.secondary}
                                    style={styles.inputIcon}
                                />

                                <TextInput
                                    value={name}
                                    onChangeText={(value) => {
                                        setName(value);

                                        if (errors.name) {
                                            setErrors(prev => ({
                                                ...prev,
                                                name: '',
                                            }));
                                        }
                                    }}
                                    placeholder="Enter your full name"
                                    placeholderTextColor="#A5A8B6"
                                    style={styles.input}
                                    editable={true}
                                    autoCapitalize="words"
                                />
                            </View>

                            {errors.name ? (
                                <Text style={styles.errorText}>
                                    {errors.name}
                                </Text>
                            ) : null}
                        </View>

                        {/* Email Address */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>
                                Email Address
                            </Text>

                            <View
                                style={[
                                    styles.inputContainer,
                                    styles.readOnlyInput,
                                ]}
                            >
                                <Ionicons
                                    name="mail-outline"
                                    size={20}
                                    color={Colors.secondary}
                                    style={styles.inputIcon}
                                />

                                <TextInput
                                    value={email}
                                    placeholder="Email address"
                                    placeholderTextColor="#A5A8B6"
                                    style={styles.input}
                                    editable={false}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />

                                <Ionicons
                                    name="lock-closed-outline"
                                    size={17}
                                    color={Colors.secondary}
                                />
                            </View>
                        </View>

                        {/* Phone Number */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>
                                Phone Number
                            </Text>

                            <View
                                style={[
                                    styles.inputContainer,
                                    phoneLocked && styles.readOnlyInput,
                                    errors.phone && styles.inputError,
                                ]}
                            >
                                <Ionicons
                                    name="call-outline"
                                    size={20}
                                    color={Colors.secondary}
                                    style={styles.inputIcon}
                                />

                                <TextInput
                                    value={phone}
                                    onChangeText={(value) => {
                                        setPhone(value);

                                        if (errors.phone) {
                                            setErrors(prev => ({
                                                ...prev,
                                                phone: '',
                                            }));
                                        }
                                    }}
                                    placeholder={
                                        phoneLocked
                                            ? 'Phone number added'
                                            : 'Enter your phone number'
                                    }
                                    placeholderTextColor="#A5A8B6"
                                    style={styles.input}
                                    keyboardType="phone-pad"
                                    editable={!phoneLocked}
                                />

                                {phoneLocked && (
                                    <Ionicons
                                        name="lock-closed-outline"
                                        size={17}
                                        color={Colors.secondary}
                                    />
                                )}
                            </View>

                            {errors.phone ? (
                                <Text style={styles.errorText}>
                                    {errors.phone}
                                </Text>
                            ) : null}

                            <Text style={styles.hintText}>
                                {phoneLocked
                                    ? 'Phone number cannot be changed once added.'
                                    : 'You can add your phone number only once.'}
                            </Text>
                        </View>

                    </View>

                    {/* Account Information */}
                    <View style={styles.section}>

                        <View style={styles.sectionHeader}>
                            <Ionicons
                                name="shield-checkmark-outline"
                                size={20}
                                color={Colors.primary}
                            />

                            <Text style={styles.sectionTitle}>
                                Account Information
                            </Text>
                        </View>

                        <InfoRow
                            label="Country ISO"
                            value={countryISO}
                            icon="globe-outline"
                        />

                        <View style={styles.rowDivider} />

                        <InfoRow
                            label="Account IP"
                            value={accountIP}
                            icon="wifi-outline"
                        />

                        <View style={styles.rowDivider} />

                        <InfoRow
                            label="Joined On"
                            value={formatDate(joinedOn)}
                            icon="calendar-outline"
                        />

                        <View style={styles.rowDivider} />

                        <InfoRow
                            label="Account Status"
                            value={
                                status == '1'
                                    ? 'Active'
                                    : 'Inactive'
                            }
                            icon="checkmark-circle-outline"
                        />

                    </View>

                    {/* Security Information */}
                    <View style={styles.infoCard}>

                        <View style={styles.infoIcon}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={22}
                                color={Colors.primary}
                            />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.infoTitle}>
                                Your information is safe
                            </Text>

                            <Text style={styles.infoDescription}>
                                Your account information is protected.
                                Only permitted profile details can be changed.
                            </Text>
                        </View>

                    </View>

                    <View style={{ height: 25 }} />

                </ScrollView>

                {/* Save Button */}
                <View style={styles.bottomContainer}>

                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            loading && { opacity: 0.7 },
                        ]}
                        onPress={handleSave}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading ? (
                            <ActivityIndicator color={Colors.white} />
                        ) : (
                            <>
                                <Text style={styles.saveButtonText}>
                                    Save Changes
                                </Text>

                                <Ionicons
                                    name="arrow-forward"
                                    size={19}
                                    color={Colors.white}
                                />
                            </>
                        )}
                    </TouchableOpacity>

                </View>

            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default EditProfileScreen;

// Styles
const styles = StyleSheet.create({

    safeArea: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 15,
    },

    profileSection: {
        alignItems: 'center',
        paddingVertical: 20,
        marginBottom: 15,
    },

    avatarContainer: {
        marginBottom: 14,
    },

    avatar: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: '#E8E9F2',
        borderWidth: 4,
        borderColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
    },

    avatarText: {
        color: Colors.text,
        fontSize: 38,
        fontWeight: '700',
    },

    profileName: {
        fontSize: 21,
        fontWeight: '700',
        color: Colors.text,
        marginTop: 5,
    },

    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
    },

    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },

    profileStatus: {
        fontSize: 13,
        fontWeight: '600',
    },

    profileSubtitle: {
        fontSize: 13,
        color: Colors.secondary,
        marginTop: 8,
    },

    section: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 18,
        marginBottom: 18,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 22,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text,
        marginLeft: 9,
    },

    inputGroup: {
        marginBottom: 19,
    },

    label: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 9,
    },

    inputContainer: {
        minHeight: 53,
        borderRadius: 13,
        backgroundColor: Colors.input,
        borderWidth: 1,
        borderColor: Colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
    },

    readOnlyInput: {
        backgroundColor: '#F0F1F5',
        borderColor: '#E5E6EC',
    },

    inputIcon: {
        marginRight: 11,
    },

    input: {
        flex: 1,
        fontSize: 14,
        color: Colors.text,
        paddingVertical: 12,
        includeFontPadding: false,
    },

    inputError: {
        borderColor: Colors.danger,
    },

    errorText: {
        color: Colors.danger,
        fontSize: 12,
        marginTop: 6,
    },

    hintText: {
        color: Colors.secondary,
        fontSize: 11,
        marginTop: 7,
        lineHeight: 16,
    },

    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: 52,
        gap: 10,
    },

    infoRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },

    infoRowIcon: {
        width: 35,
        height: 35,
        borderRadius: 11,
        backgroundColor: '#F0EFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },

    infoRowLabel: {
        fontSize: 13,
        color: Colors.secondary,
        fontWeight: '500',
    },

    infoRowValue: {
        fontSize: 13,
        color: Colors.text,
        fontWeight: '600',
        textAlign: 'right',
        flexShrink: 1,
        maxWidth: '55%',
    },

    rowDivider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 5,
    },

    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFEEFF',
        borderRadius: 16,
        padding: 16,
    },

    infoIcon: {
        width: 42,
        height: 42,
        borderRadius: 13,
        backgroundColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },

    infoTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 4,
    },

    infoDescription: {
        fontSize: 12,
        lineHeight: 18,
        color: Colors.secondary,
    },

    bottomContainer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 8 : 12,
        backgroundColor: Colors.background,
    },

    saveButton: {
        height: 56,
        borderRadius: 16,
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        elevation: 3,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },

    saveButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '700',
    },

});
