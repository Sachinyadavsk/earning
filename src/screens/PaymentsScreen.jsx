
import React, { useState, useCallback, useEffect } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
    RefreshControl,
} from "react-native";
import axios from "axios";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useNavigation } from "@react-navigation/native";

import BackHeader from "../components/BackHeader";
import Card from "../components/ui/Card";
import { useAuth } from "../context/AuthContext";
import Colors from '../theme/Color';

const API_URL = "https://reapbucks.com/api/v1/withdrawal.php";

const PaymentsScreen = () => {
    const navigation = useNavigation();

    const {
        user,
        token,
        loading: authLoading,
        isAuthenticated,
    } = useAuth();

    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [withdrawal, setWithdrawal] = useState([]);

    // GET WITHDRAWAL API
    const getWithdrawal = useCallback(async (isRefresh = false) => {
        if (authLoading) return;

        if (!token || !isAuthenticated) {
            setWithdrawal([]);
            setError("Please login to view your transactions.");
            return;
        }

        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");
            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Cache-Control": "no-cache",
                },
            });

            console.log("Withdrawal API Response:", response.data);
            const responseData = response.data;
            const withdrawalData = Array.isArray(responseData)
                ? responseData
                : responseData?.withdrawal || [];

            if (!Array.isArray(withdrawalData)) {
                throw new Error("Invalid withdrawal API response.");
            }

            const formattedWithdrawal = withdrawalData.map((item, index) => {
                const statusValue = String(item.status ?? "")
                    .trim()
                    .toLowerCase();

                // Adjust these values if your PHP API uses other status codes.
                const paymentStatus = ["1", "paid", "success", "completed", "approved",
                ].includes(statusValue) ? "Paid" : ["2", "rejected", "failed", "cancelled",
                ].includes(statusValue) ? "Rejected" : "Pending";

                const methodCondition = item.method_id == "1" ? "UPI ID" : item.method_id == "2" ? "PayPal ID" : "Other";

                return {
                    id: String(item.id ?? index),
                    amount: Number(item.amount ?? 0),
                    date: item.timestamp ?? item.created_at ?? "N/A",
                    status: paymentStatus,
                    method: methodCondition,
                    transaction_id: String(item.transaction_id ?? "N/A"),
                };
            });

            setWithdrawal(formattedWithdrawal);

        } catch (err) {
            console.log("Withdrawal API Error:", err.response?.data || err.message);
            setError(err.response?.data?.message || err.message || "Unable to fetch withdrawal transactions.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, isAuthenticated, authLoading]);

    // FETCH DATA
    useEffect(() => {
        if (!authLoading) {
            if (isAuthenticated && token) {
                getWithdrawal();
            } else {
                setWithdrawal([]);
                setError("Please login to view your transactions.");
            }
        }
    }, [authLoading, isAuthenticated, token, getWithdrawal]);

    // FILTER WITHDRAWALS
    const filteredWithdrawal = withdrawal.filter(item => {
        if (filter === "All") return true;
        return item.status === filter;
    });

    // CALCULATE TOTALS
    const paidWithdrawal = withdrawal.filter(item => item.status === "Paid");
    const pendingWithdrawal = withdrawal.filter(item => item.status === "Pending");
    const totalPaid = paidWithdrawal.reduce((total, item) => total + item.amount, 0);
    const totalPending = pendingWithdrawal.reduce((total, item) => total + item.amount, 0);
    const totalWithdrawal = withdrawal.reduce((total, item) => total + item.amount, 0);

    // REFRESH
    const onRefresh = () => {
        getWithdrawal(true);
    };

    // OPEN DETAILS
    const openPaymentDetails = (item) => {
        navigation.navigate("PaymentDetails", {
            item,
        });
    };

    // FORMAT AMOUNT
    const formatAmount = (amount) => {
        return `₹${Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        })}`;
    };

    return (
        <View style={s.container}>
            <BackHeader
                title="My Payments"
                subtitle="Track all your transactions"
            />

            <ScrollView
                contentContainerStyle={s.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                    />
                }
            >
                {/* TOTAL WITHDRAWAL */}
                <Card backgroundColor={Colors.themeColor} radius={22} padding={18}>
                    <Text style={s.heroLabel}>Total Withdrawals</Text>
                    <Text style={s.heroAmount}>{formatAmount(totalWithdrawal)}</Text>
                    <View style={s.heroFooter}>
                        <Ionicons name="checkmark-circle" size={18} color="#BBF7D0" />
                        <Text style={s.heroText}>
                            {paidWithdrawal.length} successful transactions
                        </Text>
                    </View>
                </Card>

                {/* STATS */}
                <View style={s.stats}>
                    <Card style={{ flex: 1 }} padding={14}>
                        <Text style={s.statLabel}>Paid</Text>
                        <Text style={s.paid}>{formatAmount(totalPaid)}</Text>
                        <Text style={s.statCount}>
                            {paidWithdrawal.length} transactions
                        </Text>
                    </Card>

                    <Card style={{ flex: 1 }} padding={14}>
                        <Text style={s.statLabel}>Pending</Text>
                        <Text style={s.pending}>{formatAmount(totalPending)}</Text>
                        <Text style={s.statCount}>{pendingWithdrawal.length} transactions</Text>
                    </Card>
                </View>

                {/* SECTION TITLE */}
                <Text style={s.section}> Withdrawal History</Text>

                {/* FILTERS */}
                <View style={s.filters}>
                    {["All", "Paid", "Pending"].map(item => (
                        <TouchableOpacity
                            key={item}
                            onPress={() => setFilter(item)}
                            style={[
                                s.filter,
                                filter === item && s.activeFilter,
                            ]}
                        >
                            <Text
                                style={[
                                    s.filterText,
                                    filter === item && s.activeText,
                                ]}
                            >
                                {item}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* LOADING */}
                {loading && (
                    <View style={s.center}>
                        <ActivityIndicator size="large" color="#6C63FF" />
                        <Text style={s.loadingText}>Loading withdrawals...</Text>
                    </View>
                )}

                {/* ERROR */}
                {!loading && error !== "" && (
                    <Card padding={18}>
                        <View style={s.center}>
                            <Ionicons name="alert-circle-outline" size={35} color="#EF4444" />
                            <Text style={s.errorText}> {error}</Text>
                            <TouchableOpacity style={s.retryButton} onPress={() => getWithdrawal()}>
                                <Text style={s.retryText}> Try Again </Text>
                            </TouchableOpacity>
                        </View>
                    </Card>
                )}

                {/* WITHDRAWAL LIST */}
                {!loading && !error && filteredWithdrawal.map(item => (
                    <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.8}
                        onPress={() => openPaymentDetails(item)}
                    >
                        <Card padding={15}>
                            <View style={s.row}>
                                <View style={s.icon}>
                                    <Ionicons name="arrow-up" size={21} color="#DC2626" />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text style={s.title}> Withdrawal #{item.id}</Text>
                                    <Text style={s.muted}> Transaction ID: {item.transaction_id}</Text>
                                    <Text style={s.method}>  Payment Method: {item.method}</Text>
                                    <Text style={s.muted}> {item.date}</Text>
                                </View>

                                <View style={{ alignItems: "flex-end" }}>
                                    <Text style={s.amount}>  {formatAmount(item.amount)}</Text>
                                    <View
                                        style={[
                                            s.badge,
                                            {
                                                backgroundColor: item.status === "Paid" ? "#DCFCE7"
                                                    : item.status === "Rejected" ? "#FEE2E2" : "#FEF3C7",
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={{
                                                color: item.status === "Paid" ? "#16A34A"
                                                    : item.status === "Rejected" ? "#DC2626" : "#D97706",
                                                fontSize: 10,
                                                fontWeight: "800",
                                            }}
                                        >
                                            {item.status}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View style={s.footer}>
                                <Text style={s.muted}>View withdrawal details</Text>
                                <Ionicons name="chevron-forward" size={17} color="#94A3B8" />
                            </View>
                        </Card>
                    </TouchableOpacity>
                ))}

                {/* EMPTY */}
                {!loading && !error && filteredWithdrawal.length === 0 && (
                    <Card padding={20}>
                        <View style={s.center}>
                            <Ionicons name="receipt-outline" size={40} color="#94A3B8" />
                            <Text style={s.emptyTitle}>  No withdrawals found</Text>
                            <Text style={s.muted}>
                                Your withdrawal history will appear here.
                            </Text>
                        </View>
                    </Card>
                )}
            </ScrollView>
        </View>
    );
};

export default PaymentsScreen;

// STYLES
const s = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
    },

    content: {
        padding: 18,
        paddingTop: 10,
        paddingBottom: 110,
    },

    heroLabel: {
        color: "#DBEAFE",
        fontSize: 13,
    },

    heroAmount: {
        color: "#FFF",
        fontSize: 30,
        fontWeight: "900",
        marginVertical: 12,
    },

    heroFooter: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
    },

    heroText: {
        color: "#DBEAFE",
        fontSize: 12,
    },

    stats: {
        flexDirection: "row",
        gap: 10,
        marginTop: 12,
    },

    statLabel: {
        color: "#8490A3",
        fontSize: 12,
    },

    statCount: {
        color: "#8490A3",
        fontSize: 10,
        marginTop: 5,
    },

    paid: {
        color: "#16A34A",
        fontWeight: "900",
        fontSize: 19,
        marginTop: 8,
    },

    pending: {
        color: "#F59E0B",
        fontWeight: "900",
        fontSize: 19,
        marginTop: 8,
    },

    section: {
        color: "#172033",
        fontWeight: "800",
        fontSize: 18,
        marginTop: 20,
    },

    filters: {
        flexDirection: "row",
        gap: 9,
        marginVertical: 15,
    },

    filter: {
        paddingHorizontal: 19,
        paddingVertical: 9,
        backgroundColor: "#FFF",
        borderRadius: 20,
    },

    activeFilter: {
        backgroundColor: "#6C63FF",
    },

    filterText: {
        color: "#64748B",
        fontWeight: "700",
        fontSize: 12,
    },

    activeText: {
        color: "#FFF",
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    icon: {
        width: 43,
        height: 43,
        borderRadius: 13,
        backgroundColor: "#FEE2E2",
        alignItems: "center",
        justifyContent: "center",
    },

    title: {
        color: "#172033",
        fontWeight: "800",
        fontSize: 13,
    },

    muted: {
        color: "#8490A3",
        fontSize: 11,
        marginTop: 5,
    },

    method: {
        color: "#64748B",
        fontSize: 10,
        marginTop: 4,
    },

    amount: {
        color: "#172033",
        fontWeight: "900",
        fontSize: 14,
    },

    badge: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginTop: 7,
    },

    footer: {
        borderTopWidth: 1,
        borderTopColor: "#EDF0F5",
        marginTop: 13,
        paddingTop: 11,
        flexDirection: "row",
        justifyContent: "space-between",
    },

    center: {
        alignItems: "center",
        justifyContent: "center",
        padding: 15,
    },

    loadingText: {
        color: "#64748B",
        fontSize: 12,
        marginTop: 10,
    },

    errorText: {
        color: "#EF4444",
        fontSize: 13,
        textAlign: "center",
        marginTop: 10,
    },

    retryButton: {
        backgroundColor: "#6C63FF",
        paddingHorizontal: 20,
        paddingVertical: 9,
        borderRadius: 10,
        marginTop: 12,
    },

    retryText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 12,
    },

    emptyTitle: {
        color: "#172033",
        fontSize: 14,
        fontWeight: "800",
        marginTop: 10,
    },
});
