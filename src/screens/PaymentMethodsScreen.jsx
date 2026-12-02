
import { useState } from "react";
import {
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

const PaymentMethodsScreen = () => {

    // UPI selected by default
    const [activeTab, setActiveTab] = useState("upi");

    const [upiId, setUpiId] = useState("");
    const [paypalEmail, setPaypalEmail] = useState("");
    const [couponCode, setCouponCode] = useState("");

    const saveDetails = () => {

        if (activeTab === "upi") {

            if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
                Alert.alert("Invalid UPI ID", "Please enter a valid UPI ID.");
                return;
            }

        } else if (activeTab === "paypal") {

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paypalEmail.trim())) {
                Alert.alert("Invalid Email", "Please enter a valid PayPal email.");
                return;
            }

        } else if (activeTab === "coupon") {

            if (!couponCode.trim()) {
                Alert.alert("Missing Coupon", "Please enter your coupon code.");
                return;
            }
        }

        // Connect your save API here
        Alert.alert("Success", "Details saved successfully.");
    };

    const Field = ({ label, placeholder, value, onChangeText, ...props }) => (
        <View style={styles.field}>
            <Text style={styles.fieldLabel}>{label}</Text>

            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor="#A0A8B7"
                value={value}
                onChangeText={onChangeText}
                autoCapitalize="none"
                {...props}
            />
        </View>
    );

    return (
        <View style={styles.container}>

            <BackHeader
                title="Payment Methods"
                subtitle="Manage your payment details"
            />

            <StatusBar
                barStyle="dark-content"
                backgroundColor="#F5F7FB"
            />

            <ScrollView showsVerticalScrollIndicator={false}>

                {/* HEADER */}
                <View style={styles.intro}>

                    <View style={styles.introIcon}>
                        <Ionicons
                            name="wallet-outline"
                            size={30}
                            color="#6C63FF"
                        />
                    </View>

                    <Text style={styles.title}>Payment Details</Text>

                    <Text style={styles.subtitle}>
                        Select your preferred method and enter your details.
                    </Text>

                </View>

                {/* PAYMENT TABS */}
                <View style={styles.tabs}>

                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === "upi" && styles.activeTab
                        ]}
                        onPress={() => setActiveTab("upi")}
                    >
                        <Ionicons
                            name="phone-portrait-outline"
                            size={19}
                            color={activeTab === "upi" ? "#6C63FF" : "#8993A4"}
                        />

                        <Text style={[
                            styles.tabText,
                            activeTab === "upi" && styles.activeTabText
                        ]}>
                            UPI ID
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === "paypal" && styles.activeTab
                        ]}
                        onPress={() => setActiveTab("paypal")}
                    >
                        <Ionicons
                            name="logo-paypal"
                            size={19}
                            color={activeTab === "paypal" ? "#6C63FF" : "#8993A4"}
                        />

                        <Text style={[
                            styles.tabText,
                            activeTab === "paypal" && styles.activeTabText
                        ]}>
                            PayPal
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === "coupon" && styles.activeTab
                        ]}
                        onPress={() => setActiveTab("coupon")}
                    >
                        <Ionicons
                            name="ticket-outline"
                            size={19}
                            color={activeTab === "coupon" ? "#6C63FF" : "#8993A4"}
                        />

                        <Text style={[
                            styles.tabText,
                            activeTab === "coupon" && styles.activeTabText
                        ]}>
                            Coupon
                        </Text>
                    </TouchableOpacity>

                </View>

                {/* UPI FORM */}
                {activeTab === "upi" && (
                    <View style={styles.formCard}>

                        <View style={styles.formHeading}>
                            <Ionicons
                                name="qr-code-outline"
                                size={25}
                                color="#7C3AED"
                            />

                            <View>
                                <Text style={styles.formTitle}>UPI Details</Text>
                                <Text style={styles.formSubtitle}>
                                    Enter your UPI ID
                                </Text>
                            </View>
                        </View>

                        <Field
                            label="UPI ID"
                            placeholder="example@okaxis"
                            value={upiId}
                            onChangeText={setUpiId}
                            keyboardType="email-address"
                        />

                    </View>
                )}

                {/* PAYPAL FORM */}
                {activeTab === "paypal" && (
                    <View style={styles.formCard}>

                        <View style={styles.formHeading}>
                            <Ionicons
                                name="logo-paypal"
                                size={25}
                                color="#2563EB"
                            />

                            <View>
                                <Text style={styles.formTitle}>PayPal Details</Text>
                                <Text style={styles.formSubtitle}>
                                    Enter your PayPal email
                                </Text>
                            </View>
                        </View>

                        <Field
                            label="PayPal Email"
                            placeholder="example@gmail.com"
                            value={paypalEmail}
                            onChangeText={setPaypalEmail}
                            keyboardType="email-address"
                        />

                    </View>
                )}

                {/* COUPON FORM */}
                {activeTab === "coupon" && (
                    <View style={styles.formCard}>

                        <View style={styles.formHeading}>
                            <Ionicons
                                name="ticket-outline"
                                size={25}
                                color="#16A34A"
                            />

                            <View>
                                <Text style={styles.formTitle}>Coupon Details</Text>
                                <Text style={styles.formSubtitle}>
                                    Enter your coupon code
                                </Text>
                            </View>
                        </View>

                        <Field
                            label="Coupon Code"
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChangeText={setCouponCode}
                            autoCapitalize="characters"
                        />

                    </View>
                )}

                {/* SAVE BUTTON */}
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={saveDetails}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="save-outline"
                        size={20}
                        color="#FFFFFF"
                    />

                    <Text style={styles.saveButtonText}>
                        Save Details
                    </Text>
                </TouchableOpacity>

            </ScrollView>

        </View>
    );
};

export default PaymentMethodsScreen;

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
        paddingHorizontal: 20,
        marginTop: 45
    },

    intro: {
        alignItems: "center",
        marginTop: 20,
        marginBottom: 25
    },

    introIcon: {
        width: 65,
        height: 65,
        borderRadius: 20,
        backgroundColor: "#E8F0FF",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 13
    },

    title: {
        fontSize: 22,
        fontWeight: "800",
        color: "#172033"
    },

    subtitle: {
        fontSize: 13,
        color: "#8993A4",
        textAlign: "center",
        lineHeight: 20,
        marginTop: 7,
        paddingHorizontal: 10
    },

    tabs: {
        flexDirection: "row",
        backgroundColor: "#E9EDF4",
        padding: 5,
        borderRadius: 14,
        marginBottom: 18
    },

    tab: {
        flex: 1,
        height: 45,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        borderRadius: 11
    },

    activeTab: {
        backgroundColor: "#FFFFFF"
    },

    tabText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#8993A4"
    },

    activeTabText: {
        color: "#6C63FF"
    },

    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: "#EDF0F5"
    },

    formHeading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 22
    },

    formTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#172033"
    },

    formSubtitle: {
        fontSize: 11,
        color: "#8993A4",
        marginTop: 4
    },

    field: {
        marginBottom: 10
    },

    fieldLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#465166",
        marginBottom: 8
    },

    input: {
        height: 51,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: "#E5E9F0",
        paddingHorizontal: 14,
        color: "#172033",
        fontSize: 14,
        backgroundColor: "#FCFCFD"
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
        marginBottom: 30
    },

    saveButtonText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#FFFFFF"
    }

});
