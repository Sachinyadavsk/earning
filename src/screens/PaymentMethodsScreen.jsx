
import { useEffect, useState } from "react";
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
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";

const PaymentMethodsScreen = () => {

    const { token, isAuthenticated } = useAuth();

    const [activeTab, setActiveTab] = useState("1");

    // Payment values
    const [upiId, setUpiId] = useState("");
    const [paypalEmail, setPaypalEmail] = useState("");
    const [couponCode, setCouponCode] = useState("");

    // Existing database record
    const [paymentMethod, setPaymentMethod] = useState(null);

    // Loading
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // FETCH PAYMENT DETAILS
    const fetchPaymentMethod = async () => {

        if (!token || !isAuthenticated) {
            setPaymentMethod(null);
            setActiveTab("1");
            setUpiId("");
            setPaypalEmail("");
            setCouponCode("");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const result = await userApi.fetchPaymentdetails(token);

            if (!result || result.status === false) {
                setPaymentMethod(null);
                setActiveTab("1");
                setUpiId("");
                setPaypalEmail("");
                setCouponCode("");
                return;
            }

            const data = result.paymentMethod || result.data;

            if (!data || ![1, 2, 3].includes(Number(data.method_id))) {
                setPaymentMethod(null);
                setActiveTab("1");
                setUpiId("");
                setPaypalEmail("");
                setCouponCode("");
                return;
            }

            setPaymentMethod(data);
            setActiveTab(String(data.method_id));

            if (Number(data.method_id) === 1) {
                setUpiId(data.upi_id || "");
                setPaypalEmail("");
                setCouponCode("");
            } else if (Number(data.method_id) === 2) {
                setUpiId("");
                setPaypalEmail(data.upi_id || "");
                setCouponCode("");
            } else {
                setPaypalEmail("");
                setUpiId("");
                setCouponCode(data.upi_id || "");
            }

        } catch (error) {
            Alert.alert(
                "Error",
                error.response?.data?.message ||
                error.message ||
                "Unable to fetch payment details"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPaymentMethod();
    }, [token, isAuthenticated]);

    // SAVE / UPDATE PAYMENT DETAILS
    const saveDetails = async () => {

        if (!token || !isAuthenticated) {
            Alert.alert("Login Required", "Please login to continue.");
            return;
        }

        let paymentValue = "";

        if (activeTab === "1") {

            paymentValue = upiId.trim();

            if (!/^[\w.-]+@[\w.-]+$/.test(paymentValue)) {
                Alert.alert(
                    "Invalid UPI ID",
                    "Please enter a valid UPI ID."
                );
                return;
            }

        } else if (activeTab === "2") {

            paymentValue = paypalEmail.trim();

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paymentValue)) {
                Alert.alert(
                    "Invalid Email",
                    "Please enter a valid PayPal email."
                );
                return;
            }

        } else if (activeTab === "3") {

            paymentValue = couponCode.trim();

            if (!/^[A-Z0-9_-]{4,20}$/i.test(paymentValue)) {
                Alert.alert(
                    "Invalid Coupon Code",
                    "Please enter a valid coupon code (4–20 letters, numbers, hyphens or underscores)."
                );
                return;
            }
        }

        const payload = {
            method_id: Number(activeTab),
            upi_id: paymentValue,
        };

        const isUpdate = Boolean(paymentMethod);

        try {
            setSaving(true);

            const result = isUpdate
                ? await userApi.PaymentMethodEdit(token, payload)
                : await userApi.PaymentMethodSave(token, payload);

            if (!result || result.status === false) {
                throw new Error(
                    result?.message || "Unable to save payment details"
                );
            }

            const savedData = result.paymentMethod || result.data || payload;

            setPaymentMethod(savedData);

            if (activeTab === "1") {
                setUpiId(paymentValue);
                setPaypalEmail("");
                setCouponCode("");
            } else if (activeTab === "2") {
                setPaypalEmail(paymentValue);
                setUpiId("");
                setCouponCode("");
            } else {
                setPaypalEmail("");
                setUpiId("");
                setCouponCode(paymentValue);
            }

            Alert.alert(
                "Success",
                result.message ||
                (isUpdate
                    ? "Payment method updated successfully."
                    : "Payment method saved successfully.")
            );

        } catch (error) {
            Alert.alert(
                "Error",
                error.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.container}>

            <StatusBar
                barStyle="white-content"
                backgroundColor="#F5F7FB"
            />

            <BackHeader
                title="Payment Methods"
                subtitle="Manage your payment details"
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.mthlayout}
            >

                {/* HEADER */}
                <View style={styles.intro}>

                    <View style={styles.introIcon}>
                        <Ionicons
                            name="wallet-outline"
                            size={30}
                            color="#6C63FF"
                        />
                    </View>

                    <Text style={styles.title}>
                        Payment Details
                    </Text>

                    <Text style={styles.subtitle}>
                        Select your preferred payment method and enter your details.
                    </Text>

                </View>

                {loading ? (

                    <View style={styles.loader}>
                        <ActivityIndicator
                            size="large"
                            color="#6C63FF"
                        />

                        <Text style={styles.loadingText}>
                            Loading payment details...
                        </Text>
                    </View>

                ) : (

                    <>

                        {/* PAYMENT TABS */}
                        <View style={styles.tabs}>

                            {/* UPI TAB */}
                            <TouchableOpacity
                                style={[
                                    styles.tab,
                                    activeTab === "1" && styles.activeTab
                                ]}
                                onPress={() => setActiveTab("1")}
                                disabled={saving}
                            >

                                <Ionicons
                                    name="phone-portrait-outline"
                                    size={19}
                                    color={activeTab === "1" ? "#6C63FF" : "#8993A4"}
                                />

                                <Text style={[
                                    styles.tabText,
                                    activeTab === "1" && styles.activeTabText
                                ]}>
                                    UPI ID
                                </Text>

                            </TouchableOpacity>

                            {/* PAYPAL TAB */}
                            <TouchableOpacity
                                style={[
                                    styles.tab,
                                    activeTab === "2" && styles.activeTab
                                ]}
                                onPress={() => setActiveTab("2")}
                                disabled={saving}
                            >

                                <Ionicons
                                    name="logo-paypal"
                                    size={19}
                                    color={activeTab === "2" ? "#6C63FF" : "#8993A4"}
                                />

                                <Text style={[
                                    styles.tabText,
                                    activeTab === "2" && styles.activeTabText
                                ]}>
                                    PayPal
                                </Text>

                            </TouchableOpacity>

                            {/* COUPON TAB */}
                            <TouchableOpacity
                                style={[
                                    styles.tab,
                                    activeTab === "3" && styles.activeTab
                                ]}
                                onPress={() => setActiveTab("3")}
                                disabled={saving}
                            >

                                <Ionicons
                                    name="ticket-outline"
                                    size={19}
                                    color={activeTab === "3" ? "#6C63FF" : "#8993A4"}
                                />

                                <Text style={[
                                    styles.tabText,
                                    activeTab === "3" && styles.activeTabText
                                ]}>
                                    Coupon
                                </Text>

                            </TouchableOpacity>

                        </View>

                        {/* SAVED STATUS */}
                        {paymentMethod && (

                            <View style={styles.savedStatus}>

                                <Ionicons
                                    name="checkmark-circle"
                                    size={19}
                                    color="#16A34A"
                                />

                                <Text style={styles.savedStatusText}>
                                    Payment details saved
                                </Text>

                            </View>

                        )}

                        {/* UPI FORM */}
                        {activeTab === "1" && (

                            <View style={styles.formCard}>

                                <View style={styles.formHeading}>

                                    <Ionicons
                                        name="qr-code-outline"
                                        size={25}
                                        color="#7C3AED"
                                    />

                                    <View>
                                        <Text style={styles.formTitle}>
                                            UPI Details
                                        </Text>

                                        <Text style={styles.formSubtitle}>
                                            Enter your UPI ID
                                        </Text>
                                    </View>

                                </View>

                                {/* UPI INPUT */}
                                <View style={styles.field}>

                                    <Text style={styles.fieldLabel}>
                                        UPI ID
                                    </Text>

                                    <TextInput
                                        style={styles.input}
                                        placeholder="example@okaxis"
                                        placeholderTextColor="#A0A8B7"
                                        value={upiId}
                                        onChangeText={setUpiId}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        keyboardType="email-address"
                                        editable={!saving}
                                    />

                                </View>

                            </View>

                        )}

                        {/* PAYPAL FORM */}
                        {activeTab === "2" && (

                            <View style={styles.formCard}>

                                <View style={styles.formHeading}>

                                    <Ionicons
                                        name="logo-paypal"
                                        size={25}
                                        color="#2563EB"
                                    />

                                    <View>
                                        <Text style={styles.formTitle}>
                                            PayPal Details
                                        </Text>

                                        <Text style={styles.formSubtitle}>
                                            Enter your PayPal email
                                        </Text>
                                    </View>

                                </View>

                                {/* PAYPAL INPUT */}
                                <View style={styles.field}>

                                    <Text style={styles.fieldLabel}>
                                        PayPal Email
                                    </Text>

                                    <TextInput
                                        style={styles.input}
                                        placeholder="example@gmail.com"
                                        placeholderTextColor="#A0A8B7"
                                        value={paypalEmail}
                                        onChangeText={setPaypalEmail}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        keyboardType="email-address"
                                        editable={!saving}
                                    />

                                </View>

                            </View>

                        )}

                        {/* COUPON FORM */}
                        {activeTab === "3" && (

                            <View style={styles.formCard}>

                                <View style={styles.formHeading}>

                                    <Ionicons
                                        name="ticket-outline"
                                        size={25}
                                        color="#2563EB"
                                    />

                                    <View>
                                        <Text style={styles.formTitle}>
                                            Coupon Code
                                        </Text>

                                        <Text style={styles.formSubtitle}>
                                            Enter your Coupon Code
                                        </Text>
                                    </View>

                                </View>

                                {/* COUPON INPUT */}
                                <View style={styles.field}>

                                    <Text style={styles.fieldLabel}>
                                        Coupon Code
                                    </Text>

                                    <TextInput
                                        style={styles.input}
                                        placeholder="45635224sdd"
                                        placeholderTextColor="#A0A8B7"
                                        value={couponCode}
                                        onChangeText={setCouponCode}
                                        keyboardType="default"
                                        autoCapitalize="characters"
                                        autoCorrect={false}
                                        editable={!saving}
                                    />

                                </View>

                            </View>

                        )}

                        {/* SAVE / UPDATE BUTTON */}
                        <TouchableOpacity
                            style={[
                                styles.saveButton,
                                saving && styles.disabledButton
                            ]}
                            onPress={saveDetails}
                            activeOpacity={0.8}
                            disabled={saving}
                        >

                            {saving ? (

                                <ActivityIndicator
                                    size="small"
                                    color="#FFFFFF"
                                />

                            ) : (

                                <Ionicons
                                    name="save-outline"
                                    size={20}
                                    color="#FFFFFF"
                                />

                            )}

                            <Text style={styles.saveButtonText}>
                                {saving
                                    ? "Please wait..."
                                    : paymentMethod
                                        ? "Update Payment Method"
                                        : "Save Payment Method"
                                }
                            </Text>

                        </TouchableOpacity>

                        {/* SECURITY */}
                        <View style={styles.securityCard}>

                            <Ionicons
                                name="shield-checkmark-outline"
                                size={22}
                                color="#16A34A"
                            />

                            <View style={{ flex: 1 }}>

                                <Text style={styles.securityTitle}>
                                    Your details are protected
                                </Text>

                                <Text style={styles.securitySubtitle}>
                                    Never share your UPI PIN or PayPal password.
                                </Text>

                            </View>

                        </View>

                    </>

                )}

            </ScrollView>

        </View>
    );
};

