import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BackHeader from '../components/BackHeader';
import { useNavigation } from '@react-navigation/native';

const actions = [
    {
        icon: "gift-outline",
        label: "Leads",
        color: "#FCE5F1",
        route: "Leads",
        iconColor: "#DB2777",
    },
    {
        icon: "people-outline",
        label: "Refer & Earn",
        color: "#FFF2D9",
        route: "Refer",
        iconColor: "#D97706",
    },
    {
        icon: "receipt-outline",
        label: "Transactions",
        color: "#EAE6FF",
        route: "Transactions",
        iconColor: "#7C3AED",
    },
    {
        icon: "wallet-outline",
        label: "Payments",
        color: "#DDF4FF",
        route: "Payments",
        iconColor: "#0284C7",
    },
    {
        icon: "cash-outline",
        label: "Redeem",
        color: "#DCFCE7",
        route: "Redeem",
        iconColor: "#16A34A",
    },
    {
        icon: "settings-outline",
        label: "Settings",
        color: "#FFE8DD",
        route: "Settings",
        iconColor: "#EA580C",
    },
    {
        icon: "wallet-outline",
        label: "Withdraw",
        color: "#FFE8DD",
        route: "Withdraw",
        iconColor: "#EA580C",
    },
    {
        icon: "trending-up-outline",
        label: "MyEarning",
        color: "#FFE8DD",
        route: "MyEarning",
        iconColor: "#34bbc0",
    },

];

const QuickScreen = () => {
    const navigation = useNavigation();
    return (
        <View style={styles.page}>
            <BackHeader
                title="Quick Actions"
                subtitle="Manage your Quick Actions"
            />
            <View style={styles.balance}>
                <Text style={styles.coin}>✹</Text>
                <View><Text style={styles.small}>Quick Actions management </Text>
                </View>
            </View>
            <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
                {actions.map((item) => (
                    <TouchableOpacity key={item.label} style={styles.card} activeOpacity={0.85}
                        onPress={() => navigation.navigate(item.route)}>
                        <View style={[styles.rewardIcon, { backgroundColor: item.iconColor }]}>
                            <Text style={styles.emoji}>{item.icon}</Text></View>
                        <Text style={styles.name}>{item.label}</Text>
                        <Text style={styles.subtitle}>{item.label}</Text>
                        <Text style={styles.cost}>✹ {item.label}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    )
}

export default QuickScreen

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: '#F4F4FA', marginTop: 48 },
    balance: { backgroundColor: '#6854E8', flexDirection: 'row', alignItems: 'center', padding: 16 },
    coin: { color: '#FFD23F', fontSize: 23, marginRight: 10 },
    small: { color: '#DCD5FF', fontSize: 10 },

    grid: { padding: 13, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    card: { width: '48.5%', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E8E5F8', minHeight: 155, alignItems: 'center', justifyContent: 'center' },
    rewardIcon: { width: 42, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    emoji: { fontSize: 24, fontWeight: '900', color: '#FFFFFF' },
    name: { color: '#282541', fontSize: 12, fontWeight: '800' },
    subtitle: { color: '#7461D8', fontSize: 10, marginTop: 4 },
    cost: { color: '#DDA900', fontSize: 10, fontWeight: '800', marginTop: 'auto', paddingTop: 15 },
});