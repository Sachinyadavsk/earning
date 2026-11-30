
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
  const {
    token,
    loading: authLoading,
    isAuthenticated
  } = useAuth();

  // States
  const [earnings, setEarnings] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const filters = ["All", "Approved", "Pending", "Rejected"];

  // GET Earnings API
  const getEarnings = useCallback(async () => {
    if (authLoading) return;
    if (!token || !isAuthenticated) {
      setEarnings([]);
      return;
    }

    try {
      setError("");
      setLoading(true);
      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      console.log("Earnings API Response:", response.data);
      // Handle different API response structures
      const responseData = response.data;
      const earningsData = Array.isArray(responseData)
        ? responseData
        : responseData?.earnings ||
        [];

      if (!Array.isArray(earningsData)) {
        throw new Error("Invalid Earnings API response");
      }

      // Set API data into state
      const formattedEarnings = earningsData.map((item, index) => ({
        id: String(item.id ?? index),
        offer_id: String(item.my_offer_id ?? "0",),
        offername: item.offername ?? "N/A",
        offerpoints: item.points ?? "0",
        status: normalizeStatus(item.status),
        date: item.timestamp ?? "N/A",
      }));

      setEarnings(formattedEarnings);

    } catch (err) {
      console.log("Earnings API Error:", err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || "Unable to fetch earnings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }

  }, [token, isAuthenticated]);

  // Normalize status
  const normalizeStatus = (status) => {
    const value = String(status || "Pending").toLowerCase();
    if (value === "approved" || value === "1") {
      return "Approved";
    }

    if (value === "rejected" || value === "2") {
      return "Rejected";
    }
    return "Pending";
  };

  // GET API when authentication is ready
  useEffect(() => {
    if (!authLoading && isAuthenticated && token) {
      getEarnings();
    }
  }, [authLoading, isAuthenticated, token, getEarnings]);

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    getEarnings();
  };

  // Search and filter
  const filtered = earnings.filter(item => {
    const matchesFilter = filter === "All" || item.status === filter;
    const searchText = search.toLowerCase();
    const matchesSearch =
      item.offername.toLowerCase().includes(searchText) ||
      item.id.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  // Status colors
  const statusColor = (status) =>
    status === "Approved" ? "#16A34A" :
      status === "Rejected" ? "#EF4444" : "#F59E0B";

  // Authentication loading
  if (authLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={BLUE} />
      </View>
    );
  }

  // Not authenticated
  if (!isAuthenticated || !token) {
    return (
      <View style={s.container}>
        <BackHeader
          title="All Earning"
          subtitle="Manage and track your earning"
        />
        <View style={s.center}>
          <Text style={s.empty}>Please login to view your earning.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <BackHeader
        title="All Earning"
        subtitle="Manage and track your earning"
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

        {/* Search */}
        <View style={s.search}>
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name or lead ID..."
            placeholderTextColor="#94A3B8"
            style={s.input}
          />

          {!!search && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={20} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <View style={s.filterRow}>
          {filters.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              style={[
                s.filter,
                filter === item && s.activeFilter
              ]}
            >
              <Text
                style={[
                  s.filterText,
                  filter === item && s.activeText
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Leads count */}
        <Text style={s.count}>{filtered.length} Earnings Found</Text>

        {/* Loading */}
        {loading && !refreshing && (
          <View style={s.center}>
            <ActivityIndicator size="large" color={BLUE} />
            <Text style={s.muted}> Loading earnings...</Text>
          </View>
        )}

        {/* Error */}
        {!!error && !loading && (
          <Card padding={15}>
            <Text style={s.error}>{error}</Text>
            <TouchableOpacity style={s.retryButton} onPress={getEarnings}>
              <Text style={s.retryText}>Try Again</Text>
            </TouchableOpacity>
          </Card>
        )}

        {/* Leads List */}
        {!loading && !error && filtered.map(item => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            onPress={() => setSelected(item)}
          >
            <Card padding={15}>
              <View style={s.leadRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{item.offername}</Text>
                  <Text style={s.muted}>Amount {item.offerpoints}</Text>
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
                  <Text style={{ color: statusColor(item.status), fontSize: 10, fontWeight: "800" }}>
                    {item.status}
                  </Text>
                </View>

              </View>

              <View style={s.footer}>
                <Text style={s.muted}>ID: {item.id}</Text>
                <Text style={s.muted}>Offer ID: {item.offer_id}</Text>
                <Text style={s.muted}>{item.date}</Text>
              </View>
            </Card>
          </TouchableOpacity>

        ))}

        {/* Empty data */}
        {!loading && !error && filtered.length === 0 && (
          <Card>
            <Text style={s.empty}>
              {earnings.length === 0
                ? "No earnings available."
                : "No earnings found."}
            </Text>
          </Card>
        )}

      </ScrollView>

      {/* Lead Details Modal */}
      <Modal visible={!!selected}
        onClose={() => setSelected(null)}
        title="Earnings Details"
      >

        {selected && (
          <View>
            <Text style={s.detailLabel}>Offer Name</Text>
            <Text style={s.detailValue}>{selected.offername}</Text>
            <Text style={s.detailLabel}>Offer Amount</Text>
            <Text style={s.detailValue}>{selected.offerpoints}</Text>
            <Text style={s.detailLabel}>Offer ID</Text>
            <Text style={s.detailValue}>{selected.offer_id}</Text>
            <Text style={s.detailLabel}>Date</Text>
            <Text style={s.detailValue}>{selected.date}</Text>
            <Text style={s.detailLabel}>Status</Text>
            <Text style={[s.detailValue, { color: statusColor(selected.status) }]}>
              {selected.status}
            </Text>
          </View>
        )}
      </Modal>
    </View>
  );
};

export default MyEarningScreen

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
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginVertical: 18
  },
  filter: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  activeFilter: {
    backgroundColor: BLUE
  },
  filterText: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700"
  },
  activeText: {
    color: "#FFF"
  },
  count: {
    color: "#172033",
    fontWeight: "800",
    marginBottom: 12,
    fontSize: 14
  },
  leadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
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