export default PaymentMethodsScreen;


// STYLES
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
        // paddingHorizontal: 20,
    },
    mthlayout: {
        paddingHorizontal: 20,
    },
    intro: {
        alignItems: "center",
        marginTop: 20,
        marginBottom: 25,
    },

    introIcon: {
        width: 65,
        height: 65,
        borderRadius: 20,
        backgroundColor: "#E8F0FF",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 13,
    },

    title: {
        fontSize: 22,
        fontWeight: "800",
        color: "#172033",
    },

    subtitle: {
        fontSize: 13,
        color: "#8993A4",
        textAlign: "center",
        lineHeight: 20,
        marginTop: 7,
        paddingHorizontal: 10,
    },

    tabs: {
        flexDirection: "row",
        backgroundColor: "#E9EDF4",
        padding: 5,
        borderRadius: 14,
        marginBottom: 18,
    },

    tab: {
        flex: 1,
        height: 45,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        borderRadius: 11,
    },

    activeTab: {
        backgroundColor: "#FFFFFF",
    },

    tabText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#8993A4",
    },

    activeTabText: {
        color: "#6C63FF",
    },

    savedStatus: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#EAFBF0",
        padding: 12,
        borderRadius: 11,
        marginBottom: 15,
    },

    savedStatusText: {
        color: "#15803D",
        fontSize: 12,
        fontWeight: "600",
    },

    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: "#EDF0F5",
    },

    formHeading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 22,
    },

    formTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#172033",
    },

    formSubtitle: {
        fontSize: 11,
        color: "#8993A4",
        marginTop: 4,
    },

    field: {
        marginBottom: 10,
    },

    fieldLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#465166",
        marginBottom: 8,
    },

    input: {
        height: 51,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: "#E5E9F0",
        paddingHorizontal: 14,
        color: "#172033",
        fontSize: 14,
        backgroundColor: "#FCFCFD",
    },

    saveButton: {
        height: 50,
        backgroundColor: "#6C63FF",
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 15,
        marginBottom: 8,
    },

    saveButtonText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    disabledButton: {
        opacity: 0.6,
    },

    securityCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 6,
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: "#EDF0F5",
    },

    securityTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#172033",
    },

    securitySubtitle: {
        fontSize: 11,
        color: "#8993A4",
        lineHeight: 17,
        marginTop: 5,
    },

    loader: {
        paddingVertical: 70,
        alignItems: "center",
        justifyContent: "center",
    },

    loadingText: {
        color: "#8993A4",
        fontSize: 13,
        marginTop: 12,
    },

});
