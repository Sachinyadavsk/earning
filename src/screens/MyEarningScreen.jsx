
import { useState, useEffect, useCallback } from "react";

import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    RefreshControl
} from "react-native";

import BackHeader from "../components/BackHeader";
import Card from "../components/ui/Card";
import Modal from "../components/ui/Modal";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import Colors from "../theme/Color";

const BLUE = Colors.primary;
const API_URL = "https://reapbucks.com/api/v1/earnings.php";

const MyEarningScreen = () => {

    const { token, loading: authLoading, isAuthenticated } = useAuth();
    const [earning, setEarning] = useState([]);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    // GET earning API
    const getEarning = useCallback(async () => {

        if (authLoading) return;
        if (!token || !isAuthenticated) {
            setEarning([]);
            return;
        }

        try {
            setLoading(true);
            setError("");
            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    'Cache-Control': 'no-cache',
                }
            });

            const responseData = response.data;
            const earningData = Array.isArray(responseData)
                ? responseData
                : responseData?.earnings || [];

            if (!Array.isArray(earningData)) {
                throw new Error("Invalid earnings API response");
            }

            const formattedEarnings = earningData.map((item, index) => ({
                id: String(item.id ?? index),
                offer_id: String(item.my_offer_id ?? "0"),
                offername: item.offername ?? "N/A",
                offerpoints: String(item.points ?? "0"),
                status: String(item.status ?? "0"),
                date: item.timestamp ?? "N/A",
            }));

            setEarning(formattedEarnings);

        } catch (err) {
            console.log("Earnings API Error:", err.response?.data || err.message);
            setError(err.response?.data?.message || err.message || "Unable to fetch earnings.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }

    }, [token, isAuthenticated, authLoading]);

    // GET DATA
    useEffect(() => {
        if (!authLoading && isAuthenticated && token) {
            getEarning();
        } else if (!authLoading) {
            setEarning([]);
        }
    }, [authLoading, isAuthenticated, token, getEarning]);

    // REFRESH
    const onRefresh = () => {
        setRefreshing(true);
        getEarning();
    };

    // SEARCH
    const filteredEarnings = earning.filter(item => {
        const searchText = search.toLowerCase();
        return (
            item.offername.toLowerCase().includes(searchText) ||
            item.id.toLowerCase().includes(searchText)
        );
    });

    // STATUS COLOR
    const statusColor = (status) => {
        const value = String(status).toLowerCase();
        if (value === "approved" || value === "1") {
            return "#16A34A";
        }
        if (value === "pending" || value === "0") {
            return "#F59E0B";
        }
        if (value === "rejected" || value === "2") {
            return "#EF4444";
        }
        return "#64748B";
    };

    // AUTH LOADING
    if (authLoading) {
        return (
            <View style={s.center}>
                <ActivityIndicator size="large" color={BLUE} />
            </View>
        );
    }

    // NOT LOGIN
    if (!isAuthenticated || !token) {
        return (
            <View style={s.container}>
                <BackHeader
                    title="All earnings"
                    subtitle="Manage and track your earnings"
                />

                <View style={s.center}>
                    <Text style={s.empty}>
                        Please login to view your earnings.
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={s.container}>

            <BackHeader
                title="All earnings"
                subtitle="Manage and track your earnings"
            />

            <ScrollView
                contentContainerStyle={s.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[BLUE]}
                    />
                }
            >

                {/* SEARCH */}
                <View style={s.search}>
                    <Ionicons
                        name="search"
                        size={20}
                        color="#94A3B8"
                    />

                    <TextInput
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Search name or lead ID..."
                        placeholderTextColor="#94A3B8"
                        style={s.input}
                    />

                    {!!search && (
                        <TouchableOpacity onPress={() => setSearch("")}>
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="#94A3B8"
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* EARNING COUNT */}
                <Text style={s.count}>
                    {filteredEarnings.length} Earnings Found
                </Text>

                {/* LOADING */}
                {loading && !refreshing && (
                    <View style={s.center}>
                        <ActivityIndicator size="large" color={BLUE} />
                        <Text style={s.muted}>Loading earnings...</Text>
                    </View>
                )}

                {/* ERROR */}
                {!!error && !loading && (
                    <Card padding={15}>
                        <Text style={s.error}>{error}</Text>

                        <TouchableOpacity
                            style={s.retryButton}
                            onPress={getEarning}
                        >
                            <Text style={s.retryText}>Try Again</Text>
                        </TouchableOpacity>
                    </Card>
                )}

                {/* EARNINGS LIST */}
                {!loading && !error && filteredEarnings.map(item => (

                    <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.8}
                        onPress={() => setSelected(item)}
                    >
                        <Card padding={15}>

                            <View style={s.leadRow}>

                                <View style={s.avatar}>
                                    <Ionicons
                                        name="person"
                                        size={21}
                                        color={BLUE}
                                    />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text style={s.name}>
                                        {item.offername}
                                    </Text>

                                    <Text style={s.muted}>
                                        {item.offerpoints} Points
                                    </Text>
                                </View>

                                <View
                                    style={[
                                        s.badge,
                                        {
                                            backgroundColor:
                                                statusColor(item.status) + "18"
                                        }
                                    ]}
                                >
                                    <Text
                                        style={{
                                            color: statusColor(item.status),
                                            fontSize: 10,
                                            fontWeight: "800"
                                        }}
                                    >
                                        {item.status}
                                    </Text>
                                </View>

                            </View>

                            <View style={s.footer}>
                                <Text style={s.muted}>
                                    ID: {item.id}
                                </Text>

                                <Text style={s.muted}>
                                    Offer ID: {item.offer_id}
                                </Text>

                                <Text style={s.muted}>
                                    {item.date}
                                </Text>
                            </View>

                        </Card>
                    </TouchableOpacity>
                ))}

                {/* EMPTY */}
                {!loading && !error && filteredEarnings.length === 0 && (
                    <Card>
                        <Text style={s.empty}>
                            {filteredEarnings.length === 0
                                ? "No earnings available."
                                : "No earnings found."}
                        </Text>
                    </Card>
                )}

            </ScrollView>

            {/* DETAILS MODAL */}
            <Modal
                visible={!!selected}
                onClose={() => setSelected(null)}
                title="Earning Details"
            >

                {selected && (
                    <View>

                        <Text style={s.detailLabel}>Offer Name</Text>
                        <Text style={s.detailValue}>
                            {selected.offername}
                        </Text>

                        <Text style={s.detailLabel}>Offer Points</Text>
                        <Text style={s.detailValue}>
                            {selected.offerpoints}
                        </Text>

                        <Text style={s.detailLabel}>Offer ID</Text>
                        <Text style={s.detailValue}>
                            {selected.offer_id}
                        </Text>

                        <Text style={s.detailLabel}>Date</Text>
                        <Text style={s.detailValue}>
                            {selected.date}
                        </Text>

                        <Text style={s.detailLabel}>Status</Text>
                        <Text
                            style={[
                                s.detailValue,
                                { color: statusColor(selected.status) }
                            ]}
                        >
                            {selected.status}
                        </Text>

                    </View>
                )}

            </Modal>

        </View>
    );
};

