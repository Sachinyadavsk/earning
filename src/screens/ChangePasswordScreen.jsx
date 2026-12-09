
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import BackHeader from "../components/BackHeader";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useAuth } from "../context/AuthContext";
import { userApi } from "../api/userApi";
import { appLog } from '../services/appLog';

const ChangePasswordScreen = () => {

    const { user, token, isAuthenticated } = useAuth();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [loading, setLoading] = useState(false);

    // SAVE PASSWORD
    const savePassword = async () => {
        if (!token || !isAuthenticated) {
            Alert.alert("Login Required", "Please login to continue.");
            return;
        }

        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert("Missing Details", "Please fill in all fields.");
            return;
        }

        if (newPassword.length < 8) {
            Alert.alert("Weak Password", "Password must be at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert("Password Mismatch", "New passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            Alert.alert("Invalid Password", "New password must be different.");
            return;
        }

        try {
            setLoading(true);

            const profileData = {
                password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword,
            };

            const response = await userApi.changePassword(token, profileData);
            console.log("Password API Response:", response);

            appLog({
                userId: user?.id,
                token: token,
                activityType: 'account',
                screenName: 'ChangePassword',
                actionName: 'Password changed',
                description: `Password changed successfully With hint the password ${newPassword}`,
            });

            if (response?.status === true || response?.status === "success") {
                Alert.alert("Success", response.message || "Password changed successfully.");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
            } else {
                Alert.alert("Error", response?.message || "Unable to change password.");
            }

        } catch (error) {
            console.log("Change Password Error:", error.response?.data || error.message);
            Alert.alert("Error", error.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <BackHeader
                title="Change Password"
                subtitle="Update your account password"
            />
            <StatusBar
                barStyle="white-content"
                backgroundColor="#F5F7FB"
            />
            <View style={styles.chagepLayout}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.content}
                >

                    {/* HEADER */}
                    <View style={styles.header}>
                        <View style={styles.iconBox}>
                            <Ionicons name="shield-checkmark-outline" size={35} color="#6C63FF" />
                        </View>
                        <Text style={styles.title}> Create New Password</Text>
                        <Text style={styles.subtitle}>
                            Keep your account secure by updating your password regularly.
                        </Text>
                    </View>

                    {/* PASSWORD FORM */}
                    <View style={styles.formCard}>
                        {/* CURRENT PASSWORD */}
                        <View style={styles.field}>
                            <Text style={styles.label}>Current Password</Text>
                            <View style={styles.inputBox}>
                                <Ionicons name="lock-closed-outline" size={19} color="#94A3B8" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter current password"
                                    placeholderTextColor="#A0A8B7"
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    secureTextEntry={!showCurrent}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    editable={!loading}
                                />

                                <TouchableOpacity
                                    onPress={() => setShowCurrent(!showCurrent)}
                                    disabled={loading}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={
                                            showCurrent
                                                ? "eye-off-outline"
                                                : "eye-outline"
                                        }
                                        size={21}
                                        color="#8993A4"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* NEW PASSWORD */}
                        <View style={styles.field}>
                            <Text style={styles.label}>New Password</Text>
                            <View style={styles.inputBox}>
                                <Ionicons name="lock-closed-outline" size={19} color="#94A3B8" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter new password"
                                    placeholderTextColor="#A0A8B7"
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    secureTextEntry={!showNew}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    editable={!loading}
                                />

                                <TouchableOpacity
                                    onPress={() => setShowNew(!showNew)}
                                    disabled={loading}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={
                                            showNew
                                                ? "eye-off-outline"
                                                : "eye-outline"
                                        }
                                        size={21}
                                        color="#8993A4"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* CONFIRM PASSWORD */}
                        <View style={styles.field}>
                            <Text style={styles.label}>Confirm New Password</Text>
                            <View style={styles.inputBox}>
                                <Ionicons name="lock-closed-outline" size={19} color="#94A3B8" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Confirm new password"
                                    placeholderTextColor="#A0A8B7"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirm}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    editable={!loading}
                                />

                                <TouchableOpacity
                                    onPress={() => setShowConfirm(!showConfirm)}
                                    disabled={loading}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={
                                            showConfirm
                                                ? "eye-off-outline"
                                                : "eye-outline"
                                        }
                                        size={21}
                                        color="#8993A4"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* PASSWORD REQUIREMENTS */}
                        <View style={styles.infoBox}>
                            <Ionicons name="information-circle-outline" size={19} color="#6C63FF" />
                            <Text style={styles.infoText}>
                                Password must contain at least 8 characters.
                            </Text>
                        </View>
                    </View>

                    {/* SAVE BUTTON */}
                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            loading && styles.disabledButton,
                        ]}
                        onPress={savePassword}
                        activeOpacity={0.8}
                        disabled={loading}
                    >

                        {loading ? (

                            <ActivityIndicator
                                size="small"
                                color="#FFFFFF"
                            />

                        ) : (

                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color="#FFFFFF"
                            />

                        )}

                        <Text style={styles.saveButtonText}>
                            {loading ? "Please wait..." : "Update Password"}
                        </Text>

                    </TouchableOpacity>

                    <Text style={styles.bottomText}>
                        Never share your password with anyone.
                    </Text>

                </ScrollView>
            </View>


        </View>
    );
};

export default ChangePasswordScreen;


// STYLES
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
    },

    chagepLayout: {
        paddingHorizontal: 20,
    },
    content: {
        paddingBottom: 35,
    },

    header: {
        alignItems: "center",
        marginTop: 25,
        marginBottom: 25,
    },

    iconBox: {
        width: 75,
        height: 75,
        borderRadius: 22,
        backgroundColor: "#EDE9FE",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 15,
    },

    title: {
        fontSize: 21,
        fontWeight: "800",
        color: "#172033",
    },

    subtitle: {
        fontSize: 12,
        color: "#8993A4",
        textAlign: "center",
        lineHeight: 19,
        marginTop: 8,
        paddingHorizontal: 10,
    },

    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: "#EDF0F5",
    },

    field: {
        marginBottom: 19,
    },

    label: {
        fontSize: 13,
        fontWeight: "700",
        color: "#465166",
        marginBottom: 9,
    },

    inputBox: {
        height: 53,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E5E9F0",
        borderRadius: 12,
        paddingHorizontal: 13,
        backgroundColor: "#FCFCFD",
        gap: 10,
    },

    input: {
        flex: 1,
        color: "#172033",
        fontSize: 13,
        paddingVertical: 0,
    },

    infoBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        padding: 12,
        borderRadius: 10,
        gap: 9,
        marginTop: 2,
    },

    infoText: {
        flex: 1,
        color: "#52647E",
        fontSize: 11,
        lineHeight: 17,
    },

    saveButton: {
        height: 55,
        backgroundColor: "#6C63FF",
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 22,
    },

    saveButtonText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    disabledButton: {
        opacity: 0.6,
    },

    bottomText: {
        textAlign: "center",
        fontSize: 11,
        color: "#929BAB",
        marginTop: 17,
    },

});