export default MyEarningScreen;

const s = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
        marginTop: 45
    },

    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 20
    },

    content: {
        padding: 18,
        paddingTop: 10,
        paddingBottom: 110
    },

    search: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF",
        borderRadius: 14,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#EDF0F5"
    },

    input: {
        flex: 1,
        height: 48,
        marginLeft: 10,
        color: "#172033"
    },

    count: {
        color: "#172033",
        fontWeight: "800",
        marginVertical: 18,
        fontSize: 14
    },

    leadRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    avatar: {
        width: 43,
        height: 43,
        borderRadius: 13,
        backgroundColor: "#DBEAFE",
        alignItems: "center",
        justifyContent: "center"
    },

    name: {
        color: "#172033",
        fontWeight: "800",
        fontSize: 14
    },

    muted: {
        color: "#8490A3",
        fontSize: 11,
        marginTop: 5
    },

    badge: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 20
    },

    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: "#EDF0F5",
        paddingTop: 12,
        marginTop: 14
    },

    empty: {
        textAlign: "center",
        color: "#8490A3",
        padding: 15
    },

    error: {
        color: "#EF4444",
        fontSize: 13,
        textAlign: "center"
    },

    retryButton: {
        backgroundColor: BLUE,
        padding: 12,
        borderRadius: 10,
        marginTop: 12,
        alignItems: "center"
    },

    retryText: {
        color: "#FFF",
        fontWeight: "700"
    },

    detailLabel: {
        color: "#8490A3",
        fontSize: 12,
        marginTop: 13
    },

    detailValue: {
        color: "#172033",
        fontSize: 15,
        fontWeight: "700",
        marginTop: 4
    }

});
